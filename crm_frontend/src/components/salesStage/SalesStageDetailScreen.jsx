import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  TrendingUp,
  Trash2,
  Zap,
  CheckCircle2,
  Clock,
  Activity,
  ShieldCheck,
  Layers,
  ExternalLink,
  Plus
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  /* ================================================================
     THEME TOKENS: LIGHT THEME (MATCHING SHIPPING RULE DETAIL)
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
     THEME TOKENS: DARK THEME (MATCHING SHIPPING RULE DETAIL)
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

  /* Header (Matching ShippingRuleDetail) */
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

  /* Go Back Button (Matching ShippingRuleDetail) */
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

  .btn-delete-header {
    height: 27px;
    padding: 0 9px;
    border-radius: 6px;
    background: transparent;
    border: 1px solid #cbd5e1;
    color: #64748b;
    font-size: 11px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .btn-delete-header:hover {
    background: #fee2e2;
    border-color: #fca5a5;
    color: #ef4444;
  }
  html[data-theme="dark"] .btn-delete-header {
    border-color: #334155;
    color: #94a3b8;
  }
  html[data-theme="dark"] .btn-delete-header:hover {
    background: rgba(239, 68, 68, 0.15);
    border-color: #ef4444;
    color: #f87171;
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
  }

  @media (max-width: 768px) {
    .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; }
    .pl-body { padding: 14px; }
    .pl-form-container { padding: 16px 14px; }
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

  .pl-textarea {
    min-height: 84px;
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 8px 10px;
    color: var(--pl-input-text);
    font-size: 12px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
  }
  .pl-textarea:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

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

  /* Info Note / Guidance Box */
  .pl-info-box {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
  }
  html[data-theme="dark"] .pl-info-box,
  [data-theme="dark"] .pl-info-box {
    background: #0f1422;
    border-color: #1e2638;
  }
  .pl-info-icon {
    color: #2563eb;
    flex-shrink: 0;
    margin-top: 1px;
  }
  html[data-theme="dark"] .pl-info-icon {
    color: #00A878;
  }
  .pl-info-content {
    font-size: 12px;
    color: var(--pl-text-muted);
    line-height: 1.45;
  }
  .pl-info-content strong {
    color: var(--pl-text);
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
    transform: rotate(180deg);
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
    padding: 8px 14px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    background: #ffffff;
    border-top: 1px solid #f1f5f9;
  }
  .ls-kv {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 5px 0;
    border-bottom: 1px solid #f8fafc;
    gap: 12px;
    font-size: 12px;
  }
  .ls-kv:last-child {
    border-bottom: none;
  }
  .ls-k {
    font-size: 11px;
    color: #64748b;
    font-weight: 500;
    flex-shrink: 0;
  }
  .ls-v {
    font-size: 12px;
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
  /* Remove outer box from RecordSidebar in Live Summary */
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

  /* Dark Mode Live Summary overrides (Exact ItemGroupDetail match) */
  html[data-theme="dark"] .ls-panel,
  [data-theme="dark"] .ls-panel {
    background: #111A24 !important;
    border-color: #263445 !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
  }
  html[data-theme="dark"] .ls-panel-head,
  [data-theme="dark"] .ls-panel-head {
    background: #0D141D !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-panel-heading,
  [data-theme="dark"] .ls-panel-heading {
    color: #F1F5F9 !important;
  }
  html[data-theme="dark"] .ls-panel-id,
  [data-theme="dark"] .ls-panel-id {
    color: #ffffff !important;
  }
  html[data-theme="dark"] .ls-panel-icon,
  [data-theme="dark"] .ls-panel-icon,
  html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-panel-icon svg,
  [data-theme="dark"] .ls-panel-icon svg,
  html[data-theme="dark"] .ls-row-icon svg,
  [data-theme="dark"] .ls-row-icon svg {
    stroke: #00A878 !important;
  }
  html[data-theme="dark"] .ls-section,
  [data-theme="dark"] .ls-section {
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-row:hover,
  [data-theme="dark"] .ls-row:hover {
    background: #151F2B !important;
  }
  html[data-theme="dark"] .ls-row-label,
  [data-theme="dark"] .ls-row-label {
    color: #F1F5F9 !important;
  }
  html[data-theme="dark"] .ls-row-preview,
  [data-theme="dark"] .ls-row-preview {
    color: #94A3B8 !important;
  }
  html[data-theme="dark"] .ls-body-inner,
  [data-theme="dark"] .ls-body-inner {
    background: #111A24 !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-kv,
  [data-theme="dark"] .ls-kv {
    border-color: #1A2634 !important;
  }
  html[data-theme="dark"] .ls-k,
  [data-theme="dark"] .ls-k {
    color: #94A3B8 !important;
  }
  html[data-theme="dark"] .ls-v,
  [data-theme="dark"] .ls-v {
    color: #F1F5F9 !important;
  }
  html[data-theme="dark"] .ls-record-wrap,
  [data-theme="dark"] .ls-record-wrap {
    background: #111A24 !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .ls-record-heading,
  [data-theme="dark"] .ls-record-heading {
    color: #F1F5F9 !important;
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
     STEPPER BAR TABS (Exact ShippingRuleDetail Match)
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
    transform: none !important;
    transition: none !important;
  }
  .clp-step-item:not(.active):hover {
    background: #ffffff !important;
    border-color: #e2e8f0 !important;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
    transform: none !important;
  }
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15) !important;
    transform: none !important;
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
  .clp-stepper-bar .clp-step-item .clp-step-info,
  .clp-step-item .clp-step-info,
  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex !important;
    flex-direction: column;
  }
  .clp-stepper-bar .clp-step-item .clp-step-title,
  .clp-step-item .clp-step-title,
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
    background: #111726 !important;
    border-color: #1e293b !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    transform: none !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover {
    background: #162032 !important;
    border-color: #334155 !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2) !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title {
    color: #ffffff !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge {
    background: #253349 !important;
    color: #f1f5f9 !important;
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
  [data-theme="dark"] .clp-step-title,
  html[data-theme="dark"] .clp-step-item .clp-step-title,
  [data-theme="dark"] .clp-step-item .clp-step-title {
    color: #cbd5e1 !important;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700;
  }

  /* ================================================================
     CONNECTIONS CARDS & GRID (Exact ShippingRuleDetail Match)
     ================================================================ */
  .mr-conn-grid {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .mr-conn-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    overflow: hidden;
  }
  .mr-conn-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 14px 16px 12px;
    border-bottom: 1px solid #f1f5f9;
  }
  .mr-conn-header-icon {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }
  .mr-conn-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    line-height: 1.3;
  }
  .mr-conn-subtitle {
    font-size: 11px;
    color: #64748b;
    font-family: 'DM Sans', sans-serif;
    margin-top: 2px;
  }
  .mr-conn-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    height: 48px;
    border-bottom: 1px solid #f1f5f9;
    transition: background 0.15s;
  }
  .mr-conn-row:last-child {
    border-bottom: none;
  }
  .mr-conn-row:hover {
    background: #f8fafc;
  }
  .mr-conn-label {
    font-size: 13px;
    font-weight: 600;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    flex: 1;
    user-select: none;
    transition: color 0.15s;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .mr-conn-label:hover {
    color: #2563eb;
  }
  .mr-conn-badge {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #e2e8f0;
    color: #64748b;
    font-size: 11.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
    flex-shrink: 0;
  }
  .mr-conn-badge.has-count {
    background: #2563eb;
    color: #ffffff;
  }
  .mr-conn-plus {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #475569;
    font-size: 17px;
    font-weight: 400;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s;
    line-height: 1;
    flex-shrink: 0;
    padding: 0;
  }
  .mr-conn-plus:hover {
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
    border-color: #2563eb;
  }

  /* Connections Dark Mode Overrides */
  html[data-theme="dark"] .mr-conn-card,
  [data-theme="dark"] .mr-conn-card {
    background: #111726 !important;
    border-color: #1e293b !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2) !important;
  }
  html[data-theme="dark"] .mr-conn-header,
  [data-theme="dark"] .mr-conn-header {
    border-color: #1e293b !important;
  }
  html[data-theme="dark"] .mr-conn-header-icon,
  [data-theme="dark"] .mr-conn-header-icon {
    background: rgba(0, 168, 120, 0.15) !important;
    border-color: rgba(0, 168, 120, 0.35) !important;
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-header-icon svg,
  [data-theme="dark"] .mr-conn-header-icon svg {
    stroke: #34D399 !important;
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-title,
  [data-theme="dark"] .mr-conn-title {
    color: #ffffff !important;
  }
  html[data-theme="dark"] .mr-conn-subtitle,
  [data-theme="dark"] .mr-conn-subtitle {
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-row,
  [data-theme="dark"] .mr-conn-row {
    border-color: #172033 !important;
  }
  html[data-theme="dark"] .mr-conn-row:hover,
  [data-theme="dark"] .mr-conn-row:hover {
    background: #151e33 !important;
  }
  html[data-theme="dark"] .mr-conn-label,
  [data-theme="dark"] .mr-conn-label {
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .mr-conn-label:hover,
  [data-theme="dark"] .mr-conn-label:hover {
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-badge,
  [data-theme="dark"] .mr-conn-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-badge.has-count,
  [data-theme="dark"] .mr-conn-badge.has-count {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .mr-conn-plus,
  [data-theme="dark"] .mr-conn-plus {
    background: #111726 !important;
    border-color: #1e293b !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-plus:hover {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34D399 !important;
    border-color: #00A878 !important;
  }

  /* ================================================================
     UNIFIED RESPONSIVE DESIGN (MATCHING SHIPPING RULE DETAIL)
     ================================================================ */
  @media (max-width: 1080px) {
    .clp-header, .pl-header {
      position: sticky !important;
      top: 0 !important;
      z-index: 100 !important;
    }
    .pl-layout {
      flex-direction: column !important;
      gap: 16px !important;
    }
    .pl-main-column {
      width: 100% !important;
    }
    .pl-summary-column {
      flex: 1 1 auto !important;
      width: 100% !important;
      min-width: 0 !important;
      position: static !important;
    }
    .ls-panel {
      max-height: none !important;
    }
  }

  @media (max-width: 768px) {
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
    .clp-stepper-bar {
      display: flex !important;
      width: 100% !important;
      padding: 4px 0 12px 0 !important;
      gap: 8px !important;
      overflow: visible !important;
    }
    .clp-stepper-bar .clp-step-item,
    .clp-step-item {
      flex: 1 1 0 !important;
      width: auto !important;
      min-width: 0 !important;
      max-width: 50% !important;
      height: 38px !important;
      min-height: 38px !important;
      max-height: 38px !important;
      padding: 0 12px !important;
      gap: 7px !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-sizing: border-box !important;
    }
    .clp-stepper-bar .clp-step-item .clp-step-info,
    .clp-step-item .clp-step-info,
    .clp-step-info {
      display: flex !important;
      flex-direction: column !important;
      min-width: 0 !important;
      overflow: hidden !important;
    }
    .clp-stepper-bar .clp-step-item .clp-step-title,
    .clp-step-item .clp-step-title,
    .clp-step-title {
      display: inline-block !important;
      font-size: 12.5px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }
    .clp-step-item.active .clp-step-title {
      font-weight: 700 !important;
    }
    .clp-step-badge {
      width: 20px !important;
      height: 20px !important;
      min-width: 20px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
    .mr-conn-card {
      border-radius: 10px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .mr-conn-header {
      padding: 14px 14px 12px !important;
    }
    .mr-conn-subtitle {
      font-size: 11px !important;
      line-height: 1.4 !important;
    }
    .mr-conn-row {
      padding: 0 14px !important;
      height: 48px !important;
    }
    .mr-conn-label {
      font-size: 13px !important;
    }
    .mr-conn-badge {
      width: 26px !important;
      height: 26px !important;
      font-size: 11px !important;
    }
    .mr-conn-plus {
      width: 26px !important;
      height: 26px !important;
      font-size: 16px !important;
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
      width: 94px !important;
      min-width: 94px !important;
      height: 28px !important;
      min-height: 28px !important;
      flex-shrink: 0 !important;
    }
  }
`;

export default function SalesStageDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Core Data State
  const [stageData, setStageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Form Field State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [points, setPoints] = useState(0);
  const [isActive, setIsActive] = useState(true);

  // Connected records count
  const [opportunityCount, setOpportunityCount] = useState(0);

  // Record sidebar states
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  // Fetch Users for Record Actions
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    fetch(`${API_BASE_URL}/users`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setOwnerOptions(data);
        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
      })
      .catch(() => { });
  }, []);

  // Original Data Reference for Dirty Check
  const originalDataRef = useRef(null);

  // Live Summary Accordion State (General Details open by default)
  const [openSections, setOpenSections] = useState({
    general: true,
    system: true,
  });

  const toggleSection = (sec) => {
    setOpenSections((prev) => ({ ...prev, [sec]: !prev[sec] }));
  };

  const formatDate = (isoString) => {
    if (!isoString) return "—";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  // Fetch Sales Stage details
  const fetchSalesStageDetails = useCallback(async () => {
    if (!id || id === "new" || id === "create") return;
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/sales-stages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Sales stage not found");
      const data = await response.json();
      setStageData(data);
      setName(data.name || "");
      setDescription(data.description || "");
      setIsActive(data.is_active !== false);
      setPoints(data.points ?? 0);

      originalDataRef.current = {
        name: data.name || "",
        description: data.description || "",
        is_active: data.is_active !== false,
        points: data.points ?? 0,
      };
    } catch (err) {
      setError(err.message || "Failed to load sales stage");
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Fetch Linked Opportunities
  const fetchConnectedOpportunities = useCallback(async () => {
    if (!id) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/opportunities`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.data || []);
        const count = list.filter((item) => {
          const stageVal = item.stage || item.sales_stage || item.stage_name || "";
          const stageIdVal = item.sales_stage_id || item.stage_id;
          return (
            (stageData?.name && String(stageVal).toLowerCase() === String(stageData.name).toLowerCase()) ||
            String(stageIdVal) === String(id)
          );
        }).length;
        setOpportunityCount(count);
      }
    } catch (e) {
      console.warn("Could not fetch linked opportunities:", e);
    }
  }, [id, stageData?.name]);

  useEffect(() => {
    if (id === "new" || id === "create") {
      navigate("/sales-stages/new", { replace: true });
      return;
    }
    fetchSalesStageDetails();
  }, [id, fetchSalesStageDetails, navigate]);

  useEffect(() => {
    if (stageData) {
      fetchConnectedOpportunities();
    }
  }, [stageData, fetchConnectedOpportunities]);

  // Check if form has unsaved changes
  const checkHasChanges = useCallback(() => {
    if (!originalDataRef.current) return false;
    const orig = originalDataRef.current;
    if (name.trim() !== orig.name.trim()) return true;
    if (description.trim() !== orig.description.trim()) return true;
    if (Boolean(isActive) !== Boolean(orig.is_active)) return true;
    if (String(points) !== String(orig.points ?? 0)) return true;
    return false;
  }, [name, description, isActive, points]);

  // Save changes handler
  const handleSave = async (e) => {
    if (e) e.preventDefault();

    if (!name.trim()) {
      alert("Sales Stage Name is required.");
      return;
    }

    const hasChanges = checkHasChanges();
    if (!hasChanges) {
      alert("No changes to save");
      return;
    }

    const confirmSave = window.confirm("Save changes?");
    if (!confirmSave) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const updateData = {
        name: name.trim(),
        description: description.trim() === "" ? null : description.trim(),
        is_active: isActive,
        points: parseInt(points, 10) || 0,
      };

      const res = await fetch(`${API_BASE_URL}/sales-stages/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        const updatedData = await res.json();
        setStageData(updatedData);
        setName(updatedData.name || "");
        setDescription(updatedData.description || "");
        setIsActive(updatedData.is_active !== false);
        originalDataRef.current = {
          name: updatedData.name || "",
          description: updatedData.description || "",
          is_active: updatedData.is_active !== false,
        };
        alert("Sales Stage updated successfully!");
      } else {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || errData?.message || "Failed to update sales stage");
      }
    } catch (err) {
      setError(err.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  // Delete handler
  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete Sales Stage "${stageData?.name || id}"? This may affect linked opportunities.`)) {
      return;
    }

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/sales-stages/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        navigate("/sales-stages");
      } else {
        const errData = await res.json().catch(() => null);
        alert(`Failed to delete: ${errData?.detail || "Unknown error"}`);
      }
    } catch (err) {
      alert(`Error deleting sales stage: ${err.message}`);
    }
  };

  // View linked opportunities
  const handleViewOpportunities = () => {
    navigate("/opportunity", {
      state: {
        stage: stageData?.name,
        stageFilter: stageData?.name,
      },
    });
  };

  // Create new opportunity with this stage
  const handleCreateOpportunity = () => {
    navigate("/opportunities/new", {
      state: {
        stage: stageData?.name,
        sales_stage_id: id,
      },
    });
  };

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell">
          <div className="clp-header pl-header">
            <div className="clp-header-left pl-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate("/sales-stages")}
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>
              <h1 className="clp-title pl-title">Sales Stage</h1>
            </div>
          </div>
          <div className="pl-body" style={{ alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
            <div style={{ color: "var(--pl-text-muted)", fontSize: 13, fontWeight: 500 }}>
              Loading sales stage details...
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error && !stageData) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell">
          <div className="clp-header pl-header">
            <div className="clp-header-left pl-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate("/sales-stages")}
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>
              <h1 className="clp-title pl-title">Sales Stage</h1>
            </div>
          </div>
          <div className="pl-body">
            <div className="pl-form-container" style={{ textAlign: "center", padding: "40px" }}>
              <div style={{ color: "#ef4444", fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                {error || "Sales Stage not found."}
              </div>
              <button
                type="button"
                className="uiverse-back-btn"
                style={{ margin: "0 auto", width: "110px", paddingRight: "14px" }}
                onClick={() => navigate("/sales-stages")}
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
      <div className="pl-form-shell">
        {/* Top Header with Go Back, Title, Status Pill, and Actions */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate("/sales-stages")}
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
                {name || stageData?.name || "Sales Stage"}
              </h1>
              <div className="clp-status-pill pl-status-pill">
                <div className={`clp-status-dot ${!isActive ? 'disabled' : ''}`} />
                {isActive ? "Active" : "Inactive"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {/* 3D Compact Save Button */}
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving}
              title="Save Changes"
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
          </div>
        </div>

        {/* Form Body */}
        <div className="pl-body">
          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '8px', padding: '10px 14px', color: '#ef4444', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
              <span>⚠️ {error}</span>
              <button onClick={() => setError('')} style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
          )}

          {/* 2-Column Page Layout (Main Form + Live Summary Sidebar) */}
          <div className="pl-layout">
            {/* Main Editable Form Column */}
            <div className="pl-main-column">
              <div className="clp-section-stack">
                {/* SECTION 1: STAGE IDENTITY */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <span className="clp-section-number-badge">01</span>
                      <span className="clp-section-title">Stage Identity</span>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="pl-grid-2">
                      {/* Left Column: Stage Name */}
                      <div className="pl-col">
                        <div className="pl-field-group">
                          <label className="pl-field-label">
                            Stage Name <span className="req">*</span>
                          </label>
                          <input
                            type="text"
                            className="pl-input"
                            placeholder="e.g. Prospecting, Qualification, Negotiation"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      {/* Right Column: Active Status Checkbox */}
                      <div className="pl-col">
                        <div className="pl-checkbox-group">
                          <ToggleSwitch
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            label="Active Stage"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: DETAILS & NOTES */}
                  </div>
                </div>
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <span className="clp-section-number-badge">02</span>
                      <span className="clp-section-title">Details &amp; Notes</span>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="pl-field-group">
                      <div className="pl-field-group" style={{ marginBottom: 16 }}>
                        <label className="pl-field-label">Points (Probability)</label>
                        <input
                          type="number"
                          className="pl-input"
                          value={points}
                          onFocus={() => { if (Number(points) === 0) setPoints(""); }}
                          onChange={(e) => setPoints(e.target.value)}
                          placeholder="e.g. 10, 15, 50, -50"
                        />
                      </div>
                      <label className="pl-field-label">Description</label>
                      <textarea
                        className="pl-textarea"
                        placeholder="Describe this stage's objectives, exit criteria, or progression requirements..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                      />
                    </div>

                    {/* Divider */}
                    <div className="pl-section-divider" />

                    {/* Guidance Info Box */}
                    <div className="pl-info-box">
                      <Zap size={16} className="pl-info-icon" />
                      <div className="pl-info-content">
                        <strong>Pipeline Guidance:</strong> Sales stages track deal progression from initial lead discovery through final closing. Active stages immediately become available when creating or advancing Opportunities.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live Summary Sidebar (Matching ShippingRuleDetail) */}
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
                  <span className="ls-panel-id" title={name || stageData?.name || id}>
                    {name || stageData?.name || `Stage #${id}`}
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
                      <span className="ls-row-preview">{isActive ? 'Active' : 'Inactive'}</span>
                      <svg className={`ls-chevron${openSections.general ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.general ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v">
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: 700,
                              background: isActive ? 'rgba(0, 168, 120, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: isActive ? '#00A878' : '#ef4444',
                              textTransform: 'uppercase',
                              letterSpacing: '0.02em',
                            }}
                          >
                            <span
                              style={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                background: isActive ? '#00A878' : '#ef4444',
                              }}
                            />
                            {isActive ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Stage Name</span>
                        <span className="ls-v">{name || stageData?.name || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Stage ID</span>
                        <span className="ls-v" style={{ fontFamily: 'monospace' }}>#{id}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Linked Opportunities</span>
                        <span className="ls-v">{opportunityCount}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: System Information */}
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
                      <span className="ls-row-preview">{formatDate(stageData?.created_at)}</span>
                      <svg className={`ls-chevron${openSections.system ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.system ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Record ID</span>
                        <span className="ls-v" style={{ fontFamily: 'monospace', fontSize: 11 }}>{id}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Created Date</span>
                        <span className="ls-v">{formatDate(stageData?.created_at)}</span>
                      </div>
                      {stageData?.updated_at && (
                        <div className="ls-kv">
                          <span className="ls-k">Last Updated</span>
                          <span className="ls-v">{formatDate(stageData?.updated_at)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Record Actions in Live Summary (RecordSidebar Options) */}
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
                      doctype="sales-stages"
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