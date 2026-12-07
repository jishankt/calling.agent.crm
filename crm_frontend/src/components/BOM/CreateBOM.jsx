import "../../styles/clp-theme.css";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate, useParams, useSearchParams, useLocation } from "react-router-dom";
import {
    createBOM,
    getBOM,
    updateBOM,
    submitBOM,
} from "../../services/bomService";
import { getExchangeRate } from "../../services/exchangeRateService";
import { API_BASE_URL } from "../../config";
import BOMCustomizeRowModal from "./BOMCustomizeRowModal";
import UOMModal from "../uom/UOMModal";
import ItemModal from "../item/ItemModal";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import ToggleSwitch from "../common/ToggleSwitch";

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

  /* Header */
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

  /* Back Button (Matching PickList) */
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

  /* 3D Primary Button (Exact from CreatePickList) */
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

  /* Blue 3D in Light Mode */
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

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR (From PickListDetail.jsx)
     ================================================================ */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    position: relative;
    box-sizing: border-box;
    overflow: visible !important;
    flex-shrink: 0;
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
    transform: none !important;
    transition: all 0.15s ease;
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

  @media (max-width: 1024px) {
    .clp-header, .pl-header {
      padding: 0 16px;
    }
    .pl-body {
      padding: 16px 16px 36px;
    }
    .pl-form-container {
      padding: 20px 22px;
    }
    .pl-form-shell .clp-section-header {
      padding: 12px 18px;
    }
    .pl-form-shell .clp-section-body {
      padding: 16px 18px;
    }
    .pl-grid-2 {
      column-gap: 24px;
    }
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
    .clp-step-title {
      font-size: 11.5px;
    }
  }

  /* Form Body & Section Cards */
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
    .clp-header-actions .primary-btn-3d, .pl-header-actions .primary-btn-3d {
      flex: 0 0 auto !important;
      width: auto !important;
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
    .pl-form-shell .clp-section-stack {
      gap: 12px;
    }
    .pl-form-shell .clp-section-card {
      border-radius: 10px;
    }
    .pl-form-shell .clp-section-header {
      padding: 11px 14px;
      border-radius: 10px 10px 0 0;
    }
    .pl-form-shell .clp-section-card.is-collapsed .clp-section-header {
      border-radius: 10px;
    }
    .pl-form-shell .clp-section-body {
      padding: 14px 12px;
    }
    .pl-form-shell .clp-section-title {
      font-size: 12.5px;
    }
    .pl-form-shell .clp-section-desc {
      font-size: 11px;
    }
    .pl-section-divider {
      margin: 16px 0;
    }
    .pl-table-wrapper {
      margin: 0 -2px;
      width: calc(100% + 4px);
    }
    .pl-table-footer {
      flex-direction: column;
      align-items: stretch !important;
      gap: 10px;
    }
    .pl-table-footer > div {
      flex-wrap: wrap;
      width: 100%;
    }
    .pl-table-footer .pl-btn-secondary {
      flex: 1 1 auto;
      text-align: center;
      justify-content: center;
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

  @media (max-width: 580px) {
    .clp-stepper-bar {
      display: flex;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px;
      gap: 6px;
      scrollbar-width: thin;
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
      white-space: nowrap;
      padding: 0 10px;
      height: 32px !important;
    }
    .clp-step-title {
      font-size: 11px;
    }
    .clp-step-badge {
      width: 16px;
      height: 16px;
      font-size: 9.5px;
    }
    .uiverse-back-btn {
      width: 76px;
      height: 26px;
    }
    .uiverse-back-btn .btn-label {
      font-size: 11px;
    }
    .pl-kpi-grid {
      grid-template-columns: 1fr !important;
      gap: 10px;
    }
    .pl-kpi-card {
      padding: 12px 14px;
    }
    .pl-kpi-value {
      font-size: 17px;
    }
    .pl-rte-toolbar {
      gap: 3px;
      padding: 4px 6px;
    }
    .pl-rte-select {
      height: 24px;
      font-size: 10.5px;
    }
    .pl-rte-btn {
      min-width: 22px;
      height: 22px;
      font-size: 10.5px;
    }
  }

  @media (max-width: 420px) {
    .clp-header, .pl-header {
      padding: 8px 10px !important;
    }
    .pl-body {
      padding: 10px 6px 24px !important;
    }
    .pl-form-container {
      padding: 14px 8px !important;
    }
    .pl-form-shell .clp-section-stack {
      gap: 10px;
    }
    .pl-form-shell .clp-section-card {
      border-radius: 8px;
    }
    .pl-form-shell .clp-section-header {
      padding: 10px 12px;
      border-radius: 8px 8px 0 0;
    }
    .pl-form-shell .clp-section-card.is-collapsed .clp-section-header {
      border-radius: 8px;
    }
    .pl-form-shell .clp-section-body {
      padding: 12px 10px;
    }
    .clp-title, .pl-title {
      font-size: 12px;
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

  .pl-textarea {
    min-height: 68px;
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
  .pl-input:disabled, .pl-input[readonly],
  .pl-textarea:disabled, .pl-textarea[readonly] {
    background: #f8fafc;
    color: #475569;
    cursor: not-allowed;
    border-color: #e2e8f0;
  }
  html[data-theme="dark"] .pl-input:disabled,
  html[data-theme="dark"] .pl-input[readonly],
  html[data-theme="dark"] .pl-textarea:disabled,
  html[data-theme="dark"] .pl-textarea[readonly],
  [data-theme="dark"] .pl-input:disabled,
  [data-theme="dark"] .pl-input[readonly],
  [data-theme="dark"] .pl-textarea:disabled,
  [data-theme="dark"] .pl-textarea[readonly] {
    background: #0b0e17;
    color: #94a3b8;
    border-color: #1e293b;
  }

  .pl-currency-readonly {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: #f8fafc;
    color: #475569;
    border-color: #e2e8f0;
    cursor: not-allowed;
  }
  .pl-currency-readonly-input {
    border: none;
    background: transparent;
    color: inherit;
    font-size: inherit;
    text-align: right;
    width: 100%;
    outline: none;
    cursor: not-allowed;
    padding: 0;
  }
  html[data-theme="dark"] .pl-currency-readonly,
  [data-theme="dark"] .pl-currency-readonly {
    background: #0b0e17;
    color: #94a3b8;
    border-color: #1e293b;
  }

  .pl-btn-attach {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 16px;
    font-size: 12px;
    font-weight: 500;
    color: var(--pl-text, #334155);
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .pl-btn-attach:hover {
    background: #e2e8f0;
    border-color: #94a3b8;
  }
  html[data-theme="dark"] .pl-btn-attach,
  [data-theme="dark"] .pl-btn-attach {
    background: #1e293b;
    border-color: #334155;
    color: #f1f5f9;
  }
  html[data-theme="dark"] .pl-btn-attach:hover,
  [data-theme="dark"] .pl-btn-attach:hover {
    background: #263445;
    border-color: #475569;
  }

  .pl-rte-wrapper {
    border: 1px solid var(--pl-input-border, #cbd5e1);
    border-radius: 8px;
    background: var(--pl-input-bg, #ffffff);
    overflow: hidden;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .pl-rte-wrapper:focus-within {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  .pl-rte-toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    padding: 6px 8px;
    background: #f8fafc;
    border-bottom: 1px solid var(--pl-input-border, #e2e8f0);
  }
  html[data-theme="dark"] .pl-rte-toolbar,
  [data-theme="dark"] .pl-rte-toolbar {
    background: #111726;
    border-bottom-color: #1e293b;
  }
  .pl-rte-select {
    height: 26px;
    font-size: 11.5px;
    padding: 0 6px;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    background: var(--pl-input-bg, #ffffff);
    color: var(--pl-input-text, #334155);
    outline: none;
    cursor: pointer;
  }
  html[data-theme="dark"] .pl-rte-select,
  [data-theme="dark"] .pl-rte-select {
    border-color: #334155;
    background: #0b0e17;
    color: #f1f5f9;
  }
  .pl-rte-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    padding: 0 4px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
    color: var(--pl-text, #475569);
    font-size: 11.5px;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }
  .pl-rte-btn:hover {
    background: #e2e8f0;
    border-color: #cbd5e1;
  }
  html[data-theme="dark"] .pl-rte-btn,
  [data-theme="dark"] .pl-rte-btn {
    color: #94a3b8;
  }
  html[data-theme="dark"] .pl-rte-btn:hover,
  [data-theme="dark"] .pl-rte-btn:hover {
    background: #1e293b;
    border-color: #334155;
    color: #ffffff;
  }
  .pl-rte-editor {
    width: 100%;
    min-height: 200px;
    padding: 10px 12px;
    border: none;
    outline: none;
    resize: vertical;
    font-family: inherit;
    font-size: 12.5px;
    line-height: 1.5;
    color: var(--pl-input-text, #0f172a);
    background: var(--pl-input-bg, #ffffff);
    box-sizing: border-box;
  }
  html[data-theme="dark"] .pl-rte-editor,
  [data-theme="dark"] .pl-rte-editor {
    background: #0b0e17;
    color: #f1f5f9;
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
    margin-bottom: 12px;
    font-family: 'DM Sans', sans-serif;
  }

  /* Table styling */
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
    padding: 6px 10px;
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

  /* Costing KPI Cards */
  .pl-kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }
  .pl-kpi-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 10px;
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.03);
  }
  .pl-kpi-title {
    font-size: 11px;
    font-weight: 700;
    color: var(--pl-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .pl-kpi-value {
    font-size: 21px;
    font-weight: 800;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
  }

  /* Custom Floating Searchable Dropdown */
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
    min-width: 220px;
    max-width: 360px;
    box-shadow: 0 10px 28px rgba(0,0,0,0.2);
    z-index: 999999 !important;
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

  /* ── SEARCHABLE CURRENCY DROPDOWN ── */
  .pl-currency-trigger {
    width: 100%;
    height: 34px;
    padding: 0 12px;
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 6px;
    color: var(--pl-input-text);
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .pl-currency-trigger:hover {
    border-color: #3b82f6;
  }
  .pl-currency-trigger.open {
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
  }
  .pl-currency-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 100%;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 7px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
    z-index: 99999;
    overflow: hidden;
  }
  .pl-currency-search-wrap {
    display: flex;
    align-items: center;
    padding: 8px 10px;
    border-bottom: 1px solid var(--pl-card-border);
    background: var(--pl-th-bg);
  }
  .pl-currency-search-input {
    flex: 1;
    border: none;
    background: transparent;
    color: var(--pl-text);
    font-size: 12.5px;
    outline: none;
    font-family: inherit;
    padding: 2px 4px;
  }
  .pl-currency-list {
    max-height: 220px;
    overflow-y: auto;
  }
  .pl-currency-item {
    padding: 8px 12px;
    font-size: 12.5px;
    color: var(--pl-text);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background 0.1s;
    border-bottom: 1px solid var(--pl-td-border);
  }
  .pl-currency-item:last-child {
    border-bottom: none;
  }
  .pl-currency-item:hover {
    background: var(--pl-td-hover);
  }
  .pl-currency-item.selected {
    background: rgba(37, 99, 235, 0.08);
    color: #2563eb;
    font-weight: 600;
  }
  html[data-theme="dark"] .pl-currency-item.selected,
  [data-theme="dark"] .pl-currency-item.selected {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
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
    required = false,
}) {
    const [open, setOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const [search, setSearch] = useState("");
    const [menuPos, setMenuPos] = useState({ top: 0, bottom: 0, left: 0, width: 220 });
    const ref = useRef(null);

    useEffect(() => {
        const selected = options.find((o) => String(o.value) === String(value) || String(o.label) === String(value));
        setSearch(selected?.label || value || "");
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

    const updateMenuPosition = () => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const shouldDropUp = spaceBelow < 220 && rect.top > 220;
        setDropUp(shouldDropUp);
        setMenuPos({
            top: rect.bottom + 4,
            bottom: window.innerHeight - rect.top + 4,
            left: rect.left,
            width: Math.max(rect.width, compact ? 220 : rect.width),
        });
    };

    useEffect(() => {
        if (!open) return;
        updateMenuPosition();
        window.addEventListener("scroll", updateMenuPosition, true);
        window.addEventListener("resize", updateMenuPosition);
        return () => {
            window.removeEventListener("scroll", updateMenuPosition, true);
            window.removeEventListener("resize", updateMenuPosition);
        };
    }, [open]);

    const handleFocus = () => {
        updateMenuPosition();
        setOpen(true);
    };

    const filteredOptions = options.filter((opt) => {
        if (!search) return true;
        const q = String(search).toLowerCase();
        return (
            String(opt.label || "").toLowerCase().includes(q) ||
            String(opt.value || "").toLowerCase().includes(q) ||
            String(opt.sublabel || "").toLowerCase().includes(q)
        );
    });

    const menuFixedStyle = compact
        ? {
            position: "fixed",
            top: dropUp ? "auto" : `${menuPos.top}px`,
            bottom: dropUp ? `${menuPos.bottom}px` : "auto",
            left: `${menuPos.left}px`,
            width: `${menuPos.width}px`,
            zIndex: 999999,
        }
        : {};

    return (
        <div
            className={compact ? "status-dropdown-compact-wrap" : "pl-field-group"}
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
                    className={compact ? "pl-table-input" : "pl-input"}
                    value={search}
                    placeholder={placeholder}
                    onChange={(e) => {
                        const val = e.target.value;
                        setSearch(val);
                        onChange(val);
                        updateMenuPosition();
                        setOpen(true);
                    }}
                    onFocus={handleFocus}
                    onClick={() => {
                        updateMenuPosition();
                        setOpen(true);
                    }}
                    style={{
                        paddingRight: search ? "22px" : "10px",
                        ...(compact ? { height: "28px", fontSize: "11.5px" } : {}),
                    }}
                />
                {Boolean(search) && (
                    <span
                        onClick={(e) => {
                            e.stopPropagation();
                            setSearch("");
                            onChange("");
                        }}
                        style={{
                            position: "absolute",
                            right: "7px",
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

            {open && (filteredOptions.length > 0 || onCreateNew) && (
                <div
                    className={`status-dropdown-menu ${compact ? "compact" : ""} ${dropUp ? "drop-up" : ""}`}
                    style={menuFixedStyle}
                >
                    <div className="status-dropdown-list">
                        {filteredOptions.length === 0 ? (
                            <div
                                style={{
                                    padding: "10px 12px",
                                    fontSize: "12px",
                                    color: "var(--pl-text-muted)",
                                    textAlign: "center",
                                }}
                            >
                                No matching records
                            </div>
                        ) : (
                            filteredOptions.map((opt, i) => {
                                const isSelected =
                                    String(opt.value) === String(value) ||
                                    String(opt.label) === String(value);
                                return (
                                    <div
                                        key={opt.value || i}
                                        className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            setSearch(opt.label || opt.value || "");
                                            onChange(opt.value);
                                            setOpen(false);
                                        }}
                                    >
                                        <div style={{ fontWeight: isSelected ? 600 : 500 }}>
                                            {opt.label || opt.value}
                                        </div>
                                        {opt.sublabel && (
                                            <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "1px" }}>
                                                {opt.sublabel}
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
                            <span>{createNewText || "Create New"}</span>
                        </div>
                    )}
                </div>
            )}
            {helpText && <span className="pl-field-help" style={{ marginLeft: 0 }}>{helpText}</span>}
        </div>
    );
}

function SearchableCurrencyDropdown({
    label = "Currency",
    required = false,
    value,
    options = [],
    onChange,
    placeholder = "Select Currency",
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const filteredOptions = useMemo(() => {
        const term = (searchTerm || "").toLowerCase().trim();
        if (!term) return options;
        return (options || []).filter((opt) => {
            const val = typeof opt === "string" ? opt : opt.value || "";
            const lbl = typeof opt === "string" ? opt : opt.label || opt.value || "";
            const sub = typeof opt === "object" && opt.sublabel ? opt.sublabel : "";
            return (
                val.toLowerCase().includes(term) ||
                lbl.toLowerCase().includes(term) ||
                sub.toLowerCase().includes(term)
            );
        });
    }, [options, searchTerm]);

    const displayLabel = useMemo(() => {
        if (!value) return placeholder;
        const found = (options || []).find(
            (o) => (typeof o === "string" ? o : o.value) === value
        );
        if (found) {
            return typeof found === "string" ? found : found.label || found.value;
        }
        return value;
    }, [value, options, placeholder]);

    return (
        <div className="pl-field-group" ref={dropdownRef} style={{ position: "relative" }}>
            {label && (
                <label className="pl-field-label">
                    {label} {required && <span className="req">*</span>}
                </label>
            )}

            <div
                className={`pl-currency-trigger ${isOpen ? "open" : ""}`}
                onClick={() => {
                    setIsOpen(!isOpen);
                    setSearchTerm("");
                }}
            >
                <span style={{ fontWeight: value ? 600 : 400, color: value ? "var(--pl-text)" : "var(--pl-text-muted)" }}>
                    {displayLabel}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {Boolean(value) && (
                        <span
                            onClick={(e) => {
                                e.stopPropagation();
                                onChange("");
                            }}
                            style={{
                                cursor: "pointer",
                                color: "var(--pl-text-muted)",
                                fontSize: "14px",
                                lineHeight: 1,
                                padding: "0 3px",
                            }}
                            title="Clear currency"
                        >
                            ×
                        </span>
                    )}
                    <span style={{ fontSize: "10px", color: "var(--pl-text-muted)" }}>
                        {isOpen ? "▲" : "▼"}
                    </span>
                </div>
            </div>

            {isOpen && (
                <div className="pl-currency-menu">
                    <div className="pl-currency-search-wrap">
                        <span style={{ fontSize: "12px", color: "var(--pl-text-muted)", marginRight: "6px" }}>🔍</span>
                        <input
                            type="text"
                            placeholder="Search currency..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="pl-currency-search-input"
                            autoFocus
                        />
                        {Boolean(searchTerm) && (
                            <span
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSearchTerm("");
                                }}
                                style={{ cursor: "pointer", color: "var(--pl-text-muted)", fontSize: "13px", padding: "0 4px" }}
                                title="Clear search"
                            >
                                ×
                            </span>
                        )}
                    </div>
                    <div className="pl-currency-list">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt, i) => {
                                const val = typeof opt === "string" ? opt : opt.value;
                                const sub = typeof opt === "object" ? opt.sublabel : null;
                                const isSelected = val === value;
                                return (
                                    <div
                                        key={val || i}
                                        className={`pl-currency-item ${isSelected ? "selected" : ""}`}
                                        onClick={() => {
                                            onChange(val);
                                            setIsOpen(false);
                                            setSearchTerm("");
                                        }}
                                    >
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                                            <div style={{ fontWeight: isSelected ? 700 : 600 }}>{val}</div>
                                            {sub && (
                                                <div style={{ fontSize: "11px", color: "var(--pl-text-muted)" }}>
                                                    {sub}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div style={{ padding: "10px 12px", fontSize: "12px", color: "var(--pl-text-muted)", textAlign: "center" }}>
                                No matching currencies
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

const TABS = [
    { id: "Production Item", badge: "01", label: "Production Item" },
    { id: "Operations", badge: "02", label: "Operations" },
    { id: "Scrap & Process Loss", badge: "03", label: "Scrap & Process Loss" },
    { id: "Costing", badge: "04", label: "Costing" },
    { id: "More Info", badge: "05", label: "More Info" },
    { id: "Website", badge: "06", label: "Website" },
];

export default function CreateBOM() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const companyCurrency = useCompanyCurrency();
    const amendFromId = searchParams.get("amend_from") || searchParams.get("amend") || location.state?.amendedFrom || null;
    const effectiveId = id || amendFromId || null;
    const isEditMode = Boolean(effectiveId);
    const isAmended = Boolean(amendFromId) || Boolean(location.state?.isAmend);

    const [activeTab, setActiveTab] = useState("Production Item");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    // Master lists
    const [itemsList, setItemsList] = useState([]);
    const [uomsList, setUomsList] = useState([]);
    const [companiesList, setCompaniesList] = useState([]);
    const [projectsList, setProjectsList] = useState([]);
    const [currenciesList, setCurrenciesList] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [warehousesList, setWarehousesList] = useState([]);

    // Main BOM Form State
    const [form, setForm] = useState({
        item: "",
        item_name: "",
        description: "",
        uom: "Nos",
        company: "",
        quantity: 1.000,
        is_active: true,
        is_default: false,
        allow_alternative_item: false,
        set_rate_of_sub_assembly_item_based_on_bom: true,
        project: "",
        rate_of_materials_based_on: "Valuation Rate",
        price_list: "",
        currency: localStorage.getItem("company_currency") || "INR",
        conversion_rate: "1.000000000",
        with_operations: false,
        transfer_material_against: "Work Order",
        routing: "",
        fg_based_operating_cost: false,
        operating_cost_per_bom_quantity: "0.00",
        process_loss_percentage: 0.0,
        quality_inspection_required: true,
        quality_inspection_template: "",
        show_in_website: false,
        route: "",
        website_image: "",
        show_items: false,
        website_description: "",
        status: "Draft",
        docstatus: 0,
        amended_from: amendFromId || null,
    });

    // Sync company currency to form state on creation
    useEffect(() => {
        if (!isEditMode && !isAmended && companyCurrency) {
            setForm((prev) => {
                if (!prev.currency || prev.currency === "AED" || prev.currency === "INR") {
                    return {
                        ...prev,
                        currency: companyCurrency,
                        conversion_rate: "1.000000000",
                    };
                }
                return prev;
            });
        }
    }, [companyCurrency, isEditMode, isAmended]);

    // Cost Configuration Accordion Collapse State
    const [costConfigExpanded, setCostConfigExpanded] = useState(true);
    const [websiteSpecsOpen, setWebsiteSpecsOpen] = useState(true);
    const uploadInputRef = useRef(null);
    const websiteImageInputRef = useRef(null);

    // Child Tables State
    const [rawMaterials, setRawMaterials] = useState([
        {
            row_order: 1,
            item_code: "",
            item_name: "",
            quantity: "0.000",
            uom: "",
            rate: 0.0,
            amount: 0.0,
            allow_alternative_item: false,
            bom_no: "",
        },
        {
            row_order: 2,
            item_code: "",
            item_name: "",
            quantity: "",
            uom: "",
            rate: "",
            amount: "",
            allow_alternative_item: false,
            bom_no: "",
        },
    ]);
    const [operations, setOperations] = useState([]);
    const [scrapItems, setScrapItems] = useState([]);

    // Table Selection Checkboxes
    const [selectedRmIndices, setSelectedRmIndices] = useState([]);
    const [selectedOpIndices, setSelectedOpIndices] = useState([]);
    const [selectedScrapIndices, setSelectedScrapIndices] = useState([]);

    // Row Customization Modal State
    const [customizingRow, setCustomizingRow] = useState(null);
    const [customizingIndex, setCustomizingIndex] = useState(-1);
    const [customizingRowType, setCustomizingRowType] = useState("raw_material"); // "raw_material" | "operation"

    // UOM Modal State
    const [showUomModal, setShowUomModal] = useState(false);
    const [activeUomRowIndex, setActiveUomRowIndex] = useState(null);

    // Item Modal State
    const [showItemModal, setShowItemModal] = useState(false);
    const [activeItemRowIndex, setActiveItemRowIndex] = useState(null);

    const fetchItems = () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };
        fetch(`${API_BASE_URL}/items/?limit=1000`, { headers })
            .then((res) => (res.ok ? res.json() : []))
            .then((data) => {
                const list = Array.isArray(data) ? data : data.items || data.data || [];
                setItemsList(list);
            })
            .catch(() => { });
    };

    const handleItemCreated = (newItem) => {
        setShowItemModal(false);
        fetchItems();
        const code = newItem?.item_code || newItem?.name || "";
        if (code) {
            if (activeItemRowIndex === "header") {
                handleProductionItemSelect(code);
            } else if (typeof activeItemRowIndex === "number") {
                handleUpdateRawMaterial(activeItemRowIndex, "item_code", code);
            } else if (typeof activeItemRowIndex === "string" && activeItemRowIndex.startsWith("scrap_")) {
                const scrapIdx = parseInt(activeItemRowIndex.replace("scrap_", ""), 10);
                if (!isNaN(scrapIdx)) {
                    handleUpdateScrap(scrapIdx, "item_code", code);
                }
            }
        }
    };

    const fetchUoms = () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };
        fetch(`${API_BASE_URL}/uom/?limit=1000`, { headers })
            .then((res) => (res.ok ? res.json() : []))
            .then((data) => {
                const list = Array.isArray(data) ? data : data.items || data.data || [];
                setUomsList(list);
            })
            .catch(() => { });
    };

    const handleUomCreated = (newUom) => {
        setShowUomModal(false);
        fetchUoms();
        const createdName = newUom?.uom_name || newUom?.name || "";
        if (createdName) {
            if (activeUomRowIndex === "header") {
                setForm((prev) => ({ ...prev, uom: createdName }));
            } else if (typeof activeUomRowIndex === "number") {
                handleUpdateRawMaterial(activeUomRowIndex, "uom", createdName);
            }
        }
    };

    const uomOptions = useMemo(() => {
        return uomsList.map((u) => {
            const name = u.uom_name || u.name || u.uom_code || u.id;
            return {
                value: name,
                label: name,
            };
        });
    }, [uomsList]);

    // Currencies
    const fetchCurrencies = async () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : data.currencies || data.data || [];
                setCurrenciesList(list);
                return list;
            }
        } catch (e) {
            console.error("Failed to fetch currencies", e);
        }
        return [];
    };


    const currencyOptions = useMemo(() => {
        const names = new Set();
        const opts = [];

        const baseCurr = companyCurrency || localStorage.getItem("company_currency") || "INR";
        if (baseCurr) {
            names.add(baseCurr);
            opts.push({
                value: baseCurr,
                label: baseCurr,
                sublabel: "(Company Currency)",
            });
        }

        (currenciesList || []).forEach((c) => {
            const code = typeof c === "string" ? c : (c.currency_name || c.name || c.code || c.id);
            const symbol = c?.symbol ? ` (${c.symbol})` : "";
            if (code && !names.has(code)) {
                names.add(code);
                opts.push({
                    value: code,
                    label: code,
                    sublabel: c?.fraction ? `Fraction: ${c.fraction}` : (symbol ? `Symbol: ${symbol.trim()}` : undefined),
                });
            }
        });

        const fallback = ["INR", "USD", "EUR", "AED", "GBP", "SAR", "QAR", "KWD", "OMR", "BHD", "JPY", "CNY", "CAD", "AUD"];
        fallback.forEach((cur) => {
            if (!names.has(cur)) {
                names.add(cur);
                opts.push({ value: cur, label: cur });
            }
        });

        return opts;
    }, [currenciesList, companyCurrency]);

    // Handle Currency Change & Fetch Live Exchange Rate against Company Currency
    const handleCurrencyChange = async (newCurr) => {
        const newCode = (newCurr || "").trim().toUpperCase();
        const baseCompanyCurrency = (companyCurrency || localStorage.getItem("company_currency") || "INR").trim().toUpperCase();

        if (!newCode || newCode === baseCompanyCurrency) {
            setForm((prev) => ({
                ...prev,
                currency: newCurr || baseCompanyCurrency,
                conversion_rate: "1.000000000",
            }));
        } else {
            setForm((prev) => ({
                ...prev,
                currency: newCurr,
                conversion_rate: prev.conversion_rate && prev.conversion_rate !== "1.000000000" && prev.conversion_rate !== "1" ? prev.conversion_rate : "1.000000000",
            }));

            try {
                const res = await getExchangeRate(baseCompanyCurrency, newCode);
                const rateVal = res?.rate || res?.exchange_rate;
                if (rateVal) {
                    const parsed = parseFloat(rateVal);
                    if (!isNaN(parsed) && parsed > 0) {
                        setForm((prev) => ({
                            ...prev,
                            currency: newCurr,
                            conversion_rate: parsed.toFixed(9),
                        }));
                    }
                }
            } catch (err) {
                // Graceful fallback if exchange rate integration is not configured
            }
        }
    };

    // Projects
    const fetchProjects = async () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };
        try {
            const res = await fetch(`${API_BASE_URL}/projects`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : data.projects || data.data || [];
                setProjectsList(list);
                return list;
            }
        } catch (e) {
            console.error("Failed to fetch projects", e);
        }
        return [];
    };

    const handleCreateNewProject = () => {
        try {
            sessionStorage.setItem("draft_bom_form", JSON.stringify(form));
            sessionStorage.setItem("draft_bom_rawMaterials", JSON.stringify(rawMaterials));
            sessionStorage.setItem("draft_bom_operations", JSON.stringify(operations));
            sessionStorage.setItem("draft_bom_scrapItems", JSON.stringify(scrapItems));
        } catch (e) {
            console.error("Failed to save draft before navigating", e);
        }
        navigate("/create-project", {
            state: { returnTo: location.pathname + location.search, returnUrl: location.pathname + location.search },
        });
    };

    const projectOptions = useMemo(() => {
        return (projectsList || []).map((p) => {
            const name = p.project_name || p.projectName || p.name || p.id;
            return {
                value: name,
                label: name,
                sublabel: p.company ? `Company: ${p.company}` : undefined,
            };
        }).filter((opt) => opt.value);
    }, [projectsList]);

    // Price Lists
    const fetchPriceLists = async () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : data.price_lists || data.data || [];
                setPriceLists(list);
                return list;
            }
        } catch (e) {
            console.error("Failed to fetch price lists", e);
        }
        return [];
    };

    const fetchWarehouses = async () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : data.warehouses || data.data || [];
                setWarehousesList(list);
                return list;
            }
        } catch (e) {
            console.error("Failed to fetch warehouses", e);
        }
        return [];
    };

    const handleCreateNewPriceList = () => {
        try {
            sessionStorage.setItem("draft_bom_form", JSON.stringify(form));
            sessionStorage.setItem("draft_bom_rawMaterials", JSON.stringify(rawMaterials));
            sessionStorage.setItem("draft_bom_operations", JSON.stringify(operations));
            sessionStorage.setItem("draft_bom_scrapItems", JSON.stringify(scrapItems));
        } catch (e) {
            console.error("Failed to save draft before navigating", e);
        }
        navigate("/price-lists/new", {
            state: { returnTo: location.pathname + location.search, returnUrl: location.pathname + location.search },
        });
    };

    const priceListOptions = useMemo(() => {
        return (priceLists || []).map((p) => {
            const name = typeof p === "string" ? p : p.price_list_name || p.name || p.id;
            const currency = p.currency ? ` (${p.currency})` : "";
            return {
                value: name,
                label: `${name}${currency}`,
                sublabel: p.price_list_type || p.type || undefined,
            };
        }).filter((opt) => opt.value);
    }, [priceLists]);

    // Track saved state
    const [savedDocId, setSavedDocId] = useState(effectiveId || null);
    const [isSaved, setIsSaved] = useState(Boolean(effectiveId) && !isAmended);

    // Sync saved state when routing between new / edit / amend
    useEffect(() => {
        if (effectiveId) {
            setSavedDocId(effectiveId);
            if (isAmended) {
                setIsSaved(false);
            } else {
                setIsSaved(true);
            }
        } else {
            setSavedDocId(null);
            setIsSaved(false);
        }
    }, [effectiveId, isAmended]);

    // Fetch Master Data
    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        };

        // Items
        fetchItems();

        // UOMs
        fetchUoms();

        // Currencies
        fetchCurrencies();

        // Projects
        fetchProjects();

        // Price Lists
        fetchPriceLists();

        // Warehouses
        fetchWarehouses();

        // Companies
        fetch(`${API_BASE_URL}/companies`, { headers })
            .then((res) => (res.ok ? res.json() : []))
            .then((data) => {
                const list = Array.isArray(data) ? data : data.companies || [];
                setCompaniesList(list);
                if (!form.company && list.length > 0) {
                    setForm((prev) => ({ ...prev, company: list[0].company_name || list[0].name || "" }));
                }
            })
            .catch(() => { });

        // If amending, clear any stale draft form from session storage so it doesn't conflict
        if (amendFromId || location.state?.isAmend) {
            sessionStorage.removeItem("draft_bom_form");
            sessionStorage.removeItem("draft_bom_rawMaterials");
            sessionStorage.removeItem("draft_bom_operations");
            sessionStorage.removeItem("draft_bom_scrapItems");
        }

        // Check if returning with a newly created project or price list or saved draft
        const savedDraft = (!amendFromId && !location.state?.isAmend) ? sessionStorage.getItem("draft_bom_form") : null;
        const newlyCreatedProject = location.state?.newProject || sessionStorage.getItem("newlyCreatedProject");
        const newlyCreatedPriceList = location.state?.newPriceList || sessionStorage.getItem("newlyCreatedPriceList");

        if (savedDraft) {
            try {
                const parsedForm = JSON.parse(savedDraft);
                setForm({
                    ...parsedForm,
                    ...(newlyCreatedProject ? { project: newlyCreatedProject } : {}),
                    ...(newlyCreatedPriceList ? { price_list: newlyCreatedPriceList } : {}),
                });
            } catch (e) { }
            sessionStorage.removeItem("draft_bom_form");
        } else {
            if (newlyCreatedProject) {
                setForm((prev) => ({ ...prev, project: newlyCreatedProject }));
            }
            if (newlyCreatedPriceList) {
                setForm((prev) => ({ ...prev, price_list: newlyCreatedPriceList }));
            }
        }

        const savedRm = sessionStorage.getItem("draft_bom_rawMaterials");
        if (savedRm) {
            try { setRawMaterials(JSON.parse(savedRm)); } catch (e) { }
            sessionStorage.removeItem("draft_bom_rawMaterials");
        }

        const savedOp = sessionStorage.getItem("draft_bom_operations");
        if (savedOp) {
            try { setOperations(JSON.parse(savedOp)); } catch (e) { }
            sessionStorage.removeItem("draft_bom_operations");
        }

        const savedScrap = sessionStorage.getItem("draft_bom_scrapItems");
        if (savedScrap) {
            try { setScrapItems(JSON.parse(savedScrap)); } catch (e) { }
            sessionStorage.removeItem("draft_bom_scrapItems");
        }

        if (newlyCreatedProject) {
            sessionStorage.removeItem("newlyCreatedProject");
        }
        if (newlyCreatedPriceList) {
            sessionStorage.removeItem("newlyCreatedPriceList");
        }
    }, []);

    // Populate entire form from existing BOM data (used for edit and amend)
    const populateFromBOMData = useCallback((data, isAmend = false) => {
        if (!data) return;
        setForm({
            item: data.item || "",
            item_name: data.item_name || "",
            description: data.description || "",
            uom: data.uom || "Nos",
            company: data.company || "",
            quantity: parseFloat(data.quantity) || 1.0,
            is_active: data.is_active !== undefined ? Boolean(data.is_active) : true,
            is_default: Boolean(data.is_default),
            allow_alternative_item: Boolean(data.allow_alternative_item),
            set_rate_of_sub_assembly_item_based_on_bom: Boolean(data.set_rate_of_sub_assembly_item_based_on_bom),
            project: data.project || "",
            rate_of_materials_based_on: data.rate_of_materials_based_on || "Valuation Rate",
            price_list: data.price_list || "",
            currency: data.currency || companyCurrency || localStorage.getItem("company_currency") || "INR",
            conversion_rate: data.conversion_rate != null ? Number(data.conversion_rate).toFixed(9) : "1.000000000",
            with_operations: Boolean(data.with_operations),
            transfer_material_against: data.transfer_material_against || "Work Order",
            routing: data.routing || "",
            fg_based_operating_cost: Boolean(data.fg_based_operating_cost),
            operating_cost_per_bom_quantity: data.operating_cost_per_bom_quantity != null ? String(data.operating_cost_per_bom_quantity) : "0.00",
            process_loss_percentage: parseFloat(data.process_loss_percentage) || 0.0,
            quality_inspection_required: data.quality_inspection_required !== undefined ? Boolean(data.quality_inspection_required) : true,
            quality_inspection_template: data.quality_inspection_template || "",
            show_in_website: Boolean(data.show_in_website),
            route: data.route || "",
            website_image: data.website_image || "",
            show_items: Boolean(data.show_items),
            website_description: data.website_description || "",
            status: (isAmend || Boolean(location.state?.isAmend) || Boolean(amendFromId) || data.status === "Cancelled") ? "Draft" : (data.status || "Draft"),
            docstatus: (isAmend || Boolean(location.state?.isAmend) || Boolean(amendFromId) || data.status === "Cancelled") ? 0 : (data.docstatus ?? 0),
            amended_from: data.amended_from || null,
        });

        if (Array.isArray(data.items)) {
            setRawMaterials(data.items.map((it, idx) => ({
                id: it.id,
                row_order: it.row_order || idx + 1,
                item_code: it.item_code,
                item_name: it.item_name || "",
                description: it.description || "",
                quantity: parseFloat(it.quantity) || 1.0,
                uom: it.uom || "Nos",
                rate: parseFloat(it.rate) || 0.0,
                amount: parseFloat(it.amount) || 0.0,
                stock_uom: it.stock_uom,
                conversion_factor: parseFloat(it.conversion_factor) || 1.0,
                stock_qty: parseFloat(it.stock_qty) || 1.0,
                allow_alternative_item: Boolean(it.allow_alternative_item),
                bom_no: it.bom_no || "",
            })));
        }

        if (Array.isArray(data.operations)) {
            setOperations(data.operations.map((op, idx) => ({
                id: op.id,
                row_order: op.row_order || idx + 1,
                operation: op.operation,
                workstation_type: op.workstation_type || "",
                workstation: op.workstation || "",
                operation_time: parseFloat(op.operation_time) || 0.0,
                fixed_time: Boolean(op.fixed_time),
                hour_rate: parseFloat(op.hour_rate) || 0.0,
                operating_cost: parseFloat(op.operating_cost) || 0.0,
                batch_size: parseFloat(op.batch_size) || 1.0,
                description: op.description || "",
            })));
        }

        if (Array.isArray(data.scrap_items)) {
            setScrapItems(data.scrap_items.map((sc, idx) => ({
                id: sc.id,
                row_order: sc.row_order || idx + 1,
                item_code: sc.item_code,
                item_name: sc.item_name || "",
                quantity: parseFloat(sc.quantity) || 1.0,
                uom: sc.uom || "Nos",
                rate: parseFloat(sc.rate) || 0.0,
                amount: parseFloat(sc.amount) || 0.0,
            })));
        }

        const existingId = id || amendFromId || data.id;
        if (existingId) {
            setSavedDocId(existingId);
        }
        if (isAmend || Boolean(location.state?.isAmend) || Boolean(amendFromId) || data.status === "Cancelled") {
            setIsSaved(false);
        }
    }, [id, amendFromId, location.state]);

    // Immediate hydration from navigation state or sessionStorage when amending
    useEffect(() => {
        if (location.state?.isAmend || amendFromId) {
            let source = location.state?.sourceData;
            if (!source) {
                try {
                    const raw = sessionStorage.getItem("amend_bom_sourceData");
                    if (raw) source = JSON.parse(raw);
                } catch (e) { }
            }
            if (source) {
                populateFromBOMData(source, true);
            }
        }
    }, [amendFromId, location.state, populateFromBOMData]);

    // Load Existing BOM if in Edit Mode or Amend Mode from API
    useEffect(() => {
        const targetId = id || amendFromId;
        if (!targetId) return;

        setLoading(true);
        getBOM(targetId)
            .then((data) => {
                populateFromBOMData(data, Boolean(location.state?.isAmend || amendFromId));
            })
            .catch((err) => {
                const msg = err.response?.data?.detail || err.message || "Failed to load BOM details.";
                setError(typeof msg === "string" ? msg : JSON.stringify(msg));
            })
            .finally(() => setLoading(false));
    }, [id, amendFromId, location.state, populateFromBOMData]);

    // Helper to resolve human-readable UOM name from UOM ID or name
    const getUomDisplayName = (uomIdOrName) => {
        if (!uomIdOrName) return "";
        // Match by id in uomsList
        const matchById = uomsList.find(
            (u) => String(u.id) === String(uomIdOrName)
        );
        if (matchById) return matchById.uom_name || matchById.name || matchById.uom_code || uomIdOrName;

        // Match by uom_name in uomsList
        const matchByName = uomsList.find(
            (u) => (u.uom_name && String(u.uom_name).toLowerCase() === String(uomIdOrName).toLowerCase()) ||
                (u.name && String(u.name).toLowerCase() === String(uomIdOrName).toLowerCase())
        );
        if (matchByName) return matchByName.uom_name || matchByName.name || uomIdOrName;

        return uomIdOrName;
    };

    const getItemUomName = (it) => {
        if (!it) return "Nos";
        // 1. Direct resolved name from API if available
        if (it.stock_uom_name) return it.stock_uom_name;
        if (it.production_uom_name) return it.production_uom_name;
        if (it.uom_name) return it.uom_name;

        // 2. Check stock_uom_id or stock_uom against uomsList
        const candidateId = it.stock_uom_id || it.production_uom_id || it.stock_uom;
        if (candidateId) {
            const found = uomsList.find(
                (u) => String(u.id) === String(candidateId) || String(u.uom_name) === String(candidateId)
            );
            if (found) return found.uom_name || found.name || found.uom_code;
        }

        // 3. If it's a non-UUID string, use it
        if (it.stock_uom && !String(it.stock_uom).includes("-") && isNaN(it.stock_uom)) {
            return it.stock_uom;
        }

        return "Nos";
    };

    // Auto-resolve any UUID UOM values to human-readable names once uomsList is loaded
    useEffect(() => {
        if (uomsList.length > 0) {
            if (form.uom) {
                const friendly = getUomDisplayName(form.uom);
                if (friendly && friendly !== form.uom) {
                    setForm((prev) => ({ ...prev, uom: friendly }));
                }
            }
            setRawMaterials((prev) =>
                prev.map((rm) => {
                    const friendly = getUomDisplayName(rm.uom);
                    return friendly && friendly !== rm.uom ? { ...rm, uom: friendly } : rm;
                })
            );
            setScrapItems((prev) =>
                prev.map((sc) => {
                    const friendly = getUomDisplayName(sc.uom);
                    return friendly && friendly !== sc.uom ? { ...sc, uom: friendly } : sc;
                })
            );
        }
    }, [uomsList]);

    // Handle Production Item Select
    const handleProductionItemSelect = (selectedVal) => {
        if (!selectedVal) {
            setForm((prev) => ({ ...prev, item: "", item_name: "", description: "", uom: "" }));
            return;
        }
        const itemObj = itemsList.find(
            (i) =>
                (i.item_code && String(i.item_code).toLowerCase() === String(selectedVal).toLowerCase()) ||
                (i.item_name && String(i.item_name).toLowerCase() === String(selectedVal).toLowerCase()) ||
                (i.name && String(i.name).toLowerCase() === String(selectedVal).toLowerCase()) ||
                (i.id && String(i.id) === String(selectedVal))
        );
        if (itemObj) {
            const resolvedUom = getItemUomName(itemObj) || itemObj.stock_uom || itemObj.uom || "Nos";
            setForm((prev) => ({
                ...prev,
                item: itemObj.item_code || selectedVal,
                item_name: itemObj.item_name || itemObj.name || "",
                description: itemObj.description || "",
                uom: resolvedUom,
            }));
        } else {
            setForm((prev) => ({ ...prev, item: selectedVal }));
        }
    };

    // Dynamic Cost Computations
    const costing = useMemo(() => {
        const rmCost = rawMaterials.reduce((acc, it) => acc + (parseFloat(it.amount) || 0), 0);
        const opCost = form.with_operations
            ? operations.reduce((acc, op) => acc + (parseFloat(op.operating_cost) || 0), 0)
            : form.fg_based_operating_cost
                ? (parseFloat(form.operating_cost_per_bom_quantity) || 0.0)
                : 0.0;
        const scrapCost = scrapItems.reduce((acc, sc) => acc + (parseFloat(sc.amount) || 0), 0);
        const lossPct = parseFloat(form.process_loss_percentage) || 0.0;
        const lossAmount = rmCost * (lossPct / 100.0);
        const effectiveRm = rmCost + lossAmount;
        const totalCost = Math.max(0.0, effectiveRm + opCost - scrapCost);
        const qty = parseFloat(form.quantity) || 1.0;
        const unitCost = qty > 0 ? totalCost / qty : 0.0;
        const convRate = parseFloat(form.conversion_rate) || 1.0;
        const baseTotalCost = totalCost * convRate;

        return {
            rmCost: Math.round(rmCost * 10000) / 10000,
            lossAmount: Math.round(lossAmount * 10000) / 10000,
            opCost: Math.round(opCost * 10000) / 10000,
            scrapCost: Math.round(scrapCost * 10000) / 10000,
            totalCost: Math.round(totalCost * 10000) / 10000,
            unitCost: Math.round(unitCost * 10000) / 10000,
            baseTotalCost: Math.round(baseTotalCost * 10000) / 10000,
        };
    }, [rawMaterials, operations, scrapItems, form.with_operations, form.fg_based_operating_cost, form.operating_cost_per_bom_quantity, form.process_loss_percentage, form.quantity, form.conversion_rate]);

    // ── Raw Materials Handlers ──
    const handleAddRawMaterialRow = () => {
        setRawMaterials((prev) => [
            ...prev,
            {
                row_order: prev.length + 1,
                item_code: "",
                item_name: "",
                quantity: "",
                uom: "",
                rate: "",
                amount: "",
                allow_alternative_item: false,
                bom_no: "",
            },
        ]);
    };

    const handleAddMultipleRawMaterials = () => {
        setRawMaterials((prev) => [
            ...prev,
            {
                row_order: prev.length + 1,
                item_code: "",
                item_name: "",
                quantity: "",
                uom: "",
                rate: "",
                amount: "",
                allow_alternative_item: false,
                bom_no: "",
            },
            {
                row_order: prev.length + 2,
                item_code: "",
                item_name: "",
                quantity: "",
                uom: "",
                rate: "",
                amount: "",
                allow_alternative_item: false,
                bom_no: "",
            },
        ]);
    };

    const handleDownloadRawMaterials = () => {
        const headers = ["Item Code", "Qty", "UOM", "Rate", "Amount"];
        const rows = rawMaterials.map((rm) => [
            rm.item_code || "",
            rm.quantity ?? "",
            rm.uom || "",
            rm.rate ?? "",
            rm.amount ?? "",
        ]);
        const csvContent =
            "data:text/csv;charset=utf-8," +
            [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `raw_materials_${form.item || "template"}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleUploadRawMaterials = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result;
            if (typeof text !== "string") return;
            const lines = text.split(/\r?\n/).filter((l) => l.trim());
            if (lines.length <= 1) return;
            const newRows = [];
            for (let i = 1; i < lines.length; i++) {
                const cols = lines[i].split(",").map((c) => c.trim());
                if (cols[0]) {
                    const qty = parseFloat(cols[1]) || 1.0;
                    const rate = parseFloat(cols[3]) || 0.0;
                    newRows.push({
                        row_order: newRows.length + 1,
                        item_code: cols[0],
                        item_name: "",
                        quantity: qty,
                        uom: cols[2] || "Nos",
                        rate: rate,
                        amount: Math.round(qty * rate * 10000) / 10000,
                        allow_alternative_item: false,
                        bom_no: "",
                    });
                }
            }
            if (newRows.length > 0) {
                setRawMaterials(newRows);
            }
        };
        reader.readAsText(file);
        e.target.value = "";
    };

    const handleUpdateRawMaterial = (index, field, value) => {
        setRawMaterials((prev) => {
            const next = [...prev];
            const current = { ...next[index], [field]: value };

            if (field === "item_code") {
                const itemObj = itemsList.find(
                    (i) => (i.item_code || i.name || i.id) === value
                );
                if (itemObj) {
                    current.item_name = itemObj.item_name || itemObj.name || "";
                    current.uom = getItemUomName(itemObj);
                    const rate = parseFloat(itemObj.valuation_rate || itemObj.standard_rate || 0.0);
                    current.rate = rate;
                    current.amount = Math.round((parseFloat(current.quantity) || 1.0) * rate * 10000) / 10000;
                }
            } else if (field === "quantity") {
                const q = parseFloat(value) || 0;
                const r = parseFloat(current.rate) || 0;
                if (value !== "" && current.rate !== "" && current.rate !== undefined) {
                    current.amount = Math.round(q * r * 10000) / 10000;
                }
            } else if (field === "rate") {
                const r = parseFloat(value) || 0;
                const q = parseFloat(current.quantity) || 0;
                if (value !== "" && current.quantity !== "" && current.quantity !== undefined) {
                    current.amount = Math.round(q * r * 10000) / 10000;
                }
            } else if (field === "amount") {
                const a = parseFloat(value) || 0;
                const q = parseFloat(current.quantity) || 0;
                if (value !== "" && q > 0) {
                    current.rate = Math.round((a / q) * 10000) / 10000;
                }
            }

            next[index] = current;
            return next;
        });
    };

    const handleDeleteRawMaterial = (index) => {
        setRawMaterials((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleDeleteSelectedRm = () => {
        setRawMaterials((prev) => prev.filter((_, idx) => !selectedRmIndices.includes(idx)));
        setSelectedRmIndices([]);
    };

    // ── Operations Handlers ──
    const handleAddOperationRow = () => {
        setOperations((prev) => [
            ...prev,
            {
                row_order: prev.length + 1,
                operation: "",
                workstation_type: "",
                workstation: "",
                operation_time: 30.0,
                fixed_time: false,
                hour_rate: 0.0,
                operating_cost: 0.0,
                batch_size: 1.0,
                description: "",
            },
        ]);
    };

    const handleUpdateOperation = (index, field, value) => {
        setOperations((prev) => {
            const next = [...prev];
            const current = { ...next[index], [field]: value };

            if (field === "operation_time" || field === "hour_rate") {
                const time = field === "operation_time" ? parseFloat(value) || 0 : parseFloat(current.operation_time) || 0;
                const rate = field === "hour_rate" ? parseFloat(value) || 0 : parseFloat(current.hour_rate) || 0;
                if (rate > 0) {
                    current.operating_cost = Math.round((time / 60.0) * rate * 10000) / 10000;
                }
            }
            next[index] = current;
            return next;
        });
    };

    const handleDeleteOperation = (index) => {
        setOperations((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleDeleteSelectedOp = () => {
        setOperations((prev) => prev.filter((_, idx) => !selectedOpIndices.includes(idx)));
        setSelectedOpIndices([]);
    };

    // ── Scrap Handlers ──
    const handleAddScrapRow = () => {
        setScrapItems((prev) => [
            ...prev,
            {
                row_order: prev.length + 1,
                item_code: "",
                item_name: "",
                quantity: 1.0,
                uom: "Nos",
                rate: 0.0,
                amount: 0.0,
            },
        ]);
    };

    const handleUpdateScrap = (index, field, value) => {
        setScrapItems((prev) => {
            const next = [...prev];
            const current = { ...next[index], [field]: value };

            if (field === "item_code") {
                const itemObj = itemsList.find(
                    (i) => (i.item_code || i.name || i.id) === value
                );
                if (itemObj) {
                    current.item_name = itemObj.item_name || itemObj.name || "";
                    current.uom = getItemUomName(itemObj) || itemObj.stock_uom_id || current.uom || "Nos";
                    const rate = parseFloat(itemObj.valuation_rate || itemObj.standard_rate || 0.0);
                    if (rate > 0 && (!current.rate || current.rate === 0)) {
                        current.rate = rate;
                        current.amount = Math.round((parseFloat(current.quantity) || 1.0) * rate * 10000) / 10000;
                    }
                }
            } else if (field === "quantity" || field === "rate") {
                const q = field === "quantity" ? parseFloat(value) || 0 : parseFloat(current.quantity) || 0;
                const r = field === "rate" ? parseFloat(value) || 0 : parseFloat(current.rate) || 0;
                current.amount = Math.round(q * r * 10000) / 10000;
            }
            next[index] = current;
            return next;
        });
    };

    const handleDeleteScrap = (index) => {
        setScrapItems((prev) => prev.filter((_, idx) => idx !== index));
    };

    // ── Save Form Submission ──
    const handleSave = async () => {
        setError(null);

        // Required fields fill aaytillellum save aakan kazhiyanam (fallback gracefully)
        const selectedItem = (form.item && form.item.trim())
            || (itemsList && itemsList[0] ? (itemsList[0].item_code || itemsList[0].name) : "ITEM-001");
        const qty = parseFloat(form.quantity) > 0 ? parseFloat(form.quantity) : 1.0;

        setSaving(true);
        try {
            const payload = {
                item: selectedItem,
                item_name: form.item_name || selectedItem,
                description: form.description || null,
                uom: form.uom || "Nos",
                company: form.company || null,
                quantity: qty,
                is_active: form.is_active !== undefined ? Boolean(form.is_active) : true,
                is_default: Boolean(form.is_default),
                allow_alternative_item: Boolean(form.allow_alternative_item),
                set_rate_of_sub_assembly_item_based_on_bom: Boolean(form.set_rate_of_sub_assembly_item_based_on_bom),
                project: form.project || null,
                rate_of_materials_based_on: form.rate_of_materials_based_on || "Valuation Rate",
                currency: form.currency || companyCurrency || localStorage.getItem("company_currency") || "INR",
                conversion_rate: parseFloat(form.conversion_rate) || 1.0,
                with_operations: Boolean(form.with_operations),
                transfer_material_against: form.with_operations ? (form.transfer_material_against || "Work Order") : null,
                routing: form.with_operations ? (form.routing || null) : null,
                fg_based_operating_cost: form.with_operations ? false : Boolean(form.fg_based_operating_cost),
                operating_cost_per_bom_quantity: (!form.with_operations && form.fg_based_operating_cost)
                    ? (parseFloat(form.operating_cost_per_bom_quantity) || 0.0)
                    : 0.0,
                process_loss_percentage: parseFloat(form.process_loss_percentage) || 0.0,
                quality_inspection_required: Boolean(form.quality_inspection_required),
                quality_inspection_template: form.quality_inspection_template || null,
                show_in_website: Boolean(form.show_in_website),
                route: form.route || null,
                website_image: form.website_image || null,
                show_items: Boolean(form.show_items),
                website_description: form.website_description || null,
                amended_from: form.amended_from || amendFromId || null,
                items: rawMaterials
                    .filter((rm) => rm.item_code && rm.item_code.trim())
                    .map((rm, idx) => ({
                        row_order: idx + 1,
                        item_code: rm.item_code.trim(),
                        item_name: rm.item_name || rm.item_code,
                        description: rm.description || null,
                        quantity: parseFloat(rm.quantity) || 1.0,
                        uom: rm.uom || "Nos",
                        rate: parseFloat(rm.rate) || 0.0,
                        amount: parseFloat(rm.amount) || 0.0,
                        allow_alternative_item: Boolean(rm.allow_alternative_item),
                        bom_no: rm.bom_no || null,
                    })),
                operations: form.with_operations
                    ? operations
                        .filter((op) => op.operation && op.operation.trim())
                        .map((op, idx) => ({
                            row_order: idx + 1,
                            operation: op.operation.trim(),
                            workstation_type: op.workstation_type || null,
                            workstation: op.workstation || null,
                            operation_time: parseFloat(op.operation_time) || 0.0,
                            fixed_time: Boolean(op.fixed_time),
                            hour_rate: parseFloat(op.hour_rate) || 0.0,
                            operating_cost: parseFloat(op.operating_cost) || 0.0,
                            batch_size: parseFloat(op.batch_size) || 1.0,
                            description: op.description || null,
                        }))
                    : [],
                scrap_items: scrapItems
                    .filter((sc) => sc.item_code && sc.item_code.trim())
                    .map((sc, idx) => ({
                        row_order: idx + 1,
                        item_code: sc.item_code.trim(),
                        item_name: sc.item_name || sc.item_code,
                        quantity: parseFloat(sc.quantity) || 1.0,
                        uom: sc.uom || "Nos",
                        rate: parseFloat(sc.rate) || 0.0,
                        amount: parseFloat(sc.amount) || 0.0,
                    })),
            };

            const targetId = savedDocId || effectiveId;
            let savedDoc;
            if (targetId) {
                savedDoc = await updateBOM(targetId, payload);
            } else {
                savedDoc = await createBOM(payload);
            }

            const docId = savedDoc?.id || targetId;
            setSavedDocId(docId);
            setIsSaved(true);
            setForm((prev) => ({ ...prev, status: "Draft", docstatus: 0, id: docId }));
            if (id) {
                window.history.replaceState(null, "", `/bom/edit/${encodeURIComponent(docId)}`);
            } else if (amendFromId) {
                window.history.replaceState(null, "", `/bom/new?amend_from=${encodeURIComponent(docId)}`);
            }
        } catch (err) {
            const errorMsg = err.response?.data?.detail
                ? (typeof err.response.data.detail === "string" ? err.response.data.detail : JSON.stringify(err.response.data.detail))
                : (err.message || "Failed to save Bill of Materials.");
            setError(errorMsg);
            alert(`Error: ${errorMsg}`);
        } finally {
            setSaving(false);
        }
    };

    // Submit Document -> Shows confirmation alert and navigates to Detail page
    const handleSubmit = async () => {
        const targetId = savedDocId || effectiveId;
        if (!targetId) {
            alert("Please save the document first.");
            return;
        }
        if (!window.confirm("Sure want to submit?")) {
            return;
        }
        setSaving(true);
        setError(null);
        try {
            await submitBOM(targetId);
            const returnPath = location.state?.returnUrl || location.state?.returnTo;
            if (returnPath) {
                sessionStorage.setItem('newlyCreatedBOM', targetId);
                navigate(returnPath, { replace: true });
            } else {
                navigate(`/bom/${encodeURIComponent(targetId)}`);
            }
        } catch (err) {
            const errorMsg = err.response?.data?.detail
                ? (typeof err.response.data.detail === "string" ? err.response.data.detail : JSON.stringify(err.response.data.detail))
                : (err.message || "Failed to submit Bill of Materials.");
            setError(errorMsg);
            alert(`Error: ${errorMsg}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div className="pl-form-shell" style={{ alignItems: "center", justifyContent: "center" }}>
                    <div style={{ color: "var(--pl-text-muted)" }}>Loading Bill of Materials...</div>
                </div>
            </>
        );
    }

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="pl-form-shell">
                {/* Header (Matching KyleCRM Standards) */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <div className="clp-title-row pl-title-row">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={() => navigate(location.state?.returnUrl || location.state?.returnTo || "/bom")}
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
                                {id ? id : "New Bill of Materials"}
                            </h1>

                            <div className={`clp-status-pill pl-status-pill ${form.status === "Submitted" ? "status-submitted" : form.status === "Cancelled" ? "status-cancelled" : ""}`}>
                                <div
                                    className="clp-status-dot pl-status-dot"
                                    style={{
                                        background: form.status === "Submitted" ? "#10b981" : form.status === "Cancelled" ? "#ef4444" : (isSaved || savedDocId || effectiveId) ? "#f59e0b" : "#94a3b8",
                                    }}
                                />
                                {form.status || (isSaved || savedDocId || effectiveId ? "Draft" : "Not Saved")}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {form.status !== "Submitted" && (
                            !isSaved ? (
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={handleSave}
                                    disabled={saving}
                                    title="Save BOM"
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                                {saving ? "Saving..." : "Save"}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={handleSubmit}
                                    disabled={saving}
                                    title="Submit BOM"
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                                    <polyline points="22 4 12 14.01 9 11.01" />
                                                </svg>
                                                {saving ? "Submitting..." : "Submit"}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            )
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

                    {/* Horizontal Tabs / Stepper Bar (Matching PickListDetail.jsx style) */}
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

                    {/* Section Cards Stack */}
                    <div className="clp-section-stack">
                        {/* TAB 1: PRODUCTION ITEM */}
                        {activeTab === "Production Item" && (
                            <>
                                {/* Section 01: Production Item */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Production Item</h3>
                                                <p className="clp-section-desc">Target manufacturing item, output quantity, and BOM configuration</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            {/* Left Column */}
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <StatusStyleDropdown
                                                        label="Item"
                                                        required={true}
                                                        value={form.item}
                                                        placeholder=""
                                                        options={itemsList.map((it) => {
                                                            const code = it.item_code || it.name || it.id || "";
                                                            const name = it.item_name || it.name || "";
                                                            const uom = getItemUomName(it) || it.stock_uom_id || it.stock_uom || "";
                                                            return {
                                                                value: code,
                                                                label: name || code,
                                                                sublabel: name && name !== code ? (uom ? `${code} • UOM: ${uom}` : code) : (uom ? `UOM: ${uom}` : null),
                                                            };
                                                        })}
                                                        onChange={handleProductionItemSelect}
                                                        onCreateNew={() => {
                                                            setActiveItemRowIndex("header");
                                                            setShowItemModal(true);
                                                        }}
                                                        createNewText="Create a new Item"
                                                    />
                                                    <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "3px" }}>
                                                        Item to be manufactured or repacked
                                                    </div>
                                                </div>

                                                {Boolean(form.item) && (
                                                    <div className="pl-field-group">
                                                        <StatusStyleDropdown
                                                            label="Item UOM"
                                                            value={form.uom || ""}
                                                            placeholder="Item UOM"
                                                            options={uomOptions}
                                                            onChange={(val) => setForm({ ...form, uom: val })}
                                                            onCreateNew={() => {
                                                                setActiveUomRowIndex("header");
                                                                setShowUomModal(true);
                                                            }}
                                                            createNewText="Create New UOM"
                                                        />
                                                    </div>
                                                )}

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        Quantity <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.001"
                                                        min="0.001"
                                                        className="pl-input"
                                                        value={form.quantity}
                                                        onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                                                    />
                                                    <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "3px" }}>
                                                        Quantity of item obtained after manufacturing / repacking from given quantities of raw materials
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right Column */}
                                            <div className="pl-col">
                                                <div className="pl-checkbox-group" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                                    {[
                                                        { key: "is_active", label: "Is Active" },
                                                        { key: "is_default", label: "Is Default" },
                                                        { key: "allow_alternative_item", label: "Allow Alternative Item" },
                                                        { key: "set_rate_of_sub_assembly_item_based_on_bom", label: "Set rate of sub-assembly item based on BOM" },
                                                    ].map(({ key, label }) => (
                                                        <ToggleSwitch
                                                            key={key}
                                                            id={`bom-create-${key}`}
                                                            name={key}
                                                            checked={form[key]}
                                                            onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                                                            label={label}
                                                            labelClassName="pl-checkbox-label"
                                                        />
                                                    ))}
                                                </div>

                                                <div className="pl-field-group" style={{ marginTop: "4px" }}>
                                                    <StatusStyleDropdown
                                                        label="Project"
                                                        value={form.project}
                                                        placeholder="Select Project"
                                                        options={projectOptions}
                                                        onChange={(val) => setForm({ ...form, project: val })}
                                                        onCreateNew={handleCreateNewProject}
                                                        createNewText="Create a new Project"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 02: Cost Configuration (Collapsible) */}
                                <div className={`clp-section-card ${!costConfigExpanded ? "is-collapsed" : ""}`}>
                                    <div
                                        className="clp-section-header"
                                        onClick={() => setCostConfigExpanded(!costConfigExpanded)}
                                        style={{ cursor: "pointer" }}
                                    >
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Cost Configuration</h3>
                                                <p className="clp-section-desc">Material valuation rate basis, currency, and exchange rate</p>
                                            </div>
                                        </div>
                                        <span style={{ color: "var(--pl-text-muted)", display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
                                            {costConfigExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                        </span>
                                    </div>

                                    {costConfigExpanded && (
                                        <div className="clp-section-body">
                                            <div className="pl-grid-2">
                                                <div className="pl-col">
                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">Rate Of Materials Based On</label>
                                                        <select
                                                            className="pl-select"
                                                            value={form.rate_of_materials_based_on}
                                                            onChange={(e) => setForm({ ...form, rate_of_materials_based_on: e.target.value })}
                                                        >
                                                            <option value="Valuation Rate">Valuation Rate</option>
                                                            <option value="Last Purchase Rate">Last Purchase Rate</option>
                                                            <option value="Price List">Price List</option>
                                                        </select>
                                                    </div>

                                                    {form.rate_of_materials_based_on === "Price List" && (
                                                        <div className="pl-field-group" style={{ marginTop: "12px" }}>
                                                            <StatusStyleDropdown
                                                                label="Price List"
                                                                value={form.price_list}
                                                                placeholder="Select Price List"
                                                                options={priceListOptions}
                                                                onChange={(val) => setForm({ ...form, price_list: val })}
                                                                onCreateNew={handleCreateNewPriceList}
                                                                createNewText="Create a new Price List"
                                                            />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="pl-col">
                                                    <SearchableCurrencyDropdown
                                                        label="Currency"
                                                        required={true}
                                                        value={form.currency}
                                                        placeholder="Select Currency"
                                                        options={currencyOptions}
                                                        onChange={handleCurrencyChange}
                                                    />

                                                    {Boolean(form.currency && form.currency.trim().toUpperCase() !== (companyCurrency || "INR").trim().toUpperCase()) && (
                                                        <div className="pl-field-group" style={{ marginTop: "12px" }}>
                                                            <label className="pl-field-label">
                                                                Conversion Rate <span className="req">*</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                inputMode="decimal"
                                                                className="pl-input"
                                                                value={form.conversion_rate ?? "1.000000000"}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    if (val === "" || /^\d*\.?\d*$/.test(val)) {
                                                                        setForm((prev) => ({ ...prev, conversion_rate: val }));
                                                                    }
                                                                }}
                                                                onBlur={() => {
                                                                    const val = parseFloat(form.conversion_rate);
                                                                    if (!isNaN(val) && val > 0) {
                                                                        setForm((prev) => ({ ...prev, conversion_rate: val.toFixed(9) }));
                                                                    } else if (val === 0 || isNaN(val)) {
                                                                        setForm((prev) => ({ ...prev, conversion_rate: "1.000000000" }));
                                                                    }
                                                                }}
                                                                placeholder="1.000000000"
                                                                style={{
                                                                    fontFamily: "monospace",
                                                                    fontWeight: 500,
                                                                }}
                                                            />
                                                            <div style={{ fontSize: "11.5px", color: "var(--pl-text-muted)", marginTop: "4px" }}>
                                                                1 {form.currency} = [?] {companyCurrency || "INR"}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Section 03: Raw Materials */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">03</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Raw Materials</h3>
                                                <p className="clp-section-desc">Items and component quantities required to manufacture this BOM</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div style={{ fontSize: "12px", color: "var(--pl-text-muted)", marginBottom: "10px" }}>
                                            Items
                                        </div>

                                        <div className="pl-table-wrapper" style={{ borderRadius: "8px", overflow: "visible" }}>
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "38px", textAlign: "center" }}>
                                                            <input
                                                                type="checkbox"
                                                                className="pl-checkbox"
                                                                checked={rawMaterials.length > 0 && selectedRmIndices.length === rawMaterials.length}
                                                                onChange={(e) =>
                                                                    setSelectedRmIndices(e.target.checked ? rawMaterials.map((_, i) => i) : [])
                                                                }
                                                            />
                                                        </th>
                                                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                                                        <th style={{ width: "26%" }}>
                                                            Item Code <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "14%", textAlign: "right" }}>
                                                            Qty <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "12%" }}>
                                                            UOM <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "18%", textAlign: "right" }}>Rate ({form.currency || companyCurrency || "INR"}) <span className="req">*</span></th>
                                                        <th style={{ width: "18%", textAlign: "right" }}>Amount ({form.currency || companyCurrency || "INR"})</th>
                                                        <th style={{ width: "38px", textAlign: "center" }}>
                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: "inline-block", verticalAlign: "middle" }}>
                                                                <circle cx="12" cy="12" r="3" />
                                                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                                            </svg>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {rawMaterials.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="8">
                                                                <div className="pl-empty-table">
                                                                    <span style={{ fontSize: "13px", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                                                                        No Raw Materials Added
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        rawMaterials.map((rm, idx) => (
                                                            <tr key={idx}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="pl-checkbox"
                                                                        checked={selectedRmIndices.includes(idx)}
                                                                        onChange={() =>
                                                                            setSelectedRmIndices((prev) =>
                                                                                prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                                                                            )
                                                                        }
                                                                    />
                                                                </td>
                                                                <td style={{ color: "var(--pl-text-muted)", fontWeight: 500, textAlign: "center" }}>
                                                                    {idx + 1}
                                                                </td>
                                                                <td>
                                                                    <StatusStyleDropdown
                                                                        compact={true}
                                                                        value={rm.item_code}
                                                                        placeholder="Item Code"
                                                                        options={itemsList.map((it) => {
                                                                            const code = it.item_code || it.name || it.id || "";
                                                                            const name = it.item_name || "";
                                                                            const uom = getItemUomName(it) || "";
                                                                            return {
                                                                                value: code,
                                                                                label: code,
                                                                                sublabel: name && name !== code ? `${name} • ${uom}` : uom ? `UOM: ${uom}` : null,
                                                                            };
                                                                        })}
                                                                        onChange={(val) => handleUpdateRawMaterial(idx, "item_code", val)}
                                                                        onCreateNew={() => {
                                                                            setActiveItemRowIndex(idx);
                                                                            setShowItemModal(true);
                                                                        }}
                                                                        createNewText="Create New Item"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        placeholder="Qty"
                                                                        style={{ textAlign: "right" }}
                                                                        value={rm.quantity ?? ""}
                                                                        onChange={(e) => handleUpdateRawMaterial(idx, "quantity", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <StatusStyleDropdown
                                                                        compact={true}
                                                                        value={rm.uom || ""}
                                                                        placeholder="UOM"
                                                                        options={uomOptions}
                                                                        onChange={(val) => handleUpdateRawMaterial(idx, "uom", val)}
                                                                        onCreateNew={() => {
                                                                            setActiveUomRowIndex(idx);
                                                                            setShowUomModal(true);
                                                                        }}
                                                                        createNewText="Create New UOM"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        placeholder={`Rate (${form.currency || companyCurrency || "INR"})`}
                                                                        style={{ textAlign: "right", fontWeight: 600 }}
                                                                        value={rm.rate ?? ""}
                                                                        onChange={(e) => handleUpdateRawMaterial(idx, "rate", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        placeholder={`Amount (${form.currency || companyCurrency || "INR"})`}
                                                                        style={{ textAlign: "right", fontWeight: 600 }}
                                                                        value={rm.amount ?? ""}
                                                                        onChange={(e) => handleUpdateRawMaterial(idx, "amount", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="pl-row-action-btn"
                                                                        onClick={() => {
                                                                            setCustomizingRowType("raw_material");
                                                                            setCustomizingRow(rm);
                                                                            setCustomizingIndex(idx);
                                                                        }}
                                                                        title="Edit Row"
                                                                        style={{ color: "#64748b" }}
                                                                    >
                                                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

                                        <div className="pl-table-footer" style={{ marginTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <button
                                                    type="button"
                                                    className="pl-btn-secondary"
                                                    onClick={handleAddRawMaterialRow}
                                                    style={{ borderRadius: "5px", height: "29px", padding: "0 12px", fontSize: "12px" }}
                                                >
                                                    Add Row
                                                </button>
                                                <button
                                                    type="button"
                                                    className="pl-btn-secondary"
                                                    onClick={handleAddMultipleRawMaterials}
                                                    style={{ borderRadius: "5px", height: "29px", padding: "0 12px", fontSize: "12px" }}
                                                >
                                                    Add Multiple
                                                </button>
                                                {selectedRmIndices.length > 0 && (
                                                    <button
                                                        type="button"
                                                        className="pl-btn-secondary"
                                                        onClick={handleDeleteSelectedRm}
                                                        style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.4)", borderRadius: "5px", height: "29px", padding: "0 12px", fontSize: "12px" }}
                                                    >
                                                        Delete Selected ({selectedRmIndices.length})
                                                    </button>
                                                )}
                                            </div>

                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <button
                                                    type="button"
                                                    className="pl-btn-secondary"
                                                    onClick={handleDownloadRawMaterials}
                                                    style={{ borderRadius: "5px", height: "29px", padding: "0 12px", fontSize: "12px" }}
                                                >
                                                    Download
                                                </button>
                                                <button
                                                    type="button"
                                                    className="pl-btn-secondary"
                                                    onClick={() => uploadInputRef.current?.click()}
                                                    style={{ borderRadius: "5px", height: "29px", padding: "0 12px", fontSize: "12px" }}
                                                >
                                                    Upload
                                                </button>
                                                <input
                                                    ref={uploadInputRef}
                                                    type="file"
                                                    accept=".csv"
                                                    style={{ display: "none" }}
                                                    onChange={handleUploadRawMaterials}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* TAB 2: OPERATIONS */}
                        {activeTab === "Operations" && (
                            <>
                                {/* Section 01: Operations Settings */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Operations Settings</h3>
                                                <p className="clp-section-desc">Routing configuration, material transfer mode, and operating cost basis</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                {!form.fg_based_operating_cost && (
                                                    <div className="pl-checkbox-group">
                                                        <ToggleSwitch
                                                            id="bom-create-with-operations"
                                                            name="with_operations"
                                                            checked={form.with_operations}
                                                            onChange={(e) => {
                                                                const val = e.target.checked;
                                                                setForm((prev) => ({
                                                                    ...prev,
                                                                    with_operations: val,
                                                                    ...(val ? { fg_based_operating_cost: false } : {}),
                                                                }));
                                                            }}
                                                            label="With Operations"
                                                            labelClassName="pl-checkbox-label"
                                                        />
                                                        <span className="pl-field-help">Manage cost of operations</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pl-col">
                                                {form.with_operations ? (
                                                    <>
                                                        <div className="pl-field-group">
                                                            <label className="pl-field-label">Transfer Material Against</label>
                                                            <select
                                                                className="pl-select"
                                                                value={form.transfer_material_against || "Work Order"}
                                                                onChange={(e) => setForm((prev) => ({ ...prev, transfer_material_against: e.target.value }))}
                                                            >
                                                                <option value="Work Order">Work Order</option>
                                                                <option value="Job Card">Job Card</option>
                                                            </select>
                                                        </div>

                                                        <div className="pl-field-group">
                                                            <label className="pl-field-label">Routing</label>
                                                            <input
                                                                type="text"
                                                                className="pl-input"
                                                                value={form.routing || ""}
                                                                onChange={(e) => setForm((prev) => ({ ...prev, routing: e.target.value }))}
                                                            />
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="pl-checkbox-group">
                                                        <ToggleSwitch
                                                            id="bom-create-fg-based-operating-cost"
                                                            name="fg_based_operating_cost"
                                                            checked={form.fg_based_operating_cost}
                                                            onChange={(e) => {
                                                                const val = e.target.checked;
                                                                setForm((prev) => ({
                                                                    ...prev,
                                                                    fg_based_operating_cost: val,
                                                                    ...(val ? { with_operations: false } : {}),
                                                                }));
                                                            }}
                                                            label="Finished Goods based Operating Cost"
                                                            labelClassName="pl-checkbox-label"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {form.with_operations && (
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Operations</h3>
                                                    <p className="clp-section-desc">Manufacturing operations, workstation types, and operation costs</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="pl-table-wrapper">
                                                <table className="pl-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: "36px", textAlign: "center" }}>
                                                                <input
                                                                    type="checkbox"
                                                                    className="pl-checkbox"
                                                                    checked={operations.length > 0 && selectedOpIndices.length === operations.length}
                                                                    onChange={(e) =>
                                                                        setSelectedOpIndices(e.target.checked ? operations.map((_, i) => i) : [])
                                                                    }
                                                                />
                                                            </th>
                                                            <th style={{ width: "42px", textAlign: "center" }}>No.</th>
                                                            <th style={{ width: "24%" }}>
                                                                Operation <span className="req">*</span>
                                                            </th>
                                                            <th style={{ width: "20%" }}>Workstation Type</th>
                                                            <th style={{ width: "16%" }}>
                                                                Operation Time <span className="req">*</span>
                                                            </th>
                                                            <th style={{ width: "12%", textAlign: "center" }}>Fixed Time</th>
                                                            <th style={{ width: "18%", textAlign: "right" }}>Operating Cost</th>
                                                            <th style={{ width: "56px", textAlign: "center" }}>
                                                                <span title="Settings" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                        <circle cx="12" cy="12" r="3" />
                                                                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                                                    </svg>
                                                                </span>
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {operations.length === 0 ? (
                                                            <tr>
                                                                <td colSpan="8" style={{ padding: "36px 16px", textAlign: "center" }}>
                                                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                                                                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                                                                            <rect x="4" y="3" width="16" height="18" rx="3" />
                                                                            <line x1="8" y1="8" x2="16" y2="8" />
                                                                            <line x1="8" y1="12" x2="16" y2="12" />
                                                                            <line x1="8" y1="16" x2="12" y2="16" />
                                                                        </svg>
                                                                        <span style={{ fontSize: "12.5px", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                                                                            No Data
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            operations.map((op, idx) => (
                                                                <tr key={idx}>
                                                                    <td style={{ textAlign: "center" }}>
                                                                        <input
                                                                            type="checkbox"
                                                                            className="pl-checkbox"
                                                                            checked={selectedOpIndices.includes(idx)}
                                                                            onChange={() =>
                                                                                setSelectedOpIndices((prev) =>
                                                                                    prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                                                                                )
                                                                            }
                                                                        />
                                                                    </td>
                                                                    <td style={{ color: "var(--pl-text-muted)", fontWeight: 500, textAlign: "center" }}>
                                                                        {idx + 1}
                                                                    </td>
                                                                    <td>
                                                                        <input
                                                                            type="text"
                                                                            className="pl-table-input"
                                                                            placeholder="Operation"
                                                                            value={op.operation}
                                                                            onChange={(e) => handleUpdateOperation(idx, "operation", e.target.value)}
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <input
                                                                            type="text"
                                                                            className="pl-table-input"
                                                                            placeholder="Workstation Type"
                                                                            value={op.workstation_type || ""}
                                                                            onChange={(e) => handleUpdateOperation(idx, "workstation_type", e.target.value)}
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <input
                                                                            type="number"
                                                                            step="any"
                                                                            className="pl-table-input"
                                                                            value={op.operation_time}
                                                                            onChange={(e) => handleUpdateOperation(idx, "operation_time", e.target.value)}
                                                                        />
                                                                    </td>
                                                                    <td style={{ textAlign: "center" }}>
                                                                        <input
                                                                            type="checkbox"
                                                                            className="pl-checkbox"
                                                                            checked={op.fixed_time}
                                                                            onChange={(e) => handleUpdateOperation(idx, "fixed_time", e.target.checked)}
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <input
                                                                            type="number"
                                                                            step="any"
                                                                            className="pl-table-input"
                                                                            style={{ textAlign: "right" }}
                                                                            value={op.operating_cost}
                                                                            onChange={(e) => handleUpdateOperation(idx, "operating_cost", e.target.value)}
                                                                        />
                                                                    </td>
                                                                    <td style={{ textAlign: "center" }}>
                                                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                                                                            <button
                                                                                type="button"
                                                                                className="pl-row-action-btn"
                                                                                onClick={() => {
                                                                                    setCustomizingRowType("operation");
                                                                                    setCustomizingRow(op);
                                                                                    setCustomizingIndex(idx);
                                                                                }}
                                                                                title="Edit Row"
                                                                                style={{ color: "#64748b" }}
                                                                            >
                                                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                                                                                </svg>
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                className="pl-row-action-btn"
                                                                                onClick={() => handleDeleteOperation(idx)}
                                                                                title="Delete row"
                                                                                style={{ color: "#ef4444" }}
                                                                            >
                                                                                ✕
                                                                            </button>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            ))
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>

                                            <div style={{ marginTop: "12px", display: "flex", gap: "8px", alignItems: "center" }}>
                                                <button
                                                    type="button"
                                                    className="pl-btn-secondary"
                                                    onClick={handleAddOperationRow}
                                                >
                                                    Add Row
                                                </button>
                                                {selectedOpIndices.length > 0 && (
                                                    <button
                                                        type="button"
                                                        className="pl-btn-secondary"
                                                        onClick={handleDeleteSelectedOp}
                                                        style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.4)" }}
                                                    >
                                                        Delete Selected ({selectedOpIndices.length})
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {!form.with_operations && form.fg_based_operating_cost && (
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Finished Goods Based Operating Cost</h3>
                                                    <p className="clp-section-desc">Flat operating cost applied per BOM output quantity</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="pl-grid-2">
                                                <div className="pl-col">
                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">Operating Cost Per BOM Quantity</label>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            className="pl-input"
                                                            value={form.operating_cost_per_bom_quantity ?? "0.00"}
                                                            onChange={(e) => setForm((prev) => ({ ...prev, operating_cost_per_bom_quantity: e.target.value }))}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {/* TAB 3: SCRAP & PROCESS LOSS */}
                        {activeTab === "Scrap & Process Loss" && (
                            <>
                                {/* Section 01: Scrap Items */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Scrap Items ({scrapItems.length})</h3>
                                                <p className="clp-section-desc">Recoverable scrap items and by-product valuation</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-table-wrapper">
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "36px", textAlign: "center" }}>
                                                            <input
                                                                type="checkbox"
                                                                className="pl-checkbox"
                                                                checked={scrapItems.length > 0 && selectedScrapIndices.length === scrapItems.length}
                                                                onChange={(e) =>
                                                                    setSelectedScrapIndices(e.target.checked ? scrapItems.map((_, i) => i) : [])
                                                                }
                                                            />
                                                        </th>
                                                        <th style={{ width: "42px", textAlign: "center" }}>No.</th>
                                                        <th style={{ width: "26%" }}>
                                                            Item <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "22%" }}>Item Name</th>
                                                        <th style={{ width: "12%" }}>
                                                            Qty <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "16%" }}>Rate ({form.currency})</th>
                                                        <th style={{ width: "16%", textAlign: "right" }}>Amount ({form.currency})</th>
                                                        <th style={{ width: "56px", textAlign: "center" }}>
                                                            <span title="Actions" style={{ display: "inline-flex", alignItems: "center" }}>
                                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <circle cx="12" cy="12" r="3" />
                                                                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                                                </svg>
                                                            </span>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {scrapItems.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="8">
                                                                <div className="pl-empty-table">
                                                                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                                                                        <polyline points="3 6 5 6 21 6" />
                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                                    </svg>
                                                                    <span style={{ fontSize: "13px", color: "var(--pl-text-muted)", fontWeight: 500, marginTop: "8px" }}>
                                                                        No Scrap Items Recorded
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        scrapItems.map((sc, idx) => (
                                                            <tr key={idx}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="pl-checkbox"
                                                                        checked={selectedScrapIndices.includes(idx)}
                                                                        onChange={() =>
                                                                            setSelectedScrapIndices((prev) =>
                                                                                prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                                                                            )
                                                                        }
                                                                    />
                                                                </td>
                                                                <td style={{ color: "var(--pl-text-muted)", fontWeight: 500, textAlign: "center" }}>
                                                                    {idx + 1}
                                                                </td>
                                                                <td>
                                                                    <StatusStyleDropdown
                                                                        compact={true}
                                                                        value={sc.item_code}
                                                                        placeholder="Select Scrap Item..."
                                                                        options={itemsList.map((it) => {
                                                                            const code = it.item_code || it.name || it.id || "";
                                                                            const name = it.item_name || "";
                                                                            return {
                                                                                value: code,
                                                                                label: code,
                                                                                sublabel: name && name !== code ? name : null,
                                                                            };
                                                                        })}
                                                                        onChange={(val) => handleUpdateScrap(idx, "item_code", val)}
                                                                        onCreateNew={() => {
                                                                            setActiveItemRowIndex(`scrap_${idx}`);
                                                                            setShowItemModal(true);
                                                                        }}
                                                                        createNewText="Create New Item"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="pl-table-input"
                                                                        value={sc.item_name}
                                                                        onChange={(e) => handleUpdateScrap(idx, "item_name", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        value={sc.quantity}
                                                                        onChange={(e) => handleUpdateScrap(idx, "quantity", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        value={sc.rate}
                                                                        onChange={(e) => handleUpdateScrap(idx, "rate", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "right", fontWeight: 600, color: "var(--pl-text, #0f172a)" }}>
                                                                    {(parseFloat(sc.amount) || 0).toFixed(2)}
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                                                                        <button
                                                                            type="button"
                                                                            className="pl-row-action-btn"
                                                                            onClick={() => {
                                                                                setCustomizingRowType("scrap_item");
                                                                                setCustomizingRow(sc);
                                                                                setCustomizingIndex(idx);
                                                                            }}
                                                                            title="Edit Row"
                                                                            style={{ color: "#64748b" }}
                                                                        >
                                                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                                                                            </svg>
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            className="pl-row-action-btn"
                                                                            onClick={() => handleDeleteScrap(idx)}
                                                                            title="Delete row"
                                                                            style={{ color: "#ef4444" }}
                                                                        >
                                                                            ✕
                                                                        </button>
                                                                    </div>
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
                                                onClick={handleAddScrapRow}
                                            >
                                                Add Row
                                            </button>

                                            <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--pl-text)" }}>
                                                Total Scrap Recovery:{" "}
                                                <span style={{ color: "#64748b", marginLeft: "6px" }}>
                                                    {form.currency} {costing.scrapCost.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 02: Process Loss Settings */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Process Loss Settings</h3>
                                                <p className="clp-section-desc">Expected raw material loss percentage during production</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">% Process Loss</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        className="pl-input"
                                                        value={form.process_loss_percentage}
                                                        onChange={(e) => setForm({ ...form, process_loss_percentage: e.target.value })}
                                                    />
                                                    <span className="pl-field-help" style={{ marginLeft: 0, marginTop: "4px" }}>
                                                        Percentage of raw materials assumed lost during manufacturing process
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* TAB 4: COSTING */}
                        {activeTab === "Costing" && (
                            <div className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">Costing Summary</h3>
                                            <p className="clp-section-desc">Calculated operating, raw material, scrap, and total BOM cost</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="pl-grid-2">
                                        <div className="pl-col">
                                            {[
                                                { label: "Operating Cost", amount: costing.opCost },
                                                { label: "Raw Material Cost", amount: costing.rmCost },
                                                { label: "Scrap Material Cost", amount: costing.scrapCost },
                                            ].map(({ label, amount }) => {
                                                const currencyCode = form.currency || companyCurrency || "INR";
                                                const formattedAmount = amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                                                return (
                                                    <div className="pl-field-group" key={label}>
                                                        <label className="pl-field-label">
                                                            {label} ({currencyCode})
                                                        </label>
                                                        <div className="pl-input pl-currency-readonly">
                                                            <span style={{ whiteSpace: "nowrap" }}>{currencyCode}</span>
                                                            <input
                                                                type="text"
                                                                className="pl-currency-readonly-input"
                                                                readOnly
                                                                value={formattedAmount}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="pl-col">
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">
                                                    Total Cost ({form.currency || companyCurrency || "INR"})
                                                </label>
                                                <div className="pl-input pl-currency-readonly">
                                                    <span style={{ whiteSpace: "nowrap" }}>{form.currency || companyCurrency || "INR"}</span>
                                                    <input
                                                        type="text"
                                                        className="pl-currency-readonly-input"
                                                        readOnly
                                                        value={costing.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 5: MORE INFO */}
                        {activeTab === "More Info" && (
                            <>
                                {/* Section 01: Item Details & Company */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Item Details &amp; Company</h3>
                                                <p className="clp-section-desc">Item metadata, description, and company association</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Item Name</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={form.item_name || ""}
                                                        readOnly
                                                        disabled
                                                        placeholder="Item name"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Description</label>
                                                    <textarea
                                                        className="pl-textarea"
                                                        value={form.description || ""}
                                                        readOnly
                                                        disabled
                                                        placeholder="Item description..."
                                                    />
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Company</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={form.company || ""}
                                                        readOnly
                                                        disabled
                                                        placeholder="Company"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section 02: Quality & Inspection */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Quality &amp; Inspection</h3>
                                                <p className="clp-section-desc">Inspection requirements and amendment traceability</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-checkbox-group">
                                                    <ToggleSwitch
                                                        id="bom-create-quality-inspection-required"
                                                        name="quality_inspection_required"
                                                        checked={form.quality_inspection_required}
                                                        onChange={(e) => setForm({ ...form, quality_inspection_required: e.target.checked })}
                                                        label="Quality Inspection Required"
                                                        labelClassName="pl-checkbox-label"
                                                    />
                                                    <span className="pl-field-help">Requires quality check prior to submitting manufacturing stock entries</span>
                                                </div>

                                                {form.quality_inspection_required && (
                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">Quality Inspection Template</label>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            placeholder="Template reference (optional)"
                                                            value={form.quality_inspection_template || ""}
                                                            onChange={(e) => setForm({ ...form, quality_inspection_template: e.target.value })}
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pl-col">
                                                {form.amended_from && (
                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">Amended From</label>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            value={form.amended_from}
                                                            readOnly
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* TAB 6: WEBSITE */}
                        {activeTab === "Website" && (
                            <>
                                {/* Section 01: Website Publishing */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Website Publishing</h3>
                                                <p className="clp-section-desc">Storefront visibility, route slug, and website image</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        {!form.show_in_website ? (
                                            <div style={{ maxWidth: "560px" }}>
                                                <div className="pl-checkbox-group" style={{ marginBottom: "14px" }}>
                                                    <ToggleSwitch
                                                        id="bom-create-show-in-website"
                                                        name="show_in_website"
                                                        checked={form.show_in_website}
                                                        onChange={(e) => setForm({ ...form, show_in_website: e.target.checked })}
                                                        label="Show in Website"
                                                        labelClassName="pl-checkbox-label"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Route</label>
                                                    <textarea
                                                        className="pl-textarea"
                                                        style={{ minHeight: "130px" }}
                                                        value={form.route || ""}
                                                        onChange={(e) => setForm({ ...form, route: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="pl-grid-2">
                                                <div className="pl-col">
                                                    <div className="pl-checkbox-group" style={{ marginBottom: "14px" }}>
                                                        <ToggleSwitch
                                                            id="bom-create-show-in-website-open"
                                                            name="show_in_website"
                                                            checked={form.show_in_website}
                                                            onChange={(e) => setForm({ ...form, show_in_website: e.target.checked })}
                                                            label="Show in Website"
                                                            labelClassName="pl-checkbox-label"
                                                        />
                                                    </div>

                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">Route</label>
                                                        <textarea
                                                            className="pl-textarea"
                                                            style={{ minHeight: "130px" }}
                                                            value={form.route || ""}
                                                            onChange={(e) => setForm({ ...form, route: e.target.value })}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="pl-col">
                                                    <div className="pl-field-group" style={{ marginTop: "28px" }}>
                                                        <label className="pl-field-label">Website Image</label>
                                                        <div>
                                                            <button
                                                                type="button"
                                                                className="pl-btn-attach"
                                                                onClick={() => websiteImageInputRef.current?.click()}
                                                            >
                                                                Attach
                                                            </button>
                                                            <input
                                                                type="file"
                                                                ref={websiteImageInputRef}
                                                                style={{ display: "none" }}
                                                                accept="image/*"
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (file) {
                                                                        setForm((prev) => ({ ...prev, website_image: file.name }));
                                                                    }
                                                                }}
                                                            />
                                                            {form.website_image && (
                                                                <div style={{ marginTop: "6px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                                                    <span style={{ fontSize: "11px", color: "var(--pl-text)" }}>
                                                                        {form.website_image}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        style={{
                                                                            background: "none",
                                                                            border: "none",
                                                                            color: "#ef4444",
                                                                            cursor: "pointer",
                                                                            fontSize: "11px",
                                                                            padding: "0 2px",
                                                                        }}
                                                                        onClick={() => setForm((prev) => ({ ...prev, website_image: "" }))}
                                                                        title="Remove image"
                                                                    >
                                                                        ✕
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <span className="pl-field-help" style={{ marginLeft: 0, marginTop: "4px" }}>
                                                            Item Image (if not slideshow)
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {form.show_in_website && (
                                    <div className={`clp-section-card ${!websiteSpecsOpen ? "is-collapsed" : ""}`}>
                                        <div
                                            className="clp-section-header"
                                            onClick={() => setWebsiteSpecsOpen((prev) => !prev)}
                                            style={{ cursor: "pointer" }}
                                        >
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Website Specifications</h3>
                                                    <p className="clp-section-desc">Storefront item display and rich product description</p>
                                                </div>
                                            </div>
                                            <span style={{ color: "var(--pl-text-muted)", display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
                                                {websiteSpecsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                            </span>
                                        </div>

                                        {websiteSpecsOpen && (
                                            <div className="clp-section-body">
                                                <div className="pl-checkbox-group" style={{ marginBottom: "16px" }}>
                                                    <ToggleSwitch
                                                        id="bom-create-show-items"
                                                        name="show_items"
                                                        checked={form.show_items}
                                                        onChange={(e) => setForm({ ...form, show_items: e.target.checked })}
                                                        label="Show Items"
                                                        labelClassName="pl-checkbox-label"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Website Description</label>
                                                    <div className="pl-rte-wrapper">
                                                        <div className="pl-rte-toolbar">
                                                            <select className="pl-rte-select" defaultValue="Normal">
                                                                <option value="Normal">Normal</option>
                                                                <option value="Heading 1">Heading 1</option>
                                                                <option value="Heading 2">Heading 2</option>
                                                                <option value="Heading 3">Heading 3</option>
                                                            </select>
                                                            <select className="pl-rte-select" defaultValue="---">
                                                                <option value="---">---</option>
                                                                <option value="Small">Small</option>
                                                                <option value="Medium">Medium</option>
                                                                <option value="Large">Large</option>
                                                            </select>
                                                            <div style={{ width: "1px", height: "18px", background: "#cbd5e1", margin: "0 2px" }} />
                                                            <button type="button" className="pl-rte-btn" style={{ fontWeight: 700 }} title="Bold">B</button>
                                                            <button type="button" className="pl-rte-btn" style={{ fontStyle: "italic" }} title="Italic">I</button>
                                                            <button type="button" className="pl-rte-btn" style={{ textDecoration: "underline" }} title="Underline">U</button>
                                                            <button type="button" className="pl-rte-btn" style={{ textDecoration: "line-through" }} title="Strikethrough">S</button>
                                                            <button type="button" className="pl-rte-btn" title="Clear Formatting">T<sub style={{ fontSize: "9px" }}>x</sub></button>
                                                            <div style={{ width: "1px", height: "18px", background: "#cbd5e1", margin: "0 2px" }} />
                                                            <button type="button" className="pl-rte-btn" title="Text Color" style={{ borderBottom: "2px solid #ef4444" }}>A</button>
                                                            <button type="button" className="pl-rte-btn" title="Highlight" style={{ background: "rgba(250, 204, 21, 0.3)" }}>A</button>
                                                            <button type="button" className="pl-rte-btn" title="Quote">”</button>
                                                            <button type="button" className="pl-rte-btn" title="Code">&lt;/&gt;</button>
                                                            <button type="button" className="pl-rte-btn" title="Paragraph">¶</button>
                                                            <button type="button" className="pl-rte-btn" title="Link">🔗</button>
                                                            <button type="button" className="pl-rte-btn" title="Image">🖼</button>
                                                            <button type="button" className="pl-rte-btn" title="Bullet List">•≡</button>
                                                            <button type="button" className="pl-rte-btn" title="Numbered List">1.≡</button>
                                                            <button type="button" className="pl-rte-btn" title="Align Left">≡</button>
                                                            <button type="button" className="pl-rte-btn" title="Align Center">≢</button>
                                                            <button type="button" className="pl-rte-btn" title="Align Right">≣</button>
                                                            <select className="pl-rte-select" defaultValue="Table" style={{ marginLeft: "auto" }}>
                                                                <option value="Table">Table</option>
                                                                <option value="Insert Row">Insert Row</option>
                                                                <option value="Insert Column">Insert Column</option>
                                                            </select>
                                                        </div>
                                                        <textarea
                                                            className="pl-rte-editor"
                                                            placeholder=""
                                                            value={form.website_description || ""}
                                                            onChange={(e) => setForm({ ...form, website_description: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Row Customization Modal */}
                {customizingRow && (
                    <BOMCustomizeRowModal
                        isOpen={Boolean(customizingRow)}
                        onClose={() => {
                            setCustomizingRow(null);
                            setCustomizingIndex(-1);
                        }}
                        rowType={customizingRowType}
                        rowData={customizingRow}
                        rowIndex={customizingIndex}
                        totalRows={customizingRowType === "scrap_item" ? scrapItems.length : customizingRowType === "operation" ? operations.length : rawMaterials.length}
                        currency={form.currency || companyCurrency || "INR"}
                        itemsList={itemsList}
                        uomsList={uomsList}
                        warehouses={warehousesList}
                        companies={companiesList}
                        onWarehouseCreated={(newWh) => {
                            setWarehousesList((prev) => [newWh, ...prev]);
                            fetchWarehouses();
                        }}
                        onItemCreated={(newItem) => {
                            setItemsList((prev) => [newItem, ...prev]);
                            fetchItems();
                        }}
                        onSave={(updatedRow, idx) => {
                            if (customizingRowType === "scrap_item") {
                                setScrapItems((prev) => {
                                    const next = [...prev];
                                    next[idx] = updatedRow;
                                    return next;
                                });
                            } else if (customizingRowType === "operation") {
                                setOperations((prev) => {
                                    const next = [...prev];
                                    next[idx] = updatedRow;
                                    return next;
                                });
                            } else {
                                setRawMaterials((prev) => {
                                    const next = [...prev];
                                    next[idx] = updatedRow;
                                    return next;
                                });
                            }
                            setCustomizingRow(updatedRow);
                        }}
                        onAction={(actionType, idx) => {
                            if (customizingRowType === "scrap_item") {
                                if (actionType === "delete") {
                                    setScrapItems((prev) => {
                                        const next = prev.filter((_, i) => i !== idx);
                                        if (next.length > 0) {
                                            const newIdx = Math.min(idx, next.length - 1);
                                            setCustomizingIndex(newIdx);
                                            setCustomizingRow(next[newIdx]);
                                        } else {
                                            setCustomizingRow(null);
                                            setCustomizingIndex(-1);
                                        }
                                        return next;
                                    });
                                } else if (actionType === "insertBelow") {
                                    const newRow = {
                                        row_order: scrapItems.length + 1,
                                        item_code: "",
                                        item_name: "",
                                        quantity: 1.0,
                                        uom: "Nos",
                                        stock_uom: "Nos",
                                        rate: 0.0,
                                        amount: 0.0,
                                    };
                                    setScrapItems((prev) => {
                                        const next = [...prev];
                                        next.splice(idx + 1, 0, newRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(newRow);
                                } else if (actionType === "insertAbove") {
                                    const newRow = {
                                        row_order: scrapItems.length + 1,
                                        item_code: "",
                                        item_name: "",
                                        quantity: 1.0,
                                        uom: "Nos",
                                        stock_uom: "Nos",
                                        rate: 0.0,
                                        amount: 0.0,
                                    };
                                    setScrapItems((prev) => {
                                        const next = [...prev];
                                        next.splice(idx, 0, newRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx);
                                    setCustomizingRow(newRow);
                                } else if (actionType === "duplicate") {
                                    const dupRow = { ...scrapItems[idx] };
                                    setScrapItems((prev) => {
                                        const next = [...prev];
                                        next.splice(idx + 1, 0, dupRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(dupRow);
                                } else if (actionType === "moveUp" && idx > 0) {
                                    setScrapItems((prev) => {
                                        const next = [...prev];
                                        const temp = next[idx];
                                        next[idx] = next[idx - 1];
                                        next[idx - 1] = temp;
                                        return next;
                                    });
                                    setCustomizingIndex(idx - 1);
                                    setCustomizingRow(scrapItems[idx - 1]);
                                } else if (actionType === "moveDown" && idx < scrapItems.length - 1) {
                                    setScrapItems((prev) => {
                                        const next = [...prev];
                                        const temp = next[idx];
                                        next[idx] = next[idx + 1];
                                        next[idx + 1] = temp;
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(scrapItems[idx + 1]);
                                }
                            } else if (customizingRowType === "operation") {
                                if (actionType === "delete") {
                                    setOperations((prev) => {
                                        const next = prev.filter((_, i) => i !== idx);
                                        if (next.length > 0) {
                                            const newIdx = Math.min(idx, next.length - 1);
                                            setCustomizingIndex(newIdx);
                                            setCustomizingRow(next[newIdx]);
                                        } else {
                                            setCustomizingRow(null);
                                            setCustomizingIndex(-1);
                                        }
                                        return next;
                                    });
                                } else if (actionType === "insertBelow") {
                                    const newRow = {
                                        row_order: operations.length + 1,
                                        operation: "",
                                        workstation_type: "",
                                        workstation: "",
                                        operation_time: 0.0,
                                        fixed_time: false,
                                        hour_rate: 0.0,
                                        operating_cost: 0.0,
                                        batch_size: 1.0,
                                        description: "",
                                    };
                                    setOperations((prev) => {
                                        const next = [...prev];
                                        next.splice(idx + 1, 0, newRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(newRow);
                                } else if (actionType === "insertAbove") {
                                    const newRow = {
                                        row_order: operations.length + 1,
                                        operation: "",
                                        workstation_type: "",
                                        workstation: "",
                                        operation_time: 0.0,
                                        fixed_time: false,
                                        hour_rate: 0.0,
                                        operating_cost: 0.0,
                                        batch_size: 1.0,
                                        description: "",
                                    };
                                    setOperations((prev) => {
                                        const next = [...prev];
                                        next.splice(idx, 0, newRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx);
                                    setCustomizingRow(newRow);
                                } else if (actionType === "duplicate") {
                                    const dupRow = { ...operations[idx] };
                                    setOperations((prev) => {
                                        const next = [...prev];
                                        next.splice(idx + 1, 0, dupRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(dupRow);
                                } else if (actionType === "moveUp" && idx > 0) {
                                    setOperations((prev) => {
                                        const next = [...prev];
                                        const temp = next[idx];
                                        next[idx] = next[idx - 1];
                                        next[idx - 1] = temp;
                                        return next;
                                    });
                                    setCustomizingIndex(idx - 1);
                                    setCustomizingRow(operations[idx - 1]);
                                } else if (actionType === "moveDown" && idx < operations.length - 1) {
                                    setOperations((prev) => {
                                        const next = [...prev];
                                        const temp = next[idx];
                                        next[idx] = next[idx + 1];
                                        next[idx + 1] = temp;
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(operations[idx + 1]);
                                }
                            } else {
                                if (actionType === "delete") {
                                    setRawMaterials((prev) => {
                                        const next = prev.filter((_, i) => i !== idx);
                                        if (next.length > 0) {
                                            const newIdx = Math.min(idx, next.length - 1);
                                            setCustomizingIndex(newIdx);
                                            setCustomizingRow(next[newIdx]);
                                        } else {
                                            setCustomizingRow(null);
                                            setCustomizingIndex(-1);
                                        }
                                        return next;
                                    });
                                } else if (actionType === "insertBelow") {
                                    const newRow = {
                                        row_order: rawMaterials.length + 1,
                                        item_code: "",
                                        item_name: "",
                                        quantity: 1,
                                        uom: "Nos",
                                        stock_uom: "Nos",
                                        rate: 0,
                                        amount: 0,
                                        allow_alternative_item: false,
                                        bom_no: "",
                                    };
                                    setRawMaterials((prev) => {
                                        const next = [...prev];
                                        next.splice(idx + 1, 0, newRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(newRow);
                                } else if (actionType === "insertAbove") {
                                    const newRow = {
                                        row_order: rawMaterials.length + 1,
                                        item_code: "",
                                        item_name: "",
                                        quantity: 1,
                                        uom: "Nos",
                                        stock_uom: "Nos",
                                        rate: 0,
                                        amount: 0,
                                        allow_alternative_item: false,
                                        bom_no: "",
                                    };
                                    setRawMaterials((prev) => {
                                        const next = [...prev];
                                        next.splice(idx, 0, newRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx);
                                    setCustomizingRow(newRow);
                                } else if (actionType === "duplicate") {
                                    const dupRow = { ...rawMaterials[idx] };
                                    setRawMaterials((prev) => {
                                        const next = [...prev];
                                        next.splice(idx + 1, 0, dupRow);
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(dupRow);
                                } else if (actionType === "moveUp" && idx > 0) {
                                    setRawMaterials((prev) => {
                                        const next = [...prev];
                                        const temp = next[idx];
                                        next[idx] = next[idx - 1];
                                        next[idx - 1] = temp;
                                        return next;
                                    });
                                    setCustomizingIndex(idx - 1);
                                    setCustomizingRow(rawMaterials[idx - 1]);
                                } else if (actionType === "moveDown" && idx < rawMaterials.length - 1) {
                                    setRawMaterials((prev) => {
                                        const next = [...prev];
                                        const temp = next[idx];
                                        next[idx] = next[idx + 1];
                                        next[idx + 1] = temp;
                                        return next;
                                    });
                                    setCustomizingIndex(idx + 1);
                                    setCustomizingRow(rawMaterials[idx + 1]);
                                }
                            }
                        }}
                        onNavigate={(newIdx) => {
                            const list = customizingRowType === "scrap_item" ? scrapItems : customizingRowType === "operation" ? operations : rawMaterials;
                            if (newIdx >= 0 && newIdx < list.length) {
                                setCustomizingIndex(newIdx);
                                setCustomizingRow(list[newIdx]);
                            }
                        }}
                    />
                )}

                {/* UOM Creation Modal */}
                {showUomModal && (
                    <UOMModal
                        isOpen={showUomModal}
                        onClose={() => setShowUomModal(false)}
                        onSuccess={handleUomCreated}
                    />
                )}

                {/* Item Creation Modal */}
                {showItemModal && (
                    <ItemModal
                        isOpen={showItemModal}
                        onClose={() => setShowItemModal(false)}
                        onSubmit={handleItemCreated}
                    />
                )}




            </div>
        </>
    );
}