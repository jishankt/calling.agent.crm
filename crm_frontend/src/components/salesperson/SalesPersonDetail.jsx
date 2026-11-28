import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import { Settings, MoreVertical, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import ItemGroupCreate from "../item/ItemGroupCreate";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import RecordSidebar from "../common/RecordSidebar";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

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
    width: 100%;
    max-width: 100vw;
    overflow-x: hidden;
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

  /* Header (Matching Sales Person Form / Create Page Exact Responsive Behavior) */
  .clp-header, .pl-header {
    height: 48px;
    min-height: 48px;
    position: sticky;
    top: 0;
    z-index: 100;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
    transition: height 0.2s ease, padding 0.2s ease;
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

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex-wrap: wrap;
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
    white-space: nowrap;
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: auto !important;
      min-height: 52px !important;
      padding: 10px 14px !important;
      flex-wrap: wrap !important;
      gap: 10px !important;
    }

    .clp-header-left, .pl-header-left {
      gap: 10px !important;
      width: 100% !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex: none !important;
    }

    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      flex-wrap: wrap !important;
      justify-content: flex-end !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
    }

    .clp-title, .pl-title {
      font-size: 14px !important;
      max-width: 160px !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }

    .clp-header-actions, .pl-header-actions {
      width: 100% !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 8px !important;
      flex: none !important;
    }
  }

  @media (max-width: 440px) {
    .clp-header, .pl-header {
      padding: 8px 10px !important;
      gap: 8px !important;
    }

    .clp-header-left, .pl-header-left {
      gap: 8px !important;
    }

    .clp-title-row, .pl-title-row {
      gap: 6px !important;
    }

    .clp-title, .pl-title {
      font-size: 13px !important;
      max-width: 130px !important;
    }

    .clp-status-pill, .pl-status-pill {
      font-size: 9px !important;
      padding: 1.5px 6px !important;
    }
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
  [data-theme="dark"] .uiverse-back-btn .green-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box {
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

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  /* 3D Primary Button (Exact Match) */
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
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 0.7), 0 0 0 0 rgba(5, 5, 5, 0.35), 0 0 0 0 rgba(5, 5, 5, 0.18);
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
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.35), 0 0 0 0 rgba(30, 58, 138, 0.25), 0 0 0 0 rgba(37, 99, 235, 0.15) !important;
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

  /* Form Body & Unified Container */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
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
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .clp-section-card { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 12px; box-shadow: var(--pl-card-shadow); overflow: visible; }
  .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--pl-card-border); }
  .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
  .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 7px; background: #eff6ff; color: #2563eb; font-size: 11.5px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
  html[data-theme="dark"] .clp-section-number-badge, [data-theme="dark"] .clp-section-number-badge { background: rgba(0, 168, 120, 0.15); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
  .clp-section-title { font-size: 14px; font-weight: 700; color: var(--pl-card-title-color, #0f172a); }
  .clp-section-body { padding: 18px 24px; }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 22px 0;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
    width: 100%;
    min-width: 0;
  }

  @media (max-width: 768px) {
    .pl-body {
      padding: 12px 10px 32px !important;
      gap: 12px !important;
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
    }
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px !important;
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-col {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
    }
    .pl-field-group,
    .pl-input,
    .pl-select,
    .status-dropdown-compact-wrap,
    .status-dropdown-trigger {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }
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
  .pl-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

  .pl-checkbox-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
    justify-content: flex-end;
    min-height: 32px;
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

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 12px;
    font-family: 'DM Sans', sans-serif;
  }

  /* Table styling (Matching Sales Person Form / Create Page Responsive Table) */
  .pl-table-wrapper {
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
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
    min-width: 580px;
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
  .pl-table th:last-child {
    border-right: none;
    border-top-right-radius: 7px;
  }
  .pl-table th:first-child {
    border-top-left-radius: 7px;
  }
  .pl-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-td-border);
    border-right: 1px solid var(--pl-td-border);
    color: var(--pl-td-color);
    vertical-align: middle;
    position: relative;
    font-size: 12px;
  }
  .pl-table td:last-child {
    border-right: none;
  }
  .pl-table tr:last-child td {
    border-bottom: none;
  }
  .pl-table tr:last-child td:first-child {
    border-bottom-left-radius: 7px;
  }
  .pl-table tr:last-child td:last-child {
    border-bottom-right-radius: 7px;
  }
  .pl-table tr:hover td {
    background: var(--pl-td-hover);
  }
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
  }
  .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }
  .pl-btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Custom Floating Dropdown */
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
  .status-dropdown-input {
    width: 100%;
    height: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: var(--pl-input-text);
    font-size: 12px;
    font-family: inherit;
    padding: 0;
    margin: 0;
  }
  .status-dropdown-input::placeholder {
    color: var(--pl-text-muted);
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
    margin-top: 0;
    margin-bottom: 4px;
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu {
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  }
  .status-dropdown-list { 
    overflow-y: auto; 
    max-height: 240px;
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
  .status-dropdown-option { 
    padding: 8px 12px !important; 
    min-height: 38px;
    box-sizing: border-box;
    cursor: pointer; 
    color: var(--pl-text, #0f172a); 
    transition: background 0.15s, color 0.15s; 
    background: transparent; 
    text-align: left;
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    border-bottom: 1px solid var(--pl-td-border, #f1f5f9);
  }
  .status-dropdown-option:last-child {
    border-bottom: none;
  }
  .status-dropdown-option:hover { 
    background: var(--pl-td-hover, #f8fafc) !important; 
    color: var(--pl-text, #0f172a) !important;
  }
  .status-dropdown-option.selected { 
    background: #eff6ff !important; 
    color: #2563eb !important; 
  }
  html[data-theme="dark"] .status-dropdown-option,
  [data-theme="dark"] .status-dropdown-option {
    color: #f1f5f9;
    border-color: #1e293b;
  }
  html[data-theme="dark"] .status-dropdown-option:hover,
  [data-theme="dark"] .status-dropdown-option:hover {
    background: #172033 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected {
    background: rgba(59, 130, 246, 0.2) !important;
    color: #60a5fa !important;
  }
  .status-dropdown-option-title {
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.35;
    color: var(--pl-text, #0f172a);
    display: block;
    word-break: break-word;
  }
  .status-dropdown-option.selected .status-dropdown-option-title {
    font-weight: 600;
    color: #2563eb;
  }
  html[data-theme="dark"] .status-dropdown-option-title {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .status-dropdown-option.selected .status-dropdown-option-title {
    color: #60a5fa;
  }
  .status-dropdown-option-sublabel {
    font-size: 11px;
    font-weight: 500;
    color: #64748b;
    line-height: 1.35;
    display: block;
    margin-top: 1px;
    word-break: break-word;
  }
  html[data-theme="dark"] .status-dropdown-option-sublabel {
    color: #94a3b8;
  }
  .status-dropdown-create-btn {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 8px 12px;
    border-top: 1px solid var(--pl-card-border);
    background: var(--pl-bg);
    color: #2563eb;
    font-size: 11.5px;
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
  [data-theme="dark"] .status-dropdown-create-btn {
    color: #60a5fa;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover {
    background: rgba(59, 130, 246, 0.15);
    color: #93c5fd;
  }

  /* 2-Column Page Layout (Main Form + Live Summary Sidebar) */
  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
  }
  .pl-summary-column {
    flex: 0 0 320px;
    min-width: 300px;
    max-width: 320px;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
  }
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column;
      gap: 16px;
      width: 100%;
      max-width: 100%;
      min-width: 0;
    }
    .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      position: static;
    }
    .ls-panel {
      max-height: none !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
  }

  /* ===== ACCORDION LIVE SUMMARY (Exact Match with ShippingRuleDetail) ===== */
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
  .ls-record-body .record-sidebar-root,
  .ls-record-body > div {
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  .ls-record-body .record-sidebar-row {
    padding: 9px 0 !important;
  }

  /* Dark Mode Live Summary overrides */
  html[data-theme="dark"] .ls-panel {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }
  html[data-theme="dark"] .ls-panel-head {
    border-color: #1e293b;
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
  [data-theme="dark"] .ls-row-icon svg {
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
    background: #0b0e17;
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-k {
    color: #94a3b8;
  }
  html[data-theme="dark"] .ls-v {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .ls-record-wrap {
    background: #111726;
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-record-heading {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row,
  [data-theme="dark"] .ls-record-body .record-sidebar-row {
    border-bottom-color: #1e293b !important;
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
`;

function StatusStyleDropdown({
  label,
  value,
  options = [],
  placeholder = "Select...",
  onChange,
  onCreateNew,
  createNewText,
  disabled = false,
  required = false,
}) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropUp, setDropUp] = useState(false);
  const ref = useRef(null);
  const inputRef = useRef(null);

  const selectedOption = options.find((o) => String(o.value) === String(value));
  const selectedLabel = selectedOption ? (selectedOption.label || selectedOption.value) : "";

  useEffect(() => {
    if (!open) {
      setSearchTerm(selectedLabel || "");
    }
  }, [value, selectedLabel, open]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const calculateDropUp = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < 260 && rect.top > 260) {
        setDropUp(true);
      } else {
        setDropUp(false);
      }
    }
  };

  const handleFocus = () => {
    if (disabled) return;
    calculateDropUp();
    setOpen(true);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.select();
      }
    }, 10);
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (!open) {
      calculateDropUp();
      setOpen(true);
    }
    if (val === "") {
      onChange("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      if (!open) {
        calculateDropUp();
        setOpen(true);
      }
    } else if (e.key === "Enter") {
      if (open && filteredOptions.length > 0) {
        e.preventDefault();
        const first = filteredOptions[0];
        onChange(first.value);
        setSearchTerm(first.label || first.value || "");
        setOpen(false);
        if (inputRef.current) inputRef.current.blur();
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      setSearchTerm(selectedLabel || "");
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("");
    setSearchTerm("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const filteredOptions = options.filter((opt) => {
    const s = (searchTerm || "").trim().toLowerCase();
    if (!s) return true;
    if (selectedLabel && s === selectedLabel.trim().toLowerCase()) return true;
    return (
      String(opt.label || "").toLowerCase().includes(s) ||
      String(opt.value || "").toLowerCase().includes(s) ||
      String(opt.sublabel || "").toLowerCase().includes(s)
    );
  });

  return (
    <div
      className="pl-field-group"
      ref={ref}
      style={{ position: "relative", width: "100%", zIndex: open ? 100 : 1 }}
    >
      {label && (
        <label className="pl-field-label">
          {label} {required && <span className="req">*</span>}
        </label>
      )}

      <div
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
        style={{ opacity: disabled ? 0.6 : 1, cursor: disabled ? "not-allowed" : "text" }}
        onClick={() => {
          if (!disabled && inputRef.current && document.activeElement !== inputRef.current) {
            inputRef.current.focus();
          }
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className="status-dropdown-input"
          placeholder={placeholder}
          value={searchTerm}
          disabled={disabled}
          autoComplete="off"
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          style={{ cursor: disabled ? "not-allowed" : "text" }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
          {Boolean(value) && !disabled && (
            <span
              onClick={handleClear}
              style={{
                cursor: "pointer",
                color: "var(--pl-text-muted)",
                fontSize: "16px",
                lineHeight: 1,
                padding: "1px 4px",
                borderRadius: "4px",
              }}
              title="Clear"
            >
              ×
            </span>
          )}
          <span
            onClick={(e) => {
              e.stopPropagation();
              if (!disabled) {
                if (open) {
                  setOpen(false);
                } else {
                  calculateDropUp();
                  setOpen(true);
                  if (inputRef.current) inputRef.current.focus();
                }
              }
            }}
            style={{ display: "inline-flex", alignItems: "center", cursor: "pointer", padding: "2px" }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{
                color: "var(--pl-text-muted)",
                transform: open ? "rotate(180deg)" : "none",
                transition: "transform 0.15s ease",
              }}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </div>
      </div>

      {open && !disabled && (
        <div className={`status-dropdown-menu ${dropUp ? "drop-up" : ""}`}>
          <div className="status-dropdown-list">
            {filteredOptions.length === 0 ? (
              <div style={{ padding: "12px 14px", fontSize: "12px", color: "var(--pl-text-muted)", textAlign: "center" }}>
                No options found
              </div>
            ) : (
              filteredOptions.map((opt, i) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <div
                    key={opt.value ? `${opt.value}-${i}` : i}
                    className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onChange(opt.value);
                      setSearchTerm(opt.label || opt.value || "");
                      setOpen(false);
                    }}
                  >
                    <span className="status-dropdown-option-title">{opt.label}</span>
                    {opt.sublabel && (
                      <span className="status-dropdown-option-sublabel">{opt.sublabel}</span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {onCreateNew && (
            <div
              className="status-dropdown-create-btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                onCreateNew();
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>{createNewText || "+ Create New"}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const SalesPersonDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [formData, setFormData] = useState({
    sales_person_name: "",
    employee_id: "",
    parent_sales_person_name: "",
    cost_centre: "",
    commission_rate: 0,
    is_group: false,
    enabled: true,
    user_id: "",
    targets: [],
    monthly_targets: [],
    quarterly_targets: [],
    custom_fields: {},
  });

  const [initialForm, setInitialForm] = useState(null);
  const [rawRecord, setRawRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const [costCenters, setCostCenters] = useState([]);
  const [users, setUsers] = useState([]);
  const [salesPersons, setSalesPersons] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [itemGroups, setItemGroups] = useState([]);
  const [showItemGroupModal, setShowItemGroupModal] = useState(false);
  const [fiscalYears, setFiscalYears] = useState([]);

  const [assignedTo, setAssignedTo] = useState("");
  const [selectedTargetIndices, setSelectedTargetIndices] = useState(new Set());

  // Accordion state matching ShippingRuleDetail: General Details open by default, all can be opened
  const [openSections, setOpenSections] = useState({
    general: true,
    targets: true,
    accounting: false,
  });

  const toggleSection = (sec) => {
    setOpenSections((prev) => ({
      ...prev,
      [sec]: !prev[sec],
    }));
  };

  const salesPersonCustom = useDocTypeCustomization("Sales Person", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
  });

  const handleOpenCustomize = () => {
    const formEl = document.getElementById("sales-person-details-container");
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData((prev) => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value,
      },
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = salesPersonCustom?.getSectionCustomFields(sectionKey) || [];
    if (!fields.length) return null;
    return (
      <div className="pl-grid-2" style={{ marginTop: 14 }}>
        {fields.map((cf) => (
          <div
            key={cf.fieldname}
            className="pl-field-group"
            data-fieldname={cf.fieldname}
            data-fieldtype={cf.fieldtype || "Data"}
            data-original-label={cf.label || cf.fieldname}
          >
            <DynamicCustomField
              field={cf}
              value={formData.custom_fields?.[cf.fieldname]}
              onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
              disabled={Boolean(cf.read_only)}
              className="pl-field-group"
              labelClassName="pl-field-label"
              inputClassName="pl-input"
            />
          </div>
        ))}
      </div>
    );
  };

  const fetchItemGroups = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(`${API_BASE_URL}/items/groups/?limit=500`, config);
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setItemGroups(data.map((g) => g.name || g.item_group_name));
    } catch (err) {
      console.error("ItemGroup Error", err);
    }
  };

  const fetchFiscalYears = async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(`${API_BASE_URL}/fiscal-years/`, config);
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setFiscalYears(data.map((fy) => fy.year_name || fy.name));
    } catch (err) {
      console.error("FiscalYear Error", err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [ccRes, usersRes, spRes, empRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/cost-centers`, config).catch((err) => { console.error("CC Error", err); return { data: [] }; }),
          axios.get(`${API_BASE_URL}/users`, config).catch((err) => { console.error("User Error", err); return { data: [] }; }),
          axios.get(`${API_BASE_URL}/sales-persons/`, config).catch((err) => { console.error("SP Error", err); return { data: [] }; }),
          axios.get(`${API_BASE_URL}/employees/`, config).catch((err) => { console.error("Emp Error", err); return { data: [] }; }),
        ]);

        setCostCenters(Array.isArray(ccRes.data) ? ccRes.data : ccRes.data?.data || []);
        const uList = Array.isArray(usersRes.data) ? usersRes.data : usersRes.data?.users || usersRes.data?.data || [];
        setUsers(uList);
        const spList = Array.isArray(spRes.data) ? spRes.data : spRes.data?.data || [];
        setSalesPersons(spList);
        const empList = Array.isArray(empRes.data) ? empRes.data : empRes.data?.data || [];
        setEmployees(empList);

        if (id) {
          const detailRes = await axios.get(`${API_BASE_URL}/sales-persons/${id}`, config);
          const spData = detailRes.data;
          setRawRecord(spData);
          setAssignedTo(spData.assigned_to || spData.owner || "");

          const loaded = {
            sales_person_name: spData.sales_person_name || "",
            employee_id: location.state?.newEmployee || spData.employee_id || "",
            parent_sales_person_name: location.state?.newSalesPerson || spData.parent_sales_person_name || "",
            cost_centre: location.state?.newCostCenter || spData.cost_centre || "",
            commission_rate: spData.commission_rate ?? 0,
            is_group: Boolean(spData.is_group),
            enabled: spData.enabled !== undefined ? Boolean(spData.enabled) : true,
            user_id: location.state?.newUser || spData.user_id || "",
            targets: Array.isArray(spData.targets) ? spData.targets : [],
            monthly_targets: Array.isArray(spData.monthly_targets) ? spData.monthly_targets : [],
            quarterly_targets: Array.isArray(spData.quarterly_targets) ? spData.quarterly_targets : [],
            custom_fields: spData.custom_fields || {},
          };

          setFormData(loaded);
          setInitialForm(JSON.parse(JSON.stringify(loaded)));
        } else {
          setInitialForm(JSON.parse(JSON.stringify(formData)));
        }
      } catch (err) {
        console.error("Error fetching form data:", err);
        setError("Failed to load Sales Person details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    fetchItemGroups();
    fetchFiscalYears();
  }, [id]);

  // Click outside listener for More Actions menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleTableChange = (table, idx, field, val) => {
    setFormData((prev) => {
      const updated = [...(prev[table] || [])];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, [table]: updated };
    });
  };

  const addRow = (table, defaultRow) => {
    setFormData((prev) => ({
      ...prev,
      [table]: [...(prev[table] || []), defaultRow],
    }));
  };

  const removeRow = (table, idx) => {
    setFormData((prev) => ({
      ...prev,
      [table]: (prev[table] || []).filter((_, i) => i !== idx),
    }));
    setSelectedTargetIndices((prev) => {
      const next = new Set();
      prev.forEach((i) => {
        if (i < idx) next.add(i);
        else if (i > idx) next.add(i - 1);
      });
      return next;
    });
  };

  const handleToggleSelectAllTargets = () => {
    if (selectedTargetIndices.size === (formData.targets || []).length) {
      setSelectedTargetIndices(new Set());
    } else {
      setSelectedTargetIndices(new Set((formData.targets || []).map((_, i) => i)));
    }
  };

  const handleToggleSelectTarget = (idx) => {
    setSelectedTargetIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleDeleteSelectedTargets = () => {
    if (selectedTargetIndices.size === 0) return;
    if (window.confirm(`Delete ${selectedTargetIndices.size} selected target(s)?`)) {
      setFormData((prev) => ({
        ...prev,
        targets: (prev.targets || []).filter((_, i) => !selectedTargetIndices.has(i)),
      }));
      setSelectedTargetIndices(new Set());
    }
  };

  const checkHasChanges = useCallback(() => {
    if (!initialForm) return false;
    if (String(formData.sales_person_name || "").trim() !== String(initialForm.sales_person_name || "").trim()) return true;
    if (String(formData.employee_id || "") !== String(initialForm.employee_id || "")) return true;
    if (String(formData.parent_sales_person_name || "") !== String(initialForm.parent_sales_person_name || "")) return true;
    if (String(formData.cost_centre || "") !== String(initialForm.cost_centre || "")) return true;
    if (Number(formData.commission_rate || 0) !== Number(initialForm.commission_rate || 0)) return true;
    if (Boolean(formData.is_group) !== Boolean(initialForm.is_group)) return true;
    if (Boolean(formData.enabled) !== Boolean(initialForm.enabled)) return true;
    if (String(formData.user_id || "") !== String(initialForm.user_id || "")) return true;
    if (JSON.stringify(formData.targets || []) !== JSON.stringify(initialForm.targets || [])) return true;
    if (JSON.stringify(formData.custom_fields || {}) !== JSON.stringify(initialForm.custom_fields || {})) return true;
    return false;
  }, [formData, initialForm]);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (id) {
      const hasChanges = checkHasChanges();
      if (!hasChanges) {
        alert("No changes to save.");
        return;
      }
      const confirmSave = window.confirm("save changes?");
      if (!confirmSave) return;
    }

    if (!formData.sales_person_name || !formData.sales_person_name.trim()) {
      alert("Please enter Sales Person Name.");
      return;
    }

    setSaving(true);
    try {
      const payload = { ...formData };
      if (!payload.parent_sales_person_name) payload.parent_sales_person_name = null;
      else payload.parent_sales_person_name = String(payload.parent_sales_person_name);

      if (!payload.user_id) payload.user_id = null;
      else payload.user_id = String(payload.user_id);

      if (!payload.employee_id) payload.employee_id = null;
      else payload.employee_id = String(payload.employee_id);

      if (!payload.cost_centre) payload.cost_centre = null;
      else payload.cost_centre = String(payload.cost_centre);

      payload.monthly_targets = (payload.monthly_targets || []).map((t) => {
        const target = { ...t };
        if (target.from_date === "") target.from_date = null;
        return target;
      });

      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (id) {
        await axios.put(`${API_BASE_URL}/sales-persons/${id}`, payload, config);
        alert("Sales Person updated successfully!");
      } else {
        await axios.post(`${API_BASE_URL}/sales-persons/`, payload, config);
        alert("Sales Person created successfully!");
      }
      navigate("/salesperson");
    } catch (err) {
      console.error(err);
      let msg = "Error saving Sales Person. Check the console.";
      if (err.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          msg = err.response.data.detail.map((d) => `${d.loc.join('.')}: ${d.msg}`).join('\n');
        } else {
          msg = err.response.data.detail;
        }
      }
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return "—";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "—";
    }
  };

  const onBack = () => navigate("/salesperson");

  const ownerOptions = useMemo(() => {
    return users.map((u) => ({
      email: u.email || u.username || String(u.id || ""),
      name: u.full_name || u.first_name || u.username || u.name || String(u.id || ""),
    }));
  }, [users]);

  const selectedEmployeeName = useMemo(() => {
    if (!formData.employee_id) return "None";
    const emp = employees.find((e) => String(e.id || e.employee_id) === String(formData.employee_id));
    return emp ? (emp.employee_name || `${emp.first_name || ''} ${emp.last_name || ''}`.trim() || emp.name) : formData.employee_id;
  }, [formData.employee_id, employees]);

  const totalTargetQty = useMemo(() => {
    return (formData.targets || []).reduce((sum, t) => sum + Number(t.target_qty || 0), 0);
  }, [formData.targets]);

  const totalTargetAmount = useMemo(() => {
    return (formData.targets || []).reduce((sum, t) => sum + Number(t.target_amount || 0), 0);
  }, [formData.targets]);

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell" style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ color: "#94a3b8", display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 18,
                height: 18,
                border: "2px solid #cbd5e1",
                borderTopColor: "#2563eb",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <span style={{ fontSize: 13, fontWeight: 500 }}>Loading Sales Person...</span>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell">
          <div className="pl-body" style={{ alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
            <div style={{ textAlign: "center", padding: "30px" }}>
              <div style={{ color: "#ef4444", fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                {error}
              </div>
              <button
                type="button"
                className="uiverse-back-btn"
                style={{ margin: "0 auto", width: "110px", paddingRight: "14px" }}
                onClick={onBack}
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
      <div className="pl-form-shell" id="sales-person-details-container">
        {/* Header with Go Back, Title, Status Pill, More Menu, and 3D Save Button */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={onBack}
              title="Go Back"
            >
              <div className="green-box">
                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row pl-title-row">
              <h1 className="clp-title pl-title">
                {formData.sales_person_name || "New Sales Person"}
              </h1>

              <div className="clp-status-pill pl-status-pill">
                <div className={`clp-status-dot ${formData.enabled ? "" : "disabled"}`} />
                {formData.enabled ? "Enabled" : "Disabled"}
              </div>

              <div className="clp-status-pill pl-status-pill" style={{ marginLeft: "-2px" }}>
                <div className={`clp-status-dot ${formData.is_group ? "" : "disabled"}`} />
                {formData.is_group ? "Group" : "Leaf"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {/* More Menu Dropdown for Customize Form */}
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="pl-btn-secondary"
                style={{ padding: "0 6px", height: "27px", width: "27px" }}
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                title="More Actions"
              >
                <MoreVertical size={14} />
              </button>
              {isMoreMenuOpen && (
                <div
                  className="status-dropdown-menu"
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    left: "auto",
                    minWidth: "150px",
                    zIndex: 1000,
                  }}
                >
                  <div
                    className="status-dropdown-option"
                    style={{ padding: "8px 12px", minHeight: "auto" }}
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      handleOpenCustomize();
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Settings size={13} />
                      <span style={{ fontSize: "12px", fontWeight: 500 }}>Customize Form</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3D Primary Save Button */}
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={saving}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {saving ? "Saving..." : (id ? "Save Changes" : "Save")}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="pl-body">
          {/* 2-Column Page Layout (Main Form + Live Summary Sidebar - matching ShippingRuleDetail) */}
          <div className="pl-layout">
            {/* Main Editable Form Column */}
            <div className="pl-main-column">
              <div className="clp-section-stack">
                {/* SECTION 1: Sales Person Details */}
                {!salesPersonCustom?.isSectionHidden('sales_person_details') && (
                  <div className="clp-section-card" data-section="sales_person_details">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <span className="clp-section-number-badge">01</span>
                        <span className="clp-section-title">
                          {salesPersonCustom?.getSectionProperty('sales_person_details', { label: 'Sales Person Details' })?.label || 'Sales Person Details'}
                        </span>
                      </div>
                    </div>
                    <div className="clp-section-body">

                    <div className="pl-grid-2">
                      {/* Left Column */}
                      <div className="pl-col">
                        {!salesPersonCustom?.isFieldHidden('sales_person_name') && (
                          <div
                            className="pl-field-group"
                            data-fieldname="sales_person_name"
                            data-fieldtype="Data"
                            data-original-label="Sales Person Name"
                            data-required="true"
                          >
                            <label className="pl-field-label">
                              {salesPersonCustom?.getFieldProperty('sales_person_name', { label: 'Sales Person Name' })?.label || 'Sales Person Name'}{" "}
                              {salesPersonCustom?.isFieldRequired('sales_person_name', true) && <span className="req">*</span>}
                            </label>
                            <input
                              type="text"
                              name="sales_person_name"
                              className="pl-input"
                              placeholder="e.g. John Doe"
                              value={formData.sales_person_name}
                              onChange={handleChange}
                              required={salesPersonCustom?.isFieldRequired('sales_person_name', true)}
                              disabled={salesPersonCustom?.isFieldReadOnly('sales_person_name')}
                            />
                          </div>
                        )}

                        {!salesPersonCustom?.isFieldHidden('employee_id') && (
                          <div
                            data-fieldname="employee_id"
                            data-fieldtype="Link"
                            data-original-label="Employee"
                          >
                            <StatusStyleDropdown
                              label={salesPersonCustom?.getFieldProperty('employee_id', { label: 'Employee' })?.label || 'Employee'}
                              required={Boolean(salesPersonCustom?.isFieldRequired('employee_id', false))}
                              value={formData.employee_id}
                              placeholder="Select Employee..."
                              options={employees.map((e) => ({
                                value: e.id || e.employee_id,
                                label: e.employee_name || (e.first_name ? `${e.first_name || ''} ${e.last_name || ''}`.trim() : (e.name || e.id || e.employee_id)),
                                sublabel: e.id ? `ID: ${e.id}` : null,
                              }))}
                              onChange={(val) => setFormData((prev) => ({ ...prev, employee_id: val }))}
                              onCreateNew={() => navigate("/employee-create", { state: { returnUrl: location.pathname } })}
                              createNewText={`Create New ${getDoctypeAlias('Employee')}`}
                              disabled={salesPersonCustom?.isFieldReadOnly('employee_id')}
                            />
                          </div>
                        )}

                        {!salesPersonCustom?.isFieldHidden('parent_sales_person_name') && (
                          <div
                            data-fieldname="parent_sales_person_name"
                            data-fieldtype="Link"
                            data-original-label="Parent Sales Person"
                          >
                            <StatusStyleDropdown
                              label={salesPersonCustom?.getFieldProperty('parent_sales_person_name', { label: 'Parent Sales Person' })?.label || 'Parent Sales Person'}
                              required={Boolean(salesPersonCustom?.isFieldRequired('parent_sales_person_name', false))}
                              value={formData.parent_sales_person_name}
                              placeholder="Select Parent Sales Person (Optional)..."
                              options={salesPersons.filter((sp) => sp.is_group).map((sp) => ({
                                value: sp.sales_person_name,
                                label: sp.sales_person_name,
                                sublabel: sp.id ? `Database ID: ${sp.id}` : null,
                              }))}
                              onChange={(val) => setFormData((prev) => ({ ...prev, parent_sales_person_name: val }))}
                              onCreateNew={() => navigate("/salesperson/new", { state: { returnUrl: location.pathname } })}
                              createNewText={`Create New ${getDoctypeAlias('Sales Person')}`}
                              disabled={salesPersonCustom?.isFieldReadOnly('parent_sales_person_name')}
                            />
                          </div>
                        )}

                        {!salesPersonCustom?.isFieldHidden('is_group') && (
                          <div
                            className="pl-field-group"
                            data-fieldname="is_group"
                            data-fieldtype="Check"
                            data-original-label="Is Group"
                          >
                            <div className="pl-checkbox-group" style={{ marginTop: "6px" }}>
                              <label className="pl-checkbox-label">
                                <input
                                  type="checkbox"
                                  className="pl-checkbox"
                                  name="is_group"
                                  id="is_group"
                                  checked={formData.is_group}
                                  onChange={handleChange}
                                  disabled={salesPersonCustom?.isFieldReadOnly('is_group')}
                                />
                                <span>{salesPersonCustom?.getFieldProperty('is_group', { label: 'Is Group' })?.label || 'Is Group'}</span>
                              </label>
                              <span style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginLeft: "22px", display: "block", wordBreak: "break-word" }}>
                                Flag if this sales person represents a group node housing sub-representatives.
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right Column */}
                      <div className="pl-col">
                        {!salesPersonCustom?.isFieldHidden('cost_centre') && (
                          <div
                            data-fieldname="cost_centre"
                            data-fieldtype="Link"
                            data-original-label="Cost Centre"
                          >
                            <StatusStyleDropdown
                              label={salesPersonCustom?.getFieldProperty('cost_centre', { label: 'Cost Centre' })?.label || 'Cost Centre'}
                              required={Boolean(salesPersonCustom?.isFieldRequired('cost_centre', false))}
                              value={formData.cost_centre}
                              placeholder="Select Cost Centre..."
                              options={costCenters.map((cc) => ({
                                value: cc.cost_center_name,
                                label: cc.cost_center_name,
                                sublabel: cc.cost_center_number ? `No: ${cc.cost_center_number}` : null,
                              }))}
                              onChange={(val) => setFormData((prev) => ({ ...prev, cost_centre: val }))}
                              onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: location.pathname } })}
                              createNewText={`Create New ${getDoctypeAlias('Cost Center')}`}
                              disabled={salesPersonCustom?.isFieldReadOnly('cost_centre')}
                            />
                          </div>
                        )}

                        {!salesPersonCustom?.isFieldHidden('commission_rate') && (
                          <div
                            className="pl-field-group"
                            data-fieldname="commission_rate"
                            data-fieldtype="Float"
                            data-original-label="Commission Rate"
                          >
                            <label className="pl-field-label">
                              {salesPersonCustom?.getFieldProperty('commission_rate', { label: 'Commission Rate (%)' })?.label || 'Commission Rate (%)'}{" "}
                              {salesPersonCustom?.isFieldRequired('commission_rate', false) && <span className="req">*</span>}
                            </label>
                            <input
                              type="number"
                              name="commission_rate"
                              step="0.01"
                              min="0"
                              max="100"
                              className="pl-input"
                              placeholder="0.00"
                              value={formData.commission_rate}
                              onChange={handleChange}
                              required={salesPersonCustom?.isFieldRequired('commission_rate', false)}
                              disabled={salesPersonCustom?.isFieldReadOnly('commission_rate')}
                            />
                          </div>
                        )}

                        {!salesPersonCustom?.isFieldHidden('user_id') && (
                          <div
                            data-fieldname="user_id"
                            data-fieldtype="Link"
                            data-original-label="User"
                          >
                            <StatusStyleDropdown
                              label={salesPersonCustom?.getFieldProperty('user_id', { label: 'User' })?.label || 'User'}
                              required={Boolean(salesPersonCustom?.isFieldRequired('user_id', false))}
                              value={formData.user_id}
                              placeholder="Select Linked User..."
                              options={users.map((u) => ({
                                value: u.id || u.user_id,
                                label: u.full_name || u.first_name || u.username || u.name || u.email || String(u.id || u.user_id),
                                sublabel: u.email || null,
                              }))}
                              onChange={(val) => setFormData((prev) => ({ ...prev, user_id: val }))}
                              onCreateNew={() => navigate("/users/create", { state: { returnUrl: location.pathname } })}
                              createNewText={`Create New ${getDoctypeAlias('User')}`}
                              disabled={salesPersonCustom?.isFieldReadOnly('user_id')}
                            />
                          </div>
                        )}

                        {!salesPersonCustom?.isFieldHidden('enabled') && (
                          <div
                            className="pl-field-group"
                            data-fieldname="enabled"
                            data-fieldtype="Check"
                            data-original-label="Enabled"
                          >
                            <div className="pl-checkbox-group" style={{ marginTop: "6px" }}>
                              <label className="pl-checkbox-label">
                                <input
                                  type="checkbox"
                                  className="pl-checkbox"
                                  name="enabled"
                                  id="enabled"
                                  checked={formData.enabled}
                                  onChange={handleChange}
                                  disabled={salesPersonCustom?.isFieldReadOnly('enabled')}
                                />
                                <span>{salesPersonCustom?.getFieldProperty('enabled', { label: 'Enabled' })?.label || 'Enabled'}</span>
                              </label>
                              <span style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginLeft: "22px", display: "block", wordBreak: "break-word" }}>
                                Active sales personnel eligible for target assignments and commission credits.
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {renderCustomFieldsForSection('sales_person_details')}
                    </div>
                  </div>
                )}

                {/* SECTION 2: Sales Person Targets */}
                {!salesPersonCustom?.isSectionHidden('sales_person_targets') && (
                  <div className="clp-section-card" data-section="sales_person_targets" data-fieldname="targets">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <span className="clp-section-number-badge">02</span>
                        <span className="clp-section-title">
                          {salesPersonCustom?.getSectionProperty('sales_person_targets', { label: 'Sales Person Targets' })?.label || 'Sales Person Targets'}
                        </span>
                      </div>
                    </div>
                    <div className="clp-section-body">

                    <div className="pl-table-wrapper">
                      <table className="pl-table">
                        <thead>
                          <tr>
                            <th style={{ width: '40px', textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                className="pl-checkbox"
                                checked={formData.targets.length > 0 && selectedTargetIndices.size === formData.targets.length}
                                onChange={handleToggleSelectAllTargets}
                              />
                            </th>
                            <th style={{ width: '45px', textAlign: 'center' }}>No.</th>
                            <th style={{ width: '26%' }}>Item Group</th>
                            <th style={{ width: '20%' }}>Fiscal Year</th>
                            <th style={{ width: '15%' }}>Target Qty</th>
                            <th style={{ width: '18%' }}>Target Amount</th>
                            <th style={{ width: '15%' }}>Distribution</th>
                            <th style={{ width: '40px', textAlign: 'center' }}>✕</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formData.targets.length === 0 ? (
                            <tr>
                              <td colSpan="8">
                                <div className="pl-empty-table">
                                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                                    <rect x="3" y="3" width="18" height="18" rx="2" />
                                    <line x1="3" y1="9" x2="21" y2="9" />
                                    <line x1="3" y1="15" x2="21" y2="15" />
                                    <line x1="9" y1="21" x2="9" y2="9" />
                                  </svg>
                                  <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '8px' }}>
                                    No Targets Added Yet
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            formData.targets.map((row, idx) => (
                              <tr key={idx}>
                                <td style={{ textAlign: 'center' }}>
                                  <input
                                    type="checkbox"
                                    className="pl-checkbox"
                                    checked={selectedTargetIndices.has(idx)}
                                    onChange={() => handleToggleSelectTarget(idx)}
                                  />
                                </td>
                                <td style={{ textAlign: 'center', color: 'var(--pl-text-muted)' }}>
                                  {idx + 1}
                                </td>
                                <td>
                                  <select
                                    className="pl-table-input"
                                    value={row.item_group || ""}
                                    onChange={(e) => {
                                      if (e.target.value === "__create_new__") {
                                        setShowItemGroupModal(true);
                                      } else {
                                        handleTableChange("targets", idx, "item_group", e.target.value);
                                      }
                                    }}
                                  >
                                    <option value="">Select Item Group...</option>
                                    {itemGroups.map((g) => (
                                      <option key={g} value={g}>{g}</option>
                                    ))}
                                    <option value="__create_new__" style={{ fontWeight: "bold", color: "#2563eb" }}>
                                      + Create New Item Group
                                    </option>
                                  </select>
                                </td>
                                <td>
                                  <select
                                    className="pl-table-input"
                                    value={row.fiscal_year || ""}
                                    onChange={(e) => {
                                      if (e.target.value === "__create_new__") {
                                        navigate("/fiscal-year/new", { state: { returnUrl: location.pathname } });
                                      } else {
                                        handleTableChange("targets", idx, "fiscal_year", e.target.value);
                                      }
                                    }}
                                  >
                                    <option value="">Select Fiscal Year...</option>
                                    {fiscalYears.map((fy) => (
                                      <option key={fy} value={fy}>{fy}</option>
                                    ))}
                                    <option value="__create_new__" style={{ fontWeight: "bold", color: "#2563eb" }}>
                                      + Create New Fiscal Year
                                    </option>
                                  </select>
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    className="pl-table-input"
                                    placeholder="0"
                                    value={row.target_qty ?? ""}
                                    onChange={(e) =>
                                      handleTableChange("targets", idx, "target_qty", e.target.value === "" ? "" : Number(e.target.value))
                                    }
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    className="pl-table-input"
                                    placeholder="0.00"
                                    step="0.01"
                                    value={row.target_amount ?? ""}
                                    onChange={(e) =>
                                      handleTableChange("targets", idx, "target_amount", e.target.value === "" ? "" : Number(e.target.value))
                                    }
                                  />
                                </td>
                                <td>
                                  <select
                                    className="pl-table-input"
                                    value={row.target_distribution || "Monthly"}
                                    onChange={(e) => handleTableChange("targets", idx, "target_distribution", e.target.value)}
                                  >
                                    <option value="Monthly">Monthly</option>
                                    <option value="Quarterly">Quarterly</option>
                                    <option value="Yearly">Yearly</option>
                                  </select>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    title="Remove Target"
                                    onClick={() => removeRow("targets", idx)}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      color: "#ef4444",
                                      cursor: "pointer",
                                      padding: "4px 6px",
                                      borderRadius: "4px",
                                      fontSize: "13px",
                                    }}
                                  >
                                    ✕
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Table Action Footer */}
                    <div className="pl-table-footer">
                      <button
                        type="button"
                        className="pl-btn-secondary"
                        onClick={() =>
                          addRow("targets", {
                            item_group: "",
                            fiscal_year: "",
                            target_qty: 0,
                            target_amount: 0,
                            target_distribution: "Monthly",
                          })
                        }
                      >
                        + Add Row
                      </button>

                      {selectedTargetIndices.size > 0 && (
                        <button
                          type="button"
                          className="pl-btn-secondary"
                          onClick={handleDeleteSelectedTargets}
                          style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                        >
                          Delete Selected ({selectedTargetIndices.size})
                        </button>
                      )}
                    </div>

                    {renderCustomFieldsForSection('sales_person_targets')}
                    </div>
                  </div>
                )}

                {/* Dynamic Custom Sections */}
                {salesPersonCustom?.getCustomSections?.()?.map((sec, sIdx) => {
                  if (salesPersonCustom.isSectionHidden(sec.key)) return null;
                  const secCustomFields = salesPersonCustom.getSectionCustomFields(sec.key) || [];
                  const badgeNum = String(sIdx + 3).padStart(2, '0');
                  return (
                    <div key={sec.key || sec.name} className="clp-section-card" data-section={sec.key || sec.name} data-custom-section="true">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <span className="clp-section-number-badge">{badgeNum}</span>
                          <span className="clp-section-title">{sec.label || sec.title || sec.name}</span>
                        </div>
                      </div>
                      <div className="clp-section-body">
                      <div className="pl-grid-2">
                        {secCustomFields.map((cf) => (
                          <div
                            key={cf.fieldname}
                            className="pl-field-group"
                            data-fieldname={cf.fieldname}
                            data-fieldtype={cf.fieldtype || "Data"}
                            data-original-label={cf.label || cf.fieldname}
                          >
                            <DynamicCustomField
                              field={cf}
                              value={formData.custom_fields?.[cf.fieldname]}
                              onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                              disabled={Boolean(cf.read_only)}
                              className="pl-field-group"
                              labelClassName="pl-field-label"
                              inputClassName="pl-input"
                            />
                          </div>
                        ))}
                      </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Live Summary Sidebar (Matching ShippingRuleDetail Exactly) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon" style={{ background: "#eff6ff" }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="M9 9h6M9 12h6M9 15h4" />
                      </svg>
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id" title={formData.sales_person_name || id}>
                    {formData.sales_person_name || id || "New"}
                  </span>
                </div>

                {/* Accordion 1: General Details */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection("general")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: "#eff6ff" }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </div>
                      <span className="ls-row-label">General Details</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.is_group ? "Group" : "Leaf"}</span>
                      <svg className={`ls-chevron${openSections.general ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.general ? " open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v" style={{ color: formData.enabled ? "#10b981" : "#ef4444" }}>
                          {formData.enabled ? "Enabled" : "Disabled"}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Sales Person</span>
                        <span className="ls-v">{formData.sales_person_name || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Node Class</span>
                        <span className="ls-v">{formData.is_group ? "Group (Folder)" : "Leaf (Individual)"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Employee</span>
                        <span className="ls-v">{selectedEmployeeName}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Parent Person</span>
                        <span className="ls-v">{formData.parent_sales_person_name || "None (Top Level)"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Commission</span>
                        <span className="ls-v">{formData.commission_rate ?? 0}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Target Summary */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection("targets")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: "#eff6ff" }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Target Allocations</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">
                        {(formData.targets || []).length} Lines
                      </span>
                      <svg className={`ls-chevron${openSections.targets ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.targets ? " open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Target Rows</span>
                        <span className="ls-v">{(formData.targets || []).length}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Total Target Qty</span>
                        <span className="ls-v">{totalTargetQty.toLocaleString()}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Total Target Amount</span>
                        <span className="ls-v">
                          {totalTargetAmount.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 3: Accounting & Hierarchy */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection("accounting")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: "#eff6ff" }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Accounting &amp; Access</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.cost_centre || "Unset"}</span>
                      <svg className={`ls-chevron${openSections.accounting ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.accounting ? " open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Cost Centre</span>
                        <span className="ls-v">{formData.cost_centre || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Linked User</span>
                        <span className="ls-v">{formData.user_id || "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Record Actions with RecordSidebar */}
                {id && (
                  <div className="ls-record-wrap">
                    <div className="ls-record-head">
                      <div className="ls-panel-icon" style={{ background: "#eff6ff" }}>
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
                        doctype="sales-persons"
                        docId={id}
                        assignedTo={assignedTo || ""}
                        onAssignedTo={(email) => setAssignedTo(email)}
                        ownerOptions={ownerOptions}
                      />
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Customization Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Sales Person"
          discoveredSections={discoveredSections}
          onSave={() => {
            if (salesPersonCustom && typeof salesPersonCustom.refresh === 'function') {
              salesPersonCustom.refresh();
            }
          }}
        />
      )}

      {/* Item Group Create Modal */}
      {showItemGroupModal && (
        <ItemGroupCreate
          isOpen={showItemGroupModal}
          onClose={() => setShowItemGroupModal(false)}
          onSuccess={async () => {
            await fetchItemGroups();
            setShowItemGroupModal(false);
          }}
          navigate={navigate}
        />
      )}
    </>
  );
};

export default SalesPersonDetail;
