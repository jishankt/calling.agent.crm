import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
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
  Settings,
  Layers,
  Clock,
  Percent,
  Tag
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import RecordSidebar from "../common/RecordSidebar";
import PaymentTermModal from "./PaymentTermModal";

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
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 24px 28px;
    box-shadow: var(--pl-card-shadow);
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    overflow: visible;
  }

  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .clp-section-card { background: var(--pl-card-bg, #ffffff); border: 1px solid var(--pl-card-border, #e2e8f0); border-radius: 12px; box-shadow: var(--pl-card-shadow, 0 1px 3px rgba(15, 23, 42, 0.04)); overflow: visible; }
  .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--pl-card-border, #f1f5f9); }
  .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
  .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 7px; background: #eff6ff; color: #2563eb; font-size: 11.5px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
  html[data-theme="dark"] .clp-section-number-badge, [data-theme="dark"] .clp-section-number-badge { background: rgba(0, 168, 120, 0.15); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
  .clp-section-title { font-size: 14px; font-weight: 700; color: var(--pl-card-title-color, #0f172a); }
  .clp-section-body { padding: 18px 20px; }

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
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    background: var(--pl-table-wrapper-bg);
    display: block;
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
    max-width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }
  .pl-summary-column {
    flex: 0 0 320px;
    min-width: 0;
    max-width: 100%;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
  }
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column !important;
      gap: 16px !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    .pl-summary-column {
      flex: 1 1 auto !important;
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      position: static !important;
    }
    .pl-main-column {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
    }
    .ls-panel {
      max-height: none !important;
      overflow: visible !important;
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

  /* Responsive Queries */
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
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      overflow-x: hidden !important;
    }
    .pl-layout {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
    }
    .pl-main-column {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }
    .pl-summary-column {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
      width: 100% !important;
    }
    .pl-col {
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-field-group {
      width: 100% !important;
    }
    .pl-section-divider {
      margin: 16px 0 !important;
    }
    .pl-table-wrapper {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      width: 100% !important;
      max-width: 100% !important;
      border-radius: 6px !important;
      display: block !important;
      box-sizing: border-box !important;
    }
    .pl-table {
      min-width: 560px !important;
      width: 100% !important;
    }
    .pl-table th, .pl-table td {
      padding: 7px 8px !important;
      font-size: 11px !important;
    }
    .pl-table th {
      font-size: 10px !important;
    }
    .pl-table-footer {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: space-between !important;
      align-items: center !important;
      gap: 10px !important;
      padding: 8px 4px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .pl-btn-secondary {
      height: 26px !important;
      padding: 0 8px !important;
      font-size: 10.5px !important;
    }
    .ls-panel {
      border-radius: 10px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    .ls-panel-head {
      padding: 11px 12px !important;
    }
    .ls-row {
      padding: 9px 12px !important;
    }
    .ls-body-inner {
      padding: 10px 12px 12px !important;
    }
    .ls-record-wrap {
      padding: 10px 12px 14px !important;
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
      gap: 10px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      overflow-x: hidden !important;
    }
    .pl-form-container {
      padding: 12px 10px !important;
      border-radius: 8px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
    }
    .pl-section-title {
      font-size: 12px !important;
      margin-bottom: 8px !important;
    }
    .pl-table-wrapper {
      border-radius: 6px !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    .pl-table {
      min-width: 520px !important;
    }
    .pl-table th, .pl-table td {
      padding: 6px 7px !important;
      font-size: 10.5px !important;
    }
    .pl-table-footer {
      flex-direction: column !important;
      align-items: flex-start !important;
      gap: 8px !important;
      width: 100% !important;
    }
    .ls-panel {
      border-radius: 8px !important;
      width: 100% !important;
      max-width: 100% !important;
    }
  }

  /* Portaled Searchable Term Dropdown Menu (Overlays on top of table) */
  .pl-term-dropdown-menu {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }
  .pl-term-dropdown-option {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 12px;
    color: #0f172a;
    border-bottom: 1px solid #f1f5f9;
    transition: background 0.15s ease;
    display: flex;
    align-items: center;
  }
  .pl-term-dropdown-option:hover {
    background: #f8fafc;
  }
  .pl-term-dropdown-empty {
    padding: 10px 12px;
    color: #94a3b8;
    font-size: 12px;
    font-style: italic;
  }
  .pl-term-dropdown-create-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    border-top: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #2563eb;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .pl-term-dropdown-create-btn:hover {
    background: #eff6ff;
  }

  html[data-theme="dark"] .pl-term-dropdown-menu,
  [data-theme="dark"] .pl-term-dropdown-menu {
    background: #1e293b;
    border-color: #334155;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
  }
  html[data-theme="dark"] .pl-term-dropdown-option,
  [data-theme="dark"] .pl-term-dropdown-option {
    color: #f1f5f9;
    border-bottom-color: #334155;
  }
  html[data-theme="dark"] .pl-term-dropdown-option:hover,
  [data-theme="dark"] .pl-term-dropdown-option:hover {
    background: #334155;
  }
  html[data-theme="dark"] .pl-term-dropdown-empty,
  [data-theme="dark"] .pl-term-dropdown-empty {
    color: #64748b;
  }
  html[data-theme="dark"] .pl-term-dropdown-create-btn,
  [data-theme="dark"] .pl-term-dropdown-create-btn {
    background: #0f172a;
    border-top-color: #334155;
    color: #60a5fa;
  }
  html[data-theme="dark"] .pl-term-dropdown-create-btn:hover,
  [data-theme="dark"] .pl-term-dropdown-create-btn:hover {
    background: #1e293b;
  }
`;

function SearchableTermSelect({
  terms = [],
  value,
  onChange,
  placeholder = "Select Payment Term...",
  disabled = false,
  onCreateNew
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 240 });
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const selectedTerm = terms.find(t => String(t.id) === String(value));
  const displayValue = isOpen ? searchTerm : (selectedTerm ? selectedTerm.term_name : "");

  const updatePosition = useCallback(() => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const dropdownHeight = 220;
      const openUpward = spaceBelow < dropdownHeight && rect.top > dropdownHeight;
      const targetWidth = Math.max(rect.width, 240);
      const screenW = window.innerWidth || 360;
      const clampedLeft = Math.max(8, Math.min(rect.left, screenW - targetWidth - 8));
      setDropdownPos({
        top: openUpward ? Math.max(8, rect.top - dropdownHeight - 4) : rect.bottom + 4,
        left: clampedLeft,
        width: Math.min(targetWidth, screenW - 16)
      });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      return;
    }

    updatePosition();

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    const handleClickOutside = (e) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        inputRef.current && !inputRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, updatePosition]);

  const filtered = (terms || []).filter(t => {
    if (!t) return false;
    const name = (t.term_name || "").toLowerCase();
    return name.includes((isOpen ? searchTerm : "").toLowerCase());
  });

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        ref={inputRef}
        type="text"
        className="pl-table-input"
        value={displayValue}
        onFocus={() => {
          if (!disabled) {
            updatePosition();
            setIsOpen(true);
          }
        }}
        onClick={() => {
          if (!disabled) {
            updatePosition();
            setIsOpen(true);
          }
        }}
        onChange={(e) => {
          const val = e.target.value;
          setSearchTerm(val);
          if (!isOpen) {
            updatePosition();
            setIsOpen(true);
          }
          if (val === "") onChange("");
        }}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        style={{ paddingRight: '26px', cursor: disabled ? 'default' : 'text' }}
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
      {isOpen && !disabled && createPortal(
        <div
          ref={dropdownRef}
          className="pl-term-dropdown-menu"
          style={{
            position: 'fixed',
            top: `${dropdownPos.top}px`,
            left: `${dropdownPos.left}px`,
            width: `${dropdownPos.width}px`,
            zIndex: 999999
          }}
        >
          <div style={{ flex: 1, overflowY: 'auto', maxHeight: '180px' }}>
            {filtered.length > 0 ? (
              filtered.map((t) => (
                <div
                  key={t.id}
                  className="pl-term-dropdown-option"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(t.id);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                >
                  {t.term_name}
                </div>
              ))
            ) : (
              <div className="pl-term-dropdown-empty">
                No payment terms found
              </div>
            )}
          </div>

          {onCreateNew && (
            <div
              className="pl-term-dropdown-create-btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setIsOpen(false);
                setSearchTerm("");
                onCreateNew();
              }}
            >
              <Plus size={13} />
              <span>Create New {getDoctypeAlias('Payment Term')}</span>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

const INITIAL_ROW = {
  payment_term_id: "",
  invoice_portion: "",
  term_name: "",
  description: "",
  due_date_based_on: "Day(s) after invoice date",
  credit_days: 0,
  discount_info: "—"
};

const INITIAL_FORM = {
  template_name: "",
  allocate_payment_based_on_terms: false,
  description: "",
  is_active: true,
  rows: [{ ...INITIAL_ROW }]
};

export default function PaymentTermsTemplateDetail({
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

  const [template, setTemplate] = useState(initialData || null);
  const [loading, setLoading] = useState(!initialData && id !== 'new');
  const [editForm, setEditForm] = useState(
    initialData
      ? {
        template_name: initialData.template_name || "",
        allocate_payment_based_on_terms: Boolean(initialData.allocate_payment_based_on_terms),
        description: initialData.description || "",
        is_active: initialData.is_active !== undefined ? Boolean(initialData.is_active) : true,
        rows: initialData.rows?.length
          ? initialData.rows.map(r => ({
            payment_term_id: r.payment_term_id || "",
            invoice_portion: r.invoice_portion !== undefined ? String(r.invoice_portion) : "",
            term_name: r.payment_term?.term_name || "",
            description: r.description || r.payment_term?.description || "",
            due_date_based_on: r.due_date_based_on || r.payment_term?.due_date_based_on || "Day(s) after invoice date",
            credit_days: r.credit_days !== undefined ? r.credit_days : (r.payment_term?.credit_days || 0),
            discount_info: r.payment_term?.discount_value
              ? `${r.payment_term.discount_value}${r.payment_term.discount_type === "Percentage" ? "%" : " fixed"}`
              : "—"
          }))
          : [{ ...INITIAL_ROW }]
      }
      : INITIAL_FORM
  );
  const originalDataRef = useRef(null);
  const [paymentTerms, setPaymentTerms] = useState([]);
  const [showPaymentTermModal, setShowPaymentTermModal] = useState(false);
  const [targetRowIndex, setTargetRowIndex] = useState(null);
  const [canWrite, setCanWrite] = useState(true);
  const [canDelete, setCanDelete] = useState(true);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [openSections, setOpenSections] = useState({
    general: true,
    terms: false,
    system: false,
  });

  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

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

  // Fetch Users for sidebar assignment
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

  const fetchPaymentTerms = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment-terms?is_active=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPaymentTerms(data);
        return data;
      }
    } catch (err) {
      console.error("Error fetching payment terms:", err);
    }
    return [];
  };

  const fetchTemplate = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/payment-terms-templates/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTemplate(data);
        const initialForm = {
          template_name: data.template_name || "",
          allocate_payment_based_on_terms: Boolean(data.allocate_payment_based_on_terms),
          description: data.description || "",
          is_active: data.is_active !== undefined ? Boolean(data.is_active) : true,
          rows: (data.rows?.length ? data.rows : []).map(r => ({
            payment_term_id: r.payment_term_id || "",
            invoice_portion: r.invoice_portion !== undefined ? String(r.invoice_portion) : "",
            term_name: r.payment_term?.term_name || "",
            description: r.description || r.payment_term?.description || "",
            due_date_based_on: r.due_date_based_on || r.payment_term?.due_date_based_on || "Day(s) after invoice date",
            credit_days: r.credit_days !== undefined ? r.credit_days : (r.payment_term?.credit_days || 0),
            discount_info: r.payment_term?.discount_value
              ? `${r.payment_term.discount_value}${r.payment_term.discount_type === "Percentage" ? "%" : " fixed"}`
              : "—"
          }))
        };
        if (initialForm.rows.length === 0) {
          initialForm.rows = [{ ...INITIAL_ROW }];
        }
        setEditForm(initialForm);
        originalDataRef.current = JSON.parse(JSON.stringify(initialForm));
        if (data?.assigned_to) setAssignedTo(data.assigned_to);
        if (data?.tags) {
          setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
        }
      }
    } catch (err) {
      console.error("Error fetching template:", err);
    } finally {
      setLoading(false);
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
        const perm = data.permissions?.find(p => p.doctype === "PaymentTermsTemplate");
        setCanWrite(perm?.can_write ?? true);
        setCanDelete(perm?.can_delete ?? true);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };

    checkPermissions();
    fetchPaymentTerms();
  }, []);

  useEffect(() => {
    if (initialData) {
      setTemplate(initialData);
      const initialForm = {
        template_name: initialData.template_name || "",
        allocate_payment_based_on_terms: Boolean(initialData.allocate_payment_based_on_terms),
        description: initialData.description || "",
        is_active: initialData.is_active !== undefined ? Boolean(initialData.is_active) : true,
        rows: (initialData.rows?.length ? initialData.rows : []).map(r => ({
          payment_term_id: r.payment_term_id || "",
          invoice_portion: r.invoice_portion !== undefined ? String(r.invoice_portion) : "",
          term_name: r.payment_term?.term_name || "",
          description: r.description || r.payment_term?.description || "",
          due_date_based_on: r.due_date_based_on || r.payment_term?.due_date_based_on || "Day(s) after invoice date",
          credit_days: r.credit_days !== undefined ? r.credit_days : (r.payment_term?.credit_days || 0),
          discount_info: r.payment_term?.discount_value
            ? `${r.payment_term.discount_value}${r.payment_term.discount_type === "Percentage" ? "%" : " fixed"}`
            : "—"
        }))
      };
      if (initialForm.rows.length === 0) {
        initialForm.rows = [{ ...INITIAL_ROW }];
      }
      setEditForm(initialForm);
      originalDataRef.current = JSON.parse(JSON.stringify(initialForm));
      if (initialData?.assigned_to) setAssignedTo(initialData.assigned_to);
      if (initialData?.tags) {
        setTags(Array.isArray(initialData.tags) ? initialData.tags : initialData.tags.split(',').map(t => t.trim()).filter(Boolean));
      }
      setLoading(false);
    } else if (id !== 'new') {
      fetchTemplate();
    } else {
      setTemplate({});
      setLoading(false);
    }
  }, [id, initialData]);

  const totalPortion = useMemo(() => {
    const total = (editForm.rows || []).reduce((sum, row) => {
      const portion = parseFloat(row.invoice_portion);
      return sum + (isNaN(portion) ? 0 : portion);
    }, 0);
    return Math.round(total * 100) / 100;
  }, [editForm.rows]);

  const checkHasChanges = useCallback(() => {
    if (!originalDataRef.current) return false;
    const orig = originalDataRef.current;
    const curr = editForm;

    if ((curr.template_name || "").trim() !== (orig.template_name || "").trim()) return true;
    if (Boolean(curr.allocate_payment_based_on_terms) !== Boolean(orig.allocate_payment_based_on_terms)) return true;
    if (Boolean(curr.is_active) !== Boolean(orig.is_active)) return true;
    if ((curr.description || "").trim() !== (orig.description || "").trim()) return true;

    const currRows = curr.rows || [];
    const origRows = orig.rows || [];
    if (currRows.length !== origRows.length) return true;
    for (let i = 0; i < currRows.length; i++) {
      if (String(currRows[i].payment_term_id || "") !== String(origRows[i].payment_term_id || "")) return true;
      if (String(currRows[i].invoice_portion || "") !== String(origRows[i].invoice_portion || "")) return true;
    }

    return false;
  }, [editForm]);

  const handleTermChange = (index, termId) => {
    const updatedRows = [...editForm.rows];
    if (!termId) {
      updatedRows[index] = {
        ...updatedRows[index],
        payment_term_id: "",
        term_name: "",
        description: "",
        due_date_based_on: "—",
        credit_days: 0,
        discount_info: "—"
      };
    } else {
      const found = paymentTerms.find(t => String(t.id) === String(termId));
      if (found) {
        updatedRows[index] = {
          ...updatedRows[index],
          payment_term_id: found.id,
          term_name: found.term_name || "",
          description: found.description || "",
          due_date_based_on: found.due_date_based_on || "Day(s) after invoice date",
          credit_days: found.credit_days !== undefined ? found.credit_days : 0,
          discount_info: found.discount_value
            ? `${found.discount_value}${found.discount_type === "Percentage" ? "%" : " fixed"}`
            : "—"
        };
      } else {
        updatedRows[index] = {
          ...updatedRows[index],
          payment_term_id: termId
        };
      }
    }
    setEditForm(prev => ({ ...prev, rows: updatedRows }));
  };

  const handlePortionChange = (index, portionVal) => {
    const updatedRows = [...editForm.rows];
    updatedRows[index] = {
      ...updatedRows[index],
      invoice_portion: portionVal
    };
    setEditForm(prev => ({ ...prev, rows: updatedRows }));
  };

  const addRow = () => {
    setEditForm(prev => ({
      ...prev,
      rows: [
        ...prev.rows,
        { ...INITIAL_ROW }
      ]
    }));
  };

  const removeRow = (index) => {
    if (editForm.rows.length <= 1) {
      setEditForm(prev => ({
        ...prev,
        rows: [{ ...INITIAL_ROW }]
      }));
      return;
    }
    const updatedRows = editForm.rows.filter((_, i) => i !== index);
    setEditForm(prev => ({ ...prev, rows: updatedRows }));
  };

  const handlePaymentTermCreated = async (newTerm) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    await fetchPaymentTerms();
    if (newTerm && targetRowIndex !== null) {
      const termId = newTerm.id;
      if (termId) handleTermChange(targetRowIndex, termId);
    }
    setShowPaymentTermModal(false);
    setTargetRowIndex(null);
  };

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!editForm.template_name || !editForm.template_name.trim()) {
      alert("Template Name is required.");
      setError("Template Name is required.");
      return;
    }

    const validRows = (editForm.rows || []).filter(r => r.payment_term_id);
    if (validRows.length === 0) {
      alert("Please add at least one payment term.");
      setError("Please add at least one payment term.");
      return;
    }

    const hasInvalidPortion = validRows.some(r => !r.invoice_portion || parseFloat(r.invoice_portion) <= 0);
    if (hasInvalidPortion) {
      alert("All payment terms must have an invoice portion greater than 0%.");
      setError("All payment terms must have an invoice portion greater than 0%.");
      return;
    }

    const total = validRows.reduce((sum, r) => sum + (parseFloat(r.invoice_portion) || 0), 0);
    const roundedTotal = Math.round(total * 100) / 100;
    if (roundedTotal !== 100) {
      alert(`Invoice portions must sum to 100%. Current total: ${roundedTotal}%`);
      setError(`Invoice portions must sum to 100%. Current total: ${roundedTotal}%`);
      return;
    }

    if (id !== 'new') {
      const hasChanges = checkHasChanges();
      if (!hasChanges) {
        const confirmNav = window.confirm("No changes to save.");
        if (confirmNav) {
          navigate("/payment-terms-templates");
        }
        return;
      }

      const confirmSave = window.confirm("Are you sure want to save changes?");
      if (!confirmSave) {
        return;
      }
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const isNew = id === 'new';
      const url = isNew ? `${API_BASE_URL}/payment-terms-templates` : `${API_BASE_URL}/payment-terms-templates/${id}`;
      const method = isNew ? "POST" : "PUT";

      const payload = {
        template_name: editForm.template_name.trim(),
        allocate_payment_based_on_terms: Boolean(editForm.allocate_payment_based_on_terms),
        description: editForm.description || "",
        is_active: Boolean(editForm.is_active),
        rows: validRows.map((r, idx) => ({
          payment_term_id: parseInt(r.payment_term_id, 10),
          invoice_portion: parseFloat(r.invoice_portion),
          idx: idx
        }))
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const updated = await response.json();
        setTemplate(updated);
        originalDataRef.current = JSON.parse(JSON.stringify(editForm));

        const successMsg = isNew
          ? "Payment terms template created successfully!"
          : "Payment terms template updated successfully!";
        alert(successMsg);

        if (isModal && onSuccess) {
          onSuccess(updated);
          return;
        }

        if (location.state?.returnUrl) {
          navigate(location.state.returnUrl, {
            state: { ...location.state, newPaymentTermsTemplate: updated.template_name },
            replace: true
          });
        } else {
          navigate("/payment-terms-templates");
        }
      } else {
        const errorData = await response.json();
        alert(errorData.detail || "Failed to save payment terms template");
        setError(errorData.detail || "Failed to save payment terms template");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to server");
      setError("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (isModal && onClose) {
      onClose();
      return;
    }
    if (location.state?.returnUrl) {
      navigate(location.state.returnUrl, { replace: true });
    } else {
      navigate('/payment-terms-templates');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this payment terms template? This action cannot be undone.")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/payment-terms-templates/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Payment terms template deleted successfully!");
        navigate('/payment-terms-templates');
      } else {
        const errData = await res.json();
        alert(errData.detail || "Failed to delete");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting payment terms template");
    }
  };

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ color: 'var(--pl-text-muted)', fontSize: '13.5px', fontWeight: 500 }}>
            Loading Payment Terms Template...
          </div>
        </div>
      </>
    );
  }

  const renderFormContainer = () => (
    <div className="clp-section-stack">
      {/* SECTION 1: BASIC INFORMATION */}
      <div className="clp-section-card">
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
          <div className="pl-field-group">
            <label className="pl-field-label">
              Template Name <span className="req">*</span>
            </label>
            <input
              type="text"
              className="pl-input"
              value={editForm.template_name}
              onChange={(e) => setEditForm(prev => ({ ...prev, template_name: e.target.value }))}
              placeholder="e.g. Standard Terms, 50-50 Split"
              required
            />
          </div>

          <div className="pl-checkbox-group">
            <label className="pl-checkbox-label">
              <input
                type="checkbox"
                className="pl-checkbox"
                checked={Boolean(editForm.allocate_payment_based_on_terms)}
                onChange={(e) => setEditForm(prev => ({ ...prev, allocate_payment_based_on_terms: e.target.checked }))}
              />
              <span>Allocate Payment Based on Terms</span>
            </label>
          </div>
        </div>

        {/* Right Column */}
        <div className="pl-col">
          <div className="pl-checkbox-group">
            <label className="pl-checkbox-label">
              <input
                type="checkbox"
                className="pl-checkbox"
                checked={Boolean(editForm.is_active)}
                onChange={(e) => setEditForm(prev => ({ ...prev, is_active: e.target.checked }))}
              />
              <span>Active</span>
            </label>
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

      {/* SECTION 2: PAYMENT TERMS SCHEDULE */}
      <div className="clp-section-card">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <span className="clp-section-number-badge">02</span>
            <span className="clp-section-title">Payment Terms Schedule</span>
          </div>
        </div>
        <div className="clp-section-body">
      <div className="pl-table-wrapper">
        <table className="pl-table">
          <thead>
            <tr>
              <th style={{ width: '45px', textAlign: 'center' }}>No.</th>
              <th style={{ width: '28%' }}>
                Payment Term <span className="req">*</span>
              </th>
              <th style={{ width: '18%' }}>
                Invoice Portion (%) <span className="req">*</span>
              </th>
              <th style={{ width: '22%' }}>Due Date Based On</th>
              <th style={{ width: '14%' }}>Credit Days</th>
              <th style={{ width: '18%' }}>Discount</th>
              <th style={{ width: '45px', textAlign: 'center' }}>
                <Settings size={14} style={{ color: 'var(--pl-th-color, #64748b)', display: 'inline-block', verticalAlign: 'middle' }} />
              </th>
            </tr>
          </thead>
          <tbody>
            {(editForm.rows || []).map((row, index) => (
              <tr key={index}>
                <td style={{ textAlign: 'center', color: 'var(--pl-text-muted)' }}>
                  {index + 1}
                </td>
                <td>
                  <SearchableTermSelect
                    terms={paymentTerms}
                    value={row.payment_term_id}
                    onChange={(termId) => handleTermChange(index, termId)}
                    onCreateNew={() => {
                      setTargetRowIndex(index);
                      setShowPaymentTermModal(true);
                    }}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    max="100"
                    className="pl-table-input"
                    value={row.invoice_portion}
                    onChange={(e) => handlePortionChange(index, e.target.value)}
                    placeholder="e.g. 50"
                  />
                </td>
                <td style={{ color: 'var(--pl-td-color)', fontSize: '11.5px' }}>
                  {row.due_date_based_on || "—"}
                </td>
                <td style={{ color: 'var(--pl-td-color)', fontSize: '11.5px' }}>
                  {row.credit_days ? `${row.credit_days} days` : "0 days"}
                </td>
                <td style={{ color: 'var(--pl-td-color)', fontSize: '11.5px' }}>
                  {row.discount_info || "—"}
                </td>
                <td style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    className="pl-row-action-btn"
                    onClick={() => removeRow(index)}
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

      <div className="pl-table-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '12px' }}>
        <button
          type="button"
          className="pl-btn-secondary"
          onClick={addRow}
        >
          <Plus size={12} />
          <span>Add Row</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600 }}>
          <span style={{ color: 'var(--pl-field-label, #475569)' }}>Total Portion:</span>
          <span style={{
            fontSize: '13px',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '5px',
            background: totalPortion === 100 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            color: totalPortion === 100 ? '#10b981' : '#ef4444',
            border: `1px solid ${totalPortion === 100 ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`
          }}>
            {totalPortion}% {totalPortion === 100 ? "✓" : "(Must equal 100%)"}
          </span>
        </div>
      </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => (
    <div className="pl-form-shell">
      {/* Header matching ModeOfPaymentDetail */}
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
                ? `New ${getDoctypeAlias('Payment Terms Template')}`
                : (editForm.template_name || template?.template_name || `Edit ${getDoctypeAlias('Payment Terms Template')}`)}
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
                  <span className="ls-panel-id" title={editForm.template_name || template?.template_name || id}>
                    {editForm.template_name || template?.template_name || (id === 'new' ? 'New Template' : id)}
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
                        <span className="ls-k">Template Name</span>
                        <span className="ls-v">{editForm.template_name || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Allocation</span>
                        <span className="ls-v">
                          {editForm.allocate_payment_based_on_terms ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Description</span>
                        <span className="ls-v">{editForm.description || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Payment Terms Summary */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('terms')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Terms Schedule</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">
                        {(editForm.rows || []).filter(r => r.payment_term_id).length} Terms
                      </span>
                      <svg className={`ls-chevron${openSections.terms ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.terms ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Total Portion</span>
                        <span className="ls-v" style={{ color: totalPortion === 100 ? '#10b981' : '#ef4444' }}>
                          {totalPortion}% {totalPortion === 100 ? "✓" : ""}
                        </span>
                      </div>
                      {(editForm.rows || [])
                        .filter(r => r.payment_term_id)
                        .map((r, idx) => (
                          <div className="ls-kv" key={idx}>
                            <span className="ls-k">{r.term_name || `Term ${r.payment_term_id}`}</span>
                            <span className="ls-v">{r.invoice_portion ? `${r.invoice_portion}%` : '0%'}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Accordion 3: System Information (if record exists) */}
                {template && id !== 'new' && (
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
                        <span className="ls-row-preview">{formatDate(template.created_at)}</span>
                        <svg className={`ls-chevron${openSections.system ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                    <div className={`ls-body${openSections.system ? ' open' : ''}`}>
                      <div className="ls-body-inner">
                        <div className="ls-kv">
                          <span className="ls-k">Record ID</span>
                          <span className="ls-v" style={{ fontFamily: 'monospace', fontSize: 11 }}>{template.id || id}</span>
                        </div>
                        {template.created_at && (
                          <div className="ls-kv">
                            <span className="ls-k">Created Date</span>
                            <span className="ls-v">{formatDate(template.created_at)}</span>
                          </div>
                        )}
                        {template.updated_at && (
                          <div className="ls-kv">
                            <span className="ls-k">Last Updated</span>
                            <span className="ls-v">{formatDate(template.updated_at)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Record Actions in Live Summary */}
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
                      doctype="PaymentTermsTemplate"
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

      {/* Modal for Create New Payment Term */}
      {showPaymentTermModal && (
        <PaymentTermModal
          isOpen={showPaymentTermModal}
          onClose={() => {
            setShowPaymentTermModal(false);
            setTargetRowIndex(null);
          }}
          onSubmit={handlePaymentTermCreated}
          onSuccess={handlePaymentTermCreated}
          isEditing={false}
        />
      )}
    </>
  );
}
