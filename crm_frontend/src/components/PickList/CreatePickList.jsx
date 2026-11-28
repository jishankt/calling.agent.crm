import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation, useSearchParams } from "react-router-dom";
import {
    createPickList,
    getPickList,
    updatePickList,
    submitPickList,
    getItemLocations,
} from "../../services/pickListService";
import { API_BASE_URL } from "../../config";
import PickListCustomizeRowModal from "./PickListCustomizeRowModal";
import SelectSalesOrderModal from "./SelectSalesOrderModal";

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

  /* Header (Matching CreateMaterialRequest) */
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

  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 88px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 9px;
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
    padding-left: 18px;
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

  /* Get Items Button (Blue in Light, Green in Dark) */
  .pl-get-items-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 27px;
    min-height: 27px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid rgba(37, 99, 235, 0.28);
    background: #eff6ff;
    color: #1d4ed8;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    box-shadow: 0 1px 2px rgba(37, 99, 235, 0.08);
  }
  .pl-get-items-btn:hover {
    background: #dbeafe;
    border-color: rgba(37, 99, 235, 0.45);
    color: #1e40af;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.16);
  }
  html[data-theme="dark"] .pl-get-items-btn,
  [data-theme="dark"] .pl-get-items-btn {
    background: rgba(0, 168, 120, 0.14);
    border-color: rgba(0, 168, 120, 0.35);
    color: #34d399;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  }
  html[data-theme="dark"] .pl-get-items-btn:hover,
  [data-theme="dark"] .pl-get-items-btn:hover {
    background: rgba(0, 168, 120, 0.26);
    border-color: #00A878;
    color: #6ee7b7;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.35);
  }

  /* 3D Primary Button (Exact from CreateMaterialRequest) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 100em;
    background-color: rgba(0, 0, 0, 0.75);
    box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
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
    opacity: 0.25;
    mix-blend-mode: multiply;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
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
    clip-path: inset(0 0 0 0 round 100em);
  }
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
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

  /* Blue 3D in Light Mode (same as Sales Order & Material Request) */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.45) !important;
    box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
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
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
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

  /* Responsive header */
  @media (max-width: 1439px) and (min-width: 1024px) {
    .clp-header, .pl-header { padding: 0 20px; }
  }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header, .pl-header { padding: 0 16px; gap: 12px; }
  }
  @media (max-width: 767px) {
    .clp-header, .pl-header {
      height: auto;
      min-height: 52px;
      padding: 12px 14px;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      display: flex;
    }
    .clp-header-left, .pl-header-left {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
      gap: 10px;
      width: 100%;
      align-items: center;
      justify-content: flex-start;
    }
    .clp-header-actions, .pl-header-actions {
      display: flex;
      width: 100%;
      justify-content: flex-end;
      gap: 8px;
      margin: 0;
      flex-wrap: wrap;
    }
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
  }

  .pl-form-shell .clp-section-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .pl-form-shell .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    overflow: visible;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .pl-form-shell .clp-section-card.is-collapsed {
    overflow: hidden;
  }

  .pl-form-shell .clp-section-header {
    padding: 13px 22px;
    background: var(--pl-card-bg);
    border-bottom: 1px solid var(--pl-card-border);
    border-radius: 12px 12px 0 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    user-select: none;
  }

  .pl-form-shell .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none;
    border-radius: 12px;
  }

  .pl-form-shell .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 11px;
    min-width: 0;
  }

  .pl-form-shell .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    border: 1px solid rgba(37, 99, 235, 0.25);
    font-size: 11px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }

  html[data-theme="dark"] .pl-form-shell .clp-section-number-badge,
  [data-theme="dark"] .pl-form-shell .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15);
    color: #34d399;
    border-color: rgba(0, 168, 120, 0.32);
  }

  .pl-form-shell .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .pl-form-shell .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
    margin: 0;
    line-height: 1.3;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .pl-form-shell .clp-section-desc {
    font-size: 11.5px;
    color: var(--pl-text-muted);
    margin: 0;
    line-height: 1.35;
  }

  .pl-form-shell .clp-section-body {
    padding: 18px 22px;
    box-sizing: border-box;
    width: 100%;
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
    .pl-form-shell .clp-section-stack { gap: 12px; }
    .pl-form-shell .clp-section-card { border-radius: 10px; }
    .pl-form-shell .clp-section-header { padding: 11px 14px; border-radius: 10px 10px 0 0; }
    .pl-form-shell .clp-section-card.is-collapsed .clp-section-header { border-radius: 10px; }
    .pl-form-shell .clp-section-body { padding: 14px 12px; }
    .pl-form-shell .clp-section-title { font-size: 12.5px; }
    .pl-form-shell .clp-section-desc { font-size: 11px; }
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

  .pl-input-with-icon {
    position: relative;
    width: 100%;
  }
  .pl-input-with-icon .pl-input {
    padding-right: 36px;
  }
  .pl-input-icon {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--pl-text-muted);
    pointer-events: none;
    display: flex;
    align-items: center;
    justify-content: center;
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

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 10px;
    font-family: 'DM Sans', sans-serif;
  }

  /* Table styling */
  .pl-table-wrapper {
    overflow: visible;
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    background: var(--pl-table-wrapper-bg);
  }
  @media (max-width: 768px) {
    .pl-table-wrapper {
      overflow-x: auto;
    }
  }
  .pl-table-wrapper::-webkit-scrollbar { height: 6px; }
  .pl-table-wrapper::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    min-width: 780px;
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
    padding: 20px 16px;
    color: var(--pl-text-muted);
  }

  .pl-table-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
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

  /* Print Settings Collapsible */
  .pl-collapsible-title {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    user-select: none;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--pl-text);
  }
  .pl-collapsible-title:hover {
    color: #2563eb;
  }

  /* Alert Banners */
  .pl-banner-error {
    background: #fee2e2;
    border: 1px solid #fecaca;
    border-radius: 8px;
    padding: 12px 16px;
    color: #b91c1c;
    font-size: 13px;
  }
  .pl-banner-success {
    background: #dcfce7;
    border: 1px solid #bbf7d0;
    border-radius: 8px;
    padding: 12px 16px;
    color: #15803d;
    font-size: 13px;
  }
  .pl-banner-info {
    background: #e0f2fe;
    border: 1px solid #bae6fd;
    border-radius: 6px;
    padding: 8px 12px;
    color: #0369a1;
    font-size: 12px;
    margin-bottom: 12px;
  }

  html[data-theme="dark"] .pl-banner-error,
  [data-theme="dark"] .pl-banner-error {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }
  html[data-theme="dark"] .pl-banner-success,
  [data-theme="dark"] .pl-banner-success {
    background: rgba(16, 185, 129, 0.15);
    border-color: rgba(16, 185, 129, 0.3);
    color: #34d399;
  }
  html[data-theme="dark"] .pl-banner-info,
  [data-theme="dark"] .pl-banner-info {
    background: rgba(56, 189, 248, 0.1);
    border-color: rgba(56, 189, 248, 0.25);
    color: #38bdf8;
  }

  /* ================================================================
     CUSTOM FLOATING DROPDOWN (MATCHING ALL STATUS BUTTON STYLE)
     ================================================================ */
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
  .status-dropdown-trigger.compact {
    height: 28px;
    padding: 0 8px;
    font-size: 11.5px;
    border-radius: 6px;
    background: var(--pl-table-input-bg);
    border: 1px solid var(--pl-table-input-border);
    color: var(--pl-table-input-text);
  }
  .status-dropdown-trigger.compact .status-dropdown-text {
    font-size: 11.5px;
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
  .status-dropdown-menu.compact {
    min-width: 250px;
    max-width: 360px;
    box-shadow: 0 10px 28px rgba(0,0,0,0.2);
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
  [data-theme="dark"] .status-dropdown-option.selected {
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
  [data-theme="dark"] .status-dropdown-create-btn {
    color: #60a5fa;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover {
    background: rgba(59, 130, 246, 0.15);
    color: #93c5fd;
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
    compact = false,
    helpText,
}) {
    const [open, setOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const handleTriggerClick = () => {
        if (!open && ref.current) {
            const rect = ref.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            if (spaceBelow < 260 && rect.top > 260) {
                setDropUp(true);
            } else {
                setDropUp(false);
            }
        }
        setOpen(v => !v);
    };

    const selectedOption = options.find(o => String(o.value) === String(value) || String(o.label) === String(value));
    const displayText = selectedOption ? (selectedOption.label || selectedOption.value) : (value || placeholder);

    return (
        <div
            className={compact ? "status-dropdown-compact-wrap" : "pl-field-group"}
            ref={ref}
            style={{ position: "relative", width: "100%", zIndex: open ? 100 : 1 }}
        >
            {label && <label className="pl-field-label">{label}</label>}

            <div
                className={`status-dropdown-trigger ${compact ? "compact" : ""} ${open ? "open" : ""}`}
                onClick={handleTriggerClick}
            >
                <span
                    className="status-dropdown-text"
                    style={{ color: value ? "var(--pl-input-text)" : "var(--pl-text-muted)", fontSize: compact ? "12px" : undefined }}
                >
                    {displayText}
                </span>
                {Boolean(value) && (
                    <span
                        onClick={(e) => {
                            e.stopPropagation();
                            onChange("");
                        }}
                        style={{
                            cursor: "pointer",
                            color: "var(--pl-text-muted)",
                            fontSize: compact ? "13px" : "16px",
                            lineHeight: 1,
                            padding: "1px 4px",
                            borderRadius: "4px",
                            flexShrink: 0,
                            marginLeft: "4px",
                        }}
                        title="Clear"
                    >
                        ×
                    </span>
                )}
            </div>

            {open && (
                <div className={`status-dropdown-menu ${compact ? "compact" : ""} ${dropUp ? "drop-up" : ""}`}>
                    <div className="status-dropdown-list">
                        {options.length === 0 ? (
                            <div style={{ padding: "12px 14px", fontSize: "12.5px", color: "var(--pl-text-muted)", textAlign: "center" }}>
                                No matching records
                            </div>
                        ) : (
                            options.map((opt, i) => {
                                const isSelected = String(opt.value) === String(value) || String(opt.label) === String(value);
                                return (
                                    <div
                                        key={opt.value ? `${opt.value}-${i}` : i}
                                        className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                                        onClick={() => {
                                            onChange(opt.value, opt);
                                            setOpen(false);
                                        }}
                                    >
                                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                            <span style={{ fontWeight: isSelected ? 600 : 500 }}>
                                                {opt.label}
                                            </span>
                                            {opt.sublabel && (
                                                <span style={{ fontSize: "11px", color: "var(--pl-text-muted)" }}>
                                                    {opt.sublabel}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {onCreateNew && (
                        <div
                            className="status-dropdown-create-btn"
                            onClick={(e) => {
                                e.stopPropagation();
                                setOpen(false);
                                onCreateNew();
                            }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            <span>{createNewText ? createNewText.replace(/^\+\s*/, '') : 'Create New'}</span>
                        </div>
                    )}
                </div>
            )}
            {helpText && <span className="pl-field-help">{helpText}</span>}
        </div>
    );
}

export default function CreatePickList() {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const amendFromId = searchParams.get("amend_from") || searchParams.get("amend") || location.state?.amendedFrom || location.state?.sourceData?.id || null;
    const isEditMode = Boolean(id);
    const isAmended = Boolean(amendFromId);

    const [savedDocId, setSavedDocId] = useState(id || null);
    const [isDirty, setIsDirty] = useState(false);
    const isSaved = Boolean(savedDocId);

    const [loading, setLoading] = useState(isEditMode || (isAmended && !location.state?.sourceData));
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Lookups
    const [companies, setCompanies] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [itemsList, setItemsList] = useState([]);
    const [materialRequests, setMaterialRequests] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [workOrders, setWorkOrders] = useState([]);

    // Document state
    const [formData, setFormData] = useState({
        naming_series: "STO-PICK-.YYYY.-",
        company: "",
        purpose: "Material Transfer",
        warehouse: "",
        work_order: "",
        material_request: "",
        customer: "",
        customer_name: "",
        sales_order: "",
        consider_rejected_warehouses: false,
        pick_manually: false,
        ignore_pricing_rule: false,
        scan_barcode: "",
        scan_mode: false,
        prompt_qty: false,
        group_same_items: false,
        amended_from: amendFromId || "",
        status: "Draft",
        docstatus: 0,
    });

    const [items, setItems] = useState([
        {
            key: 1,
            item_code: "",
            warehouse: "",
            qty: "",
            stock_uom: "Nos",
            qty_in_stock_uom: "",
            picked_qty_in_stock_uom: 0,
            sales_order: "",
            sales_order_item: "",
        }
    ]);

    const [selectedIndices, setSelectedIndices] = useState(new Set());
    const [isPrintSectionOpen, setIsPrintSectionOpen] = useState(true);
    const [lookupFeedback, setLookupFeedback] = useState(null);
    const [customizeRowIndex, setCustomizeRowIndex] = useState(null);
    const [isSelectSOModalOpen, setIsSelectSOModalOpen] = useState(false);

    const handleRowAction = (actionType, idx) => {
        if (actionType === 'delete') {
            setItems(prev => {
                const next = prev.filter((_, i) => i !== idx);
                if (next.length === 0) {
                    return [{
                        key: Date.now(),
                        item_code: "",
                        warehouse: formData.warehouse || "",
                        qty: "",
                        stock_uom: "Nos",
                        qty_in_stock_uom: "",
                        picked_qty_in_stock_uom: 0,
                    }];
                }
                return next;
            });
            setCustomizeRowIndex(null);
        } else if (actionType === 'insertBelow') {
            setItems(prev => {
                const next = [...prev];
                next.splice(idx + 1, 0, {
                    key: Date.now(),
                    item_code: "",
                    warehouse: formData.warehouse || "",
                    qty: "",
                    stock_uom: "Nos",
                    qty_in_stock_uom: "",
                    picked_qty_in_stock_uom: 0,
                });
                return next;
            });
            setCustomizeRowIndex(idx + 1);
        } else if (actionType === 'insertAbove') {
            setItems(prev => {
                const next = [...prev];
                next.splice(idx, 0, {
                    key: Date.now(),
                    item_code: "",
                    warehouse: formData.warehouse || "",
                    qty: "",
                    stock_uom: "Nos",
                    qty_in_stock_uom: "",
                    picked_qty_in_stock_uom: 0,
                });
                return next;
            });
            setCustomizeRowIndex(idx);
        } else if (actionType === 'duplicate') {
            setItems(prev => {
                const next = [...prev];
                const toDuplicate = { ...prev[idx], key: Date.now() };
                next.splice(idx + 1, 0, toDuplicate);
                return next;
            });
            setCustomizeRowIndex(idx + 1);
        }
    };

    // Fetch master data on mount
    useEffect(() => {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const headers = {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };

        // Fetch Companies
        fetch(`${API_BASE_URL}/companies`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.items || data.data || []);
                if (list.length > 0) {
                    setCompanies(list);
                }
            })
            .catch(() => { });

        // Fetch Warehouses (trailing slash prevents 307 redirect and auth stripping)
        fetch(`${API_BASE_URL}/warehouses/?limit=1000`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.items || data.data || []);
                setWarehouses(list);
            })
            .catch(() => { });

        // Fetch Items (trailing slash prevents 307 redirect so Authorization header is preserved for tenant schema)
        fetch(`${API_BASE_URL}/items/?limit=1000`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.items || data.data || []);
                // Filter out automated test fixtures so only real existing items are shown
                const cleanList = list.filter(it =>
                    it && (it.item_code || it.name || it.id) &&
                    !String(it.item_code || '').startsWith('TEST_FIX_ITEM_') &&
                    !String(it.item_code || '').startsWith('TEST_LCV_COE_ITEM_')
                );
                setItemsList(cleanList);
            })
            .catch(err => console.error("Error fetching items in CreatePickList:", err));

        // Fetch Material Requests
        fetch(`${API_BASE_URL}/material-requests/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.items || data.data || []);
                setMaterialRequests(list);
            })
            .catch(() => { });

        // Fetch Customers
        fetch(`${API_BASE_URL}/customers?limit=1000`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.items || data.data || []);
                setCustomers(list);
            })
            .catch(() => { });

        // Fetch Work Orders
        fetch(`${API_BASE_URL}/work-orders/`, { headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.items || data.data || []);
                setWorkOrders(list);
            })
            .catch(() => { });
    }, [isEditMode]);

    // Pick up newly created item if returned from /items/new
    useEffect(() => {
        const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
        if (createdItemStr) {
            try {
                const newItem = JSON.parse(createdItemStr);
                const newCode = newItem.item_code || newItem.name || newItem.id;
                if (newCode) {
                    setItemsList(prev => {
                        const exists = prev.some(i => (i.item_code || i.name) === newCode);
                        return exists ? prev : [newItem, ...prev];
                    });

                    const targetRowIndex = parseInt(sessionStorage.getItem('itemTableRowIndex') || "0", 10);
                    setItems(prev => {
                        const next = [...prev];
                        const idx = !isNaN(targetRowIndex) && targetRowIndex >= 0 && targetRowIndex < next.length ? targetRowIndex : 0;
                        if (next[idx]) {
                            next[idx] = {
                                ...next[idx],
                                item_code: newCode,
                                stock_uom: newItem.stock_uom_name || newItem.stock_uom_id || newItem.stock_uom || next[idx].stock_uom || "Nos",
                                warehouse: newItem.default_warehouse_name || newItem.default_warehouse || next[idx].warehouse || formData.warehouse || "",
                            };
                        }
                        return next;
                    });
                }
            } catch (e) {
                console.error("Error restoring created item in CreatePickList:", e);
            } finally {
                sessionStorage.removeItem('itemTableCreatedItem');
                sessionStorage.removeItem('itemTableRowIndex');
            }
        }
    }, [itemsList.length]);

    // Fetch existing document if edit mode or amend mode
    useEffect(() => {
        if (isEditMode) {
            setLoading(true);
            getPickList(id)
                .then(doc => {
                    if (doc.status !== "Draft") {
                        navigate(`/pick-lists/${encodeURIComponent(doc.id)}`);
                        return;
                    }
                    setFormData({
                        naming_series: doc.naming_series || "STO-PICK-.YYYY.-",
                        company: doc.company || "",
                        purpose: doc.purpose || "Material Transfer",
                        warehouse: doc.warehouse || "",
                        work_order: doc.work_order || "",
                        material_request: doc.material_request || "",
                        customer: doc.customer || "",
                        customer_name: doc.customer_name || "",
                        sales_order: doc.sales_order || "",
                        consider_rejected_warehouses: Boolean(doc.consider_rejected_warehouses),
                        pick_manually: Boolean(doc.pick_manually),
                        ignore_pricing_rule: Boolean(doc.ignore_pricing_rule),
                        scan_barcode: doc.scan_barcode || "",
                        scan_mode: Boolean(doc.scan_mode),
                        prompt_qty: Boolean(doc.prompt_qty),
                        group_same_items: Boolean(doc.group_same_items),
                        amended_from: doc.amended_from || null,
                        status: doc.status || "Draft",
                        docstatus: doc.docstatus || 0,
                    });
                    if (Array.isArray(doc.items) && doc.items.length > 0) {
                        setItems(
                            doc.items.map((it, idx) => ({
                                key: it.id || idx,
                                item_code: it.item_code || "",
                                warehouse: it.warehouse || "",
                                qty: it.qty != null ? it.qty : "",
                                stock_uom: it.stock_uom || "Nos",
                                qty_in_stock_uom: it.qty_in_stock_uom != null ? it.qty_in_stock_uom : (it.qty || ""),
                                picked_qty_in_stock_uom: it.picked_qty_in_stock_uom || 0,
                                sales_order: it.sales_order || doc.sales_order || "",
                                sales_order_item: it.sales_order_item || "",
                            }))
                        );
                    }
                    setSavedDocId(doc.id);
                    setIsDirty(false);
                })
                .catch(err => {
                    setError(`Failed to load document: ${err.message}`);
                })
                .finally(() => setLoading(false));
        } else if (isAmended) {
            const populateAmendedData = (doc) => {
                setFormData({
                    naming_series: "STO-PICK-.YYYY.-",
                    company: doc.company || "",
                    purpose: doc.purpose || "Material Transfer",
                    warehouse: doc.warehouse || "",
                    work_order: doc.work_order || "",
                    material_request: doc.material_request || "",
                    customer: doc.customer || "",
                    customer_name: doc.customer_name || "",
                    sales_order: doc.sales_order || "",
                    consider_rejected_warehouses: Boolean(doc.consider_rejected_warehouses),
                    pick_manually: Boolean(doc.pick_manually),
                    ignore_pricing_rule: Boolean(doc.ignore_pricing_rule),
                    scan_barcode: doc.scan_barcode || "",
                    scan_mode: Boolean(doc.scan_mode),
                    prompt_qty: Boolean(doc.prompt_qty),
                    group_same_items: Boolean(doc.group_same_items),
                    amended_from: amendFromId,
                    status: "Draft",
                    docstatus: 0,
                });
                if (Array.isArray(doc.items) && doc.items.length > 0) {
                    setItems(
                        doc.items.map((it, idx) => ({
                            key: Date.now() + Math.random() + idx,
                            item_code: it.item_code || "",
                            warehouse: it.warehouse || "",
                            qty: it.qty != null ? it.qty : "",
                            stock_uom: it.stock_uom || "Nos",
                            qty_in_stock_uom: it.qty_in_stock_uom != null ? it.qty_in_stock_uom : (it.qty || ""),
                            picked_qty_in_stock_uom: 0,
                            sales_order: it.sales_order || doc.sales_order || "",
                            sales_order_item: it.sales_order_item || "",
                        }))
                    );
                }
                setSavedDocId(null);
                setIsDirty(false);
            };

            if (location.state?.sourceData) {
                populateAmendedData(location.state.sourceData);
                setLoading(false);
            } else {
                setLoading(true);
                getPickList(amendFromId)
                    .then(doc => {
                        populateAmendedData(doc);
                    })
                    .catch(err => {
                        setError(`Failed to load document for amendment: ${err.message}`);
                    })
                    .finally(() => setLoading(false));
            }
        }
    }, [id, isEditMode, isAmended, amendFromId, navigate, location.state]);

    // Handlers
    const handleFieldChange = (field, value) => {
        setIsDirty(true);
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handlePurposeChange = (newPurpose) => {
        setIsDirty(true);
        setFormData(prev => ({
            ...prev,
            purpose: newPurpose,
            // Clear irrelevant fields when switching purposes
            material_request: newPurpose === "Material Transfer" ? prev.material_request : "",
            customer: newPurpose === "Delivery" ? prev.customer : "",
            customer_name: newPurpose === "Delivery" ? prev.customer_name : "",
            sales_order: newPurpose === "Delivery" ? prev.sales_order : "",
            work_order: newPurpose === "Material Transfer for Manufacture" ? prev.work_order : "",
        }));
    };

    const handleGetItemsFromSalesOrder = ({ salesOrder, items: soItems }) => {
        setIsDirty(true);
        const soSeriesOrId = salesOrder.series || salesOrder.id;

        // Auto-fill company if not set
        if (!formData.company && salesOrder.company) {
            setFormData(prev => ({
                ...prev,
                company: salesOrder.company,
                customer: salesOrder.customer || prev.customer,
                customer_name: salesOrder.customer || prev.customer_name,
                sales_order: soSeriesOrId,
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                customer: salesOrder.customer || prev.customer,
                customer_name: salesOrder.customer || prev.customer_name,
                sales_order: soSeriesOrId,
            }));
        }

        // Map and append items without duplicates
        setItems(prevItems => {
            const existingRows = prevItems.filter(it => it.item_code && it.item_code.trim() !== "");

            // Build set of existing item keys (item_code + sales_order) to avoid duplicate rows
            const existingKeys = new Set(
                existingRows.map(it => `${it.item_code}__${it.sales_order || ''}`)
            );

            const newMappedRows = [];
            for (const it of soItems) {
                const code = it.item_code;
                if (!code) continue;
                const dedupeKey = `${code}__${soSeriesOrId}`;
                if (existingKeys.has(dedupeKey)) {
                    continue; // Skip duplicate
                }
                existingKeys.add(dedupeKey);

                const itemQty = parseFloat(it.qty || it.quantity || 1) || 1;
                const uom = it.uom || it.stock_uom || "Nos";
                const wh = it.warehouse || formData.warehouse || "";

                newMappedRows.push({
                    key: Date.now() + Math.random(),
                    item_code: code,
                    item_name: it.item_name || code,
                    warehouse: wh,
                    qty: itemQty,
                    stock_uom: uom,
                    qty_in_stock_uom: itemQty,
                    picked_qty_in_stock_uom: 0,
                    sales_order: soSeriesOrId,
                    sales_order_item: it.id || "",
                    rate: it.rate || 0,
                });
            }

            if (newMappedRows.length === 0) {
                return existingRows.length > 0 ? existingRows : prevItems;
            }

            return [...existingRows, ...newMappedRows];
        });
    };

    const handleMaterialRequestChange = async (val) => {
        setIsDirty(true);
        handleFieldChange("material_request", val || "");
        if (!val || !val.trim()) return;

        const cleanVal = val.trim();
        const matched = materialRequests.find(m => m.id === cleanVal || m.series === cleanVal);
        const mrIdToFetch = matched ? matched.id : cleanVal;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };
            const res = await fetch(`${API_BASE_URL}/material-requests/${encodeURIComponent(mrIdToFetch)}`, { headers });
            if (res.ok) {
                const mrDoc = await res.json();
                if (Array.isArray(mrDoc.items) && mrDoc.items.length > 0) {
                    const loadedItems = mrDoc.items.map((it, idx) => ({
                        key: it.id || (Date.now() + idx + Math.random()),
                        item_code: it.item_code || "",
                        warehouse: it.source_warehouse || it.target_warehouse || formData.warehouse || "",
                        qty: parseFloat(it.quantity) || 1,
                        stock_uom: it.uom || "Nos",
                        qty_in_stock_uom: parseFloat(it.quantity) || 1,
                        picked_qty_in_stock_uom: 0,
                    }));
                    setItems(loadedItems);
                }
            }
        } catch (err) {
            console.error("Error fetching Material Request items:", err);
        }
    };

    const handleCustomerChange = (val) => {
        setIsDirty(true);
        if (!val) {
            setFormData(prev => ({
                ...prev,
                customer: "",
                customer_name: "",
            }));
            return;
        }
        const matched = customers.find(c =>
            c.customer_name === val ||
            c.customer_code === val ||
            c.id === val ||
            c.full_name === val
        );
        const custName = matched ? (matched.customer_name || matched.customer_code || matched.id) : val;
        setFormData(prev => ({
            ...prev,
            customer: val,
            customer_name: custName,
        }));
    };

    const resolveCompanyName = (companyValue) => {
        if (!companyValue) return "";
        const found = companies.find(c =>
            String(c.id) === String(companyValue) ||
            String(c.company_name) === String(companyValue) ||
            String(c.name) === String(companyValue)
        );
        if (found && (found.company_name || found.name)) {
            return found.company_name || found.name;
        }
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(companyValue);
        if (isUuid) {
            if (formData.company) return formData.company;
            if (companies.length > 0 && (companies[0].company_name || companies[0].name)) {
                return companies[0].company_name || companies[0].name;
            }
            return "";
        }
        return companyValue;
    };

    const handleItemChange = (index, field, value) => {
        setIsDirty(true);
        setItems(prev => {
            const next = [...prev];
            const updated = { ...next[index], [field]: value };

            // When qty changes, keep qty_in_stock_uom in sync
            if (field === "qty") {
                updated.qty_in_stock_uom = value;
            }

            // Auto-fill stock_uom if item selected
            if (field === "item_code") {
                const found = itemsList.find(i => (i.item_code || i.name || i.id) === value);
                if (found) {
                    updated.stock_uom = found.stock_uom_name || found.stock_uom_id || found.stock_uom || "Nos";
                    if ((found.default_warehouse || found.default_warehouse_name) && !updated.warehouse) {
                        updated.warehouse = found.default_warehouse_name || found.default_warehouse;
                    }
                }
            }

            next[index] = updated;
            return next;
        });
    };

    const handleAddRow = () => {
        setIsDirty(true);
        setItems(prev => [
            ...prev,
            {
                key: Date.now() + Math.random(),
                item_code: "",
                warehouse: formData.warehouse || "",
                qty: "",
                stock_uom: "Nos",
                qty_in_stock_uom: "",
                picked_qty_in_stock_uom: 0,
            },
        ]);
    };

    const handleDeleteSelectedRows = () => {
        if (selectedIndices.size === 0) return;
        setIsDirty(true);
        setItems(prev => {
            const next = prev.filter((_, idx) => !selectedIndices.has(idx));
            if (next.length === 0) {
                return [{
                    key: Date.now(),
                    item_code: "",
                    warehouse: formData.warehouse || "",
                    qty: "",
                    stock_uom: "Nos",
                    qty_in_stock_uom: "",
                    picked_qty_in_stock_uom: 0,
                }];
            }
            return next;
        });
        setSelectedIndices(new Set());
    };

    const handleToggleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIndices(new Set(items.map((_, idx) => idx)));
        } else {
            setSelectedIndices(new Set());
        }
    };

    const handleToggleSelectRow = (index) => {
        setSelectedIndices(prev => {
            const next = new Set(prev);
            if (next.has(index)) next.delete(index);
            else next.add(index);
            return next;
        });
    };

    // "Get Item Locations" action: looks up stock locations for the items
    const handleGetItemLocations = async () => {
        setLookupFeedback("Querying warehouse stock locations...");
        try {
            let foundCount = 0;
            const updatedItems = [...items];

            for (let i = 0; i < updatedItems.length; i++) {
                const row = updatedItems[i];
                if (row.item_code) {
                    const locations = await getItemLocations(
                        row.item_code,
                        formData.consider_rejected_warehouses,
                        formData.warehouse || null
                    );
                    if (Array.isArray(locations) && locations.length > 0) {
                        // Pick first location with positive stock
                        const best = locations.find(l => l.available_qty > 0) || locations[0];
                        if (best) {
                            updatedItems[i] = {
                                ...row,
                                warehouse: best.warehouse,
                            };
                            foundCount++;
                        }
                    }
                }
            }
            setItems(updatedItems);
            setLookupFeedback(`Retrieved stock locations for ${foundCount} item(s).`);
            setTimeout(() => setLookupFeedback(null), 4000);
        } catch (err) {
            setLookupFeedback(`Location lookup warning: ${err.message}`);
        }
    };

    // Barcode scanner input handling
    const handleBarcodeKeyDown = async (e) => {
        if (e.key === "Enter" && formData.scan_barcode.trim()) {
            e.preventDefault();
            const barcode = formData.scan_barcode.trim();
            // Find item by barcode
            const matchedItem = itemsList.find(i => i.barcode === barcode || i.item_code === barcode);
            const targetCode = matchedItem ? matchedItem.item_code : barcode;

            let qtyToAdd = 1;
            if (formData.prompt_qty) {
                const entered = prompt(`Enter quantity for item '${targetCode}':`, "1");
                if (entered) qtyToAdd = parseFloat(entered) || 1;
            }

            // Check if item exists in rows
            const existingIdx = items.findIndex(it => it.item_code === targetCode);
            if (existingIdx >= 0) {
                handleItemChange(existingIdx, "qty", items[existingIdx].qty + qtyToAdd);
            } else {
                setItems(prev => [
                    ...prev,
                    {
                        key: Date.now() + Math.random(),
                        item_code: targetCode,
                        warehouse: formData.warehouse || "",
                        qty: qtyToAdd,
                        stock_uom: matchedItem?.stock_uom_id || "Nos",
                        qty_in_stock_uom: qtyToAdd,
                        picked_qty_in_stock_uom: 0,
                    },
                ]);
            }
            setFormData(prev => ({ ...prev, scan_barcode: "" }));
        }
    };

    // Save Draft (No confirmation dialog, required fields validated via alert)
    const handleSave = async () => {
        setError(null);

        // Required field validations with alert messages
        if (!formData.company || !formData.company.trim()) {
            alert("Company is required. Please select a company.");
            return;
        }
        if (!formData.purpose || !formData.purpose.trim()) {
            alert("Purpose is required. Please select a purpose.");
            return;
        }
        if (formData.purpose === "Material Transfer for Manufacture" && (!formData.work_order || !formData.work_order.trim())) {
            alert("Work Order is required for Purpose 'Material Transfer for Manufacture'.");
            return;
        }
        if (!items || items.length === 0) {
            alert("At least one item row is required.");
            return;
        }

        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            if (!it.item_code || !it.item_code.trim()) {
                alert(`Row #${i + 1}: Item Code is required.`);
                return;
            }
            if (it.qty === "" || isNaN(parseFloat(it.qty)) || parseFloat(it.qty) <= 0) {
                alert(`Row #${i + 1}: Quantity must be greater than zero.`);
                return;
            }
            if (it.picked_qty_in_stock_uom !== "" && parseFloat(it.picked_qty_in_stock_uom) < 0) {
                alert(`Row #${i + 1}: Picked Quantity cannot be negative.`);
                return;
            }
        }

        const payload = {
            naming_series: formData.naming_series || "STO-PICK-.YYYY.-",
            company: formData.company.trim(),
            purpose: formData.purpose.trim(),
            warehouse: formData.warehouse || null,
            work_order: formData.purpose === "Material Transfer for Manufacture" && formData.work_order ? formData.work_order.trim() : null,
            material_request: formData.purpose === "Material Transfer" && formData.material_request ? formData.material_request.trim() : null,
            customer: formData.purpose === "Delivery" && formData.customer ? formData.customer.trim() : null,
            customer_name: formData.purpose === "Delivery" && formData.customer_name ? formData.customer_name.trim() : (formData.purpose === "Delivery" && formData.customer ? formData.customer.trim() : null),
            sales_order: formData.purpose === "Delivery" && formData.sales_order ? formData.sales_order.trim() : null,
            consider_rejected_warehouses: Boolean(formData.consider_rejected_warehouses),
            pick_manually: Boolean(formData.pick_manually),
            ignore_pricing_rule: Boolean(formData.ignore_pricing_rule),
            scan_barcode: formData.scan_barcode || null,
            scan_mode: Boolean(formData.scan_mode),
            prompt_qty: Boolean(formData.prompt_qty),
            group_same_items: Boolean(formData.group_same_items),
            amended_from: formData.amended_from || null,
            items: items.map(it => ({
                item_code: it.item_code.trim(),
                warehouse: it.warehouse || null,
                qty: parseFloat(it.qty),
                stock_uom: it.stock_uom || "Nos",
                qty_in_stock_uom: parseFloat(it.qty_in_stock_uom || it.qty),
                picked_qty_in_stock_uom: parseFloat(it.picked_qty_in_stock_uom || 0),
                sales_order: it.sales_order || formData.sales_order || null,
                sales_order_item: it.sales_order_item || null,
            })),
        };

        setSubmitting(true);
        try {
            if (savedDocId) {
                await updatePickList(savedDocId, payload);
                setIsDirty(false);
            } else {
                const created = await createPickList(payload);
                setSavedDocId(created.id);
                setIsDirty(false);
                setFormData(prev => ({ ...prev, status: "Draft" }));
                window.history.replaceState(null, '', `/pick-lists/edit/${encodeURIComponent(created.id)}`);
            }
        } catch (err) {
            alert(err.message || "Failed to save Pick List.");
            setError(err.message || "Failed to save Pick List.");
        } finally {
            setSubmitting(false);
        }
    };

    // Submit Document -> Shows confirmation alert and navigates to Detail page
    const handleSubmit = async () => {
        const targetId = savedDocId || id;
        if (!targetId) {
            alert("Please save the Pick List first.");
            return;
        }
        if (isDirty) {
            alert("Please save changes before submitting.");
            return;
        }
        if (!window.confirm("Are you sure you want to submit this Pick List?")) {
            return;
        }
        setError(null);
        setSubmitting(true);
        try {
            await submitPickList(targetId);
            navigate(`/pick-lists/${encodeURIComponent(targetId)}`);
        } catch (err) {
            alert(err.message || "Failed to submit Pick List.");
            setError(err.message || "Failed to submit Pick List.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ color: '#94a3b8' }}>Loading Pick List...</div>
                </div>
            </>
        );
    }

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="pl-form-shell">
                {/* Header */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <div className="clp-title-row pl-title-row">
                            <button type="button" className="uiverse-back-btn" onClick={() => navigate('/pick-lists')}>
                                <div className="green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M19 12H5M12 19l-7-7 7-7" />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>

                            <h1 className="clp-title pl-title">
                                Create Pick List
                            </h1>
                            <div className="clp-status-pill pl-status-pill">
                                <div className="clp-status-dot" />
                                {savedDocId ? "Draft" : "Not Saved"}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {formData.purpose === "Delivery" && (
                            <button
                                type="button"
                                className="pl-get-items-btn"
                                onClick={() => setIsSelectSOModalOpen(true)}
                            >
                                Get Items
                            </button>
                        )}

                        {(!isSaved || isDirty) ? (
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSave}
                                disabled={submitting}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            {submitting ? "Saving..." : "Save"}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSubmit}
                                disabled={submitting}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                                <polyline points="22 4 12 14.01 9 11.01" />
                                            </svg>
                                            {submitting ? "Submitting..." : "Submit"}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )}
                    </div>
                </div>

                {/* Form Body */}
                <div className="pl-body">
                    {/* Error Banner */}
                    {error && (
                        <div className="pl-banner-error">
                            {error}
                        </div>
                    )}

                    {/* Section Cards Stack */}
                    <div className="clp-section-stack">
                        {/* Section 01: Pick List Details */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">01</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">Pick List Details</h3>
                                        <p className="clp-section-desc">Series, company, purpose, reference document, and warehouse configuration</p>
                                    </div>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="pl-grid-2">
                            {/* Left Column */}
                            <div className="pl-col">
                                <div className="pl-field-group">
                                    <label className="pl-field-label">
                                        Series <span className="req">*</span>
                                    </label>
                                    <select
                                        className="pl-select"
                                        value={formData.naming_series}
                                        onChange={(e) => handleFieldChange("naming_series", e.target.value)}
                                    >
                                        <option value="STO-PICK-.YYYY.-">STO-PICK-.YYYY.-</option>
                                    </select>
                                </div>

                                <StatusStyleDropdown
                                    label={<>Company <span className="req">*</span></>}
                                    value={formData.company}
                                    placeholder="Select Company..."
                                    options={companies.map(c => ({
                                        value: c.company_name || c.id,
                                        label: c.company_name || c.id,
                                        sublabel: c.domain || c.country || null,
                                    }))}
                                    onChange={(val) => handleFieldChange("company", val)}
                                    onCreateNew={() => navigate('/companies/new', { state: { returnUrl: '/pick-lists/new' } })}
                                    createNewText="Create a new Company"
                                />

                                <div className="pl-field-group">
                                    <label className="pl-field-label">Purpose</label>
                                    <select
                                        className="pl-select"
                                        value={formData.purpose}
                                        onChange={(e) => handlePurposeChange(e.target.value)}
                                    >
                                        <option value="Material Transfer">Material Transfer</option>
                                        <option value="Delivery">Delivery</option>
                                        <option value="Material Transfer for Manufacture">Material Transfer for Manufacture</option>
                                    </select>
                                </div>

                                {formData.purpose === "Material Transfer" && (
                                    <StatusStyleDropdown
                                        label="Material Request"
                                        value={formData.material_request}
                                        placeholder="Select Material Request..."
                                        options={materialRequests.map(mr => ({
                                            value: mr.id,
                                            label: mr.series ? `${mr.series} (${mr.purpose || 'MR'})` : mr.id,
                                            sublabel: mr.transaction_date ? `Date: ${mr.transaction_date} • Status: ${mr.status}` : `Status: ${mr.status}`,
                                        }))}
                                        onChange={(val) => handleMaterialRequestChange(val)}
                                        onCreateNew={() => navigate('/material-requests/new', { state: { returnUrl: '/pick-lists/new' } })}
                                        createNewText="Create a new Material Request"
                                    />
                                )}

                                {formData.purpose === "Delivery" && (
                                    <>
                                        <StatusStyleDropdown
                                            label="Customer"
                                            value={formData.customer}
                                            placeholder="Select Customer..."
                                            options={customers.map(c => ({
                                                value: c.customer_name || c.customer_code || c.id,
                                                label: c.customer_name || c.customer_code,
                                                sublabel: (c.customer_code && c.customer_name && c.customer_code !== c.customer_name) ? `Code: ${c.customer_code}` : null,
                                            }))}
                                            onChange={(val, opt) => handleCustomerChange(val)}
                                            onCreateNew={() => navigate('/create-customer', { state: { returnUrl: '/pick-lists/new' } })}
                                            createNewText="Create a new Customer"
                                        />

                                        {Boolean(formData.customer) && (
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Customer Name</label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    value={formData.customer_name || formData.customer}
                                                    readOnly
                                                    style={{ background: 'var(--pl-input-bg)', opacity: 0.85 }}
                                                />
                                            </div>
                                        )}

                                        {Boolean(formData.sales_order) && (
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Sales Order</label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    value={formData.sales_order}
                                                    readOnly
                                                    style={{ background: 'var(--pl-input-bg)', opacity: 0.85 }}
                                                />
                                            </div>
                                        )}
                                    </>
                                )}

                                {formData.purpose === "Material Transfer for Manufacture" && (
                                    <StatusStyleDropdown
                                        label="Work Order"
                                        value={formData.work_order}
                                        placeholder="Select Work Order..."
                                        options={workOrders.map(wo => ({
                                            value: wo.name || wo.id,
                                            label: wo.name || wo.id,
                                            sublabel: wo.production_item ? `Item: ${wo.production_item}` : (wo.status ? `Status: ${wo.status}` : null),
                                        }))}
                                        onChange={(val) => handleFieldChange("work_order", val)}
                                        onCreateNew={() => navigate('/work-orders/new', { state: { returnUrl: '/pick-lists/new' } })}
                                        createNewText="Create a new Work Order"
                                    />
                                )}
                            </div>

                            {/* Right Column */}
                            <div className="pl-col">
                                <StatusStyleDropdown
                                    label="Warehouse"
                                    value={formData.warehouse}
                                    placeholder="Select Warehouse..."
                                    helpText="Items under this warehouse will be suggested"
                                    options={warehouses.map(w => {
                                        const compName = resolveCompanyName(w.company);
                                        return {
                                            value: w.warehouse_name || w.id,
                                            label: w.warehouse_name || w.id,
                                            sublabel: compName ? `Company: ${compName}` : null,
                                        };
                                    })}
                                    onChange={(val) => handleFieldChange("warehouse", val)}
                                    onCreateNew={() => {
                                        sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                        navigate('/warehouses');
                                    }}
                                    createNewText="Create a new Warehouse"
                                />

                                <div className="pl-checkbox-group">
                                    <label className="pl-checkbox-label">
                                        <input
                                            type="checkbox"
                                            className="pl-checkbox"
                                            checked={formData.consider_rejected_warehouses}
                                            onChange={(e) => handleFieldChange("consider_rejected_warehouses", e.target.checked)}
                                        />
                                        <span>Consider Rejected Warehouses</span>
                                    </label>
                                    <span className="pl-field-help">Enable it if users want to consider rejected materials to dispatch.</span>
                                </div>

                                <div style={{ margin: '4px 0 6px' }}>
                                    <button
                                        type="button"
                                        className="pl-btn-secondary"
                                        onClick={handleGetItemLocations}
                                    >
                                        Get Item Locations
                                    </button>
                                    {lookupFeedback && (
                                        <div className="pl-banner-info" style={{ marginTop: '8px', marginBottom: '0' }}>
                                            {lookupFeedback}
                                        </div>
                                    )}
                                </div>

                                <div className="pl-checkbox-group">
                                    <label className="pl-checkbox-label">
                                        <input
                                            type="checkbox"
                                            className="pl-checkbox"
                                            checked={formData.pick_manually}
                                            onChange={(e) => handleFieldChange("pick_manually", e.target.checked)}
                                        />
                                        <span>Pick Manually</span>
                                    </label>
                                    <span className="pl-field-help">If enabled then system won't override the picked qty / batches / serial numbers / warehouse.</span>
                                </div>

                                <div className="pl-checkbox-group">
                                    <label className="pl-checkbox-label">
                                        <input
                                            type="checkbox"
                                            className="pl-checkbox"
                                            checked={formData.ignore_pricing_rule}
                                            onChange={(e) => handleFieldChange("ignore_pricing_rule", e.target.checked)}
                                        />
                                        <span>Ignore Pricing Rule</span>
                                    </label>
                                    <span className="pl-field-help">If enabled then system won't apply the pricing rule on the delivery note which will be create from the pick list</span>
                                </div>
                            </div>
                        </div>
                            </div>
                        </div>

                        {/* Section 02: Barcode & Scan Options */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">02</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">Barcode &amp; Scan Options</h3>
                                        <p className="clp-section-desc">Barcode scanning input, scan mode, and quantity prompting</p>
                                    </div>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="pl-grid-2">
                            {/* Left Column: Scan Barcode */}
                            <div className="pl-col">
                                <div className="pl-field-group">
                                    <label className="pl-field-label">Scan Barcode</label>
                                    <div className="pl-input-with-icon">
                                        <input
                                            type="text"
                                            className="pl-input"
                                            value={formData.scan_barcode}
                                            onChange={(e) => handleFieldChange("scan_barcode", e.target.value)}
                                            onKeyDown={handleBarcodeKeyDown}
                                        />
                                        <div className="pl-input-icon">
                                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                                                <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                                                <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                                                <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Scan Mode & Prompt Qty */}
                            <div className="pl-col">
                                <div className="pl-checkbox-group">
                                    <label className="pl-checkbox-label">
                                        <input
                                            type="checkbox"
                                            className="pl-checkbox"
                                            checked={formData.scan_mode}
                                            onChange={(e) => handleFieldChange("scan_mode", e.target.checked)}
                                        />
                                        <span>Scan Mode</span>
                                    </label>
                                    <span className="pl-field-help">If checked, picked qty won't automatically be fulfilled on submit of pick list.</span>
                                </div>

                                <div className="pl-checkbox-group">
                                    <label className="pl-checkbox-label">
                                        <input
                                            type="checkbox"
                                            className="pl-checkbox"
                                            checked={formData.prompt_qty}
                                            onChange={(e) => handleFieldChange("prompt_qty", e.target.checked)}
                                        />
                                        <span>Prompt Qty</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                            </div>
                        </div>

                        {/* Section 03: Item Locations */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">03</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">Item Locations</h3>
                                        <p className="clp-section-desc">Items, source warehouses, requested quantities, and picked quantities</p>
                                    </div>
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
                                                checked={items.length > 0 && selectedIndices.size === items.length}
                                                onChange={handleToggleSelectAll}
                                            />
                                        </th>
                                        <th style={{ width: '45px', textAlign: 'center' }}>No.</th>
                                        <th style={{ width: '22%' }}>
                                            Item <span className="req">*</span>
                                        </th>
                                        <th style={{ width: '20%' }}>Warehouse</th>
                                        <th style={{ width: '12%' }}>
                                            Qty <span className="req">*</span>
                                        </th>
                                        <th style={{ width: '18%' }}>Qty (in Stock UOM)</th>
                                        <th style={{ width: '18%' }}>Picked Qty (in Stock UOM)</th>
                                        <th style={{ width: '40px', textAlign: 'center' }}>
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="12" cy="12" r="3" />
                                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                            </svg>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.length === 0 ? (
                                        <tr>
                                            <td colSpan="8">
                                                <div className="pl-empty-table">
                                                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                        <polyline points="14 2 14 8 20 8" />
                                                        <line x1="16" y1="13" x2="8" y2="13" />
                                                        <line x1="16" y1="17" x2="8" y2="17" />
                                                        <polyline points="10 9 9 9 8 9" />
                                                    </svg>
                                                    <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '8px' }}>
                                                        No Data
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        items.map((row, idx) => (
                                            <tr key={row.key || idx}>
                                                <td style={{ textAlign: 'center' }}>
                                                    <input
                                                        type="checkbox"
                                                        className="pl-checkbox"
                                                        checked={selectedIndices.has(idx)}
                                                        onChange={() => handleToggleSelectRow(idx)}
                                                    />
                                                </td>
                                                <td style={{ color: '#94a3b8', fontWeight: 500, textAlign: 'center' }}>{idx + 1}</td>
                                                <td>
                                                    <StatusStyleDropdown
                                                        compact={true}
                                                        value={row.item_code}
                                                        placeholder="Select Item..."
                                                        options={itemsList
                                                            .filter(it => it && (it.item_code || it.name || it.id))
                                                            .map(it => {
                                                                const code = it.item_code || it.name || it.id || "";
                                                                const name = it.item_name || "";
                                                                const uom = it.stock_uom_name || it.stock_uom_id || it.stock_uom || "";
                                                                return {
                                                                    value: code,
                                                                    label: code,
                                                                    sublabel: name && name !== code ? (uom ? `${name} • ${uom}` : name) : (uom ? `UOM: ${uom}` : null),
                                                                };
                                                            })}
                                                        onChange={(val) => handleItemChange(idx, "item_code", val)}
                                                        onCreateNew={() => {
                                                            sessionStorage.setItem('itemTableReturnUrl', isEditMode ? `/pick-lists/${id}/edit` : '/pick-lists/new');
                                                            sessionStorage.setItem('returnUrl', isEditMode ? `/pick-lists/${id}/edit` : '/pick-lists/new');
                                                            sessionStorage.setItem('itemTableRowIndex', idx);
                                                            navigate('/items/new', { state: { returnUrl: isEditMode ? `/pick-lists/${id}/edit` : '/pick-lists/new' } });
                                                        }}
                                                        createNewText="Create a new Item"
                                                    />
                                                </td>
                                                <td>
                                                    <StatusStyleDropdown
                                                        compact={true}
                                                        value={row.warehouse}
                                                        placeholder="Select Warehouse..."
                                                        options={warehouses.map(w => {
                                                            const compName = resolveCompanyName(w.company);
                                                            return {
                                                                value: w.warehouse_name || w.id,
                                                                label: w.warehouse_name || w.id,
                                                                sublabel: compName ? `Company: ${compName}` : null,
                                                            };
                                                        })}
                                                        onChange={(val) => handleItemChange(idx, "warehouse", val)}
                                                        onCreateNew={() => {
                                                            sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                                            navigate('/warehouses');
                                                        }}
                                                        createNewText="Create a new Warehouse"
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        min="0.001"
                                                        step="any"
                                                        className="pl-table-input"
                                                        value={row.qty}
                                                        onChange={(e) => handleItemChange(idx, "qty", e.target.value)}
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        className="pl-table-input"
                                                        value={row.qty_in_stock_uom}
                                                        onChange={(e) => handleItemChange(idx, "qty_in_stock_uom", e.target.value)}
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="any"
                                                        className="pl-table-input"
                                                        value={row.picked_qty_in_stock_uom}
                                                        onChange={(e) => handleItemChange(idx, "picked_qty_in_stock_uom", e.target.value)}
                                                    />
                                                </td>
                                                <td style={{ textAlign: 'center' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setCustomizeRowIndex(idx)}
                                                        className="pl-row-action-btn"
                                                        title="Customize Row"
                                                        style={{
                                                            background: 'transparent',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#64748b',
                                                            padding: '4px',
                                                            borderRadius: '4px'
                                                        }}
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Row Customize Modal */}
                        <PickListCustomizeRowModal
                            isOpen={customizeRowIndex !== null}
                            onClose={() => setCustomizeRowIndex(null)}
                            rowData={customizeRowIndex !== null ? items[customizeRowIndex] : null}
                            rowIndex={customizeRowIndex}
                            onSave={(rowIdx, updatedRow) => {
                                setItems(prev => {
                                    const next = [...prev];
                                    next[rowIdx] = updatedRow;
                                    return next;
                                });
                            }}
                            onAction={handleRowAction}
                            onNavigate={(newIndex) => setCustomizeRowIndex(newIndex)}
                            totalRows={items.length}
                            itemsList={itemsList}
                            warehouses={warehouses}
                            purpose={formData.purpose}
                            defaultWarehouse={formData.warehouse}
                            isReadOnly={false}
                        />

                        {/* Table Action Footer */}
                        <div className="pl-table-footer">
                            <button type="button" className="pl-btn-secondary" onClick={handleAddRow}>
                                Add Row
                            </button>

                            {selectedIndices.size > 0 && (
                                <button
                                    type="button"
                                    className="pl-btn-secondary"
                                    onClick={handleDeleteSelectedRows}
                                    style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                                >
                                    Delete Selected ({selectedIndices.size})
                                </button>
                            )}
                        </div>
                            </div>
                        </div>

                        {/* Section 04: Print Settings */}
                        <div className={`clp-section-card ${!isPrintSectionOpen ? 'is-collapsed' : ''}`}>
                            <div
                                className="clp-section-header"
                                onClick={() => setIsPrintSectionOpen(!isPrintSectionOpen)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">04</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">Print Settings</h3>
                                        <p className="clp-section-desc">Item grouping preferences for printed pick lists</p>
                                    </div>
                                </div>
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    style={{
                                        transform: isPrintSectionOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                        transition: 'transform 0.2s',
                                        color: '#64748b',
                                        flexShrink: 0,
                                    }}
                                >
                                    <polyline points="6 9 12 15 18 9" />
                                </svg>
                            </div>

                            {isPrintSectionOpen && (
                                <div className="clp-section-body">
                                    <div className="pl-checkbox-group">
                                        <label className="pl-checkbox-label">
                                            <input
                                                type="checkbox"
                                                className="pl-checkbox"
                                                checked={formData.group_same_items}
                                                onChange={(e) => handleFieldChange("group_same_items", e.target.checked)}
                                            />
                                            <span>Group Same Items</span>
                                        </label>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {isSelectSOModalOpen && (
                    <SelectSalesOrderModal
                        onClose={() => setIsSelectSOModalOpen(false)}
                        onSelect={handleGetItemsFromSalesOrder}
                        defaultCompany={formData.company}
                    />
                )}
            </div>
        </>
    );
}
