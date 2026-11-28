import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Building2,
  Hash,
  Layers,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Settings,
  Trash2
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import RecordSidebar from "../common/RecordSidebar";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { getDoctypeAlias } from "../../utils/doctypeAliases";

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

  /* Header (Matching Shipping Rule Detail & Sales Person Detail) */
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
    white-space: nowrap;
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
    justify-content: flex-end;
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

  .pl-form-container {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 24px 28px;
    box-shadow: var(--pl-card-shadow);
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
    width: 100%;
    min-width: 0;
  }

  .pl-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .clp-section-card { background: var(--pl-card-bg, #ffffff); border: 1px solid var(--pl-card-border, #e2e8f0); border-radius: 12px; box-shadow: var(--pl-card-shadow, 0 1px 3px rgba(15, 23, 42, 0.04)); overflow: visible; }
  .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--pl-card-border, #f1f5f9); }
  .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
  .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 7px; background: #eff6ff; color: #2563eb; font-size: 11.5px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
  html[data-theme="dark"] .clp-section-number-badge, [data-theme="dark"] .clp-section-number-badge { background: rgba(0, 168, 120, 0.15); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
  .clp-section-title { font-size: 14px; font-weight: 700; color: var(--pl-card-title-color, #0f172a); }
  .clp-section-body { padding: 18px 20px; }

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

  /* Custom Dropdown Trigger & Floating Menu */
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
    max-height: 280px;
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
    padding: 9px 12px !important; 
    min-height: 40px;
    box-sizing: border-box;
    cursor: pointer; 
    color: var(--pl-text, #0f172a); 
    transition: background 0.15s, color 0.15s; 
    background: transparent; 
    text-align: left;
    overflow: visible !important;
    white-space: normal !important;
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
    font-size: 13px;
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
    color: #475569;
    line-height: 1.35;
    display: block;
    margin-top: 2px;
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
  [data-theme="dark"] .status-dropdown-create-btn {
    color: #60a5fa;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover {
    background: rgba(59, 130, 246, 0.15);
    color: #93c5fd;
  }



  /* ACCORDION LIVE SUMMARY */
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

  /* Live Summary Dark Mode */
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

  /* MORE ACTIONS MENU */
  .icon-btn {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    transition: all 0.2s;
    box-shadow: 0 1px 2px rgba(0,0,0,0.03);
  }
  .icon-btn:hover {
    border-color: #cbd5e1;
    color: #0f172a;
    background: #f8fafc;
  }
  html[data-theme="dark"] .icon-btn,
  [data-theme="dark"] .icon-btn {
    background: #151d30;
    border-color: #263445;
    color: #94a3b8;
  }
  html[data-theme="dark"] .icon-btn:hover,
  [data-theme="dark"] .icon-btn:hover {
    background: #1c2744;
    border-color: #3b4d6e;
    color: #ffffff;
  }
  .more-actions-menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
    z-index: 1000;
    min-width: 175px;
    padding: 4px;
    display: flex;
    flex-direction: column;
  }
  html[data-theme="dark"] .more-actions-menu {
    background: #151d30;
    border-color: #263445;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
  }
  .more-menu-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border: none;
    background: none;
    color: #334155;
    font-size: 12px;
    font-weight: 500;
    border-radius: 6px;
    cursor: pointer;
    text-align: left;
    transition: background 0.15s, color 0.15s;
  }
  .more-menu-item:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
  html[data-theme="dark"] .more-menu-item {
    color: #cbd5e1;
  }
  html[data-theme="dark"] .more-menu-item:hover {
    background: #1e293b;
    color: #ffffff;
  }
  .more-menu-item.danger {
    color: #ef4444;
  }
  .more-menu-item.danger:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #dc2626;
  }

  /* RESPONSIVE LAYOUT */
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column !important;
      gap: 20px !important;
    }
    .pl-summary-column {
      flex: 1 1 auto !important;
      width: 100% !important;
      min-width: 0 !important;
      position: static !important;
    }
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

  @media (max-width: 440px) {
    .clp-header, .pl-header {
      padding: 8px 10px !important;
      gap: 8px !important;
    }
    .clp-header-left, .pl-header-left {
      gap: 8px !important;
    }
    .clp-title {
      max-width: 120px !important;
    }
  }

  /* Loading Spinner */
  .pl-loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 380px;
    width: 100%;
    color: #64748b;
    gap: 12px;
  }
  .pl-spinner {
    width: 32px;
    height: 32px;
    border: 3px solid rgba(59, 130, 246, 0.2);
    border-top-color: #3b82f6;
    border-radius: 50%;
    animation: pl-spin 0.8s linear infinite;
  }
  @keyframes pl-spin {
    to { transform: rotate(360deg); }
  }
`;

// -------------------------------------------------------------
// Searchable Status-Styled Dropdown Component (From Reference)
// -------------------------------------------------------------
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

// -------------------------------------------------------------
// Main Account Detail Component
// -------------------------------------------------------------
export default function AccountDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Record data state
  const [formData, setFormData] = useState({
    account_name: "",
    account_number: "",
    company: "",
    parent_account: "",
    account_type: "",
    account_currency: "",
    disabled: false,
    is_group: false,
    tax_rate: "",
    balance_must_be: "",
    freeze_account: "No",
    include_in_gross: false,
    custom_fields: {},
  });
  const [initialForm, setInitialForm] = useState(null);
  const [rawAccount, setRawAccount] = useState(null);

  // Referenced masters
  const [companies, setCompanies] = useState([]);
  const [parentAccounts, setParentAccounts] = useState([]);
  const [currencies, setCurrencies] = useState([]);

  // Live Summary Accordions
  const [openSections, setOpenSections] = useState({
    general: true,
    accounting: true,
  });

  const toggleSection = (sec) => {
    setOpenSections((prev) => ({
      ...prev,
      [sec]: !prev[sec],
    }));
  };

  // More Actions Menu State
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef(null);

  // Customization Hook & State
  const accountCustom = useDocTypeCustomization("Account", {
    entityType: "Account",
    entityId: id,
    form: formData,
    setForm: setFormData,
  });
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);

  // Close more menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const containerEl = document.getElementById("account-details-container") || document.querySelector(".pl-form-container");
      if (containerEl) {
        const layout = discoverFormLayoutFromDOM(containerEl, "Account");
        if (layout && layout.length > 0) {
          setDiscoveredSections(layout);
        }
      }
    } catch (e) {
      console.warn("Could not discover layout from DOM:", e);
    }
    setActionMenuOpen(false);
    setShowCustomizeModal(true);
  };

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  // Fetch all necessary data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [accRes, compRes, allAccRes, currRes] = await Promise.all([
        fetch(`${API_BASE_URL}/accounts/${id}`, { headers }),
        fetch(`${API_BASE_URL}/companies`, { headers }).catch(() => ({ ok: false })),
        fetch(`${API_BASE_URL}/accounts?limit=1000`, { headers }).catch(() => ({ ok: false })),
        fetch(`${API_BASE_URL}/currencies`, { headers }).catch(() => ({ ok: false })),
      ]);

      if (!accRes.ok) {
        throw new Error("Failed to load account details.");
      }

      const accData = await accRes.json();
      setRawAccount(accData);

      const compData = compRes.ok ? await compRes.json() : [];
      setCompanies(Array.isArray(compData) ? compData : (compData.data || []));

      const allAccData = allAccRes.ok ? await allAccRes.json() : [];
      setParentAccounts(Array.isArray(allAccData) ? allAccData : (allAccData.data || []));

      const currData = currRes.ok ? await currRes.json() : [];
      setCurrencies(Array.isArray(currData) ? currData : (currData.data || []));

      // Resolve Currency String / ID
      let currencyName = accData.account_currency || "";
      if (Array.isArray(currData)) {
        const matchedCurr = currData.find(
          (c) => String(c.id) === String(accData.account_currency) || c.currency_name === accData.account_currency
        );
        if (matchedCurr) currencyName = matchedCurr.currency_name;
      }

      const loadedForm = {
        account_name: accData.account_name || "",
        account_number: accData.account_number || "",
        company: accData.company ? String(accData.company) : "",
        parent_account: accData.parent_account ? String(accData.parent_account) : "",
        account_type: accData.account_type || "",
        account_currency: currencyName,
        disabled: Boolean(accData.disabled),
        is_group: Boolean(accData.is_group),
        tax_rate: accData.tax_rate !== undefined && accData.tax_rate !== null ? accData.tax_rate : "",
        balance_must_be: accData.balance_must_be || "",
        freeze_account: accData.freeze_account === "Yes" ? "Yes" : "No",
        include_in_gross: Boolean(accData.include_in_gross),
        custom_fields: accData.custom_fields || {},
      };
      setFormData(loadedForm);
      setInitialForm(loadedForm);
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to load account details.");
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id, loadData]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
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

  const checkHasChanges = useCallback(() => {
    if (!initialForm) return false;

    if (String(formData.account_name || "").trim() !== String(initialForm.account_name || "").trim()) return true;
    if (String(formData.account_number || "").trim() !== String(initialForm.account_number || "").trim()) return true;
    if (String(formData.company || "") !== String(initialForm.company || "")) return true;
    if (String(formData.parent_account || "") !== String(initialForm.parent_account || "")) return true;
    if (String(formData.account_type || "") !== String(initialForm.account_type || "")) return true;
    if (String(formData.account_currency || "") !== String(initialForm.account_currency || "")) return true;
    if (Boolean(formData.disabled) !== Boolean(initialForm.disabled)) return true;
    if (Boolean(formData.is_group) !== Boolean(initialForm.is_group)) return true;
    if (String(formData.tax_rate ?? "") !== String(initialForm.tax_rate ?? "")) return true;
    if (String(formData.balance_must_be || "") !== String(initialForm.balance_must_be || "")) return true;
    if (String(formData.freeze_account || "No") !== String(initialForm.freeze_account || "No")) return true;
    if (Boolean(formData.include_in_gross) !== Boolean(initialForm.include_in_gross)) return true;
    if (JSON.stringify(formData.custom_fields || {}) !== JSON.stringify(initialForm.custom_fields || {})) return true;

    return false;
  }, [formData, initialForm]);

  // Direct Save handler (Matching Shipping Rule Detail & Sales Person Detail)
  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (id) {
      const hasChanges = checkHasChanges();
      if (!hasChanges) {
        alert("No changes to save.");
        return;
      }
      const confirmSave = window.confirm("Save changes?");
      if (!confirmSave) return;
    }

    if (!formData.account_name.trim()) {
      alert("Account Name is required.");
      return;
    }

    setSaving(true);

    try {
      const isRootAccount = !formData.parent_account;
      const isGroupValue = isRootAccount ? true : Boolean(formData.is_group);

      const payload = {
        account_name: formData.account_name.trim(),
        account_number: formData.account_number || null,
        is_group: isGroupValue,
        disabled: Boolean(formData.disabled),
        company: formData.company || null,
        parent_account: formData.parent_account || null,
        account_type: formData.account_type || null,
        ...(formData.account_currency ? { account_currency: formData.account_currency } : {}),
        tax_rate:
          formData.tax_rate !== "" && formData.tax_rate !== null && !isNaN(Number(formData.tax_rate))
            ? parseFloat(formData.tax_rate)
            : null,
        balance_must_be: formData.balance_must_be || null,
        freeze_account: formData.freeze_account || null,
        include_in_gross: Boolean(formData.include_in_gross),
        custom_fields: formData.custom_fields || {},
      };

      const res = await fetch(`${API_BASE_URL}/accounts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const updated = await res.json();
        setRawAccount(updated);
        setInitialForm({ ...formData });
        alert("Account updated successfully!");
        accountCustom?.refetch?.();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.detail || "Failed to update account.");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving account.");
    } finally {
      setSaving(false);
    }
  };

  // Delete Handler
  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${formData.account_name || id}"?`)) {
      return;
    }
    setActionMenuOpen(false);
    try {
      const res = await fetch(`${API_BASE_URL}/accounts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        navigate("/accounts");
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.detail || "Cannot delete this account.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting account.");
    }
  };

  // Derived display helpers
  const selectedCompanyName = useMemo(() => {
    const comp = companies.find((c) => String(c.id) === String(formData.company));
    return comp ? comp.company_name : "";
  }, [companies, formData.company]);

  const selectedParentAccountName = useMemo(() => {
    const parent = parentAccounts.find((a) => String(a.id) === String(formData.parent_account));
    return parent ? parent.account_name : "";
  }, [parentAccounts, formData.parent_account]);

  // Dropdown options
  const companyOptions = useMemo(() => {
    return companies.map((c) => ({
      value: String(c.id),
      label: c.company_name || c.id,
      sublabel: c.abbr ? `Abbr: ${c.abbr}` : null,
    }));
  }, [companies]);

  const parentAccountOptions = useMemo(() => {
    return parentAccounts
      .filter((a) => String(a.id) !== String(id))
      .map((a) => ({
        value: String(a.id),
        label: a.account_name,
        sublabel: a.account_number ? `No: ${a.account_number}` : (a.account_type || null),
      }));
  }, [parentAccounts, id]);

  const currencyOptions = useMemo(() => {
    return currencies.map((c) => ({
      value: c.currency_name || String(c.id),
      label: c.currency_name || String(c.id),
      sublabel: c.symbol ? `Symbol: ${c.symbol}` : null,
    }));
  }, [currencies]);

  const accountTypeOptions = [
    "Accumulated Depreciation",
    "Asset",
    "Bank",
    "Cash",
    "Chargeable",
    "Cost of Goods Sold",
    "Current Asset",
    "Current Liability",
    "Depreciation",
    "Equity",
    "Expense Account",
    "Expenses Included In Valuation",
    "Fixed Asset",
    "Income Account",
    "Liability",
    "Non-current Asset",
    "Non-current Liability",
    "Payable",
    "Receivable",
    "Round Off",
    "Stock",
    "Tax",
    "Temporary",
  ];

  if (loading) {
    return (
      <div className="pl-form-shell">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-loading-container">
          <div className="pl-spinner" />
          <span style={{ fontSize: "13px", fontWeight: 500 }}>Loading account details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="pl-form-shell">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      {/* Header (Matching Shipping Rule Detail & PickListDetail) */}
      <div className="clp-header pl-header">
        <div className="clp-header-left pl-header-left">
          {/* Uiverse Back Button */}
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={() => navigate("/accounts")}
            title="Go Back to Accounts List"
          >
            <div className="green-box back-arrow-box">
              <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="btn-label">Go Back</span>
          </button>

          {/* Title & Status Pills */}
          <div className="clp-title-row pl-title-row">
            <h1 className="clp-title pl-title" title={formData.account_name || "Account"}>
              {formData.account_name || "Account Details"}
            </h1>

            <div className="clp-status-pill pl-status-pill">
              <div className={`clp-status-dot ${formData.disabled ? "disabled" : ""}`} />
              {formData.disabled ? "Disabled" : "Active"}
            </div>

            {formData.is_group && (
              <div className="clp-status-pill pl-status-pill">
                <Layers size={10} style={{ display: "inline", marginRight: 3, color: "#3b82f6" }} />
                Group
              </div>
            )}

            {formData.account_number && (
              <div className="clp-status-pill pl-status-pill" style={{ fontFamily: "monospace" }}>
                <Hash size={10} style={{ display: "inline", marginRight: 3 }} />
                {formData.account_number}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="clp-header-actions pl-header-actions">
          {/* More Actions Menu */}
          <div style={{ position: "relative" }} ref={actionMenuRef}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setActionMenuOpen(!actionMenuOpen)}
              title="More Actions"
            >
              <MoreVertical size={15} />
            </button>

            {actionMenuOpen && (
              <div className="more-actions-menu">
                <button
                  type="button"
                  className="more-menu-item"
                  onClick={handleOpenCustomize}
                >
                  <Settings size={14} style={{ color: "#2563eb" }} />
                  <span>Customize Form</span>
                </button>
                <button
                  type="button"
                  className="more-menu-item danger"
                  onClick={handleDelete}
                >
                  <Trash2 size={14} style={{ color: "#ef4444" }} />
                  <span>Delete Account</span>
                </button>
              </div>
            )}
          </div>

          {/* 3D Compact Save Button (Matching Shipping Rule Detail) */}
          <button
            type="button"
            className="primary-btn-3d clp-save-btn-compact"
            onClick={handleSave}
            disabled={saving}
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {saving ? "Saving..." : "Save Changes"}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Form Body with 2-Column Layout */}
      <div className="pl-body">
        <div className="pl-layout">
          {/* Main Form Column */}
          <div className="pl-main-column">
            <div className="clp-section-stack" id="account-details-container">
              {/* SECTION 1: BASIC INFORMATION */}
              <div className="clp-section-card" data-section="basic_information">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <span className="clp-section-number-badge">01</span>
                    <span className="clp-section-title">Basic Information</span>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="pl-grid-2">
                    {/* Left Column */}
                    <div className="pl-col">
                      {!accountCustom?.isFieldHidden("account_name") && (
                        <div className="pl-field-group" data-fieldname="account_name">
                          <label className="pl-field-label">
                            {accountCustom?.getFieldLabel("account_name", "Account Name")} <span className="req">*</span>
                          </label>
                          <input
                            type="text"
                            className="pl-input"
                            placeholder="e.g. Accounts Receivable"
                            value={formData.account_name}
                            onChange={(e) => handleFieldChange("account_name", e.target.value)}
                            disabled={accountCustom?.isFieldReadOnly("account_name")}
                            required
                          />
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("account_number") && (
                        <div className="pl-field-group" data-fieldname="account_number">
                          <label className="pl-field-label">
                            {accountCustom?.getFieldLabel("account_number", "Account Number")}
                          </label>
                          <input
                            type="text"
                            className="pl-input"
                            placeholder="e.g. 1100"
                            value={formData.account_number}
                            onChange={(e) => handleFieldChange("account_number", e.target.value)}
                            disabled={accountCustom?.isFieldReadOnly("account_number")}
                          />
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("company") && (
                        <div data-fieldname="company">
                          <StatusStyleDropdown
                            label={accountCustom?.getFieldLabel("company", "Company")}
                            value={formData.company}
                            placeholder="Select Company..."
                            options={companyOptions}
                            onChange={(val) => handleFieldChange("company", val)}
                            onCreateNew={() => navigate("/companies/new", { state: { returnUrl: location.pathname } })}
                            createNewText="Create a new Company"
                            disabled={accountCustom?.isFieldReadOnly("company")}
                          />
                        </div>
                      )}
                    </div>

                    {/* Right Column */}
                    <div className="pl-col">
                      {!accountCustom?.isFieldHidden("parent_account") && (
                        <div data-fieldname="parent_account">
                          <StatusStyleDropdown
                            label={accountCustom?.getFieldLabel("parent_account", "Parent Account")}
                            value={formData.parent_account}
                            placeholder="Root Account (None)"
                            options={parentAccountOptions}
                            onChange={(val) => handleFieldChange("parent_account", val)}
                            onCreateNew={() => navigate("/accounts/new", { state: { returnUrl: location.pathname } })}
                            createNewText="Create a new Account"
                            disabled={accountCustom?.isFieldReadOnly("parent_account")}
                          />
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("account_currency") && (
                        <div data-fieldname="account_currency">
                          <StatusStyleDropdown
                            label={accountCustom?.getFieldLabel("account_currency", "Currency")}
                            value={formData.account_currency}
                            placeholder="Select Currency..."
                            options={currencyOptions}
                            onChange={(val) => handleFieldChange("account_currency", val)}
                            onCreateNew={() => navigate("/currencies/new", { state: { returnUrl: location.pathname } })}
                            createNewText="Create a new Currency"
                            disabled={accountCustom?.isFieldReadOnly("account_currency")}
                          />
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("disabled") && (
                        <div className="pl-checkbox-group" data-fieldname="disabled" style={{ marginTop: 6 }}>
                          <label className="pl-checkbox-label">
                            <input
                              type="checkbox"
                              className="pl-checkbox"
                              checked={formData.disabled}
                              onChange={(e) => handleFieldChange("disabled", e.target.checked)}
                              disabled={accountCustom?.isFieldReadOnly("disabled")}
                            />
                            <span>{accountCustom?.getFieldLabel("disabled", "Disabled")}</span>
                          </label>
                          <span style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginLeft: "22px" }}>
                            Disables this account from general ledger postings and selection.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: ACCOUNTING DETAILS */}
              <div className="clp-section-card" data-section="accounting_details">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <span className="clp-section-number-badge">02</span>
                    <span className="clp-section-title">Accounting Details</span>
                  </div>
                </div>
                <div className="clp-section-body">
                  <div className="pl-grid-2">
                    {/* Left Column */}
                    <div className="pl-col">
                      {!accountCustom?.isFieldHidden("account_type") && (
                        <div className="pl-field-group" data-fieldname="account_type">
                          <label className="pl-field-label">
                            {accountCustom?.getFieldLabel("account_type", "Account Type")}
                          </label>
                          <select
                            className="pl-select"
                            value={formData.account_type}
                            onChange={(e) => handleFieldChange("account_type", e.target.value)}
                            disabled={accountCustom?.isFieldReadOnly("account_type")}
                          >
                            <option value="">Select Account Type...</option>
                            {accountTypeOptions.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("is_group") && (
                        <div className="pl-checkbox-group" data-fieldname="is_group" style={{ marginTop: 4 }}>
                          <label className="pl-checkbox-label">
                            <input
                              type="checkbox"
                              className="pl-checkbox"
                              checked={formData.is_group}
                              onChange={(e) => handleFieldChange("is_group", e.target.checked)}
                              disabled={accountCustom?.isFieldReadOnly("is_group")}
                            />
                            <span>{accountCustom?.getFieldLabel("is_group", "Is Group Account")}</span>
                          </label>
                          <span style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginLeft: "22px" }}>
                            Group accounts can contain sub-accounts, but cannot receive direct ledger entries.
                          </span>
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("tax_rate") && (
                        <div className="pl-field-group" data-fieldname="tax_rate">
                          <label className="pl-field-label">
                            {accountCustom?.getFieldLabel("tax_rate", "Tax Rate (%)")}
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            className="pl-input"
                            placeholder="0.00"
                            value={formData.tax_rate}
                            onChange={(e) => handleFieldChange("tax_rate", e.target.value)}
                            disabled={accountCustom?.isFieldReadOnly("tax_rate")}
                          />
                        </div>
                      )}
                    </div>

                    {/* Right Column */}
                    <div className="pl-col">
                      {!accountCustom?.isFieldHidden("balance_must_be") && (
                        <div className="pl-field-group" data-fieldname="balance_must_be">
                          <label className="pl-field-label">
                            {accountCustom?.getFieldLabel("balance_must_be", "Balance Must Be")}
                          </label>
                          <select
                            className="pl-select"
                            value={formData.balance_must_be}
                            onChange={(e) => handleFieldChange("balance_must_be", e.target.value)}
                            disabled={accountCustom?.isFieldReadOnly("balance_must_be")}
                          >
                            <option value="">No Restriction</option>
                            <option value="Debit">Debit</option>
                            <option value="Credit">Credit</option>
                          </select>
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("freeze_account") && (
                        <div className="pl-field-group" data-fieldname="freeze_account">
                          <label className="pl-field-label">
                            {accountCustom?.getFieldLabel("freeze_account", "Freeze Account")}
                          </label>
                          <select
                            className="pl-select"
                            value={formData.freeze_account}
                            onChange={(e) => handleFieldChange("freeze_account", e.target.value)}
                            disabled={accountCustom?.isFieldReadOnly("freeze_account")}
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                          </select>
                        </div>
                      )}

                      {!accountCustom?.isFieldHidden("include_in_gross") && (
                        <div className="pl-checkbox-group" data-fieldname="include_in_gross" style={{ marginTop: 4 }}>
                          <label className="pl-checkbox-label">
                            <input
                              type="checkbox"
                              className="pl-checkbox"
                              checked={formData.include_in_gross}
                              onChange={(e) => handleFieldChange("include_in_gross", e.target.checked)}
                              disabled={accountCustom?.isFieldReadOnly("include_in_gross")}
                            />
                            <span>{accountCustom?.getFieldLabel("include_in_gross", "Include in Gross")}</span>
                          </label>
                          <span style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginLeft: "22px" }}>
                            Include balance in gross profit calculations.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Custom Sections & Fields */}
              {accountCustom?.getCustomSections?.()?.map((sec, sIdx) => {
                if (accountCustom.isSectionHidden(sec.key)) return null;
                const secCustomFields = accountCustom.getSectionCustomFields(sec.key) || [];
                const badgeNum = String(sIdx + 3).padStart(2, "0");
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
          {/* Right Live Summary Sidebar (Matching Shipping Rule Detail) */}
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
                <span className="ls-panel-id" title={formData.account_name || id}>
                  {formData.account_name || id}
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
                    <span className="ls-row-preview">{formData.disabled ? "Disabled" : "Active"}</span>
                    <svg className={`ls-chevron${openSections.general ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
                <div className={`ls-body${openSections.general ? " open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Status</span>
                      <span className="ls-v" style={{ color: formData.disabled ? "#ef4444" : "#10b981" }}>
                        {formData.disabled ? "Disabled" : "Active"}
                      </span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Account Name</span>
                      <span className="ls-v">{formData.account_name || "—"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Account Number</span>
                      <span className="ls-v">{formData.account_number || "—"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Company</span>
                      <span className="ls-v">{selectedCompanyName || "—"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Parent Account</span>
                      <span className="ls-v">{selectedParentAccountName || "Root Account"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Currency</span>
                      <span className="ls-v">{formData.account_currency || "—"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Accordion 2: Accounting Details */}
              <div className="ls-section">
                <div className="ls-row" onClick={() => toggleSection("accounting")}>
                  <div className="ls-row-left">
                    <div className="ls-row-icon" style={{ background: "#eff6ff" }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                        <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
                      </svg>
                    </div>
                    <span className="ls-row-label">Accounting Details</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.account_type || "Unset"}</span>
                    <svg className={`ls-chevron${openSections.accounting ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>
                <div className={`ls-body${openSections.accounting ? " open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Account Type</span>
                      <span className="ls-v">{formData.account_type || "—"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Is Group</span>
                      <span className="ls-v">{formData.is_group ? "Yes" : "No"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Tax Rate</span>
                      <span className="ls-v">{formData.tax_rate !== "" ? `${formData.tax_rate}%` : "—"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Balance Must Be</span>
                      <span className="ls-v">{formData.balance_must_be || "No Restriction"}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Freeze Account</span>
                      <span className="ls-v">{formData.freeze_account}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Include in Gross</span>
                      <span className="ls-v">{formData.include_in_gross ? "Yes" : "No"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Record Actions Sidebar Panel */}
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
                      doctype="accounts"
                      docId={id}
                      assignedTo={rawAccount?.assigned_to || ""}
                    />
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Customize Form Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Account"
          discoveredSections={discoveredSections}
          onSave={() => {
            setShowCustomizeModal(false);
            accountCustom?.refetch?.();
          }}
        />
      )}
    </div>
  );
}
