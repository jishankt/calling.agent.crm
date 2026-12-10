import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  CreditCard,
  Building2,
  CheckCircle2,
  XCircle,
  Printer,
  Edit3,
  Trash2,
  Plus,
  AlertCircle,
  ChevronDown,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import CompanyCreateModal from "../company/CompanyCreateModal";
import AccountModal from "../accounts/AccountModal";
import RecordSidebar from "../common/RecordSidebar";
import ActivityLog from "../common/ActivityLog";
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

  /* Header */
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

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  /* Ghost action button */
  .clp-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 27px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: inherit;
    box-sizing: border-box;
    white-space: nowrap;
    text-decoration: none;
  }
  .clp-btn-ghost {
    background: transparent;
    border: 1px solid transparent;
    color: var(--pl-text-muted, #64748b);
  }
  .clp-btn-ghost:hover {
    background: rgba(0, 0, 0, 0.05);
    color: var(--pl-text, #0f172a);
  }
  html[data-theme="dark"] .clp-btn-ghost:hover,
  [data-theme="dark"] .clp-btn-ghost:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #ffffff;
  }

  /* 3D Primary Button */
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

  .pl-form-shell .clp-section-header {
    display: flex;
    align-items: center;
    justify-content: flex-start !important;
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

  /* Table styling */
  .pl-table-wrapper {
    overflow: visible;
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
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .pl-table-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
  }

  .pl-table-footer {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-top: 12px;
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
    background: rgba(239, 68, 68, 0.08);
  }

  /* 2-Column Page Layout (Main Form + Live Summary Sidebar) */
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
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column;
      gap: 20px;
    }
    .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      position: static;
    }
  }

  /* ===== ACCORDION LIVE SUMMARY ===== */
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

  /* ================================================================
     STEPPER BAR TABS
     ================================================================ */
  .clp-stepper-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    margin-bottom: 12px;
    padding: 0 0 4px 0;
    overflow-x: auto;
    scrollbar-width: none;
    box-sizing: border-box;
  }
  .clp-stepper-bar::-webkit-scrollbar { display: none; }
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
    padding: 0 14px;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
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
    background: #111726 !important;
    border-color: #1e293b !important;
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
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .clp-step-title,
  [data-theme="dark"] .clp-step-title {
    color: #cbd5e1;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
  }

  /* Modal overlay */
  .mop-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(4px);
    z-index: 1050;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  .mop-spinner {
    width: 12px;
    height: 12px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: mopSpin 0.8s linear infinite;
    display: inline-block;
  }

  @keyframes mopSpin {
    to { transform: rotate(360deg); }
  }

  /* ================================================================
     RESPONSIVE BREAKPOINTS (MATCHING SHIPPING RULE DETAIL)
     ================================================================ */
  .save-btn-text-short {
    display: none;
  }
  .save-btn-text-full {
    display: inline;
  }

  @media (max-width: 1024px) {
    .clp-header, .pl-header {
      padding: 0 16px;
    }
    .pl-body {
      padding: 16px 16px 36px;
    }
    .pl-grid-2 {
      column-gap: 24px;
      row-gap: 16px;
    }
    .pl-form-container {
      padding: 20px 20px;
    }
  }

  @media (max-width: 767px) {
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
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
    .pl-section-divider {
      margin: 16px 0 !important;
    }
    .pl-table-wrapper {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      width: 100% !important;
      border-radius: 6px !important;
    }
    .pl-table {
      min-width: 500px !important;
    }
    .pl-table th, .pl-table td {
      padding: 7px 8px !important;
    }
    .pl-table th {
      font-size: 10px !important;
    }
    .pl-table-footer {
      padding: 8px 10px !important;
    }
    .pl-btn-secondary {
      height: 26px !important;
      padding: 0 8px !important;
      font-size: 10.5px !important;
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
      width: 88px !important;
      min-width: 88px !important;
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
    .pl-form-container {
      padding: 12px 10px !important;
      border-radius: 8px !important;
    }
    .pl-table {
      min-width: 460px !important;
    }
  }
`;

// SearchableSelect component styled precisely to match ShippingRuleDetail dropdowns
function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = "Select...",
  entityName = "Item",
  loading = false,
  disabled = false,
  searchable = true,
  onCreateNew,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const displayValue = isOpen ? searchTerm : (value || "");

  const filteredOptions = (options || []).filter(opt => {
    if (!opt) return false;
    const str = opt.toString();
    return str.toLowerCase().includes((isOpen ? searchTerm : "").toLowerCase());
  });

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        ref={inputRef}
        type="text"
        className="pl-table-input"
        value={displayValue}
        onFocus={() => !loading && !disabled && setIsOpen(true)}
        onClick={() => !loading && !disabled && setIsOpen(searchable ? true : !isOpen)}
        onKeyDown={(e) => {
          if (!searchable && (e.key === "Backspace" || e.key === "Delete")) {
            e.preventDefault();
          }
        }}
        onChange={(e) => {
          if (!searchable) return;
          const val = e.target.value;
          setSearchTerm(val);
          if (!isOpen) setIsOpen(true);
          if (val === "") {
            onChange("");
          }
        }}
        readOnly={!searchable}
        placeholder={loading ? `Loading ${entityName}...` : placeholder}
        disabled={disabled || loading}
        autoComplete="off"
        style={{ paddingRight: '26px', cursor: disabled ? 'default' : (searchable ? 'text' : 'pointer') }}
      />
      <ChevronDown
        size={13}
        style={{
          position: 'absolute',
          right: 8,
          top: '50%',
          transform: `translateY(-50%) ${isOpen ? 'rotate(180deg)' : ''}`,
          transition: 'transform 0.2s ease',
          pointerEvents: 'none',
          color: 'var(--pl-text-muted, #94a3b8)'
        }}
      />
      {isOpen && !loading && !disabled && (
        <div
          ref={dropdownRef}
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            width: '100%',
            minWidth: '220px',
            zIndex: 9999,
            background: 'var(--pl-card-bg, #ffffff)',
            border: '1px solid var(--pl-card-border, #e2e8f0)',
            borderRadius: '7px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <div style={{ flex: 1, overflowY: 'auto', maxHeight: '180px' }}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                  style={{
                    padding: "7px 10px",
                    cursor: "pointer",
                    fontSize: "11.5px",
                    color: "var(--pl-text, #0f172a)",
                    borderBottom: "1px solid var(--pl-td-border, #f1f5f9)",
                    transition: "background 0.15s ease",
                    display: "flex",
                    alignItems: "center"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--pl-td-hover, #f8fafc)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div style={{ padding: "8px 10px", color: "var(--pl-text-muted, #94a3b8)", fontSize: "11.5px", fontStyle: "italic" }}>
                No matches found
              </div>
            )}
          </div>

          {onCreateNew && (
            <div
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setIsOpen(false);
                setSearchTerm("");
                onCreateNew();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 10px',
                borderTop: '1px solid var(--pl-card-border, #e2e8f0)',
                background: 'var(--pl-bg, #f8fafc)',
                color: '#2563eb',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "rgba(37, 99, 235, 0.08)"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "var(--pl-bg, #f8fafc)"}
            >
              <Plus size={13} />
              <span>Create {getDoctypeAlias('New')} {entityName}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const INITIAL_FORM = {
  mode_name: "",
  type: "",
  description: "",
  is_active: true,
  account_mappings: [{ company_id: "", company_name: "", account_name: "" }]
};

export default function ModeOfPaymentDetail({
  isModal = false,
  onClose,
  onSuccess,
  initialData = null,
  isEditing: propIsEditing = false
}) {
  const params = useParams();
  const id = isModal ? (initialData?.id || 'new') : (params.id || 'new');
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(initialData || null);
  const [loading, setLoading] = useState(!initialData && id !== 'new');
  const [isEditing, setIsEditing] = useState(true);
  const [editForm, setEditForm] = useState(
    initialData
      ? {
        mode_name: initialData.mode_name || "",
        type: initialData.type || "",
        description: initialData.description || "",
        is_active: initialData.is_active !== undefined ? initialData.is_active : true,
        account_mappings: initialData.account_mappings?.length
          ? initialData.account_mappings
          : [{ company_id: "", company_name: "", account_name: "" }]
      }
      : INITIAL_FORM
  );
  const originalDataRef = useRef(null);
  const [companies, setCompanies] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [targetRowIndex, setTargetRowIndex] = useState(null);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [openSections, setOpenSections] = useState({
    general: true,
    accounting: false,
    system: false,
  });

  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  useEffect(() => {
    const t = localStorage.getItem("access_token");
    fetch(`${API_BASE_URL}/users`, {
      headers: t ? { Authorization: `Bearer ${t}` } : {}
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setOwnerOptions(data);
        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
      })
      .catch(() => { });
  }, []);

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchMode = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/mode-of-payment/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMode(data);
        const initialForm = {
          mode_name: data.mode_name || "",
          type: data.type || "",
          description: data.description || "",
          is_active: data.is_active !== undefined ? Boolean(data.is_active) : true,
          account_mappings: (data.account_mappings?.length
            ? data.account_mappings
            : [{ company_id: "", company_name: "", account_name: "" }]).map(m => ({
              company_id: m.company_id || "",
              company_name: m.company_name || "",
              account_name: m.account_name || ""
            }))
        };
        setEditForm(initialForm);
        originalDataRef.current = JSON.parse(JSON.stringify(initialForm));
        if (data?.assigned_to) setAssignedTo(data.assigned_to);
        if (data?.tags) {
          setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
        }
      }
    } catch (err) {
      console.error("Error fetching mode:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies(data);
        if (Array.isArray(data) && data.length === 1) {
          const singleComp = data[0];
          setEditForm(prev => ({
            ...prev,
            account_mappings: (prev.account_mappings || []).map(m =>
              (!m.company_id && !m.company_name)
                ? { ...m, company_id: singleComp.id, company_name: singleComp.company_name }
                : m
            )
          }));
        }
      }
    } catch (err) {
      console.error("Error fetching companies:", err);
    }
  };

  const fetchAccounts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/accounts?is_group=false&limit=1000`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAccounts(data);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const t = localStorage.getItem('access_token');
      if (!t) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(t.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${t}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "ModeOfPayment");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };

    checkPermissions();
    fetchCompanies();
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (initialData) {
      setMode(initialData);
      const initialForm = {
        mode_name: initialData.mode_name || "",
        type: initialData.type || "",
        description: initialData.description || "",
        is_active: initialData.is_active !== undefined ? Boolean(initialData.is_active) : true,
        account_mappings: (initialData.account_mappings?.length
          ? initialData.account_mappings
          : [{ company_id: "", company_name: "", account_name: "" }]).map(m => ({
            company_id: m.company_id || "",
            company_name: m.company_name || "",
            account_name: m.account_name || ""
          }))
      };
      setEditForm(initialForm);
      originalDataRef.current = JSON.parse(JSON.stringify(initialForm));
      if (initialData?.assigned_to) setAssignedTo(initialData.assigned_to);
      if (initialData?.tags) {
        setTags(Array.isArray(initialData.tags) ? initialData.tags : initialData.tags.split(',').map(t => t.trim()).filter(Boolean));
      }
      setIsEditing(true);
      setLoading(false);
    } else if (id !== 'new') {
      fetchMode();
    } else {
      setIsEditing(true);
      setMode({});
      setLoading(false);
    }
  }, [id, initialData]);

  const checkHasChanges = useCallback(() => {
    if (!originalDataRef.current) return false;
    const orig = originalDataRef.current;
    const curr = editForm;

    if ((curr.mode_name || "").trim() !== (orig.mode_name || "").trim()) return true;
    if ((curr.type || "") !== (orig.type || "")) return true;
    if (Boolean(curr.is_active) !== Boolean(orig.is_active)) return true;
    if ((curr.description || "").trim() !== (orig.description || "").trim()) return true;

    const currMappings = (curr.account_mappings || []).filter(m => m.company_id || m.company_name || m.account_name);
    const origMappings = (orig.account_mappings || []).filter(m => m.company_id || m.company_name || m.account_name);

    if (currMappings.length !== origMappings.length) return true;
    for (let i = 0; i < currMappings.length; i++) {
      const c = currMappings[i];
      const o = origMappings[i];
      if (String(c.company_id || "") !== String(o.company_id || "")) return true;
      if (String(c.company_name || "").trim() !== String(o.company_name || "").trim()) return true;
      if (String(c.account_name || "").trim() !== String(o.account_name || "").trim()) return true;
    }

    return false;
  }, [editForm]);

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    // Required fields validation
    if (!editForm.mode_name || !editForm.mode_name.trim()) {
      alert("Mode of Payment is required.");
      setError("Mode of payment name is required");
      return;
    }

    const invalidMapping = (editForm.account_mappings || []).find(
      m => m.account_name && !m.company_id && !m.company_name
    );
    if (invalidMapping) {
      alert("Company is required in Account Mapping.");
      setError("Company is required in Account Mapping.");
      return;
    }

    if (id !== 'new') {
      const hasChanges = checkHasChanges();
      if (!hasChanges) {
        const confirmNav = window.confirm("No changes to save.");
        if (confirmNav) {
          navigate("/mode-of-payment");
        }
        return;
      }

      const confirmSave = window.confirm("Are you sure you want to save changes?");
      if (!confirmSave) {
        return;
      }
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const filteredMappings = (editForm.account_mappings || [])
      .filter(mapping => mapping.company_id || mapping.account_name)
      .map(mapping => {
        const row = { ...mapping };
        if (row.company_id && !row.company_name) {
          const comp = companies.find(c => String(c.id) === String(row.company_id));
          if (comp) row.company_name = comp.company_name;
        }
        return row;
      });

    try {
      const isNew = id === 'new';
      const url = isNew ? `${API_BASE_URL}/mode-of-payment` : `${API_BASE_URL}/mode-of-payment/${id}`;
      const method = isNew ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mode_name: editForm.mode_name.trim(),
          type: editForm.type || "",
          description: editForm.description || "",
          is_active: Boolean(editForm.is_active),
          account_mappings: filteredMappings
        })
      });

      if (response.ok) {
        const updated = await response.json();
        setMode(updated);
        const updatedSnapshot = {
          mode_name: updated.mode_name || editForm.mode_name,
          type: updated.type || editForm.type,
          description: updated.description || editForm.description,
          is_active: updated.is_active !== undefined ? Boolean(updated.is_active) : Boolean(editForm.is_active),
          account_mappings: (updated.account_mappings?.length ? updated.account_mappings : editForm.account_mappings || []).map(m => ({
            company_id: m.company_id || "",
            company_name: m.company_name || "",
            account_name: m.account_name || ""
          }))
        };
        originalDataRef.current = JSON.parse(JSON.stringify(updatedSnapshot));

        const successMsg = isNew ? "Mode of payment created successfully!" : "Mode of payment updated successfully!";
        alert(successMsg);

        if (isModal && onSuccess) {
          onSuccess(updated);
          return;
        }

        if (location.state?.returnUrl) {
          navigate(location.state.returnUrl, {
            state: { ...location.state, newModeOfPayment: updated.mode_name },
            replace: true
          });
        } else {
          navigate("/mode-of-payment");
        }
      } else {
        const errorData = await response.json();
        alert(errorData.detail || "Failed to save mode of payment");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (isModal && onClose) {
      onClose();
      return;
    }
    if (id === 'new') {
      if (location.state?.returnUrl) {
        navigate(location.state.returnUrl, { replace: true });
      } else {
        navigate('/mode-of-payment');
      }
      return;
    }
    setIsEditing(false);
    if (mode) {
      setEditForm({
        mode_name: mode.mode_name || "",
        type: mode.type || "",
        description: mode.description || "",
        is_active: mode.is_active !== undefined ? mode.is_active : true,
        account_mappings: mode.account_mappings?.length
          ? mode.account_mappings
          : [{ company_id: "", company_name: "", account_name: "" }]
      });
    }
    setError("");
    setSuccess("");
  };

  const handleBack = () => {
    if (isModal && onClose) {
      onClose();
      return;
    }
    if (location.state?.returnUrl) {
      navigate(location.state.returnUrl, { replace: true });
    } else {
      navigate('/mode-of-payment');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this mode of payment?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/mode-of-payment/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Mode of payment deleted successfully!");
        navigate('/mode-of-payment');
      } else {
        const errData = await res.json();
        alert(errData.detail || "Failed to delete");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting mode of payment");
    }
  };

  const handleAccountChange = (index, field, value) => {
    setEditForm(prev => {
      const updatedMappings = [...(prev.account_mappings || [])];
      updatedMappings[index] = { ...updatedMappings[index], [field]: value };

      if (field === 'company_id') {
        const selectedCompany = companies.find(c => String(c.id) === String(value));
        if (selectedCompany) {
          updatedMappings[index].company_name = selectedCompany.company_name;
        }
      }

      return { ...prev, account_mappings: updatedMappings };
    });
  };

  const addAccountRow = () => {
    setEditForm(prev => ({
      ...prev,
      account_mappings: [
        ...prev.account_mappings,
        { company_id: "", company_name: "", account_name: "" }
      ]
    }));
  };

  const removeAccountRow = (index) => {
    if (editForm.account_mappings.length <= 1) {
      setEditForm(prev => ({
        ...prev,
        account_mappings: [{ company_id: "", company_name: "", account_name: "" }]
      }));
      return;
    }
    const updatedMappings = editForm.account_mappings.filter((_, i) => i !== index);
    setEditForm(prev => ({ ...prev, account_mappings: updatedMappings }));
  };

  const handleCompanyCreated = async (newCompany) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    await fetchCompanies();
    if (newCompany && targetRowIndex !== null) {
      const compName = newCompany.company_name || newCompany.name;
      const compId = newCompany.id;
      if (compId) handleAccountChange(targetRowIndex, 'company_id', compId);
      if (compName) handleAccountChange(targetRowIndex, 'company_name', compName);
    }
    setShowCompanyModal(false);
    setTargetRowIndex(null);
  };

  const handleAccountCreated = async (newAccount) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    await fetchAccounts();
    const accName = newAccount?.account_name || newAccount?.name;
    if (accName && targetRowIndex !== null) {
      handleAccountChange(targetRowIndex, 'account_name', accName);
    }
    setShowAccountModal(false);
    setTargetRowIndex(null);
  };

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ color: 'var(--pl-text-muted)', fontSize: '13.5px', fontWeight: 500 }}>
            Loading Mode of Payment...
          </div>
        </div>
      </>
    );
  }

  const renderFormContainer = () => (
    <div className="pl-form-container">
      {/* SECTION 1: BASIC INFORMATION */}
      <div className="clp-section-card">
        <div className="clp-section-header">
          <span className="clp-section-number-badge">01</span>
          <h3 className="clp-section-title">Basic Information</h3>
        </div>
        <div className="clp-section-body">
          <div className="pl-grid-2">
            {/* Left Column */}
            <div className="pl-col">
              <div className="pl-field-group">
                <label className="pl-field-label">
                  Mode of Payment <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="pl-input"
                  value={editForm.mode_name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, mode_name: e.target.value }))}
                  placeholder="e.g. Cash, Credit Card, Wire"
                  required
                />
              </div>

              <div className="pl-field-group">
                <label className="pl-field-label">Type</label>
                <SearchableSelect
                  options={["Cash", "Bank", "General", "Phone"]}
                  value={editForm.type}
                  onChange={(val) => setEditForm(prev => ({ ...prev, type: val }))}
                  placeholder="Select type..."
                  searchable={false}
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="pl-col">
              <div className="pl-checkbox-group">
                <ToggleSwitch
                  id="mop-detail-active"
                  checked={Boolean(editForm.is_active)}
                  onChange={(e) => setEditForm(prev => ({ ...prev, is_active: e.target.checked }))}
                  label="Active"
                  labelClassName="pl-checkbox-label"
                />
              </div>

              <div className="pl-field-group">
                <label className="pl-field-label">Description</label>
                <textarea
                  className="pl-input"
                  style={{ height: '70px', padding: '8px 10px', resize: 'vertical' }}
                  value={editForm.description}
                  onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter description..."
                  rows="3"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: ACCOUNT MAPPING */}
      <div className="clp-section-card">
        <div className="clp-section-header">
          <span className="clp-section-number-badge">02</span>
          <h3 className="clp-section-title">Account Mapping</h3>
        </div>
        <div className="clp-section-body">
          <div className="pl-table-wrapper">
            <table className="pl-table">
              <thead>
                <tr>
                  <th style={{ width: '45px', textAlign: 'center' }}>No.</th>
                  <th style={{ width: '45%' }}>
                    Company <span className="req">*</span>
                  </th>
                  <th style={{ width: '45%' }}>Default Account</th>
                  <th style={{ width: '45px', textAlign: 'center' }}>
                    <Settings size={14} style={{ color: 'var(--pl-th-color, #64748b)', display: 'inline-block', verticalAlign: 'middle' }} />
                  </th>
                </tr>
              </thead>
              <tbody>
                {(editForm.account_mappings || []).map((mapping, index) => (
                  <tr key={index}>
                    <td style={{ textAlign: 'center', color: 'var(--pl-text-muted)' }}>
                      {index + 1}
                    </td>
                    <td>
                      <SearchableSelect
                        options={companies.map(c => c.company_name).filter(Boolean)}
                        value={mapping.company_name || companies.find(c => String(c.id) === String(mapping.company_id))?.company_name || ""}
                        onChange={(compName) => {
                          const found = companies.find(c => c.company_name === compName);
                          handleAccountChange(index, 'company_id', found ? found.id : "");
                          handleAccountChange(index, 'company_name', compName || "");
                          handleAccountChange(index, 'account_name', "");
                        }}
                        placeholder="Select Company..."
                        entityName="Company"
                        onCreateNew={() => {
                          setTargetRowIndex(index);
                          setShowCompanyModal(true);
                        }}
                      />
                    </td>
                    <td>
                      <SearchableSelect
                        options={accounts
                          .filter(a => !a.is_group && !a.disabled)
                          .filter(a => !mapping.company_id || String(a.company) === String(mapping.company_id) || a.company === mapping.company_name)
                          .filter(a => {
                            if (editForm.type === "Cash") return a.account_type === "Cash";
                            if (editForm.type === "Bank") return a.account_type === "Bank";
                            return true;
                          })
                          .map(a => a.account_name)
                          .filter(Boolean)}
                        value={mapping.account_name}
                        onChange={(val) => handleAccountChange(index, 'account_name', val)}
                        placeholder="Select Account..."
                        entityName="Account"
                        onCreateNew={() => {
                          setTargetRowIndex(index);
                          setShowAccountModal(true);
                        }}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="pl-row-action-btn"
                        onClick={() => removeAccountRow(index)}
                        title="Remove row"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pl-table-footer">
            <button
              type="button"
              className="pl-btn-secondary"
              onClick={addAccountRow}
            >
              <Plus size={12} />
              <span>Add Row</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => (
    <div className="pl-form-shell">
      {/* Header matching CreateShippingRule */}
      <div className="clp-header pl-header">
        <div className="clp-header-left pl-header-left">
          <div className="clp-title-row pl-title-row">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleBack}
              title="Go Back"
            >
              <div className="green-box">
                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <h1 className="clp-title pl-title">
              {id === 'new'
                ? `New ${getDoctypeAlias('Mode of Payment')}`
                : (editForm.mode_name || mode?.mode_name || `Edit ${getDoctypeAlias('Mode of Payment')}`)}
            </h1>
            <div className="clp-status-pill pl-status-pill">
              <div className={`clp-status-dot ${id === 'new' ? 'not-saved' : (!editForm.is_active ? 'disabled' : '')}`} />
              {id === 'new' ? "NOT SAVED" : (editForm.is_active ? "ACTIVE" : "INACTIVE")}
            </div>
          </div>
        </div>

        <div className="clp-header-actions pl-header-actions">
          <button
            type="button"
            className="primary-btn-3d clp-save-btn-compact"
            onClick={handleSave}
            disabled={saving}
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  {saving ? (
                    <>
                      <div className="mop-spinner" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Save</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Form Body */}
      <div className="pl-body">
        {id === 'new' ? (
          renderFormContainer()
        ) : (
          <div className="pl-layout">
            {/* Main Editable Form Column */}
            <div className="pl-main-column">
              {renderFormContainer()}
            </div>

            {/* Right: Live Summary Sidebar */}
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
                  <span className="ls-panel-id" title={editForm.mode_name || mode?.mode_name || id}>
                    {editForm.mode_name || mode?.mode_name || (id === 'new' ? 'New Mode' : id)}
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
                      <span className="ls-row-preview">{editForm.is_active ? 'Active' : 'Inactive'}</span>
                      <svg className={`ls-chevron${openSections.general ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.general ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v" style={{ color: editForm.is_active ? '#10b981' : '#ef4444' }}>
                          {editForm.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Mode Name</span>
                        <span className="ls-v">{editForm.mode_name || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Type</span>
                        <span className="ls-v">{editForm.type || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Description</span>
                        <span className="ls-v">{editForm.description || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Accounting Details */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('accounting')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Account Mapping</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">
                        {(editForm.account_mappings || []).filter(m => m.company_id || m.company_name).length} Mapped
                      </span>
                      <svg className={`ls-chevron${openSections.accounting ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.accounting ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Total Mapped</span>
                        <span className="ls-v">
                          {(editForm.account_mappings || []).filter(m => m.company_id || m.company_name).length} Companies
                        </span>
                      </div>
                      {(editForm.account_mappings || [])
                        .filter(m => m.company_id || m.company_name)
                        .map((m, idx) => (
                          <div className="ls-kv" key={idx}>
                            <span className="ls-k">{m.company_name || m.company_id}</span>
                            <span className="ls-v">{m.account_name || '—'}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Accordion 3: System Information (if record exists) */}
                {mode && id !== 'new' && (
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
                        <span className="ls-row-preview">{formatDate(mode.created_at)}</span>
                        <svg className={`ls-chevron${openSections.system ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                    <div className={`ls-body${openSections.system ? ' open' : ''}`}>
                      <div className="ls-body-inner">
                        <div className="ls-kv">
                          <span className="ls-k">Record ID</span>
                          <span className="ls-v" style={{ fontFamily: 'monospace', fontSize: 11 }}>{mode.id || id}</span>
                        </div>
                        {mode.created_at && (
                          <div className="ls-kv">
                            <span className="ls-k">Created Date</span>
                            <span className="ls-v">{formatDate(mode.created_at)}</span>
                          </div>
                        )}
                        {mode.updated_at && (
                          <div className="ls-kv">
                            <span className="ls-k">Last Updated</span>
                            <span className="ls-v">{formatDate(mode.updated_at)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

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
                      doctype="mode-of-payment"
                      docId={id}
                      assignedTo={assignedTo || ""}
                      onAssignedTo={(email) => setAssignedTo(email)}
                      ownerOptions={ownerOptions}
                      tags={Array.isArray(tags) ? tags.join(", ") : (tags || "")}
                      onTagsChange={(newTags) => {
                        setTags(typeof newTags === 'string' ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags);
                      }}
                    />
                    {id && id !== "new" && (
                      <ActivityLog doctype="ModeOfPayment" docId={String(id)} />
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {isModal ? (
        <div
          className="mop-modal-overlay"
          onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}
        >
          {renderContent()}
        </div>
      ) : (
        renderContent()
      )}

      {/* Modals for Create New */}
      {showCompanyModal && (
        <CompanyCreateModal
          isOpen={showCompanyModal}
          onClose={() => {
            setShowCompanyModal(false);
            setTargetRowIndex(null);
          }}
          onSubmit={handleCompanyCreated}
          onSuccess={handleCompanyCreated}
          isEditing={false}
        />
      )}

      {showAccountModal && (
        <AccountModal
          isOpen={showAccountModal}
          onClose={() => {
            setShowAccountModal(false);
            setTargetRowIndex(null);
          }}
          onSuccess={handleAccountCreated}
          onSubmit={handleAccountCreated}
          initialData={
            targetRowIndex !== null && (editForm.account_mappings[targetRowIndex]?.company_name || editForm.account_mappings[targetRowIndex]?.company_id)
              ? { company: editForm.account_mappings[targetRowIndex].company_name || editForm.account_mappings[targetRowIndex].company_id }
              : undefined
          }
          isEditing={false}
        />
      )}
    </>
  );
}