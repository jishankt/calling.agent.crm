import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    ChevronDown,
    ChevronUp,
    Boxes,
    Cpu,
    Recycle,
    DollarSign,
    Info,
    Globe,
    Layers,
    FileText,
    CheckCircle2,
    XCircle,
    Clock,
    AlertCircle,
} from "lucide-react";
import {
    getBOM,
    submitBOM,
    cancelBOM,
} from "../../services/bomService";
import RecordSidebar from "../common/RecordSidebar";
import { API_BASE_URL } from "../../config";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import PermissionGuard from "../PermissionGuard";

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
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 12px !important;
    min-width: 0 !important;
    flex: 0 1 auto !important;
    width: auto !important;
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
  .clp-status-dot, .pl-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  .clp-status-pill.status-submitted, .pl-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.1);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.2);
  }
  .clp-status-pill.status-submitted .clp-status-dot,
  .pl-status-pill.status-submitted .pl-status-dot {
    background: #10b981;
  }
  .clp-status-pill.status-cancelled, .pl-status-pill.status-cancelled {
    background: rgba(239, 68, 68, 0.1);
    color: #dc2626;
    border-color: rgba(239, 68, 68, 0.2);
  }
  .clp-status-pill.status-cancelled .clp-status-dot,
  .pl-status-pill.status-cancelled .pl-status-dot {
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
    margin-left: auto !important;
  }

  /* Red Cancel Button */
  .cancel-btn {
    background-color: #e3242b;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 0 12px;
    height: 27px;
    font-weight: 600;
    font-size: 11px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 2px rgba(227, 36, 43, 0.2);
    user-select: none;
    outline: none;
    white-space: nowrap;
  }
  .cancel-btn:hover:not(:disabled) {
    background-color: #cf1d24;
    box-shadow: 0 2px 6px rgba(227, 36, 43, 0.35);
    transform: translateY(-0.5px);
  }
  .cancel-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* 3D Primary Button (Blue in Light Theme, Black in Dark Theme) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 100em;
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
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap !important;
  }
  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }
  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  /* Light theme: Vibrant 3D Blue Button */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d,
  :root:not([data-theme="dark"]) .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.45) !important;
    box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-outer {
    box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25) !important;
    font-weight: 600 !important;
  }

  /* Dark theme: 3D Black Button */
  html[data-theme="dark"] .primary-btn-3d,
  [data-theme="dark"] .primary-btn-3d {
    background-color: rgba(255, 255, 255, 0.06) !important;
    box-shadow: -0.15em -0.15em 0.15em -0.05em rgba(255, 255, 255, 0.08), 0.05em 0.05em 0.1em 0 rgba(0, 0, 0, 0.8) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-outer,
  [data-theme="dark"] .primary-btn-3d .button-outer {
    box-shadow: 0 0.05em 0.1em -0.01em rgba(0, 0, 0, 1), 0 0.02em 0.04em -0.02em rgba(0, 0, 0, 0.9), 0.15em 0.3em 0.15em -0.02em rgba(0, 0, 0, 0.7) !important;
  }
  html[data-theme="dark"] .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 1), 0 0 0 0 rgba(0, 0, 0, 0.9), 0 0 0 0 rgba(0, 0, 0, 0.7) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner,
  [data-theme="dark"] .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #182330 0%, #0d1520 50%, #080d14 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.15), inset 0 -1px 2px rgba(0, 0, 0, 0.8) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner span,
  [data-theme="dark"] .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    font-weight: 600 !important;
  }

  /* Horizontal Tabs / Stepper Bar */
  .clp-stepper-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    padding: 2px 2px 8px 2px;
    scrollbar-width: none;
    -ms-overflow-style: none;
    width: 100%;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar { display: none; }

  .clp-step-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    height: 36px !important;
    min-height: 36px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    user-select: none;
    white-space: nowrap;
    flex: 1 1 0;
    min-width: 130px;
    box-sizing: border-box;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  }
  .clp-step-item:not(.active):hover {
    background: #f8fafc;
    border-color: #cbd5e1;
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
    .ls-panel {
      max-height: none !important;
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

  /* Form Body & 2-Column Workspace */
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
    width: 100%;
  }
  .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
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
  .pl-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
    margin-bottom: 12px;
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
      flex: 0 1 auto !important;
      min-width: 0 !important;
      width: auto !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      flex-wrap: nowrap !important;
      gap: 10px !important;
      overflow: hidden !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    .clp-title > span:first-child {
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
    }
    .pl-status-pill {
      flex-shrink: 0 !important;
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
    .clp-header-actions .primary-btn-3d, .pl-header-actions .primary-btn-3d,
    .clp-header-actions .cancel-btn, .pl-header-actions .cancel-btn {
      flex: 0 0 auto !important;
      width: auto !important;
    }
    .uiverse-back-btn {
      flex-shrink: 0 !important;
      width: 76px !important;
      height: 26px !important;
    }
    .clp-stepper-bar {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px !important;
      gap: 6px !important;
      scrollbar-width: thin !important;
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
      padding: 0 10px !important;
      height: 32px !important;
    }
    .clp-step-title {
      font-size: 11px !important;
    }
    .clp-step-badge {
      width: 17px !important;
      height: 17px !important;
      font-size: 9.5px !important;
    }
    .pl-layout {
      flex-direction: column !important;
      gap: 16px !important;
    }
    .pl-main-column {
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-summary-column {
      width: 100% !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
      position: static !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 12px !important;
    }
    .pl-body {
      padding: 12px 10px 32px !important;
      gap: 12px !important;
    }
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px !important;
    }
    .pl-form-shell .clp-section-stack {
      gap: 12px !important;
    }
    .pl-form-shell .clp-section-card {
      border-radius: 10px !important;
    }
    .pl-form-shell .clp-section-header {
      padding: 11px 14px !important;
      border-radius: 10px 10px 0 0 !important;
    }
    .pl-form-shell .clp-section-card.is-collapsed .clp-section-header {
      border-radius: 10px !important;
    }
    .pl-form-shell .clp-section-body {
      padding: 14px 12px !important;
    }
    .pl-form-shell .clp-section-title {
      font-size: 12.5px !important;
    }
    .pl-form-shell .clp-section-desc {
      font-size: 11px !important;
    }
    .pl-section-divider {
      margin: 14px 0 10px 0 !important;
    }
    .pl-section-title {
      font-size: 12px !important;
      margin-bottom: 8px !important;
    }
    .pl-col {
      gap: 12px !important;
    }
    .pl-field-group {
      gap: 4px !important;
    }
    .pl-field-label {
      font-size: 11px !important;
    }
    .pl-field-help {
      font-size: 10px !important;
      margin-left: 0 !important;
    }
    .pl-input {
      height: 30px !important;
      font-size: 11.5px !important;
      padding: 0 8px !important;
      border-radius: 5px !important;
    }
    .pl-table-wrapper {
      margin: 0 -2px !important;
      width: calc(100% + 4px) !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
    }
    .pl-table th, .pl-table td {
      padding: 7px 8px !important;
      font-size: 11px !important;
      white-space: nowrap !important;
    }
    .ls-panel {
      max-height: none !important;
      border-radius: 10px !important;
    }
    .ls-panel-head {
      padding: 10px 12px !important;
      font-size: 12px !important;
    }
    .ls-row {
      padding: 8px 10px !important;
    }
    .ls-row-label {
      font-size: 11px !important;
    }
    .ls-row-preview {
      font-size: 10.5px !important;
    }
    .ls-kv {
      font-size: 11px !important;
    }
    .ls-k {
      font-size: 10.5px !important;
    }
    .ls-v {
      font-size: 11px !important;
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
      width: 72px !important;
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
    .clp-header-left, .pl-header-left {
      flex: 0 1 auto !important;
      min-width: 0 !important;
      width: auto !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title, .pl-title {
      font-size: 12px !important;
      max-width: none !important;
      flex-shrink: 1 !important;
      min-width: 0 !important;
    }
    .clp-title .pl-tag-pill {
      display: none !important;
    }
    .pl-status-pill {
      padding: 1.5px 5px !important;
      font-size: 8.5px !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
    }
    .pl-body {
      padding: 8px 6px 24px !important;
      gap: 10px !important;
    }
    .pl-form-container {
      padding: 12px 8px !important;
      border-radius: 8px !important;
    }
    .pl-form-shell .clp-section-stack {
      gap: 10px !important;
    }
    .pl-form-shell .clp-section-card {
      border-radius: 8px !important;
    }
    .pl-form-shell .clp-section-header {
      padding: 10px 12px !important;
      border-radius: 8px 8px 0 0 !important;
    }
    .pl-form-shell .clp-section-card.is-collapsed .clp-section-header {
      border-radius: 8px !important;
    }
    .pl-form-shell .clp-section-body {
      padding: 12px 10px !important;
    }
    .pl-grid-2 {
      row-gap: 10px !important;
    }
    .pl-col {
      gap: 10px !important;
    }
    .pl-input {
      height: 28px !important;
      font-size: 10.5px !important;
      padding: 0 7px !important;
      border-radius: 4px !important;
    }
    .pl-section-title {
      font-size: 11.5px !important;
      margin-bottom: 6px !important;
    }
    .pl-section-divider {
      margin: 10px 0 6px 0 !important;
    }
    .ls-panel-head {
      padding: 8px 10px !important;
    }
    .ls-row {
      padding: 7px 8px !important;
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
  .pl-textarea {
    min-height: 68px;
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 8px 10px;
    color: var(--pl-input-text);
    font-size: 12px;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
    resize: vertical;
  }

  .pl-input:disabled, .pl-input[readonly],
  .pl-textarea:disabled, .pl-textarea[readonly] {
    background: #f8fafc;
    color: #475569;
    cursor: default;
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
    color: #cbd5e1;
    border-color: #1e293b;
  }

  .pl-checkbox-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: default;
    font-size: 12.5px;
    color: var(--pl-checkbox-title);
    font-weight: 500;
  }
  .pl-checkbox {
    width: 15px;
    height: 15px;
    border-radius: 4px;
    accent-color: #2563eb;
    cursor: default;
  }

  /* Tables */
  .pl-table-wrapper {
    background: var(--pl-table-wrapper-bg);
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    overflow-x: auto;
    width: 100%;
  }
  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    text-align: left;
    white-space: nowrap;
  }
  .pl-table th {
    background: var(--pl-th-bg);
    color: var(--pl-th-color);
    border-bottom: 1px solid var(--pl-th-border);
    padding: 8px 12px;
    font-weight: 600;
    font-size: 11px;
    letter-spacing: 0.01em;
  }
  .pl-table th .req { color: #ef4444; margin-left: 2px; }
  .pl-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-td-border);
    color: var(--pl-td-color);
    vertical-align: middle;
  }
  .pl-table tbody tr:hover {
    background: var(--pl-td-hover);
  }
  .pl-table tfoot td {
    padding: 9px 12px;
    font-weight: 700;
    background: var(--pl-th-bg);
    border-top: 1px solid var(--pl-th-border);
    color: var(--pl-text);
  }

  .pl-table-input {
    height: 28px;
    background: var(--pl-table-input-bg);
    border: 1px solid var(--pl-table-input-border);
    border-radius: 5px;
    padding: 0 8px;
    color: var(--pl-table-input-text);
    font-size: 12px;
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }
  .pl-table-input[readonly] {
    background: #f8fafc;
    border-color: #e2e8f0;
    color: #475569;
    cursor: default;
  }
  html[data-theme="dark"] .pl-table-input[readonly] {
    background: #0b0e17;
    border-color: #1e293b;
    color: #cbd5e1;
  }

  .pl-empty-table {
    padding: 36px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--pl-text-muted);
  }

  /* Rich Text Editor Mock Container for Website tab */
  .pl-rte-wrapper {
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    overflow: hidden;
    background: var(--pl-input-bg);
  }
  .pl-rte-toolbar {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 8px;
    background: #f8fafc;
    border-bottom: 1px solid var(--pl-table-wrapper-border);
    flex-wrap: wrap;
    pointer-events: none;
    opacity: 0.8;
  }
  html[data-theme="dark"] .pl-rte-toolbar {
    background: #151d30;
    border-color: #1e293b;
  }
  .pl-rte-select {
    height: 24px;
    padding: 0 6px;
    font-size: 11px;
    border: 1px solid var(--pl-input-border);
    border-radius: 4px;
    background: var(--pl-input-bg);
    color: var(--pl-input-text);
  }
  .pl-rte-btn {
    width: 24px;
    height: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    color: var(--pl-text-muted);
    font-size: 11px;
  }
  .pl-rte-editor {
    min-height: 120px;
    padding: 10px 12px;
    font-size: 12.5px;
    color: var(--pl-text);
    background: var(--pl-input-bg);
    border: none;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
    resize: vertical;
  }

  /* ===== ACCORDION LIVE SUMMARY & RECORD ACTIONS ===== */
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
    background: #eff6ff !important;
    color: #2563eb !important;
  }
  .ls-panel-icon svg {
    stroke: #2563eb !important;
    color: #2563eb !important;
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
    font-family: monospace;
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
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
  }
  .ls-row:hover {
    background: #f8fafc;
  }
  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eff6ff !important;
    color: #2563eb !important;
  }
  .ls-row-icon svg {
    stroke: #2563eb !important;
    color: #2563eb !important;
  }
  .ls-row-label {
    font-size: 12.5px;
    font-weight: 600;
    color: #334155;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }
  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .ls-row-preview {
    font-size: 11.5px;
    font-weight: 600;
    color: #64748b;
    white-space: nowrap;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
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
    max-height: 600px;
  }
  .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: 1px solid #f1f5f9;
  }
  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 5px 0;
    border-bottom: 1px solid #f8fafc;
    gap: 8px;
  }
  .ls-kv:last-child {
    border-bottom: none;
  }
  .ls-k {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 500;
    white-space: nowrap;
  }
  .ls-v {
    font-size: 12px;
    font-weight: 600;
    color: #1e293b;
    text-align: right;
    word-break: break-word;
    max-width: 160px;
  }

  /* Record Actions in sidebar - Single Unified Layer */
  .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: 1px solid #f1f5f9;
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 16px 8px;
    border-bottom: none;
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
    padding: 0;
  }
  .ls-record-body .record-sidebar-root {
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 16px 8px 16px !important;
  }
  .ls-record-body .record-sidebar-row {
    padding: 9px 0 !important;
    border-bottom: 1px solid #f1f5f9 !important;
  }
  .ls-record-body .record-sidebar-row:last-child {
    border-bottom: none !important;
  }

  /* Dark mode overrides for Live Summary */
  html[data-theme="dark"] .ls-panel, [data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-heading, [data-theme="dark"] .ls-panel-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-panel-id, [data-theme="dark"] .ls-panel-id { color: #475569; }
  html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
  html[data-theme="dark"] .ls-row:hover, [data-theme="dark"] .ls-row:hover { background: #182330; }
  html[data-theme="dark"] .ls-row-label, [data-theme="dark"] .ls-row-label { color: #CBD5E1; }
  html[data-theme="dark"] .ls-row-preview, [data-theme="dark"] .ls-row-preview { color: #64748B; }
  html[data-theme="dark"] .ls-chevron, [data-theme="dark"] .ls-chevron { color: #475569; }
  html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
  html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }
  html[data-theme="dark"] .ls-k, [data-theme="dark"] .ls-k { color: #475569; }
  html[data-theme="dark"] .ls-v, [data-theme="dark"] .ls-v { color: #F1F5F9; }
  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { border-color: #1E293B; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-root, [data-theme="dark"] .ls-record-body .record-sidebar-root { background: transparent !important; border: none !important; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row, [data-theme="dark"] .ls-record-body .record-sidebar-row { border-color: #1E293B !important; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon, [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-panel-icon svg, html[data-theme="dark"] .ls-row-icon svg,
  [data-theme="dark"] .ls-panel-icon svg, [data-theme="dark"] .ls-row-icon svg {
    stroke: #00A878 !important;
    color: #00A878 !important;
  }
`;

const TABS = [
    { id: "Production Item", badge: "01", label: "Production Item" },
    { id: "Operations", badge: "02", label: "Operations" },
    { id: "Scrap & Process Loss", badge: "03", label: "Scrap & Process Loss" },
    { id: "Costing", badge: "04", label: "Costing" },
    { id: "More Info", badge: "05", label: "More Info" },
    { id: "Website", badge: "06", label: "Website" },
];

export default function BOMDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const companyCurrency = useCompanyCurrency();

    const [activeTab, setActiveTab] = useState("Production Item");
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);
    const [doc, setDoc] = useState(null);

    // Collapsible sub-sections
    const [costConfigExpanded, setCostConfigExpanded] = useState(true);
    const [websiteSpecsOpen, setWebsiteSpecsOpen] = useState(true);

    // Live Summary open accordion section (only overview open by default)
    const [openSection, setOpenSection] = useState("overview");

    const toggleSidebarSection = (sectionKey) => {
        setOpenSection((prev) => (prev === sectionKey ? null : sectionKey));
    };

    // Record Actions State (Matching PickListDetail)
    const [assignedTo, setAssignedTo] = useState("");
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [tags, setTags] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        fetch(`${API_BASE_URL}/api/users`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setOwnerOptions(data);
                else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
            })
            .catch(() => { });
    }, []);

    const loadBOM = async () => {
        if (!id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getBOM(id);
            setDoc(data);
            if (data?.assigned_to) setAssignedTo(data.assigned_to);
            if (data?.tags) {
                setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
            }
        } catch (err) {
            console.error("Failed to fetch BOM:", err);
            setError(err.message || "Failed to load BOM details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBOM();
    }, [id]);

    // Raw Materials, Operations, Scrap Lists
    const rawMaterialsList = useMemo(() => {
        if (!doc) return [];
        return Array.isArray(doc.items) ? doc.items : [];
    }, [doc]);

    const operationsList = useMemo(() => {
        if (!doc) return [];
        return Array.isArray(doc.operations) ? doc.operations : [];
    }, [doc]);

    const scrapItemsList = useMemo(() => {
        if (!doc) return [];
        return Array.isArray(doc.scrap_items) ? doc.scrap_items : [];
    }, [doc]);

    // Calculations
    const calculations = useMemo(() => {
        if (!doc) {
            return {
                totalRMQty: 0,
                totalRMAmount: 0,
                totalOpTime: 0,
                totalOpCost: 0,
                totalScrapAmount: 0,
                processLossAmount: 0,
                totalCost: 0,
                unitCost: 0,
                baseTotalCost: 0,
            };
        }

        const totalRMQty = rawMaterialsList.reduce((acc, it) => acc + (parseFloat(it.quantity) || 0), 0);
        const totalRMAmount = rawMaterialsList.reduce((acc, it) => {
            const rowAmt = parseFloat(it.amount);
            if (!isNaN(rowAmt)) return acc + rowAmt;
            return acc + ((parseFloat(it.quantity) || 0) * (parseFloat(it.rate) || 0));
        }, 0);

        const totalOpTime = operationsList.reduce((acc, op) => acc + (parseFloat(op.operation_time) || 0), 0);
        let totalOpCost = 0;
        if (doc.with_operations) {
            totalOpCost = operationsList.reduce((acc, op) => acc + (parseFloat(op.operating_cost) || 0), 0);
        } else if (doc.fg_based_operating_cost) {
            totalOpCost = parseFloat(doc.operating_cost_per_bom_quantity) || 0;
        }

        const totalScrapAmount = scrapItemsList.reduce((acc, sc) => {
            const rowAmt = parseFloat(sc.amount);
            if (!isNaN(rowAmt)) return acc + rowAmt;
            return acc + ((parseFloat(sc.quantity) || 0) * (parseFloat(sc.rate) || 0));
        }, 0);

        const lossPct = parseFloat(doc.process_loss_percentage) || 0;
        const processLossAmount = totalRMAmount * (lossPct / 100);
        const effectiveRm = totalRMAmount + processLossAmount;
        const totalCost = doc.total_cost != null ? parseFloat(doc.total_cost) : Math.max(0, effectiveRm + totalOpCost - totalScrapAmount);

        const qty = parseFloat(doc.quantity) || 1;
        const unitCost = qty > 0 ? totalCost / qty : 0;
        const convRate = parseFloat(doc.conversion_rate) || 1;
        const baseTotalCost = totalCost * convRate;

        return {
            totalRMQty: Math.round(totalRMQty * 1000) / 1000,
            totalRMAmount: Math.round(totalRMAmount * 100) / 100,
            totalOpTime: Math.round(totalOpTime * 100) / 100,
            totalOpCost: Math.round(totalOpCost * 100) / 100,
            totalScrapAmount: Math.round(totalScrapAmount * 100) / 100,
            processLossAmount: Math.round(processLossAmount * 100) / 100,
            totalCost: Math.round(totalCost * 100) / 100,
            unitCost: Math.round(unitCost * 100) / 100,
            baseTotalCost: Math.round(baseTotalCost * 100) / 100,
        };
    }, [doc, rawMaterialsList, operationsList, scrapItemsList]);

    // Header Lifecycle Actions
    const handleCancel = async () => {
        if (!doc) return;
        if (!window.confirm("Sure want to cancel this BOM?")) return;
        setActionLoading(true);
        try {
            await cancelBOM(doc.id);
            await loadBOM();
        } catch (err) {
            alert(err.message || "Failed to cancel BOM");
        } finally {
            setActionLoading(false);
        }
    };

    const handleAmend = () => {
        if (!doc) return;
        try {
            sessionStorage.setItem("amend_bom_sourceData", JSON.stringify(doc));
        } catch (e) { }
        navigate(`/bom/new?amend_from=${encodeURIComponent(doc.id)}`, {
            state: { sourceData: doc, amendedFrom: doc.id, isAmend: true },
        });
    };

    const handleSubmit = async () => {
        if (!doc) return;
        if (!window.confirm("Sure want to submit this BOM?")) return;
        setActionLoading(true);
        try {
            await submitBOM(doc.id);
            await loadBOM();
        } catch (err) {
            alert(err.message || "Failed to submit BOM");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <>
                <style>{css}</style>
                <div className="pl-form-shell">
                    <div className="clp-header pl-header">
                        <div className="clp-header-left pl-header-left">
                            <button type="button" className="uiverse-back-btn" onClick={() => navigate("/bom")} title="Go Back">
                                <div className="green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                                        <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>
                            <span className="clp-title pl-title">Loading BOM...</span>
                        </div>
                    </div>
                    <div className="pl-body" style={{ alignItems: "center", justifyContent: "center", minHeight: "350px" }}>
                        <div style={{ color: "var(--pl-text-muted)", fontSize: "14px" }}>Loading BOM details...</div>
                    </div>
                </div>
            </>
        );
    }

    if (error || !doc) {
        return (
            <>
                <style>{css}</style>
                <div className="pl-form-shell">
                    <div className="clp-header pl-header">
                        <div className="clp-header-left pl-header-left">
                            <button type="button" className="uiverse-back-btn" onClick={() => navigate("/bom")} title="Go Back">
                                <div className="green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                                        <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>
                            <span className="clp-title pl-title">BOM Not Found</span>
                        </div>
                    </div>
                    <div className="pl-body" style={{ alignItems: "center", justifyContent: "center", minHeight: "350px" }}>
                        <div style={{ color: "#ef4444", fontSize: "14px", fontWeight: 600 }}>
                            {error || "Could not find BOM"}
                        </div>
                    </div>
                </div>
            </>
        );
    }

    const baseCompanyCurrency = companyCurrency || "INR";
    const currency = doc.currency || baseCompanyCurrency;

    return (
        <>
            <style>{css}</style>
            <div className="pl-form-shell">
                {/* Header matching CreateBOM */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <button type="button" className="uiverse-back-btn" onClick={() => navigate("/bom")} title="Go Back">
                            <div className="green-box">
                                <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title pl-title" style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 1, minWidth: 0 }}>
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doc.id}</span>
                            <span className={`pl-status-pill ${doc.status === "Submitted" ? "status-submitted" : doc.status === "Cancelled" ? "status-cancelled" : ""}`} style={{ flexShrink: 0 }}>
                                <span className="pl-status-dot" />
                                {doc.status}
                            </span>
                            {doc.is_default && (
                                <span className="pl-tag-pill" style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "12px", background: "rgba(37, 99, 235, 0.1)", color: "#2563eb", fontWeight: 600 }}>
                                    Default
                                </span>
                            )}
                            {doc.is_active && (
                                <span className="pl-tag-pill" style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "12px", background: "rgba(16, 185, 129, 0.1)", color: "#059669", fontWeight: 600 }}>
                                    Active
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {/* Cancel Button (Red) when status === "Submitted" */}
                        {doc.status === "Submitted" && (
                            <PermissionGuard doctype="BOM" action="cancel">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={handleCancel}
                                    disabled={actionLoading}
                                >
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="15" y1="9" x2="9" y2="15" />
                                        <line x1="9" y1="9" x2="15" y2="15" />
                                    </svg>
                                    {actionLoading ? "Cancelling..." : "Cancel"}
                                </button>
                            </PermissionGuard>
                        )}

                        {/* Amend Button (3D Vibrant Blue / Black) when status === "Cancelled" */}
                        {doc.status === "Cancelled" && (
                            <PermissionGuard doctype="BOM" action="amend">
                                <button
                                    type="button"
                                    className="primary-btn-3d"
                                    onClick={handleAmend}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }} strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M12 20h9" />
                                                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                                                </svg>
                                                Amend
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        )}
                    </div>
                </div>

                {/* Form Body */}
                <div className="pl-body">
                    {/* Stepper Bar with All 6 Tabs */}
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

                    {/* 2-Column Workspace Layout */}
                    <div className="pl-layout">
                        {/* Main Form Column */}
                        <div className="pl-main-column">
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
                                                        <p className="clp-section-desc">Target manufacturing item, output quantity, and BOM flags</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            {/* Left Column */}
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        Item <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        readOnly
                                                        value={doc.item ? (doc.item_name && doc.item_name !== doc.item ? `${doc.item_name} (${doc.item})` : doc.item) : "—"}
                                                    />
                                                    <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "3px" }}>
                                                        Item to be manufactured or repacked
                                                    </div>
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Item UOM</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        readOnly
                                                        value={doc.uom || "Nos"}
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        Quantity <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        readOnly
                                                        value={doc.quantity != null ? doc.quantity : "1.000"}
                                                    />
                                                    <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "3px" }}>
                                                        Quantity of item obtained after manufacturing / repacking from given quantities of raw materials
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right Column */}
                                            <div className="pl-col">
                                                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={Boolean(doc.is_active)}
                                                            disabled
                                                        />
                                                        <span>Is Active</span>
                                                    </label>

                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={Boolean(doc.is_default)}
                                                            disabled
                                                        />
                                                        <span>Is Default</span>
                                                    </label>

                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={Boolean(doc.allow_alternative_item)}
                                                            disabled
                                                        />
                                                        <span>Allow Alternative Item</span>
                                                    </label>

                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={Boolean(doc.set_rate_of_sub_assembly_item_based_on_bom)}
                                                            disabled
                                                        />
                                                        <span>Set rate of sub-assembly item based on BOM</span>
                                                    </label>
                                                </div>

                                                <div className="pl-field-group" style={{ marginTop: "4px" }}>
                                                    <label className="pl-field-label">Project</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        readOnly
                                                        value={doc.project || "—"}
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
                                                        <p className="clp-section-desc">Material valuation source, currency, and exchange rate</p>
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
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            readOnly
                                                            value={doc.rate_of_materials_based_on || "Valuation Rate"}
                                                        />
                                                    </div>

                                                    {doc.rate_of_materials_based_on === "Price List" && (
                                                        <div className="pl-field-group" style={{ marginTop: "12px" }}>
                                                            <label className="pl-field-label">Price List</label>
                                                            <input
                                                                type="text"
                                                                className="pl-input"
                                                                readOnly
                                                                value={doc.price_list || "—"}
                                                            />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="pl-col">
                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">
                                                            Currency <span className="req">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            readOnly
                                                            value={currency}
                                                        />
                                                    </div>

                                                    {Boolean(currency && currency.trim().toUpperCase() !== baseCompanyCurrency.trim().toUpperCase()) && (
                                                        <div className="pl-field-group" style={{ marginTop: "12px" }}>
                                                            <label className="pl-field-label">
                                                                Conversion Rate <span className="req">*</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                className="pl-input"
                                                                readOnly
                                                                value={doc.conversion_rate ?? "1.000000000"}
                                                                style={{ fontFamily: "monospace", fontWeight: 500 }}
                                                            />
                                                            <div style={{ fontSize: "11.5px", color: "var(--pl-text-muted)", marginTop: "4px" }}>
                                                                1 {currency} = [?] {baseCompanyCurrency}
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
                                                        <p className="clp-section-desc">Items ({rawMaterialsList.length}) • Component items and quantities configured for this BOM</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="pl-table-wrapper">
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                                                        <th style={{ width: "24%" }}>
                                                            Item Code <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "20%" }}>Item Name</th>
                                                        <th style={{ width: "12%", textAlign: "right" }}>
                                                            Qty <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "10%" }}>
                                                            UOM <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "16%", textAlign: "right" }}>
                                                            Rate ({currency}) <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "16%", textAlign: "right" }}>
                                                            Amount ({currency})
                                                        </th>
                                                        <th style={{ width: "14%" }}>BOM No</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {rawMaterialsList.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="8">
                                                                <div className="pl-empty-table">
                                                                    <Boxes size={28} color="#94a3b8" />
                                                                    <span style={{ fontSize: "12.5px" }}>No raw materials configured</span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        rawMaterialsList.map((rm, idx) => {
                                                            const rate = parseFloat(rm.rate) || 0;
                                                            const qty = parseFloat(rm.quantity) || 0;
                                                            const amt = parseFloat(rm.amount) || (rate * qty);
                                                            return (
                                                                <tr key={rm.id || idx}>
                                                                    <td style={{ color: "var(--pl-text-muted)", fontWeight: 500, textAlign: "center" }}>
                                                                        {idx + 1}
                                                                    </td>
                                                                    <td style={{ fontWeight: 600, color: "var(--pl-text)" }}>
                                                                        {rm.item_code}
                                                                    </td>
                                                                    <td>{rm.item_name || rm.item_code}</td>
                                                                    <td style={{ textAlign: "right", fontWeight: 600 }}>
                                                                        {qty.toLocaleString()}
                                                                    </td>
                                                                    <td>{rm.uom || "Nos"}</td>
                                                                    <td style={{ textAlign: "right" }}>
                                                                        {rate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                    </td>
                                                                    <td style={{ textAlign: "right", fontWeight: 700, color: "var(--pl-text)" }}>
                                                                        {amt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                    </td>
                                                                    <td style={{ color: "var(--pl-text-muted)" }}>{rm.bom_no || "—"}</td>
                                                                </tr>
                                                            );
                                                        })
                                                    )}
                                                </tbody>
                                                {rawMaterialsList.length > 0 && (
                                                    <tfoot>
                                                        <tr>
                                                            <td colSpan="3" style={{ textAlign: "right" }}>Total:</td>
                                                            <td style={{ textAlign: "right" }}>{calculations.totalRMQty.toLocaleString()}</td>
                                                            <td></td>
                                                            <td></td>
                                                            <td style={{ textAlign: "right", color: "var(--pl-text)" }}>
                                                                {calculations.totalRMAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                                            </td>
                                                            <td></td>
                                                        </tr>
                                                    </tfoot>
                                                )}
                                            </table>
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
                                                        <p className="clp-section-desc">Operations mode, material transfer target, and routing configuration</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-checkbox-group">
                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={Boolean(doc.with_operations)}
                                                            disabled
                                                        />
                                                        <span>With Operations</span>
                                                    </label>
                                                    <span className="pl-field-help">Manage cost of operations</span>
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                {doc.with_operations ? (
                                                    <>
                                                        <div className="pl-field-group">
                                                            <label className="pl-field-label">Transfer Material Against</label>
                                                            <input
                                                                type="text"
                                                                className="pl-input"
                                                                readOnly
                                                                value={doc.transfer_material_against || "Work Order"}
                                                            />
                                                        </div>

                                                        <div className="pl-field-group">
                                                            <label className="pl-field-label">Routing</label>
                                                            <input
                                                                type="text"
                                                                className="pl-input"
                                                                readOnly
                                                                value={doc.routing || "—"}
                                                            />
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="pl-checkbox-group">
                                                        <label className="pl-checkbox-label">
                                                            <input
                                                                type="checkbox"
                                                                className="pl-checkbox"
                                                                checked={Boolean(doc.fg_based_operating_cost)}
                                                                disabled
                                                            />
                                                            <span>Finished Goods based Operating Cost</span>
                                                        </label>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                            </div>
                                        </div>

                                        {doc.with_operations && (
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">02</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Operations ({operationsList.length})</h3>
                                                            <p className="clp-section-desc">Manufacturing operations, workstations, time, and operating cost</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                <div className="pl-table-wrapper">
                                                    <table className="pl-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: "42px", textAlign: "center" }}>No.</th>
                                                                <th style={{ width: "26%" }}>
                                                                    Operation <span className="req">*</span>
                                                                </th>
                                                                <th style={{ width: "22%" }}>Workstation Type</th>
                                                                <th style={{ width: "18%", textAlign: "right" }}>
                                                                    Operation Time (Mins) <span className="req">*</span>
                                                                </th>
                                                                <th style={{ width: "14%", textAlign: "center" }}>Fixed Time</th>
                                                                <th style={{ width: "20%", textAlign: "right" }}>
                                                                    Operating Cost ({currency})
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {operationsList.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan="6">
                                                                        <div className="pl-empty-table">
                                                                            <Cpu size={28} color="#94a3b8" />
                                                                            <span style={{ fontSize: "12.5px" }}>No operations recorded</span>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                operationsList.map((op, idx) => (
                                                                    <tr key={op.id || idx}>
                                                                        <td style={{ color: "var(--pl-text-muted)", fontWeight: 500, textAlign: "center" }}>
                                                                            {idx + 1}
                                                                        </td>
                                                                        <td style={{ fontWeight: 600 }}>{op.operation}</td>
                                                                        <td>{op.workstation_type || "—"}</td>
                                                                        <td style={{ textAlign: "right", fontWeight: 600 }}>
                                                                            {parseFloat(op.operation_time || 0).toLocaleString()}
                                                                        </td>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            <span style={{
                                                                                fontSize: "11px",
                                                                                padding: "2px 8px",
                                                                                borderRadius: "12px",
                                                                                background: op.fixed_time ? "rgba(16, 185, 129, 0.1)" : "#f1f5f9",
                                                                                color: op.fixed_time ? "#059669" : "#64748b",
                                                                                fontWeight: 600,
                                                                            }}>
                                                                                {op.fixed_time ? "Yes" : "No"}
                                                                            </span>
                                                                        </td>
                                                                        <td style={{ textAlign: "right", fontWeight: 700 }}>
                                                                            {parseFloat(op.operating_cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                        {operationsList.length > 0 && (
                                                            <tfoot>
                                                                <tr>
                                                                    <td colSpan="3" style={{ textAlign: "right" }}>Total:</td>
                                                                    <td style={{ textAlign: "right" }}>{calculations.totalOpTime.toLocaleString()} mins</td>
                                                                    <td></td>
                                                                    <td style={{ textAlign: "right", color: "var(--pl-text)" }}>
                                                                        {calculations.totalOpCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                                                    </td>
                                                                </tr>
                                                            </tfoot>
                                                        )}
                                                    </table>
                                                </div>
                                                </div>
                                            </div>
                                        )}

                                        {!doc.with_operations && doc.fg_based_operating_cost && (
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
                                                                type="text"
                                                                className="pl-input"
                                                                readOnly
                                                                value={`${currency} ${parseFloat(doc.operating_cost_per_bom_quantity || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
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
                                                        <h3 className="clp-section-title">Scrap Items ({scrapItemsList.length})</h3>
                                                        <p className="clp-section-desc">Recoverable scrap items and credit valuation</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-table-wrapper">
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "42px", textAlign: "center" }}>No.</th>
                                                        <th style={{ width: "26%" }}>
                                                            Item <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "26%" }}>Item Name</th>
                                                        <th style={{ width: "14%", textAlign: "right" }}>
                                                            Qty <span className="req">*</span>
                                                        </th>
                                                        <th style={{ width: "16%", textAlign: "right" }}>
                                                            Rate ({currency})
                                                        </th>
                                                        <th style={{ width: "18%", textAlign: "right" }}>
                                                            Amount ({currency})
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {scrapItemsList.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="6">
                                                                <div className="pl-empty-table">
                                                                    <Recycle size={28} color="#94a3b8" />
                                                                    <span style={{ fontSize: "12.5px" }}>No Scrap Items Recorded</span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        scrapItemsList.map((sc, idx) => {
                                                            const qty = parseFloat(sc.quantity) || 0;
                                                            const rate = parseFloat(sc.rate) || 0;
                                                            const amt = parseFloat(sc.amount) || (qty * rate);
                                                            return (
                                                                <tr key={sc.id || idx}>
                                                                    <td style={{ color: "var(--pl-text-muted)", fontWeight: 500, textAlign: "center" }}>
                                                                        {idx + 1}
                                                                    </td>
                                                                    <td style={{ fontWeight: 600, color: "var(--pl-text)" }}>{sc.item_code}</td>
                                                                    <td>{sc.item_name || sc.item_code}</td>
                                                                    <td style={{ textAlign: "right", fontWeight: 600 }}>
                                                                        {qty.toLocaleString()}
                                                                    </td>
                                                                    <td style={{ textAlign: "right" }}>
                                                                        {rate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                    </td>
                                                                    <td style={{ textAlign: "right", fontWeight: 700, color: "#10b981" }}>
                                                                        {amt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })
                                                    )}
                                                </tbody>
                                                {scrapItemsList.length > 0 && (
                                                    <tfoot>
                                                        <tr>
                                                            <td colSpan="5" style={{ textAlign: "right" }}>Total Scrap Recovery:</td>
                                                            <td style={{ textAlign: "right", color: "#10b981" }}>
                                                                {calculations.totalScrapAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                                            </td>
                                                        </tr>
                                                    </tfoot>
                                                )}
                                            </table>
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
                                                        <p className="clp-section-desc">Process loss percentage and calculated loss cost</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">% Process Loss</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        readOnly
                                                        value={`${parseFloat(doc.process_loss_percentage || 0).toFixed(2)} %`}
                                                    />
                                                    <span className="pl-field-help" style={{ marginLeft: 0, marginTop: "4px" }}>
                                                        Percentage of raw materials assumed lost during manufacturing process
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Calculated Process Loss Cost</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        readOnly
                                                        value={`${currency} ${calculations.processLossAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                                    />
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
                                                    <p className="clp-section-desc">Breakdown of raw material, operating, scrap, and unit costs</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                    <div className="pl-grid-2">
                                        <div className="pl-col">
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">
                                                    Operating Cost ({currency})
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    readOnly
                                                    value={`${currency} ${calculations.totalOpCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                                />
                                            </div>

                                            <div className="pl-field-group">
                                                <label className="pl-field-label">
                                                    Raw Material Cost ({currency})
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    readOnly
                                                    value={`${currency} ${calculations.totalRMAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                                />
                                            </div>

                                            <div className="pl-field-group">
                                                <label className="pl-field-label">
                                                    Scrap Material Cost ({currency})
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    readOnly
                                                    value={`${currency} ${calculations.totalScrapAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                                />
                                            </div>
                                        </div>

                                        <div className="pl-col">
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">
                                                    Total Cost ({currency})
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    readOnly
                                                    value={`${currency} ${calculations.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                                    style={{ fontWeight: 700, color: "var(--pl-input-text, #0f172a)" }}
                                                />
                                            </div>

                                            <div className="pl-field-group">
                                                <label className="pl-field-label">
                                                    Unit Cost ({currency})
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    readOnly
                                                    value={`${currency} ${calculations.unitCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                                />
                                            </div>

                                            {Boolean(currency && currency.trim().toUpperCase() !== baseCompanyCurrency.trim().toUpperCase()) && (
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Base Total Cost ({baseCompanyCurrency})</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        readOnly
                                                        value={`${baseCompanyCurrency} ${calculations.baseTotalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                                    />
                                                </div>
                                            )}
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
                                                        <p className="clp-section-desc">Item name, description, and owning company</p>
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
                                                        value={doc.item_name || doc.item || "—"}
                                                        readOnly
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Description</label>
                                                    <textarea
                                                        className="pl-textarea"
                                                        value={doc.description || "—"}
                                                        readOnly
                                                    />
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Company</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={doc.company || "—"}
                                                        readOnly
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
                                                        <p className="clp-section-desc">Inspection template settings and amendment reference</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-checkbox-group">
                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={Boolean(doc.quality_inspection_required)}
                                                            disabled
                                                        />
                                                        <span>Quality Inspection Required</span>
                                                    </label>
                                                    <span className="pl-field-help">Requires quality check prior to submitting manufacturing stock entries</span>
                                                </div>

                                                {doc.quality_inspection_required && (
                                                    <div className="pl-field-group" style={{ marginTop: "8px" }}>
                                                        <label className="pl-field-label">Quality Inspection Template</label>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            value={doc.quality_inspection_template || "—"}
                                                            readOnly
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pl-col">
                                                {doc.amended_from && (
                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">Amended From</label>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            value={doc.amended_from}
                                                            readOnly
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                            </div>
                                        </div>

                                        {/* Section 03: Audit & System Metadata */}
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">03</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Audit &amp; System Metadata</h3>
                                                        <p className="clp-section-desc">Naming series, creator, and record timestamps</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Naming Series</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={doc.naming_series || "BOM-.#####"}
                                                        readOnly
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Created By</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={doc.created_by || "System"}
                                                        readOnly
                                                    />
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Created At</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={doc.created_at ? new Date(doc.created_at).toLocaleString() : "—"}
                                                        readOnly
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Last Updated</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={doc.updated_at ? new Date(doc.updated_at).toLocaleString() : "—"}
                                                        readOnly
                                                    />
                                                </div>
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
                                                        <p className="clp-section-desc">Storefront visibility, route, and attached website image</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-checkbox-group" style={{ marginBottom: "14px" }}>
                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={Boolean(doc.show_in_website)}
                                                            disabled
                                                        />
                                                        <span>Show in Website</span>
                                                    </label>
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Route</label>
                                                    <textarea
                                                        className="pl-textarea"
                                                        style={{ minHeight: "100px" }}
                                                        value={doc.route || "—"}
                                                        readOnly
                                                    />
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                {doc.show_in_website && (
                                                    <div className="pl-field-group" style={{ marginTop: "40px" }}>
                                                        <label className="pl-field-label">Website Image</label>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            value={doc.website_image || "No image attached"}
                                                            readOnly
                                                        />
                                                        <span className="pl-field-help" style={{ marginLeft: 0, marginTop: "4px" }}>
                                                            Item Image (if not slideshow)
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                            </div>
                                        </div>

                                        {doc.show_in_website && (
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
                                                            <p className="clp-section-desc">Item display toggle and website description</p>
                                                        </div>
                                                    </div>
                                                    <span style={{ color: "var(--pl-text-muted)", display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
                                                        {websiteSpecsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                                    </span>
                                                </div>

                                                {websiteSpecsOpen && (
                                                    <div className="clp-section-body">
                                                        <div className="pl-checkbox-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-checkbox-label">
                                                                <input
                                                                    type="checkbox"
                                                                    className="pl-checkbox"
                                                                    checked={Boolean(doc.show_items)}
                                                                    disabled
                                                                />
                                                                <span>Show Items</span>
                                                            </label>
                                                        </div>

                                                        <div className="pl-field-group">
                                                            <label className="pl-field-label">Website Description</label>
                                                            <div className="pl-rte-wrapper">
                                                                <div className="pl-rte-toolbar">
                                                                    <select className="pl-rte-select" defaultValue="Normal" disabled>
                                                                        <option value="Normal">Normal</option>
                                                                    </select>
                                                                    <div style={{ width: "1px", height: "18px", background: "#cbd5e1", margin: "0 2px" }} />
                                                                    <span className="pl-rte-btn" style={{ fontWeight: 700 }}>B</span>
                                                                    <span className="pl-rte-btn" style={{ fontStyle: "italic" }}>I</span>
                                                                    <span className="pl-rte-btn" style={{ textDecoration: "underline" }}>U</span>
                                                                </div>
                                                                <textarea
                                                                    className="pl-rte-editor"
                                                                    readOnly
                                                                    value={doc.website_description || "—"}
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

                        {/* Right: Live Summary Sidebar (Accordion Style matching Design System) */}
                        <aside className="pl-summary-column">
                            <div className="ls-panel">
                                <div className="ls-panel-head">
                                    <div className="ls-panel-title-wrap">
                                        <div className="ls-panel-icon">
                                            <Boxes size={13} />
                                        </div>
                                        <span className="ls-panel-heading">Live Summary</span>
                                    </div>
                                    <span className="ls-panel-id">{doc.id}</span>
                                </div>

                                {/* Accordion 1: Quick Overview */}
                                <div className="ls-section">
                                    <div
                                        className="ls-row"
                                        onClick={() => toggleSidebarSection("overview")}
                                    >
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Boxes size={12} />
                                            </div>
                                            <span className="ls-row-label">Quick Overview</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{doc.status}</span>
                                            <svg
                                                className={`ls-chevron ${openSection === "overview" ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSection === "overview" ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Status</span>
                                                <span className={`pl-status-pill ${doc.status === "Submitted" ? "status-submitted" : doc.status === "Cancelled" ? "status-cancelled" : ""}`} style={{ fontSize: "8.5px", padding: "1px 6px" }}>
                                                    {doc.status}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Item</span>
                                                <span className="ls-v">{doc.item}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Quantity</span>
                                                <span className="ls-v">{parseFloat(doc.quantity || 1).toLocaleString()} {doc.uom || "Nos"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Cost</span>
                                                <span className="ls-v" style={{ color: "var(--pl-text, #0f172a)", fontWeight: 700 }}>
                                                    {calculations.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Unit Cost</span>
                                                <span className="ls-v">
                                                    {calculations.unitCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Company</span>
                                                <span className="ls-v">{doc.company || "—"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion 2: Configuration Flags */}
                                <div className="ls-section">
                                    <div
                                        className="ls-row"
                                        onClick={() => toggleSidebarSection("flags")}
                                    >
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Layers size={12} />
                                            </div>
                                            <span className="ls-row-label">Configuration Flags</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{doc.is_active ? "Active" : "Inactive"}</span>
                                            <svg
                                                className={`ls-chevron ${openSection === "flags" ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSection === "flags" ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Active</span>
                                                <span className="ls-v">{doc.is_active ? "Yes" : "No"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Default BOM</span>
                                                <span className="ls-v">{doc.is_default ? "Yes" : "No"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">With Operations</span>
                                                <span className="ls-v">{doc.with_operations ? "Yes" : "No"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Quality Inspection</span>
                                                <span className="ls-v">{doc.quality_inspection_required ? "Yes" : "No"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Show in Website</span>
                                                <span className="ls-v">{doc.show_in_website ? "Yes" : "No"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion 3: Components & Costs */}
                                <div className="ls-section">
                                    <div
                                        className="ls-row"
                                        onClick={() => toggleSidebarSection("components")}
                                    >
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <DollarSign size={12} />
                                            </div>
                                            <span className="ls-row-label">Components &amp; Costs</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{rawMaterialsList.length} items</span>
                                            <svg
                                                className={`ls-chevron ${openSection === "components" ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSection === "components" ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Raw Materials</span>
                                                <span className="ls-v">
                                                    {rawMaterialsList.length} ({calculations.totalRMAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Operations</span>
                                                <span className="ls-v">
                                                    {operationsList.length} ({calculations.totalOpCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Scrap Items</span>
                                                <span className="ls-v">
                                                    {scrapItemsList.length} ({calculations.totalScrapAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Process Loss</span>
                                                <span className="ls-v">
                                                    {parseFloat(doc.process_loss_percentage || 0).toFixed(2)}% ({calculations.processLossAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion 4: Audit & Lifecycle */}
                                <div className="ls-section">
                                    <div
                                        className="ls-row"
                                        onClick={() => toggleSidebarSection("audit")}
                                    >
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Clock size={12} />
                                            </div>
                                            <span className="ls-row-label">Audit &amp; Lifecycle</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{doc.status}</span>
                                            <svg
                                                className={`ls-chevron ${openSection === "audit" ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSection === "audit" ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Status</span>
                                                <span className="ls-v">{doc.status}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Created At</span>
                                                <span className="ls-v">
                                                    {doc.created_at ? new Date(doc.created_at).toLocaleDateString() : "—"}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Last Updated</span>
                                                <span className="ls-v">
                                                    {doc.updated_at ? new Date(doc.updated_at).toLocaleDateString() : "—"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Record Actions (Matching PickListDetail Exactly) */}
                                <div className="ls-record-wrap">
                                    <div className="ls-record-head">
                                        <div className="ls-panel-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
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
                                            doctype="bom"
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
                </div>
            </div>
        </>
    );
}
