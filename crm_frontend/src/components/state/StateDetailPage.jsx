import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  Globe,
  Edit3,
  X,
  Check,
  CheckCircle2,
  Trash2,
  Layers,
  FileText,
  Clock,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  /* ================================================================
     THEME TOKENS: LIGHT THEME (DEFAULT) - BOM DETAIL REFERENCE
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
    --pl-scrollbar-thumb: #cbd5e1;
    --pl-sync-active: #16a34a;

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
    --pl-btn-secondary-bg: #151d30;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #cbd5e1;
    --pl-btn-secondary-hover-bg: #1c2744;
    --pl-back-bg: #151d30;
    --pl-back-border: #263445;
    --pl-back-label: #cbd5e1;
    --pl-scrollbar-thumb: #334155;
    --pl-sync-active: #34d399;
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
    gap: 16px !important;
    min-width: 0 !important;
    flex: 1 1 auto !important;
  }

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  /* Back Button (Matching ShippingRuleDetail) */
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
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-status-pill.status-submitted,
  [data-theme="dark"] .clp-status-pill.status-submitted,
  html[data-theme="dark"] .pl-status-pill.status-submitted,
  [data-theme="dark"] .pl-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.15) !important;
    border-color: rgba(16, 185, 129, 0.3) !important;
    color: #34d399 !important;
  }
  html[data-theme="dark"] .clp-status-pill.status-submitted .clp-status-dot,
  [data-theme="dark"] .clp-status-pill.status-submitted .clp-status-dot,
  html[data-theme="dark"] .pl-status-pill.status-submitted .pl-status-dot,
  [data-theme="dark"] .pl-status-pill.status-submitted .pl-status-dot {
    background: #34d399 !important;
  }

  .pl-tag-pill {
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 6px;
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
    font-weight: 600;
    flex-shrink: 0;
  }
  html[data-theme="dark"] .pl-tag-pill,
  [data-theme="dark"] .pl-tag-pill {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    margin-left: auto !important;
  }

  /* Red Cancel / Delete Button */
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

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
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
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-outer {
    box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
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
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important;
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
  .clp-step-item:hover,
  .clp-step-item:active,
  .clp-step-item:focus {
    transform: none !important;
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
    border: 1px solid #334155;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    border-color: #00A878 !important;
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
    display: flex;
    flex-direction: column;
    gap: 16px;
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

  /* ================================================================
     BOM DETAIL EXACT FORM CONTAINER, SECTION TITLE & INPUTS
     ================================================================ */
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
    font-family: 'DM Sans', sans-serif;
    margin-bottom: 14px;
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

  .pl-input {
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
  .pl-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
  html[data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-input:focus {
    border-color: #00A878;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.2);
  }
  .pl-input-status {
    font-weight: 600 !important;
    color: #16a34a !important;
  }
  html[data-theme="dark"] .pl-input-status,
  [data-theme="dark"] .pl-input-status {
    color: #34d399 !important;
  }

  .pl-audit-box {
    padding: 16px;
    background: var(--pl-bg, #f8fafc);
    border: 1px solid var(--pl-card-border, #e2e8f0);
    border-radius: 8px;
  }
  html[data-theme="dark"] .pl-audit-box,
  [data-theme="dark"] .pl-audit-box {
    background: #0b0e17;
    border-color: #1e293b;
  }
  .pl-input:disabled, .pl-input[readonly] {
    background: #f8fafc;
    color: #475569;
    cursor: default;
    border-color: #e2e8f0;
  }
  html[data-theme="dark"] .pl-input:disabled,
  html[data-theme="dark"] .pl-input[readonly],
  [data-theme="dark"] .pl-input:disabled,
  [data-theme="dark"] .pl-input[readonly] {
    background: #0b0e17;
    color: #cbd5e1;
    border-color: #1e293b;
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

  /* Dark mode overrides for Record Actions */
  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { border-color: #1E293B; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-root, [data-theme="dark"] .ls-record-body .record-sidebar-root { background: transparent !important; border: none !important; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row, [data-theme="dark"] .ls-record-body .record-sidebar-row { border-color: #1E293B !important; }

  .spinner-premium {
    width: 32px;
    height: 32px;
    border: 3px solid #e2e8f0;
    border-top-color: #2563eb;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Responsive Queries (Exact ShippingRuleDetail Match) */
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
    /* Navbar Alignment & Visibility on Mobile */
    .navbar {
      width: 100% !important;
      max-width: 100vw !important;
      padding: 6px 12px !important;
      box-sizing: border-box !important;
      overflow-x: hidden !important;
    }
    .navbar-container {
      width: 100% !important;
      max-width: 100% !important;
      gap: 8px !important;
      box-sizing: border-box !important;
    }
    .navbar-right {
      gap: 6px !important;
      flex-shrink: 0 !important;
    }
    .crm-layout-root, .crm-layout-content {
      width: 100% !important;
      max-width: 100vw !important;
      overflow-x: hidden !important;
    }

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
    .pl-summary-column {
      flex: 1 1 auto !important;
      width: 100% !important;
      min-width: 0 !important;
      position: static !important;
    }
    .ls-panel {
      max-height: none !important;
      width: 100% !important;
      box-sizing: border-box !important;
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
    .uiverse-back-btn .btn-label {
      font-size: 11px !important;
      white-space: nowrap !important;
    }
    .clp-header-actions, .pl-header-actions {
      width: auto !important;
      flex-shrink: 0 !important;
    }
    .clp-stepper-bar {
      display: flex !important;
      width: 100% !important;
      gap: 6px !important;
      padding: 2px 0 10px 0 !important;
      overflow: visible !important;
    }
    .clp-stepper-bar .clp-step-item,
    .clp-step-item {
      flex: 1 1 0 !important;
      width: auto !important;
      min-width: 0 !important;
      max-width: 50% !important;
      height: 36px !important;
      min-height: 36px !important;
      max-height: 36px !important;
      padding: 0 8px !important;
      gap: 6px !important;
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
      font-size: 12px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }
    .clp-step-item.active .clp-step-title {
      font-weight: 700 !important;
    }
  }
`;

const TABS = [
  { id: "Details", badge: "01", label: "Details" },
  { id: "Connections", badge: "02", label: "Connections" },
];

export default function StateDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Details");
  const [openSections, setOpenSections] = useState({
    overview: true,
    hierarchy: false,
  });

  const [stateData, setStateData] = useState(null);
  const [countryName, setCountryName] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editName, setEditName] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/api/users`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setOwnerOptions(data);
        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    fetchStateDetails();
  }, [id]);

  const fetchStateDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const stateRes = await fetch(`${API_BASE_URL}/states/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!stateRes.ok) throw new Error("Jurisdiction not found");
      const data = await stateRes.json();
      setStateData(data);
      setEditName(data.state_name);
      if (data?.assigned_to) setAssignedTo(data.assigned_to);
      if (data?.tags) {
        setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(",").map((t) => t.trim()).filter(Boolean));
      }

      if (data.country_id) {
        const countryRes = await fetch(`${API_BASE_URL}/countries`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (countryRes.ok) {
          const countries = await countryRes.json();
          const country = countries.find((c) => c.id === data.country_id);
          setCountryName(country ? country.country_name : "Unknown Global Region");
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const hasChanges = () => {
    if (!stateData) return false;
    return editName.trim() !== (stateData.state_name || "").trim();
  };

  const askConfirmation = (message, title = "Save Changes") => {
    return new Promise((resolve) => {
      if (typeof window !== "undefined" && typeof window.crmConfirm === "function") {
        window.crmConfirm(message, {
          title,
          doctype: "State",
          isDestructive: false,
        }).then(resolve).catch(() => resolve(false));
      } else if (typeof window !== "undefined") {
        const res = window.confirm(message);
        resolve(res);
      } else {
        resolve(false);
      }
    });
  };

  const handleSave = async () => {
    const changesExist = hasChanges();

    if (changesExist) {
      const confirmSave = await askConfirmation("Save changes?", "Save Changes");
      if (!confirmSave) {
        return;
      }

      if (!editName.trim()) {
        if (typeof window !== "undefined" && typeof window.alert === "function") {
          window.alert("State Name is required.");
        }
        return;
      }

      const cleanedName = editName.trim();
      const token = localStorage.getItem("access_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      // Frontend duplicate check for selected country (case-insensitive & trimmed)
      if (countryName) {
        try {
          const checkRes = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(countryName)}`, { headers });
          if (checkRes.ok) {
            const existingStates = await checkRes.json();
            const normalizedNew = cleanedName.toLowerCase();
            const isDuplicate = Array.isArray(existingStates) && existingStates.some((s) => {
              const sName = (s.state_name || "").trim().toLowerCase();
              return sName === normalizedNew && String(s.id) !== String(id);
            });

            if (isDuplicate) {
              const msg = "This state already exists for the selected country.";
              setError(msg);
              if (typeof window !== "undefined" && typeof window.alert === "function") {
                window.alert(msg);
              }
              return;
            }
          }
        } catch (e) {
          console.warn("Could not check duplicate states on frontend:", e);
        }
      }

      setSaving(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE_URL}/states/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            state_name: cleanedName,
            country_id: stateData.country_id,
          }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          throw new Error(errData?.detail || errData?.message || "Failed to save jurisdiction");
        }
        setStateData({ ...stateData, state_name: cleanedName });
        navigate("/states");
      } catch (err) {
        const errorMsg = err.message || "Failed to save jurisdiction";
        setError(errorMsg);
        if (typeof window !== "undefined" && typeof window.alert === "function") {
          window.alert(errorMsg);
        }
      } finally {
        setSaving(false);
      }
    } else {
      const confirmed = await askConfirmation("No changes to save", "Notice");
      if (confirmed) {
        navigate("/states");
      }
    }
  };

  const toggleSidebarSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "calc(100vh - 72px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--pl-bg, #f8fafc)",
        }}
      >
        <div className="spinner-premium"></div>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Header matching ShippingRuleDetail */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate("/states")}
                title="Go Back"
              >
                <div className="green-box">
                  <svg
                    className="back-arrow-icon"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {stateData?.state_name || "State Details"}
              </h1>
              <div className="clp-status-pill pl-status-pill">
                <div className="clp-status-dot" />
                Operational
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="button"
              className="primary-btn-3d"
              onClick={handleSave}
              disabled={saving}
              title="Save"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <CheckCircle2 size={12} />
                    {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="pl-body">
          {/* 2-Column Workspace Layout */}
          <div className="pl-layout">
            {/* Main Form Column */}
            <div className="pl-main-column">
              {/* Stepper Bar matching ShippingRuleDetail */}
              <div className="clp-stepper-bar">
                <div
                  className={`clp-step-item ${activeTab === "Details" ? "active" : ""}`}
                  onClick={() => setActiveTab("Details")}
                  role="tab"
                  aria-selected={activeTab === "Details"}
                >
                  <div className="clp-step-badge">01</div>
                  <div className="clp-step-info">
                    <span className="clp-step-title">Details</span>
                  </div>
                </div>
                <div
                  className={`clp-step-item ${activeTab === "Connections" ? "active" : ""}`}
                  onClick={() => setActiveTab("Connections")}
                  role="tab"
                  aria-selected={activeTab === "Connections"}
                >
                  <div className="clp-step-badge">02</div>
                  <div className="clp-step-info">
                    <span className="clp-step-title">Connections</span>
                  </div>
                </div>
              </div>

              {/* TAB 1: DETAILS */}
              {(activeTab === "Details" || activeTab === "Jurisdiction Details") && (
                <div className="pl-form-container">
                  <div className="clp-section-header">
                    <span className="clp-section-number-badge">01</span>
                    <h3 className="clp-section-title">Jurisdiction Identity</h3>
                  </div>
                  <div className="clp-section-body">
                  {error && (
                    <div className="pl-banner-error" style={{ marginBottom: "16px" }}>
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Row 1: Official Jurisdiction Name */}
                  <div className="pl-field-group" style={{ marginBottom: "16px" }}>
                    <label className="pl-field-label">
                      Official Jurisdiction Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      value={editName}
                      onChange={(e) => {
                        setEditName(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="e.g. California, Karnataka, Bavaria"
                    />
                  </div>

                  {/* Row 2: Sovereign State & Status */}
                  <div className="pl-grid-2">
                    <div className="pl-col">
                      <div className="pl-field-group">
                        <label className="pl-field-label">Sovereign State</label>
                        <input
                          type="text"
                          className="pl-input"
                          value={countryName || "—"}
                          readOnly
                        />
                      </div>
                    </div>

                    <div className="pl-col">
                      <div className="pl-field-group">
                        <label className="pl-field-label">Status</label>
                        <input
                          type="text"
                          className="pl-input pl-input-status"
                          value="OPERATIONAL"
                          readOnly
                        />
                      </div>
                    </div>
                  </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CONNECTIONS */}
              {(activeTab === "Connections" || activeTab === "Administrative Log") && (
                <div className="pl-form-container">
                  <div className="clp-section-header">
                    <span className="clp-section-number-badge">01</span>
                    <h3 className="clp-section-title">Administrative &amp; Connections Log</h3>
                  </div>
                  <div className="clp-section-body">
                  <div className="pl-audit-box">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "6px",
                      }}
                    >
                      <span style={{ fontWeight: 600, fontSize: "12px", color: "var(--pl-text, #0f172a)" }}>
                        System Synchronizer
                      </span>
                      <span
                        style={{
                          fontSize: "11px",
                          color: "var(--pl-text-muted, #94a3b8)",
                        }}
                      >
                        Session Active
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: "11.5px",
                        color: "var(--pl-text-muted, #64748b)",
                        margin: 0,
                        lineHeight: "1.5",
                      }}
                    >
                      Jurisdiction verified in regional directory. Sovereign parent binding is active
                      and identity mapping synchronized.
                    </p>
                  </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Live Summary Sidebar (Accordion Style matching BOMDetail) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon">
                      <FileText size={13} />
                    </div>
                    <span className="ls-panel-heading">LIVE SUMMARY</span>
                  </div>
                  <span
                    className="ls-panel-id"
                    style={{
                      fontFamily: "inherit",
                      fontWeight: 600,
                      maxWidth: "140px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={stateData?.state_name || ""}
                  >
                    {stateData?.state_name || ""}
                  </span>
                </div>

                {/* Accordion 1: General Details */}
                <div className="ls-section">
                  <div
                    className="ls-row"
                    onClick={() => toggleSidebarSection("overview")}
                  >
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <Clock size={12} />
                      </div>
                      <span className="ls-row-label">General Details</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">OPERATIONAL</span>
                      <svg
                        className={`ls-chevron ${openSections.overview ? "open" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>

                  <div className={`ls-body ${openSections.overview ? "open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span
                          className="pl-status-pill status-submitted"
                          style={{ fontSize: "8.5px", padding: "1px 6px" }}
                        >
                          OPERATIONAL
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Jurisdiction</span>
                        <span className="ls-v">{stateData?.state_name || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Parent Country</span>
                        <span className="ls-v">{countryName || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Region ID</span>
                        <span className="ls-v">#{stateData?.id || id}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Hierarchy & Classification */}
                <div className="ls-section">
                  <div
                    className="ls-row"
                    onClick={() => toggleSidebarSection("hierarchy")}
                  >
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <Layers size={12} />
                      </div>
                      <span className="ls-row-label">Governance &amp; Hierarchy</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">Tier 1</span>
                      <svg
                        className={`ls-chevron ${openSections.hierarchy ? "open" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>

                  <div className={`ls-body ${openSections.hierarchy ? "open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Country ID</span>
                        <span className="ls-v">#{stateData?.country_id || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Division Level</span>
                        <span className="ls-v">Subnational</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Entity Type</span>
                        <span className="ls-v">State / Province</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Sync Status</span>
                        <span className="ls-v" style={{ color: "var(--pl-sync-active, #16a34a)", fontWeight: 700 }}>
                          Active
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Record Actions (Matching BOMDetail Exactly) */}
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
                      doctype="states"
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
