import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import AddToDoModal from "../lead/AddToDoModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";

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
    min-height: calc(100vh - 72px);
    display: flex;
    flex-direction: column;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: var(--pl-text);
    font-size: 13.5px;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME (APPLIED WHEN [data-theme="dark"])
     ================================================================ */
  html[data-theme="dark"] .pl-form-shell,
  [data-theme="dark"] .pl-form-shell {
    color-scheme: dark;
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

  /* Header (Matching KyleCRM Standards) */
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

  /* Back Button (Matching BOM Module) */
  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 98px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px;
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
    height: 21px;
    width: 21px;
    background: #2563eb;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px;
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
  .clp-status-dot, .pl-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #94a3b8;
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

  /* 3D Primary Button (Exact from BOM module) */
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

  /* Blue 3D in Light Mode */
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

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR (From BOM module)
     ================================================================ */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar { height: 4px; }
  .clp-stepper-bar::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 4px; }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 12px;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transform: none !important;
    transition: all 0.15s ease;
    user-select: none;
    white-space: nowrap;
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
    font-size: 12.5px;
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

  /* Stepper Bar in Dark Mode */
  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover {
    background: #151d30 !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title {
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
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

  /* Form Body & Unified Container */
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
    padding: 24px 28px;
    box-shadow: var(--pl-card-shadow);
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
  }

  .pl-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-number-badge {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 10.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }
  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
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
  .pl-grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    column-gap: 28px;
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
    width: 100%;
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
    font-size: 11px;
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
    font-family: inherit;
  }
  .pl-input:focus, .pl-input.dropdown-open, .pl-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  html[data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-input.dropdown-open,
  [data-theme="dark"] .pl-input.dropdown-open,
  html[data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .pl-select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }
  .pl-input[type="date"] {
    position: relative;
    cursor: pointer;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    margin-right: -2px;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator:hover {
    opacity: 1 !important;
  }
  html[data-theme="dark"] .pl-input[type="date"],
  [data-theme="dark"] .pl-input[type="date"],
  html[data-theme="dark"] .pl-table-input[type="date"],
  [data-theme="dark"] .pl-table-input[type="date"],
  html[data-theme="dark"] input[type="date"],
  [data-theme="dark"] input[type="date"] {
    color-scheme: dark !important;
  }
  html[data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  html[data-theme="dark"] .pl-table-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-table-input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1) brightness(1.2) !important;
  }

  .pl-table-input[type="date"] {
    position: relative;
    cursor: pointer;
  }
  .pl-table-input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 13px;
  }
  .pl-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

  .pl-textarea {
    min-height: 72px;
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 8px 10px;
    color: var(--pl-input-text);
    font-size: 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
    resize: vertical;
  }
  .pl-textarea:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  html[data-theme="dark"] .pl-textarea:focus,
  [data-theme="dark"] .pl-textarea:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }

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
  [data-theme="dark"] .pl-checkbox {
    accent-color: #00A878 !important;
  }

  /* Table styling (Exact from BOM) */
  .pl-table-wrapper {
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch;
    width: 100%;
    max-width: 100%;
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    background: var(--pl-table-wrapper-bg);
  }
  .pl-table-wrapper::-webkit-scrollbar { height: 6px; }
  .pl-table-wrapper::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    min-width: 680px;
  }
  .pl-table th {
    background: var(--pl-th-bg);
    color: var(--pl-th-color);
    font-weight: 600;
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-th-border);
    border-right: 1px solid var(--pl-th-border);
    text-align: left;
    white-space: nowrap;
    font-size: 10.5px;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }
  .pl-table th:last-child { border-right: none; }
  .pl-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--pl-td-border);
    border-right: 1px solid var(--pl-td-border);
    color: var(--pl-td-color);
    vertical-align: middle;
    font-size: 12px;
  }
  .pl-table td:last-child { border-right: none; }
  .pl-table tr:last-child td { border-bottom: none; }
  .pl-table tr:hover td { background: var(--pl-td-hover); }

  .pl-table-input {
    height: 28px;
    background: var(--pl-table-input-bg);
    border: 1px solid var(--pl-table-input-border);
    border-radius: 6px;
    padding: 0 8px;
    color: var(--pl-table-input-text);
    font-size: 11.5px;
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }
  .pl-table-input:focus { border-color: #3b82f6; }
  html[data-theme="dark"] .pl-table-input:focus,
  [data-theme="dark"] .pl-table-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }

  .pl-empty-table {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    color: var(--pl-text-muted);
  }

  .pl-table-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
    flex-wrap: wrap;
    gap: 8px;
  }

  .pl-row-action-btn {
    background: transparent;
    border: none;
    color: var(--pl-text-muted);
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .pl-row-action-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }

  .pl-btn-attach {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-btn-secondary-text);
    background: var(--pl-btn-secondary-bg);
    border: 1px solid var(--pl-btn-secondary-border);
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .pl-btn-attach:hover {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }

  /* Custom Floating Searchable Dropdown (Matching BOM StatusStyleDropdown) */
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
  .status-dropdown-trigger:hover { border-color: #94a3b8; }
  .status-dropdown-trigger.open { 
    border-color: #3b82f6 !important; 
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
    background: var(--pl-input-bg) !important; 
    outline: none;
  }
  html[data-theme="dark"] .status-dropdown-trigger.open,
  [data-theme="dark"] .status-dropdown-trigger.open {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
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
  .status-dropdown-menu.drop-up {
    top: auto;
    bottom: calc(100% + 4px);
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu {
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  }
  .status-dropdown-list {
    overflow-y: auto !important; 
    max-height: 220px !important;
    display: flex !important; 
    flex-direction: column !important;
  }
  .status-dropdown-list::-webkit-scrollbar { width: 5px; }
  .status-dropdown-list::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 4px;
  }
  .status-dropdown-option { 
    padding: 8px 12px !important; 
    font-size: 12.5px !important; 
    line-height: 1.4 !important;
    min-height: 34px !important;
    height: auto !important;
    flex-shrink: 0 !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    cursor: pointer; 
    color: var(--pl-text, #f1f5f9) !important; 
    transition: background 0.15s, color 0.15s; 
    background: transparent; 
    white-space: nowrap; 
    text-align: left;
    overflow: hidden; 
    text-overflow: ellipsis; 
  }
  .status-dropdown-option:hover { 
    background: var(--pl-td-hover, rgba(255, 255, 255, 0.06)) !important; 
    color: var(--pl-text, #ffffff) !important;
  }
  .status-dropdown-option.selected { 
    background: #eff6ff !important; 
    color: #2563eb !important; 
    font-weight: 600 !important;
  }
  html[data-theme="dark"] .status-dropdown-option,
  [data-theme="dark"] .status-dropdown-option {
    color: #e2e8f0 !important;
  }
  html[data-theme="dark"] .status-dropdown-option:hover,
  [data-theme="dark"] .status-dropdown-option:hover {
    background: rgba(255, 255, 255, 0.08) !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #34D399 !important;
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
    flex-shrink: 0 !important;
  }
  .status-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.08);
    color: #1d4ed8;
  }
  html[data-theme="dark"] .status-dropdown-create-btn,
  [data-theme="dark"] .status-dropdown-create-btn {
    color: #00A878 !important;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34D399 !important;
  }

  /* Activity & Metadata Card */
  .emp-meta-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    margin-top: 10px;
  }
  .emp-meta-box {
    background: var(--pl-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .emp-meta-box-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    font-weight: 600;
    color: var(--pl-card-title-color);
  }
  .emp-meta-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: #e0f2fe;
    color: #0369a1;
    font-size: 11px;
    padding: 2px 7px;
    border-radius: 12px;
    font-weight: 500;
  }
  html[data-theme="dark"] .emp-meta-pill,
  [data-theme="dark"] .emp-meta-pill {
    background: rgba(14, 165, 233, 0.18);
    color: #38bdf8;
  }

  /* Responsive Rules (Matching CreateBOM.jsx) */
  @media (max-width: 1024px) {
    .clp-header, .pl-header { padding: 0 16px; }
    .pl-body { padding: 16px 16px 36px; }
    .pl-form-container { padding: 20px 22px; }
    .pl-grid-2 { column-gap: 24px; }
    .pl-grid-3 { grid-template-columns: 1fr 1fr; column-gap: 20px; }
  }

  @media (max-width: 900px) {
    .clp-stepper-bar {
      flex-wrap: wrap;
      gap: 6px;
    }
    .clp-step-item {
      min-width: calc(33.333% - 6px);
      flex: 1 1 calc(33.333% - 6px);
      padding: 0 8px;
      height: 34px !important;
    }
    .clp-step-title { font-size: 11.5px; }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 12px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 90px !important;
      min-width: 90px !important;
      height: 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 10.5px !important;
      padding-left: 18px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 20px !important;
      height: 20px !important;
      left: 2.5px !important;
      top: 2.5px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 11px !important;
      height: 11px !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      max-width: 130px !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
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
    .pl-grid-2, .pl-grid-3 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px;
    }
    .pl-body { padding: 12px 10px 32px !important; gap: 12px; }
    .pl-form-container { padding: 16px 12px !important; border-radius: 10px; }
    .pl-section-divider { margin: 16px 0; }
  }

  @media (max-width: 580px) {
    .clp-header, .pl-header {
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 10px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 86px !important;
      min-width: 86px !important;
      height: 27px !important;
      padding-right: 6px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 10px !important;
      padding-left: 16px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 19px !important;
      height: 19px !important;
      left: 2.5px !important;
      top: 2.5px !important;
      padding-left: 4px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .clp-title, .pl-title {
      font-size: 12.5px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      max-width: 110px !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
      padding: 1.5px 5px !important;
      font-size: 8.5px !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
    }
    .clp-stepper-bar {
      display: flex;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px;
      gap: 6px;
      scrollbar-width: thin;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap;
      padding: 0 10px;
      height: 32px !important;
    }
    .clp-step-title { font-size: 11px; }
    .clp-step-badge { width: 16px; height: 16px; font-size: 9.5px; }
  }

  @media (max-width: 480px) {
    .clp-header, .pl-header {
      padding: 0 10px !important;
      height: 44px !important;
      min-height: 44px !important;
      gap: 6px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 84px !important;
      min-width: 84px !important;
      height: 26px !important;
      padding-right: 6px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 9.5px !important;
      padding-left: 15px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 19px !important;
      height: 19px !important;
      padding-left: 4px !important;
      left: 2.5px !important;
      top: 2.5px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .clp-title, .pl-title {
      font-size: 12px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      max-width: 100px !important;
    }
    .clp-status-pill, .pl-status-pill {
      padding: 1.5px 5px !important;
      font-size: 8.5px !important;
      flex-shrink: 0 !important;
      white-space: nowrap !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
    }
  }
`;

function StatusStyleDropdown({
  label,
  value,
  options = [],
  placeholder = "Select...",
  onChange,
  onCreateNew,
  createNewText,
  required = false,
  helpText,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const selected = options.find((o) => {
      const optVal = typeof o === "object" ? o.value || o.name || o.id : o;
      return String(optVal) === String(value);
    });
    if (selected) {
      setSearch(typeof selected === "object" ? selected.label || selected.name || selected.value : selected);
    } else {
      setSearch(value || "");
    }
  }, [value, options]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredOptions = options.filter((opt) => {
    if (!search) return true;
    const q = String(search).toLowerCase();
    const label = typeof opt === "object" ? opt.label || opt.name || opt.value || "" : String(opt);
    const sublabel = typeof opt === "object" ? opt.sublabel || "" : "";
    return label.toLowerCase().includes(q) || sublabel.toLowerCase().includes(q);
  });

  return (
    <div className="pl-field-group" ref={ref} style={{ position: "relative", width: "100%", zIndex: open ? 9999 : 1 }}>
      {label && (
        <label className="pl-field-label">
          {label} {required && <span className="req">*</span>}
        </label>
      )}

      <div style={{ position: "relative", width: "100%" }}>
        <input
          type="text"
          className={`pl-input ${open ? "dropdown-open" : ""}`}
          value={search}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => {
            const val = e.target.value;
            setSearch(val);
            onChange(val);
            setOpen(true);
          }}
          onFocus={() => !disabled && setOpen(true)}
          onClick={() => !disabled && setOpen(true)}
          style={{ paddingRight: search ? "22px" : "10px" }}
        />
        {Boolean(search) && !disabled && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              setSearch("");
              onChange("");
            }}
            style={{
              position: "absolute",
              right: "8px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
              color: "var(--pl-text-muted)",
              fontSize: "14px",
              lineHeight: 1,
              zIndex: 2,
            }}
            title="Clear"
          >
            ×
          </span>
        )}
      </div>

      {open && !disabled && (
        <div className="status-dropdown-menu">
          <div className="status-dropdown-list">
            {filteredOptions.length === 0 ? (
              <div style={{ padding: "10px 12px", fontSize: "12px", color: "var(--pl-text-muted)", textAlign: "center" }}>
                No matching records
              </div>
            ) : (
              filteredOptions.slice(0, 30).map((opt, i) => {
                const optVal = typeof opt === "object" ? opt.value ?? opt.name ?? opt.id : opt;
                const optLabel = typeof opt === "object" ? opt.label ?? opt.name ?? opt.value : String(opt);
                const optSub = typeof opt === "object" ? opt.sublabel : null;
                const isSelected = String(optVal) === String(value) || String(optLabel) === String(value);

                return (
                  <div
                    key={optVal || i}
                    className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearch(optLabel);
                      onChange(optVal);
                      setOpen(false);
                    }}
                  >
                    <div style={{ fontWeight: isSelected ? 600 : 500 }}>{optLabel}</div>
                    {optSub && (
                      <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "1px" }}>
                        {optSub}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
          {onCreateNew && (
            <div
              className="status-dropdown-create-btn"
              onMouseDown={(e) => {
                e.preventDefault();
                setOpen(false);
                onCreateNew();
              }}
            >
              <span>+</span>
              <span>{createNewText || `Create ${getDoctypeAlias('New')} Item`}</span>
            </div>
          )}
        </div>
      )}
      {helpText && <span className="pl-field-help">{helpText}</span>}
    </div>
  );
}

const CreateEmployee = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState("Overview");
  const [activeSubModal, setActiveSubModal] = useState(null);
  const openSubModal = (modalName) => setActiveSubModal(modalName);
  const closeSubModal = () => setActiveSubModal(null);

  // Sidebar / Meta Feature States
  const [assignedTo, setAssignedTo] = useState("");
  const [assignedToName, setAssignedToName] = useState("");
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState([]);

  // Tags state
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [isTagInputOpen, setIsTagInputOpen] = useState(false);

  // Share state
  const [shareEmails, setShareEmails] = useState([]);
  const [shareInput, setShareInput] = useState("");
  const [isShareInputOpen, setIsShareInputOpen] = useState(false);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
    }
    setTagInput("");
    setIsTagInputOpen(false);
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleAddShare = () => {
    const trimmed = shareInput.trim();
    if (trimmed && !shareEmails.includes(trimmed)) {
      setShareEmails((prev) => [...prev, trimmed]);
    }
    setShareInput("");
    setIsShareInputOpen(false);
  };

  const handleRemoveShare = (emailToRemove) => {
    setShareEmails((prev) => prev.filter((e) => e !== emailToRemove));
  };

  const handlePendingFileUpload = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setPendingAttachments((prev) => [...prev, ...Array.from(files)]);
    }
  };

  const removePendingAttachment = (indexToRemove) => {
    setPendingAttachments((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  // Dropdown states
  const [genders, setGenders] = useState([]);
  const [salutations, setSalutations] = useState([]);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [namingSeriesList, setNamingSeriesList] = useState([]);
  const DEFAULT_DESIGNATIONS = [
    "Accountant",
    "Business Analyst",
    "Director",
    "General Manager",
    "HR Executive",
    "HR Manager",
    "Lead Developer",
    "Marketing Specialist",
    "Operations Manager",
    "Product Manager",
    "Project Manager",
    "Sales Executive",
    "Sales Manager",
    "Senior Software Engineer",
    "Software Engineer",
    "System Administrator",
    "UI/UX Designer",
  ];
  const [designations, setDesignations] = useState(DEFAULT_DESIGNATIONS);
  const [departments, setDepartments] = useState([]);

  const [eduQualifications, setEduQualifications] = useState([]);
  const [prevWorkExperience, setPrevWorkExperience] = useState([]);
  const [historyInCompany, setHistoryInCompany] = useState([]);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const headers = { Authorization: `Bearer ${token}` };

        const [genRes, salRes, usrRes, compRes, costRes, currRes, accRes, namingRes, deptRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/genders`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/salutations`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/users`, { headers }).catch(() => ({ data: { users: [] } })),
          axios.get(`${API_BASE_URL}/companies`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/cost-centers`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/currencies`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/accounts`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/naming-series-setup/Employee`, { headers }).catch(() => ({ data: {} })),
          axios.get(`${API_BASE_URL}/departments`, { headers }).catch(() => ({ data: [] })),
        ]);

        setGenders(genRes.data || []);
        setSalutations(salRes.data || []);
        setUsers(usrRes.data?.users || usrRes.data || []);
        setCompanies(compRes.data || []);
        setCostCenters(costRes.data?.data || costRes.data || []);
        setCurrencies(currRes.data?.data || currRes.data || []);
        setAccounts(accRes.data?.data || accRes.data || []);

        if (namingRes.data && namingRes.data.series_list) {
          const seriesArray = namingRes.data.series_list
            .split("\n")
            .map((s) => s.trim())
            .filter((s) => s);
          setNamingSeriesList(seriesArray);
        }

        const userDesigs = (usrRes.data?.users || usrRes.data || [])
          .map((u) => u.designation)
          .filter((d) => Boolean(d && typeof d === "string"));
        const combinedDesigs = Array.from(new Set([...DEFAULT_DESIGNATIONS, ...userDesigs]));
        setDesignations(combinedDesigs);
        setDepartments(deptRes.data?.data || deptRes.data || []);

        setFormData((prev) => {
          const currentSeries = prev.series;
          if (namingRes.data && namingRes.data.series_list) {
            const seriesArray = namingRes.data.series_list
              .split("\n")
              .map((s) => s.trim())
              .filter((s) => s);
            if (!currentSeries || !seriesArray.includes(currentSeries)) {
              return { ...prev, series: seriesArray.length > 0 ? seriesArray[0] : "HR-EMP-" };
            }
          }
          return prev;
        });
      } catch (err) {
        console.error("Failed to fetch dropdown data", err);
      }
    };
    fetchDropdowns();
  }, []);

  useEffect(() => {
    const newDept = sessionStorage.getItem("newlyCreatedDepartment");
    if (newDept) {
      setFormData((prev) => ({ ...prev, department: newDept }));
      setDepartments((prev) => {
        if (!prev.includes(newDept)) return [...prev, newDept];
        return prev;
      });
      sessionStorage.removeItem("newlyCreatedDepartment");
      sessionStorage.removeItem("empFormData");
    }
  }, []);

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem("empFormData");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse empFormData", e);
      }
    }
    return {
      series: "HR-EMP-",
      first_name: "",
      middle_name: "",
      last_name: "",
      gender: "",
      date_of_birth: "",
      salutation: "",
      status: "Active",
      user_id: "",
      company: "",
      department: "",
      employment_type: "",
      designation: "",
      reports_to: "",
      branch: "",
      grade: "",
      date_of_joining: "",
      confirmation_date: "",
      notice_days: "",
      job_applicant: "",
      contract_end_date: "",
      date_of_retirement: "",
      offer_date: "",
      mobile: "",
      personal_email: "",
      prefered_contact_email: "",
      personal_mobile_number: "",
      company_email: "",
      unsubscribed: false,
      reference_mobile_number: "",
      current_address: "",
      permanent_address: "",
      current_address_is: "",
      permanent_address_is: "",
      emergency_contact_name: "",
      emergency_phone: "",
      relation: "",
      attendance_device_id: "",
      holiday_list: "",
      default_shift: "",
      expense_approver: "",
      leave_approver: "",
      shift_request_approver: "",
      ctc: "",
      salary_currency: "AED",
      salary_mode: "",
      employee_advance_account: "",
      payroll_cost_center: "",
      basic_salary: "",
      hra: "",
      ta: "",
      marital_status: "",
      blood_group: "",
      family_background: "",
      health_details: "",
      health_insurance_provider: "",
      passport_number: "",
      passport_date_of_issue: "",
      passport_valid_upto: "",
      passport_place_of_issue: "",
      visa_number: "",
      visa_start_date: "",
      visa_valid_upto: "",
      visa_issuing_department: "",
      labour_card_number: "",
      labour_card_starting_date: "",
      labour_card_valid_upto: "",
      labour_card_issuing_department: "",
      driving_licence_number: "",
      driving_licence_issue_date: "",
      driving_licence_expiry_date: "",
      driving_licence_place_of_issue: "",
      emirates_id: "",
      emirates_id_date_of_issue: "",
      emirates_id_valid_upto: "",
      emirates_id_department_of_issue: "",
      visa_attached: false,
      emirates_id_attached: false,
      labour_card_attached: false,
      passport_attached: false,
      driving_license_attached: false,
      insurance_attached: false,
      bio: "",
      resignation_letter_date: "",
      exit_interview_held_on: "",
      leave_encashed: "",
      relieving_date: "",
      new_workplace: "",
      reason_for_leaving: "",
      feedback: "",
    };
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (value === "CREATE_NEW") {
      if (name === "series") {
        navigate("/naming-series", { state: { returnTo: location.pathname } });
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    const requiredFields = [
      { field: "series", name: "Series", tab: "Overview" },
      { field: "first_name", name: "First Name", tab: "Overview" },
      { field: "gender", name: "Gender", tab: "Overview" },
      { field: "date_of_birth", name: "Date of Birth", tab: "Overview" },
      { field: "status", name: "Status", tab: "Overview" },
      { field: "company", name: "Company", tab: "Overview" },
      { field: "date_of_joining", name: "Date of Joining", tab: "Joining" },
      { field: "confirmation_date", name: "Confirmation Date", tab: "Joining" },
      { field: "notice_days", name: "Notice (days)", tab: "Joining" },
      { field: "contract_end_date", name: "Contract End Date", tab: "Joining" },
      { field: "mobile", name: "Mobile", tab: "Address & Contacts" },
      { field: "personal_email", name: "Personal Email", tab: "Address & Contacts" },
      { field: "company_email", name: "Company Email", tab: "Address & Contacts" },
      { field: "emergency_contact_name", name: "Emergency Contact Name", tab: "Address & Contacts" },
      { field: "emergency_phone", name: "Emergency Phone", tab: "Address & Contacts" },
      { field: "relation", name: "Relation", tab: "Address & Contacts" },
    ];

    for (const req of requiredFields) {
      if (!formData[req.field]) {
        setActiveSection(req.tab);
        alert(`Please fill in the required field: ${req.name}`);
        return;
      }
    }

    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const payload = { ...formData };
      Object.keys(payload).forEach((key) => {
        if (payload[key] === "") {
          payload[key] = null;
        }
      });

      payload.educational_qualifications = eduQualifications;
      payload.previous_work_experience = prevWorkExperience;
      payload.history_in_company = historyInCompany;

      const response = await axios.post(`${API_BASE_URL}/employees/`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Employee saved successfully!");
      if (location.state?.returnUrl) {
        const empName = response.data.first_name
          ? `${response.data.first_name} ${response.data.last_name || ""}`.trim()
          : response.data.name || response.data.employee_name || response.data.id;
        navigate(location.state.returnUrl, { state: { newEmployee: empName } });
      } else {
        navigate("/employee-list");
      }
    } catch (error) {
      console.error("Error saving employee:", error);
      alert("Failed to save employee.");
    }
  };

  const tabs = [
    "Overview",
    "Joining",
    "Address & Contacts",
    "Attendance & Leaves",
    "Salary",
    "Personal Details",
    "Profile",
    "Employee Exit",
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Header (Matching BOM Module Standards) */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => {
                  if (location.state?.returnUrl) {
                    navigate(location.state.returnUrl);
                  } else {
                    navigate("/employee-list");
                  }
                }}
                title="Go Back to Employee List"
              >
                <div className="green-box back-arrow-box">
                  <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {getDoctypeAlias("New")} Employee
              </h1>

              <div className="clp-status-pill pl-status-pill">
                <div className="clp-status-dot pl-status-dot" />
                Not Saved
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              title="Save Employee"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Save
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="pl-body">
          {/* Horizontal Tabs / Stepper Bar (Matching BOM Module) */}
          <div className="clp-stepper-bar">
            {tabs.map((tab, idx) => (
              <div
                key={tab}
                className={`clp-step-item ${activeSection === tab ? "active" : ""}`}
                onClick={() => setActiveSection(tab)}
                role="tab"
                aria-selected={activeSection === tab}
              >
                <div className="clp-step-badge">{String(idx + 1).padStart(2, '0')}</div>
                <div className="clp-step-info">
                  <span className="clp-step-title">{tab}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Unified Form Card Container */}
          <div className="pl-form-container">
            {/* TAB 1: OVERVIEW */}
            {activeSection === "Overview" && (
              <form id="employee-overview-form" onSubmit={handleSubmit}>
                {/* 1. General Details */}
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  {getDoctypeAlias("General")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Series <span className="req">*</span>
                    </label>
                    <select
                      className="pl-select"
                      name="series"
                      value={formData.series}
                      onChange={handleChange}
                      required
                    >
                      <option value="" disabled>Select Series</option>
                      {formData.series && formData.series !== "CREATE_NEW" && !namingSeriesList.includes(formData.series) && (
                        <option value={formData.series}>{formData.series}</option>
                      )}
                      {namingSeriesList.map((s, idx) => (
                        <option key={idx} value={s}>{s}</option>
                      ))}
                      <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>
                        Create a new Naming Series
                      </option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Gender"
                      required={true}
                      options={genders.map((g) => {
                        const val = typeof g === "string" ? g : g.name || g.gender;
                        return { value: val, label: val };
                      })}
                      value={formData.gender}
                      onChange={(val) => setFormData((prev) => ({ ...prev, gender: val }))}
                      placeholder="Select Gender"
                      onCreateNew={() => openSubModal("new-gender")}
                      createNewText={` Create ${getDoctypeAlias("New")} Gender`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      First Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="Enter First Name"
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Date of Birth <span className="req">*</span>
                    </label>
                    <input
                      type="date"
                      className="pl-input"
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Middle Name</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="middle_name"
                      value={formData.middle_name}
                      onChange={handleChange}
                      placeholder="Enter Middle Name"
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Salutation"
                      options={salutations.map((s) => {
                        const val = typeof s === "string" ? s : s.name || s.salutation;
                        return { value: val, label: val };
                      })}
                      value={formData.salutation}
                      onChange={(val) => setFormData((prev) => ({ ...prev, salutation: val }))}
                      placeholder="Select Salutation"
                      onCreateNew={() => openSubModal("new-salutation")}
                      createNewText={`+ Create ${getDoctypeAlias("New")} Salutation`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Last Name</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Enter Last Name"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Status <span className="req">*</span>
                    </label>
                    <select
                      className="pl-select"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      required
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="pl-section-divider" />

                {/* 2. User Details */}
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">02</div>
                  {getDoctypeAlias("User")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="User ID"
                      options={users.map((u) => {
                        const email = typeof u === "string" ? u : u.email || u.username || u.name;
                        return { value: email, label: email };
                      })}
                      value={formData.user_id}
                      onChange={(val) => setFormData((prev) => ({ ...prev, user_id: val }))}
                      placeholder="Select User"
                      onCreateNew={() => navigate("/users/create")}
                      createNewText={`+ Create ${getDoctypeAlias("New")} User`}
                      helpText="System User (login) ID. If set, it will become default for all HR forms."
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                {/* 3. Company Details */}
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">03</div>
                  {getDoctypeAlias("Company")} Details
                </div>
                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Company"
                      required={true}
                      options={companies.map((c) => {
                        const val = typeof c === "string" ? c : c.company_name || c.name || c.company;
                        return { value: val, label: val };
                      })}
                      value={formData.company}
                      onChange={(val) => setFormData((prev) => ({ ...prev, company: val }))}
                      placeholder="Select Company"
                      onCreateNew={() => navigate("/companies/new")}
                      createNewText={` Create ${getDoctypeAlias("New")} Company`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Designation"
                      options={Array.from(
                        new Set([
                          ...designations.map((d) => (typeof d === "string" ? d : d.designation_name || d.name || d.designation)),
                          formData.designation,
                        ].filter(Boolean))
                      ).map((val) => ({ value: val, label: val }))}
                      value={formData.designation}
                      onChange={(val) => setFormData((prev) => ({ ...prev, designation: val }))}
                      placeholder="Select Designation"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Branch</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="branch"
                      value={formData.branch}
                      onChange={handleChange}
                      placeholder="Enter Branch"
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Department"
                      options={departments.map((d) => {
                        const val = typeof d === "string" ? d : d.department_name || d.name || d.department;
                        return { value: val, label: val };
                      })}
                      value={formData.department}
                      onChange={(val) => setFormData((prev) => ({ ...prev, department: val }))}
                      placeholder="Select Department"
                      onCreateNew={() => {
                        sessionStorage.setItem("empFormData", JSON.stringify(formData));
                        navigate("/departments/new", { state: { returnTo: location.pathname } });
                      }}
                      createNewText={`+ Create ${getDoctypeAlias("New")} Department`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Reports to</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="reports_to"
                      value={formData.reports_to}
                      onChange={handleChange}
                      placeholder="Enter Reports To"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Grade</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="grade"
                      value={formData.grade}
                      onChange={handleChange}
                      placeholder="Enter Grade"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Employment Type</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="employment_type"
                      value={formData.employment_type}
                      onChange={handleChange}
                      placeholder="e.g. Full-time, Contract"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* TAB 2: JOINING */}
            {activeSection === "Joining" && (
              <form id="employee-joining-form" onSubmit={handleSubmit}>
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  {getDoctypeAlias("Joining")} Details
                </div>
                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Date of Joining <span className="req">*</span>
                    </label>
                    <input
                      type="date"
                      className="pl-input"
                      name="date_of_joining"
                      value={formData.date_of_joining}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Confirmation Date <span className="req">*</span>
                    </label>
                    <input
                      type="date"
                      className="pl-input"
                      name="confirmation_date"
                      value={formData.confirmation_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Notice (days) <span className="req">*</span>
                    </label>
                    <input
                      type="number"
                      className="pl-input"
                      name="notice_days"
                      value={formData.notice_days}
                      onChange={handleChange}
                      placeholder="Enter Notice in Days"
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Job Applicant</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="job_applicant"
                      value={formData.job_applicant}
                      onChange={handleChange}
                      placeholder="Enter Job Applicant"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Contract End Date <span className="req">*</span>
                    </label>
                    <input
                      type="date"
                      className="pl-input"
                      name="contract_end_date"
                      value={formData.contract_end_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Date Of Retirement</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="date_of_retirement"
                      value={formData.date_of_retirement}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Offer Date</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="offer_date"
                      value={formData.offer_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>
                </div>
              </form>
            )}

            {/* TAB 3: ADDRESS & CONTACTS */}
            {activeSection === "Address & Contacts" && (
              <form id="employee-address-form" onSubmit={handleSubmit}>
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  {getDoctypeAlias("Contact")} Details
                </div>
                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Mobile <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      placeholder="Enter Mobile Number"
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Personal Email <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      className="pl-input"
                      name="personal_email"
                      value={formData.personal_email}
                      onChange={handleChange}
                      placeholder="personal@example.com"
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Prefered Contact Email</label>
                    <select
                      className="pl-select"
                      name="prefered_contact_email"
                      value={formData.prefered_contact_email}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      <option value="Company Email">Company Email</option>
                      <option value="Personal Email">Personal Email</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Personal Mobile Number</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="personal_mobile_number"
                      value={formData.personal_mobile_number}
                      onChange={handleChange}
                      placeholder="Enter Personal Mobile"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Company Email <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      className="pl-input"
                      name="company_email"
                      value={formData.company_email}
                      onChange={handleChange}
                      placeholder="work@company.com"
                      required
                    />
                    <span className="pl-field-help">Provide Email Address registered in company</span>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Reference Mobile Number</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="reference_mobile_number"
                      value={formData.reference_mobile_number}
                      onChange={handleChange}
                      placeholder="Enter Reference Number"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">02</div>
                  Address
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Current Address</label>
                    <textarea
                      className="pl-textarea"
                      name="current_address"
                      value={formData.current_address}
                      onChange={handleChange}
                      placeholder="Enter Current Address"
                      rows={3}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Permanent Address</label>
                    <textarea
                      className="pl-textarea"
                      name="permanent_address"
                      value={formData.permanent_address}
                      onChange={handleChange}
                      placeholder="Enter Permanent Address"
                      rows={3}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Current Address Is</label>
                    <select
                      className="pl-select"
                      name="current_address_is"
                      value={formData.current_address_is}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      <option value="Rented">Rented</option>
                      <option value="Owned">Owned</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Permanent Address Is</label>
                    <select
                      className="pl-select"
                      name="permanent_address_is"
                      value={formData.permanent_address_is}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      <option value="Rented">Rented</option>
                      <option value="Owned">Owned</option>
                    </select>
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">03</div>
                  Emergency Contact
                </div>
                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Emergency Contact Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      name="emergency_contact_name"
                      value={formData.emergency_contact_name}
                      onChange={handleChange}
                      placeholder="Contact Name"
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Emergency Phone <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      name="emergency_phone"
                      value={formData.emergency_phone}
                      onChange={handleChange}
                      placeholder="Emergency Phone Number"
                      required
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Relation <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      name="relation"
                      value={formData.relation}
                      onChange={handleChange}
                      placeholder="e.g. Spouse, Parent, Sibling"
                      required
                    />
                  </div>
                </div>
              </form>
            )}

            {/* TAB 4: ATTENDANCE & LEAVES */}
            {activeSection === "Attendance & Leaves" && (
              <form id="employee-attendance-form" onSubmit={handleSubmit}>
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  {getDoctypeAlias("Attendance")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Attendance Device ID (Biometric/RF tag ID)</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="attendance_device_id"
                      value={formData.attendance_device_id}
                      onChange={handleChange}
                      placeholder="Enter Device ID"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Holiday List</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="holiday_list"
                      value={formData.holiday_list}
                      onChange={handleChange}
                      placeholder="Applicable Holiday List"
                    />
                    <span className="pl-field-help">Applicable Holiday List</span>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Default Shift</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="default_shift"
                      value={formData.default_shift}
                      onChange={handleChange}
                      placeholder="Enter Shift"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">02</div>
                  Approvers
                </div>
                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Expense Approver"
                      options={users.map((u) => {
                        const email = typeof u === "string" ? u : u.email || u.username || u.name;
                        return { value: email, label: email };
                      })}
                      value={formData.expense_approver}
                      onChange={(val) => setFormData((prev) => ({ ...prev, expense_approver: val }))}
                      placeholder="Select Expense Approver"
                      onCreateNew={() => navigate("/users/create")}
                      createNewText={` Create ${getDoctypeAlias("New")} User`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Leave Approver"
                      options={users.map((u) => {
                        const email = typeof u === "string" ? u : u.email || u.username || u.name;
                        return { value: email, label: email };
                      })}
                      value={formData.leave_approver}
                      onChange={(val) => setFormData((prev) => ({ ...prev, leave_approver: val }))}
                      placeholder="Select Leave Approver"
                      onCreateNew={() => navigate("/users/create")}
                      createNewText={` Create ${getDoctypeAlias("New")} User`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Shift Request Approver"
                      options={users.map((u) => {
                        const email = typeof u === "string" ? u : u.email || u.username || u.name;
                        return { value: email, label: email };
                      })}
                      value={formData.shift_request_approver}
                      onChange={(val) => setFormData((prev) => ({ ...prev, shift_request_approver: val }))}
                      placeholder="Select Shift Request Approver"
                      onCreateNew={() => navigate("/users/create")}
                      createNewText={` Create ${getDoctypeAlias("New")} User`}
                    />
                  </div>
                </div>
              </form>
            )}

            {/* TAB 5: SALARY */}
            {activeSection === "Salary" && (
              <form id="employee-salary-form" onSubmit={handleSubmit}>
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  {getDoctypeAlias("Salary")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Cost to Company (CTC)</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="ctc"
                      value={formData.ctc}
                      onChange={handleChange}
                      placeholder="Enter CTC"
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Payroll Cost Center"
                      options={costCenters.map((c) => {
                        const val = typeof c === "string" ? c : c.cost_center_name || c.costCenterName || c.name || c.id;
                        return { value: val, label: val };
                      })}
                      value={formData.payroll_cost_center}
                      onChange={(val) => setFormData((prev) => ({ ...prev, payroll_cost_center: val }))}
                      placeholder="Select Payroll Cost Center"
                      onCreateNew={() => navigate("/cost-centers/new")}
                      createNewText={` Create ${getDoctypeAlias("New")} Cost Center`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Salary Currency"
                      options={currencies.map((c) => {
                        const val = typeof c === "string" ? c : c.name || c.currency_name || c.id;
                        return { value: val, label: val };
                      })}
                      value={formData.salary_currency}
                      onChange={(val) => setFormData((prev) => ({ ...prev, salary_currency: val }))}
                      placeholder="Select Currency"
                      onCreateNew={() => navigate("/currencies/new")}
                      createNewText={` Create ${getDoctypeAlias("New")} Currency`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Basic Salary</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="basic_salary"
                      value={formData.basic_salary}
                      onChange={handleChange}
                      placeholder="Enter Basic Salary"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Salary Mode</label>
                    <select
                      className="pl-select"
                      name="salary_mode"
                      value={formData.salary_mode}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash">Cash</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">HRA</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="hra"
                      value={formData.hra}
                      onChange={handleChange}
                      placeholder="House Rent Allowance"
                    />
                  </div>

                  <div className="pl-field-group">
                    <StatusStyleDropdown
                      label="Employee Advance Account"
                      options={accounts.map((a) => {
                        const val = typeof a === "string" ? a : a.account_name || a.name || a.account_head || a.id;
                        return { value: val, label: val };
                      })}
                      value={formData.employee_advance_account}
                      onChange={(val) => setFormData((prev) => ({ ...prev, employee_advance_account: val }))}
                      placeholder="Select Account"
                      onCreateNew={() => navigate("/accounts/new")}
                      createNewText={` Create ${getDoctypeAlias("New")} Account`}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">TA</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="ta"
                      value={formData.ta}
                      onChange={handleChange}
                      placeholder="Travel Allowance"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* TAB 6: PERSONAL DETAILS */}
            {activeSection === "Personal Details" && (
              <form id="employee-personal-form" onSubmit={handleSubmit}>
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  {getDoctypeAlias("Personal")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Marital Status</label>
                    <select
                      className="pl-select"
                      name="marital_status"
                      value={formData.marital_status}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Blood Group</label>
                    <select
                      className="pl-select"
                      name="blood_group"
                      value={formData.blood_group}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      <option value="A+">A+</option>
                      <option value="O+">O+</option>
                      <option value="B+">B+</option>
                      <option value="AB+">AB+</option>
                      <option value="A-">A-</option>
                      <option value="O-">O-</option>
                      <option value="B-">B-</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Family Background</label>
                    <textarea
                      className="pl-textarea"
                      name="family_background"
                      value={formData.family_background}
                      onChange={handleChange}
                      placeholder="Family background notes..."
                      rows={3}
                    />
                    <span className="pl-field-help">Here you can maintain family details like name and occupation of parent, spouse and children</span>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      {getDoctypeAlias("Health")} Details
                    </label>
                    <textarea
                      className="pl-textarea"
                      name="health_details"
                      value={formData.health_details}
                      onChange={handleChange}
                      placeholder="Health details and concerns..."
                      rows={3}
                    />
                    <span className="pl-field-help">Here you can maintain height, weight, allergies, medical concerns, etc</span>
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">02</div>
                  Health Insurance
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Health Insurance Provider</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="health_insurance_provider"
                      value={formData.health_insurance_provider}
                      onChange={handleChange}
                      placeholder="Insurance Provider"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">03</div>
                  {getDoctypeAlias("Passport")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Passport Number</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="passport_number"
                      value={formData.passport_number}
                      onChange={handleChange}
                      placeholder="Passport Number"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Date of Issue</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="passport_date_of_issue"
                      value={formData.passport_date_of_issue}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Valid Upto</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="passport_valid_upto"
                      value={formData.passport_valid_upto}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Place of Issue</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="passport_place_of_issue"
                      value={formData.passport_place_of_issue}
                      onChange={handleChange}
                      placeholder="Place of Issue"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">04</div>
                  Visa Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Visa Number</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="visa_number"
                      value={formData.visa_number}
                      onChange={handleChange}
                      placeholder="Visa Number"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Visa Start Date</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="visa_start_date"
                      value={formData.visa_start_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Visa Valid Upto</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="visa_valid_upto"
                      value={formData.visa_valid_upto}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Visa Issuing Department</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="visa_issuing_department"
                      value={formData.visa_issuing_department}
                      onChange={handleChange}
                      placeholder="Issuing Authority"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">05</div>
                  Labour Card Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Labour Card Number</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="labour_card_number"
                      value={formData.labour_card_number}
                      onChange={handleChange}
                      placeholder="Labour Card Number"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Labour Card Starting Date</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="labour_card_starting_date"
                      value={formData.labour_card_starting_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Labour Card Valid Upto</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="labour_card_valid_upto"
                      value={formData.labour_card_valid_upto}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Labour Card Issuing Department</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="labour_card_issuing_department"
                      value={formData.labour_card_issuing_department}
                      onChange={handleChange}
                      placeholder="Issuing Department"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">06</div>
                  {getDoctypeAlias("Driving Licence")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Driving Licence Number</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="driving_licence_number"
                      value={formData.driving_licence_number}
                      onChange={handleChange}
                      placeholder="Licence Number"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Driving Licence Issue Date</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="driving_licence_issue_date"
                      value={formData.driving_licence_issue_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Driving Licence Expiry Date</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="driving_licence_expiry_date"
                      value={formData.driving_licence_expiry_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Driving Licence Place Of Issue</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="driving_licence_place_of_issue"
                      value={formData.driving_licence_place_of_issue}
                      onChange={handleChange}
                      placeholder="Place of Issue"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">07</div>
                  {getDoctypeAlias("Emirates ID")} Details
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Emirates ID</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="emirates_id"
                      value={formData.emirates_id}
                      onChange={handleChange}
                      placeholder="Emirates ID Number"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Emirates ID Date Of Issue</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="emirates_id_date_of_issue"
                      value={formData.emirates_id_date_of_issue}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Emirates ID Valid Upto</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="emirates_id_valid_upto"
                      value={formData.emirates_id_valid_upto}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Department Of Issue</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="emirates_id_department_of_issue"
                      value={formData.emirates_id_department_of_issue}
                      onChange={handleChange}
                      placeholder="Department of Issue"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">08</div>
                  Proofs & Attachments Checklist
                </div>
                <div className="pl-grid-2">
                  <div className="pl-col">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--pl-card-border)" }}>
                      <span style={{ fontSize: "12px", color: "var(--pl-text)" }}>Passport Attachment</span>
                      <button
                        type="button"
                        className="pl-btn-attach"
                        onClick={() => document.getElementById("emp-attachment-upload").click()}
                      >
                        Attach
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--pl-card-border)" }}>
                      <span style={{ fontSize: "12px", color: "var(--pl-text)" }}>Visa Attachment</span>
                      <button
                        type="button"
                        className="pl-btn-attach"
                        onClick={() => document.getElementById("emp-attachment-upload").click()}
                      >
                        Attach
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--pl-card-border)" }}>
                      <span style={{ fontSize: "12px", color: "var(--pl-text)" }}>Emirates ID Attachment</span>
                      <button
                        type="button"
                        className="pl-btn-attach"
                        onClick={() => document.getElementById("emp-attachment-upload").click()}
                      >
                        Attach
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--pl-card-border)" }}>
                      <span style={{ fontSize: "12px", color: "var(--pl-text)" }}>Labour Card Attachment</span>
                      <button
                        type="button"
                        className="pl-btn-attach"
                        onClick={() => document.getElementById("emp-attachment-upload").click()}
                      >
                        Attach
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--pl-card-border)" }}>
                      <span style={{ fontSize: "12px", color: "var(--pl-text)" }}>Driving License Attachment</span>
                      <button
                        type="button"
                        className="pl-btn-attach"
                        onClick={() => document.getElementById("emp-attachment-upload").click()}
                      >
                        Attach
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0" }}>
                      <span style={{ fontSize: "12px", color: "var(--pl-text)" }}>Insurance Attachment</span>
                      <button
                        type="button"
                        className="pl-btn-attach"
                        onClick={() => document.getElementById("emp-attachment-upload").click()}
                      >
                        Attach
                      </button>
                    </div>
                  </div>

                  <div className="pl-checkbox-group" style={{ gap: "12px", padding: "8px 0" }}>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        className="pl-checkbox"
                        name="visa_attached"
                        checked={formData.visa_attached}
                        onChange={handleChange}
                      />
                      <span>Visa Attached</span>
                    </label>

                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        className="pl-checkbox"
                        name="emirates_id_attached"
                        checked={formData.emirates_id_attached}
                        onChange={handleChange}
                      />
                      <span>Emirates ID Attached</span>
                    </label>

                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        className="pl-checkbox"
                        name="labour_card_attached"
                        checked={formData.labour_card_attached}
                        onChange={handleChange}
                      />
                      <span>Labour Card Attached</span>
                    </label>

                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        className="pl-checkbox"
                        name="passport_attached"
                        checked={formData.passport_attached}
                        onChange={handleChange}
                      />
                      <span>Passport Attached</span>
                    </label>

                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        className="pl-checkbox"
                        name="driving_license_attached"
                        checked={formData.driving_license_attached}
                        onChange={handleChange}
                      />
                      <span>Driving License Attached</span>
                    </label>

                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        className="pl-checkbox"
                        name="insurance_attached"
                        checked={formData.insurance_attached}
                        onChange={handleChange}
                      />
                      <span>Insurance Attached</span>
                    </label>
                  </div>
                </div>
              </form>
            )}

            {/* TAB 7: PROFILE */}
            {activeSection === "Profile" && (
              <form id="employee-profile-form" onSubmit={handleSubmit}>
                {/* 1. Bio / Cover Letter */}
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  Bio / Cover Letter
                </div>
                <div className="pl-field-group">
                  <textarea
                    className="pl-textarea"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Write a brief bio or cover letter..."
                    rows={5}
                  />
                  <span className="pl-field-help">Short biography for website and other publications.</span>
                </div>

                <div className="pl-section-divider" />

                {/* 2. Educational Qualification */}
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">02</div>
                  Educational Qualification
                </div>
                <div className="pl-table-wrapper">
                  <table className="pl-table">
                    <thead>
                      <tr>
                        <th style={{ width: "36px", textAlign: "center" }}>
                          <input type="checkbox" className="pl-checkbox" />
                        </th>
                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                        <th style={{ width: "30%" }}>School/University</th>
                        <th style={{ width: "26%" }}>Qualification</th>
                        <th style={{ width: "20%" }}>Level</th>
                        <th style={{ width: "16%" }}>Year of Passing</th>
                        <th style={{ width: "42px", textAlign: "center" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {eduQualifications.length === 0 ? (
                        <tr>
                          <td colSpan="7">
                            <div className="pl-empty-table">
                              <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                                No educational qualifications added
                              </span>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        eduQualifications.map((row, index) => (
                          <tr key={index}>
                            <td style={{ textAlign: "center" }}>
                              <input type="checkbox" className="pl-checkbox" />
                            </td>
                            <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                              {index + 1}
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="School or University"
                                value={row.school}
                                onChange={(e) => {
                                  const newRows = [...eduQualifications];
                                  newRows[index].school = e.target.value;
                                  setEduQualifications(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Qualification"
                                value={row.qualification}
                                onChange={(e) => {
                                  const newRows = [...eduQualifications];
                                  newRows[index].qualification = e.target.value;
                                  setEduQualifications(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Level"
                                value={row.level}
                                onChange={(e) => {
                                  const newRows = [...eduQualifications];
                                  newRows[index].level = e.target.value;
                                  setEduQualifications(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Year"
                                value={row.year}
                                onChange={(e) => {
                                  const newRows = [...eduQualifications];
                                  newRows[index].year = e.target.value;
                                  setEduQualifications(newRows);
                                }}
                              />
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <button
                                type="button"
                                className="pl-row-action-btn"
                                onClick={() => setEduQualifications(eduQualifications.filter((_, i) => i !== index))}
                                title="Delete row"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="pl-table-footer">
                  <button
                    type="button"
                    className="pl-btn-secondary"
                    onClick={() => setEduQualifications([...eduQualifications, { school: "", qualification: "", level: "", year: "" }])}
                  >
                    + Add Row
                  </button>
                </div>

                <div className="pl-section-divider" />

                {/* 3. Previous Work Experience */}
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">03</div>
                  Previous Work Experience
                </div>
                <div className="pl-table-wrapper">
                  <table className="pl-table">
                    <thead>
                      <tr>
                        <th style={{ width: "36px", textAlign: "center" }}>
                          <input type="checkbox" className="pl-checkbox" />
                        </th>
                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                        <th style={{ width: "26%" }}>Company</th>
                        <th style={{ width: "24%" }}>Designation</th>
                        <th style={{ width: "18%" }}>Salary</th>
                        <th style={{ width: "26%" }}>Address</th>
                        <th style={{ width: "42px", textAlign: "center" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {prevWorkExperience.length === 0 ? (
                        <tr>
                          <td colSpan="7">
                            <div className="pl-empty-table">
                              <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                                No previous work experience added
                              </span>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        prevWorkExperience.map((row, index) => (
                          <tr key={index}>
                            <td style={{ textAlign: "center" }}>
                              <input type="checkbox" className="pl-checkbox" />
                            </td>
                            <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                              {index + 1}
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Company Name"
                                value={row.company}
                                onChange={(e) => {
                                  const newRows = [...prevWorkExperience];
                                  newRows[index].company = e.target.value;
                                  setPrevWorkExperience(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Designation"
                                value={row.designation}
                                onChange={(e) => {
                                  const newRows = [...prevWorkExperience];
                                  newRows[index].designation = e.target.value;
                                  setPrevWorkExperience(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Salary"
                                value={row.salary}
                                onChange={(e) => {
                                  const newRows = [...prevWorkExperience];
                                  newRows[index].salary = e.target.value;
                                  setPrevWorkExperience(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Address"
                                value={row.address}
                                onChange={(e) => {
                                  const newRows = [...prevWorkExperience];
                                  newRows[index].address = e.target.value;
                                  setPrevWorkExperience(newRows);
                                }}
                              />
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <button
                                type="button"
                                className="pl-row-action-btn"
                                onClick={() => setPrevWorkExperience(prevWorkExperience.filter((_, i) => i !== index))}
                                title="Delete row"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="pl-table-footer">
                  <button
                    type="button"
                    className="pl-btn-secondary"
                    onClick={() => setPrevWorkExperience([...prevWorkExperience, { company: "", designation: "", salary: "", address: "" }])}
                  >
                    + Add Row
                  </button>
                </div>

                <div className="pl-section-divider" />

                {/* 4. History In Company */}
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">04</div>
                  History In Company
                </div>
                <div className="pl-table-wrapper">
                  <table className="pl-table">
                    <thead>
                      <tr>
                        <th style={{ width: "36px", textAlign: "center" }}>
                          <input type="checkbox" className="pl-checkbox" />
                        </th>
                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                        <th style={{ width: "22%" }}>Branch</th>
                        <th style={{ width: "24%" }}>Department</th>
                        <th style={{ width: "22%" }}>Designation</th>
                        <th style={{ width: "14%" }}>From Date</th>
                        <th style={{ width: "14%" }}>To Date</th>
                        <th style={{ width: "42px", textAlign: "center" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {historyInCompany.length === 0 ? (
                        <tr>
                          <td colSpan="8">
                            <div className="pl-empty-table">
                              <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                                No company history records added
                              </span>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        historyInCompany.map((row, index) => (
                          <tr key={index}>
                            <td style={{ textAlign: "center" }}>
                              <input type="checkbox" className="pl-checkbox" />
                            </td>
                            <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                              {index + 1}
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Branch"
                                value={row.branch}
                                onChange={(e) => {
                                  const newRows = [...historyInCompany];
                                  newRows[index].branch = e.target.value;
                                  setHistoryInCompany(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Department"
                                value={row.department}
                                onChange={(e) => {
                                  const newRows = [...historyInCompany];
                                  newRows[index].department = e.target.value;
                                  setHistoryInCompany(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pl-table-input"
                                placeholder="Designation"
                                value={row.designation}
                                onChange={(e) => {
                                  const newRows = [...historyInCompany];
                                  newRows[index].designation = e.target.value;
                                  setHistoryInCompany(newRows);
                                }}
                              />
                            </td>
                            <td>
                              <input
                                type="date"
                                className="pl-table-input"
                                value={row.from_date}
                                onChange={(e) => {
                                  const newRows = [...historyInCompany];
                                  newRows[index].from_date = e.target.value;
                                  setHistoryInCompany(newRows);
                                }}
                                onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                              />
                            </td>
                            <td>
                              <input
                                type="date"
                                className="pl-table-input"
                                value={row.to_date}
                                onChange={(e) => {
                                  const newRows = [...historyInCompany];
                                  newRows[index].to_date = e.target.value;
                                  setHistoryInCompany(newRows);
                                }}
                                onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                              />
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <button
                                type="button"
                                className="pl-row-action-btn"
                                onClick={() => setHistoryInCompany(historyInCompany.filter((_, i) => i !== index))}
                                title="Delete row"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="pl-table-footer">
                  <button
                    type="button"
                    className="pl-btn-secondary"
                    onClick={() => setHistoryInCompany([...historyInCompany, { branch: "", department: "", designation: "", from_date: "", to_date: "" }])}
                  >
                    + Add Row
                  </button>
                </div>
              </form>
            )}

            {/* TAB 8: EMPLOYEE EXIT */}
            {activeSection === "Employee Exit" && (
              <form id="employee-exit-form" onSubmit={handleSubmit}>
                <div className="pl-section-title">
                  <div className="clp-section-number-badge">01</div>
                  {getDoctypeAlias("Exit")} Details
                </div>
                <div className="pl-grid-3">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Resignation Letter Date</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="resignation_letter_date"
                      value={formData.resignation_letter_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Exit Interview Held On</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="exit_interview_held_on"
                      value={formData.exit_interview_held_on}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Leave Encashed?</label>
                    <select
                      className="pl-select"
                      name="leave_encashed"
                      value={formData.leave_encashed}
                      onChange={handleChange}
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Relieving Date</label>
                    <input
                      type="date"
                      className="pl-input"
                      name="relieving_date"
                      value={formData.relieving_date}
                      onChange={handleChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">New Workplace</label>
                    <input
                      type="text"
                      className="pl-input"
                      name="new_workplace"
                      value={formData.new_workplace}
                      onChange={handleChange}
                      placeholder="New Company / Workplace"
                    />
                  </div>
                </div>

                <div className="pl-section-divider" />

                <div className="pl-section-title">
                  <div className="clp-section-number-badge">02</div>
                  Feedback
                </div>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Reason for Leaving</label>
                    <textarea
                      className="pl-textarea"
                      name="reason_for_leaving"
                      value={formData.reason_for_leaving}
                      onChange={handleChange}
                      placeholder="State reason for leaving..."
                      rows={4}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Feedback</label>
                    <textarea
                      className="pl-textarea"
                      name="feedback"
                      value={formData.feedback}
                      onChange={handleChange}
                      placeholder="Employee feedback..."
                      rows={4}
                    />
                  </div>
                </div>
              </form>
            )}
          </div>



          <input
            type="file"
            id="emp-attachment-upload"
            style={{ display: "none" }}
            multiple
            onChange={handlePendingFileUpload}
          />
        </div>
      </div>

      {showAddToDoModal && (
        <AddToDoModal
          isOpen={showAddToDoModal}
          onClose={() => setShowAddToDoModal(false)}
          onAdd={(data) => {
            if (data.assignedTo) {
              setAssignedTo(data.assignedTo);
              setAssignedToName(data.assignedTo.split("@")[0]);
            }
            setShowAddToDoModal(false);
          }}
        />
      )}

      {activeSubModal === "new-gender" && (
        <div
          className="modal-overlay"
          onClick={closeSubModal}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              borderRadius: "8px",
              padding: "20px",
              minWidth: "400px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <NewGenderPage
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newGender) => {
                try {
                  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
                  const res = await axios.get(`${API_BASE_URL}/genders`, {
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  setGenders(res.data || []);
                } catch (e) { }
                setFormData((prev) => ({ ...prev, gender: newGender }));
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}

      {activeSubModal === "new-salutation" && (
        <div
          className="modal-overlay"
          onClick={closeSubModal}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              borderRadius: "8px",
              padding: "20px",
              minWidth: "400px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <AddSalutation
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newSal) => {
                try {
                  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
                  const res = await axios.get(`${API_BASE_URL}/salutations`, {
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  setSalutations(res.data || []);
                } catch (e) { }
                setFormData((prev) => ({ ...prev, salutation: newSal }));
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default CreateEmployee;
