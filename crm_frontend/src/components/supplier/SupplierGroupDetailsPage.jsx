import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MoreVertical, Settings } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import RecordSidebar from "../common/RecordSidebar";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { API_BASE_URL } from "../../config";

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
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11px !important;
    font-weight: 600 !important;
    color: #1e293b;
    z-index: 10;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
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
    background: #10b981;
    flex-shrink: 0;
  }
  .clp-status-dot.not-saved {
    background: #f59e0b;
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
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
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

  /* Form Body & 2-Column Page Layout */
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

  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .clp-section-card { background: var(--pl-card-bg, #ffffff); border: 1px solid var(--pl-card-border, #e2e8f0); border-radius: 12px; box-shadow: var(--pl-card-shadow, 0 1px 3px rgba(15, 23, 42, 0.04)); overflow: visible; }
  .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--pl-card-border, #f1f5f9); }
  .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
  .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 7px; background: #eff6ff; color: #2563eb; font-size: 11.5px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
  html[data-theme="dark"] .clp-section-number-badge, [data-theme="dark"] .clp-section-number-badge { background: rgba(0, 168, 120, 0.15); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
  .clp-section-title { font-size: 14px; font-weight: 700; color: var(--pl-card-title-color, #0f172a); }
  .clp-section-body { padding: 18px 20px; }

  /* Stepper Bar Tabs */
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
    background: #111726 !important;
    border-color: #1e293b !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover {
    background: #162032 !important;
    border-color: #334155 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title {
    color: #ffffff !important;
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
    color: #cbd5e1 !important;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
  }

  /* Form Container */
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

  .pl-field-group, .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .pl-field-label, .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
  }
  .pl-field-label .req {
    color: #ef4444;
    margin-left: 2px;
  }

  .pl-input, .pl-select, .clp-input, .clp-select {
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
  .pl-input:focus, .pl-select:focus, .clp-input:focus, .clp-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  html[data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-select:focus,
  html[data-theme="dark"] .clp-input:focus,
  html[data-theme="dark"] .clp-select:focus,
  [data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .clp-input:focus,
  [data-theme="dark"] .clp-select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
    outline: none !important;
  }

  .pl-select option, .clp-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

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
  html[data-theme="dark"] .status-dropdown-trigger.open,
  [data-theme="dark"] .status-dropdown-trigger.open {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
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
  .status-dropdown-option { 
    padding: 8px 12px !important; 
    min-height: 38px;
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
    background: rgba(0, 168, 120, 0.2) !important;
    color: #00A878 !important;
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
    color: #00A878;
  }
  .status-dropdown-option-sublabel {
    font-size: 10.5px;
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

  /* Connections Tab */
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

  /* Connections Dark Mode */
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
  html[data-theme="dark"] .mr-conn-label:hover {
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-badge.has-count {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .mr-conn-plus {
    background: #1e293b !important;
    border-color: #263445 !important;
    color: #cbd5e1 !important;
  }
  html[data-theme="dark"] .mr-conn-plus:hover {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34D399 !important;
    border-color: #00A878 !important;
  }

  /* Live Summary Sidebar */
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

  /* Record Actions */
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

  /* Dark Theme Live Summary */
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

  /* Responsive Media Queries */
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header, .pl-header {
      padding: 0 16px !important;
      gap: 12px !important;
      position: sticky !important;
      top: 0 !important;
      z-index: 100 !important;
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
  }
`;

function StatusStyleDropdown({
  label,
  value,
  options = [],
  placeholder = "Select...",
  onChange,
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
                No active Parent Groups found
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
        </div>
      )}
    </div>
  );
}

function SupplierGroupDetailsPage({ groupId: propGroupId, onBack: propOnBack }) {
  const { id: routeGroupId } = useParams();
  const navigate = useNavigate();

  const groupId = propGroupId || routeGroupId;
  const onBack = propOnBack || (() => navigate("/supplier-group-list"));

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Live Summary Accordion State
  const [openSections, setOpenSections] = useState({
    general: true,
    financial: false,
    system: false,
  });

  const toggleSection = (sec) => {
    setOpenSections((prev) => ({ ...prev, [sec]: !prev[sec] }));
  };

  // Record actions states
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  // Connections count
  const [connectionsCounts, setConnectionsCounts] = useState({
    suppliers: 0,
  });

  // Dropdown dependency states for parent group
  const [groupOptionsPool, setGroupOptionsPool] = useState([]);

  // Customization & More menu states
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  // Form State
  const [editForm, setEditForm] = useState({
    supplier_group_name: "",
    parent_supplier_group: "",
    default_payment_terms: "",
    is_group: false,
    custom_fields: {},
  });
  const [initialForm, setInitialForm] = useState(null);

  const supplierGroupCustom = useDocTypeCustomization("Supplier Group", {
    form: editForm,
    setForm: setEditForm,
    custom_fields: editForm.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setEditForm((prev) => ({
        ...prev,
        custom_fields: typeof nextCustom === "function" ? nextCustom(prev.custom_fields || {}) : nextCustom,
      }));
    },
  });

  // Close More Menu on click outside
  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  // Fetch users for RecordSidebar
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

  // Fetch Details
  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/supplier-groups/${groupId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        if (response.status === 404) throw new Error("The requested supplier group record could not be found.");
        if (response.status === 403) throw new Error("Access Denied: Insufficient authorization scope.");
        throw new Error("Failed to extract supplier group properties.");
      }

      const data = await response.json();
      setGroup(data);
      const loadedForm = {
        supplier_group_name: data.supplier_group_name || "",
        parent_supplier_group: data.parent_supplier_group || "",
        default_payment_terms: data.default_payment_terms || "",
        is_group: Boolean(data.is_group),
        custom_fields: data.custom_fields || {},
      };
      setEditForm(loadedForm);
      setInitialForm(loadedForm);

      if (data?.assigned_to) setAssignedTo(data.assigned_to);
      if (data?.tags) {
        setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(",").map((t) => t.trim()).filter(Boolean));
      }
    } catch (err) {
      console.error("Failed to load supplier group:", err);
      setError(err.message || "Failed to load Supplier Group.");
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    if (groupId) {
      fetchDetails();
    } else {
      setError("No Supplier Group ID was specified.");
      setLoading(false);
    }
  }, [groupId, fetchDetails]);

  // Fetch parent group candidates for dropdown
  useEffect(() => {
    const fetchParentGroups = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const response = await fetch(`${API_BASE_URL}/supplier-groups?limit=200`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const result = await response.json();
          const dataArray = result.data || result || [];
          setGroupOptionsPool(dataArray.filter((g) => g.is_group === true && String(g.id) !== String(groupId)));
        }
      } catch (err) {
        console.error("Failed to sync structural tree node options:", err);
      }
    };

    fetchParentGroups();
  }, [groupId]);

  // Fetch Connections Count (Suppliers linked to this group)
  const fetchConnections = useCallback(async () => {
    if (!groupId && !group) return;
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const groupName = (editForm.supplier_group_name || group?.supplier_group_name || "").trim().toLowerCase();
    const gId = String(groupId || group?.id || "").trim().toLowerCase();

    try {
      const res = await fetch(`${API_BASE_URL}/suppliers?limit=1000`, { headers }).catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.data || []);
        const count = list.filter((s) => {
          const sg = String(s.supplier_group || s.supplier_group_name || "").trim().toLowerCase();
          const sgId = String(s.supplier_group_id || "").trim().toLowerCase();
          return (groupName && sg === groupName) || (gId && sgId === gId);
        }).length;
        setConnectionsCounts({ suppliers: count });
      }
    } catch (e) {
      console.error("Error fetching supplier connections:", e);
    }
  }, [groupId, group, editForm.supplier_group_name]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setEditForm((prev) => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value,
      },
    }));
  };

  const handleOpenCustomize = () => {
    try {
      const formEl = document.getElementById("supplier-group-detail-panel");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Supplier Group");
        if (layout?.sections?.length) {
          setDiscoveredSections(layout.sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  // Check for changes between current form state and initially loaded state
  const checkHasChanges = useCallback(() => {
    if (!initialForm) return false;

    if ((editForm.supplier_group_name || "").trim() !== (initialForm.supplier_group_name || "").trim()) return true;
    if ((editForm.parent_supplier_group || "").trim() !== (initialForm.parent_supplier_group || "").trim()) return true;
    if ((editForm.default_payment_terms || "").trim() !== (initialForm.default_payment_terms || "").trim()) return true;
    if (Boolean(editForm.is_group) !== Boolean(initialForm.is_group)) return true;

    // Check custom fields
    const currentCustom = editForm.custom_fields || {};
    const initCustom = initialForm.custom_fields || {};
    const allCustomKeys = Array.from(new Set([...Object.keys(currentCustom), ...Object.keys(initCustom)]));
    for (const key of allCustomKeys) {
      const v1 = currentCustom[key] ?? "";
      const v2 = initCustom[key] ?? "";
      if (String(v1).trim() !== String(v2).trim()) return true;
    }

    return false;
  }, [editForm, initialForm]);

  const handleSave = async () => {
    const hasChanges = checkHasChanges();

    if (!hasChanges) {
      alert("No changes to save.");
      return;
    }

    const confirmSave = window.confirm("save changes?");
    if (!confirmSave) {
      return;
    }

    if (!editForm.supplier_group_name.trim()) {
      alert("Supplier Group Name field is strictly mandatory.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/supplier-groups/${groupId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          supplier_group_name: editForm.supplier_group_name.trim(),
          parent_supplier_group: editForm.parent_supplier_group || null,
          default_payment_terms: editForm.default_payment_terms.trim() || null,
          is_group: editForm.is_group,
          custom_fields: editForm.custom_fields || {},
        }),
      });

      if (response.ok) {
        const updated = await response.json();
        setGroup(updated);
        setInitialForm({
          supplier_group_name: updated.supplier_group_name || "",
          parent_supplier_group: updated.parent_supplier_group || "",
          default_payment_terms: updated.default_payment_terms || "",
          is_group: Boolean(updated.is_group),
          custom_fields: updated.custom_fields || {},
        });
        alert("Supplier Group updated successfully!");
        onBack();
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.detail || "Failed to update supplier group.");
      }
    } catch (err) {
      console.error("Save error:", err);
      alert(err.message || "Network error: Could not save updates.");
    } finally {
      setSaving(false);
    }
  };

  // Connections Actions
  const handleViewSuppliers = () => {
    const nameVal = editForm.supplier_group_name || group?.supplier_group_name || "";
    navigate("/suppliers", {
      state: {
        searchTerm: nameVal,
        supplierGroup: nameVal,
        supplier_group: nameVal,
        supplierGroupId: groupId,
      },
    });
  };

  const handleCreateSupplier = () => {
    const nameVal = editForm.supplier_group_name || group?.supplier_group_name || "";
    navigate("/suppliers/new", {
      state: {
        supplier_group: nameVal,
        supplier_group_name: nameVal,
        supplier_group_id: groupId,
      },
    });
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = supplierGroupCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;

    return fields.map((cf) => (
      <div
        key={cf.fieldname}
        className="pl-field-group"
        data-fieldname={cf.fieldname}
        data-fieldtype={cf.fieldtype || "Data"}
        data-original-label={cf.label || cf.fieldname}
      >
        <DynamicCustomField
          field={cf}
          value={editForm.custom_fields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={Boolean(cf.read_only)}
          className="pl-field-group"
          labelClassName="pl-field-label"
          inputClassName="pl-input"
        />
      </div>
    ));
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

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell" style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ color: "#94a3b8" }}>Loading Supplier Group...</div>
        </div>
      </>
    );
  }

  if (error || !group) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell">
          <div className="pl-body" style={{ alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
            <div style={{ textAlign: "center", padding: "30px" }}>
              <div style={{ color: "#ef4444", fontSize: 14, fontWeight: 600, marginBottom: 16 }}>
                {error || "Supplier Group not found."}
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
      <div className="pl-form-shell" id="supplier-group-detail-panel">
        {/* Header with Go Back, Title, Status Pill, and 3D Save Button */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={onBack}
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {editForm.supplier_group_name || group.supplier_group_name || "Supplier Group"}
              </h1>
              <div className="clp-status-pill pl-status-pill">
                <div className={`clp-status-dot ${editForm.is_group ? "" : "not-saved"}`} />
                {editForm.is_group ? "Group" : "Leaf"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {/* More Actions 3-Dots Menu */}
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="pl-btn-secondary"
                style={{ padding: "0 8px", height: "27px", minHeight: "27px" }}
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                title="More options"
              >
                <MoreVertical size={14} />
              </button>
              {isMoreMenuOpen && (
                <div
                  className="status-dropdown-menu"
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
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
              onClick={handleSave}
              disabled={saving}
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
          {/* 2-Column Page Layout (Main Form + Live Summary Sidebar - matching ShippingRuleDetail) */}
          <div className="pl-layout">
            {/* Main Editable Form Column */}
            <div className="pl-main-column">
              <div className="clp-section-stack">
                {/* Basic Information Section */}
                <div className="clp-section-card" data-section="details">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <span className="clp-section-number-badge">01</span>
                      <span className="clp-section-title">
                        {supplierGroupCustom?.getSectionLabel?.("details", "Basic Information") || "Basic Information"}
                      </span>
                    </div>
                  </div>
                  <div className="clp-section-body">

                <div className="pl-grid-2">
                  {/* Left Column */}
                  <div className="pl-col">
                    {!supplierGroupCustom?.isFieldHidden?.("supplier_group_name") && (
                      <div
                        className="pl-field-group"
                        data-fieldname="supplier_group_name"
                        data-fieldtype="Data"
                        data-original-label="Supplier Group Name"
                      >
                        <label className="pl-field-label">
                          {supplierGroupCustom?.getFieldLabel?.("supplier_group_name", "Supplier Group Name") || "Supplier Group Name"}{" "}
                          {(supplierGroupCustom?.isFieldRequired?.("supplier_group_name") !== false) && <span className="req">*</span>}
                        </label>
                        <input
                          type="text"
                          className="pl-input"
                          name="supplier_group_name"
                          required={supplierGroupCustom?.isFieldRequired?.("supplier_group_name") !== false}
                          value={editForm.supplier_group_name}
                          onChange={handleInputChange}
                          placeholder="e.g., Local Raw Materials, Service Providers"
                          disabled={supplierGroupCustom?.isFieldReadOnly?.("supplier_group_name")}
                        />
                      </div>
                    )}

                    {!supplierGroupCustom?.isFieldHidden?.("parent_supplier_group") && (
                      <div
                        data-fieldname="parent_supplier_group"
                        data-fieldtype="Link"
                        data-original-label="Parent Supplier Group"
                      >
                        <StatusStyleDropdown
                          label={supplierGroupCustom?.getFieldLabel?.("parent_supplier_group", "Parent Supplier Group") || "Parent Supplier Group"}
                          required={Boolean(supplierGroupCustom?.isFieldRequired?.("parent_supplier_group"))}
                          value={editForm.parent_supplier_group}
                          placeholder="Select Parent Supplier Group (Optional)..."
                          options={groupOptionsPool.map((g) => ({
                            value: g.supplier_group_name,
                            label: g.supplier_group_name,
                            sublabel: g.id ? `Database ID: ${g.id}` : null,
                          }))}
                          onChange={(val) => setEditForm((prev) => ({ ...prev, parent_supplier_group: val || "" }))}
                          disabled={supplierGroupCustom?.isFieldReadOnly?.("parent_supplier_group")}
                        />
                      </div>
                    )}
                  </div>

                  {/* Right Column */}
                  <div className="pl-col">
                    {!supplierGroupCustom?.isFieldHidden?.("default_payment_terms") && (
                      <div
                        className="pl-field-group"
                        data-fieldname="default_payment_terms"
                        data-fieldtype="Data"
                        data-original-label="Default Payment Terms Template"
                      >
                        <label className="pl-field-label">
                          {supplierGroupCustom?.getFieldLabel?.("default_payment_terms", "Default Payment Terms Template") || "Default Payment Terms Template"}
                          {supplierGroupCustom?.isFieldRequired?.("default_payment_terms") && <span className="req">*</span>}
                        </label>
                        <input
                          type="text"
                          className="pl-input"
                          name="default_payment_terms"
                          value={editForm.default_payment_terms}
                          onChange={handleInputChange}
                          placeholder="e.g., NET-30, 50% Advance"
                          disabled={supplierGroupCustom?.isFieldReadOnly?.("default_payment_terms")}
                        />
                      </div>
                    )}

                    {!supplierGroupCustom?.isFieldHidden?.("is_group") && (
                      <div
                        className="pl-field-group"
                        data-fieldname="is_group"
                        data-fieldtype="Check"
                        data-original-label="Is Group Node Checkbox"
                      >
                        <div className="pl-checkbox-group" style={{ marginTop: "14px" }}>
                          <label className="pl-checkbox-label">
                            <input
                              type="checkbox"
                              className="pl-checkbox"
                              name="is_group"
                              id="is_group"
                              checked={editForm.is_group}
                              onChange={handleInputChange}
                              disabled={supplierGroupCustom?.isFieldReadOnly?.("is_group")}
                            />
                            <span>{supplierGroupCustom?.getFieldLabel?.("is_group", "Is Group") || "Is Group"}</span>
                          </label>
                          <span style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginLeft: "22px" }}>
                            Flag if this group acts as a structural parent node housing nested sub-groups.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Custom fields in details section */}
                {renderCustomFieldsForSection("details")}
                  </div>
                </div>

                {/* Dynamic Custom Sections */}
                {supplierGroupCustom?.getCustomSections?.()?.map((sec, sIdx) => (
                  <div key={sec.key || sec.name} className="clp-section-card" data-section={sec.key || sec.name} data-custom-section="true">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <span className="clp-section-number-badge">{String(sIdx + 2).padStart(2, "0")}</span>
                        <span className="clp-section-title">{sec.label || sec.title || sec.name}</span>
                      </div>
                    </div>
                    <div className="clp-section-body">
                    <div className="pl-grid-2">
                      {sec.fields?.map((cf) => (
                        <div
                          key={cf.fieldname}
                          className="pl-field-group"
                          data-fieldname={cf.fieldname}
                          data-fieldtype={cf.fieldtype || "Data"}
                          data-original-label={cf.label || cf.fieldname}
                        >
                          <DynamicCustomField
                            field={cf}
                            value={editForm.custom_fields?.[cf.fieldname]}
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
                ))}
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
                  <span className="ls-panel-id" title={editForm.supplier_group_name || group.supplier_group_name || group.id}>
                    {editForm.supplier_group_name || group.supplier_group_name || group.id}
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
                      <span className="ls-row-preview">{editForm.is_group ? "Group Node" : "Leaf Node"}</span>
                      <svg className={`ls-chevron${openSections.general ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.general ? " open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Node Class</span>
                        <span className="ls-v">
                          {editForm.is_group ? "Group Node" : "Leaf Node"}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Group Name</span>
                        <span className="ls-v">{editForm.supplier_group_name || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Parent Group</span>
                        <span className="ls-v">{editForm.parent_supplier_group || "None (Root)"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Linked Suppliers</span>
                        <span className="ls-v">{connectionsCounts.suppliers}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Financial Defaults */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection("financial")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: "#eff6ff" }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                          <line x1="1" y1="10" x2="23" y2="10" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Financial Defaults</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{editForm.default_payment_terms ? "Configured" : "Unconfigured"}</span>
                      <svg className={`ls-chevron${openSections.financial ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.financial ? " open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Payment Terms</span>
                        <span className="ls-v">{editForm.default_payment_terms || "Unconfigured Fallback"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 3: System Information */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection("system")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: "#eff6ff" }}>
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
                      <span className="ls-row-preview">{formatDate(group.created_at)}</span>
                      <svg className={`ls-chevron${openSections.system ? " open" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.system ? " open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Record ID</span>
                        <span className="ls-v" style={{ fontFamily: "monospace", fontSize: 11 }}>{group.id}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Created Date</span>
                        <span className="ls-v">{formatDate(group.created_at)}</span>
                      </div>
                      {group.updated_at && (
                        <div className="ls-kv">
                          <span className="ls-k">Last Updated</span>
                          <span className="ls-v">{formatDate(group.updated_at)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Record Actions with RecordSidebar */}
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
                      doctype="supplier-groups"
                      docId={groupId}
                      assignedTo={assignedTo || ""}
                      onAssignedTo={(email) => setAssignedTo(email)}
                      ownerOptions={ownerOptions}
                      tags={Array.isArray(tags) ? tags.join(", ") : (tags || "")}
                      onTagsChange={(newTags) => {
                        setTags(typeof newTags === "string" ? newTags.split(",").map((t) => t.trim()).filter(Boolean) : newTags);
                      }}
                    />
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Customize Form Modal */}
        {showCustomizeModal && (
          <CustomizeFormModal
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            onSave={() => {
              setShowCustomizeModal(false);
              supplierGroupCustom?.refetch();
              fetchDetails();
            }}
            docType="Supplier Group"
            initialSections={discoveredSections}
            defaultSections={discoveredSections}
          />
        )}
      </div>
    </>
  );
}

export default SupplierGroupDetailsPage;
