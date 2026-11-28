import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { getIncoterm, updateIncoterm, deleteIncoterm } from "../../services/incotermService";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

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
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f1f5f9;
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
    --pl-btn-secondary-bg: #151d30;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #cbd5e1;
    --pl-btn-secondary-hover-bg: #1c2744;
    --pl-scrollbar-thumb: #334155;
  }

  /* Header (Matching ShippingRuleDetail Exactly) */
  .clp-header {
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
  [data-theme="dark"] .clp-header {
    background: #0D141D;
    border-color: #263445;
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Uiverse animated back button */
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
  .uiverse-back-btn .back-arrow-box,
  .uiverse-back-btn .green-box {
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
  .uiverse-back-btn:hover .back-arrow-box,
  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    color: #ffffff;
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
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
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

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title {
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
  [data-theme="dark"] .clp-title {
    color: #ffffff;
  }

  .clp-status-pill {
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
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: #131827;
    border: 1px solid #263044;
    border-radius: 6px;
    color: #94a3b8;
    cursor: pointer;
    transition: all 0.2s;
  }
  .icon-btn:hover {
    background: #1e293b;
    color: #ffffff;
    border-color: #3b4d6e;
  }
  html[data-theme="light"] .icon-btn,
  [data-theme="light"] .icon-btn {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #64748b;
  }
  html[data-theme="light"] .icon-btn:hover,
  [data-theme="light"] .icon-btn:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #94a3b8;
  }

  .danger-icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: #131827;
    border: 1px solid #263044;
    border-radius: 6px;
    color: #ef4444;
    cursor: pointer;
    transition: all 0.2s;
  }
  .danger-icon-btn:hover {
    background: rgba(239, 68, 68, 0.15);
    border-color: #ef4444;
    color: #f87171;
  }
  html[data-theme="light"] .danger-icon-btn,
  [data-theme="light"] .danger-icon-btn {
    background: #ffffff;
    border-color: #fca5a5;
    color: #ef4444;
  }
  html[data-theme="light"] .danger-icon-btn:hover,
  [data-theme="light"] .danger-icon-btn:hover {
    background: #fef2f2;
    border-color: #ef4444;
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

  /* Form Body & Main Layout */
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

  /* 2-Column Page Layout (Main Column + Live Summary Sidebar) */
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

  /* ================================================================
     STEPPER BAR TABS (2 Tabs: 01 Details & 02 Connections)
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
    transition: all 0.2s ease;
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
  [data-theme="dark"] .clp-step-title {
    color: #cbd5e1 !important;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700;
  }

  /* Form Container */
  .pl-form-container {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 24px 28px;
    box-shadow: var(--pl-card-shadow);
  }

  .clp-section-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    overflow: visible;
  }

  .clp-section-header {
    padding: 12px 22px;
    border-bottom: 1px solid var(--pl-card-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--pl-card-bg);
    border-radius: 11px 11px 0 0;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
  }

  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15);
    color: #34d399;
    border-color: rgba(0, 168, 120, 0.3);
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-body {
    padding: 20px 24px;
  }

  @media (max-width: 768px) {
    .clp-section-header { padding: 10px 14px; }
    .clp-section-body { padding: 14px; }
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
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  .pl-textarea {
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 10px 12px;
    color: var(--pl-input-text);
    font-size: 12.5px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
    line-height: 1.5;
  }
  .pl-textarea:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 12px;
    font-family: 'DM Sans', sans-serif;
  }

  /* ================================================================
     CONNECTIONS CARDS & GRID (Original Stacked Card Structure)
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
  .mr-conn-label.disabled {
    color: #94a3b8 !important;
    cursor: default !important;
  }
  .mr-conn-label:not(.disabled):hover {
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
  .mr-conn-badge.disabled {
    cursor: default !important;
    background: #f1f5f9 !important;
    color: #cbd5e1 !important;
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
  .mr-conn-plus:disabled {
    cursor: not-allowed;
    background: #f8fafc;
    color: #cbd5e1;
    border-color: #e2e8f0;
  }
  .mr-conn-plus:not(:disabled):hover {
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
  html[data-theme="dark"] .mr-conn-label:not(.disabled):hover,
  [data-theme="dark"] .mr-conn-label:not(.disabled):hover {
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
    background: #151d30 !important;
    border-color: #263445 !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-plus:not(:disabled):hover,
  [data-theme="dark"] .mr-conn-plus:not(:disabled):hover {
    background: rgba(0, 168, 120, 0.2) !important;
    color: #34D399 !important;
    border-color: #00A878 !important;
  }

  /* ================================================================
     LIVE SUMMARY ACCORDION SIDEBAR (Exact Match with ShippingRuleDetail)
     ================================================================ */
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
    font-family: 'JetBrains Mono', monospace;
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
    max-width: 90px;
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

  .ls-record-wrap {
    border-top: 1px solid #f1f5f9;
    padding: 12px 14px 16px;
    background: #ffffff;
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 8px;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-action-btn {
    width: 100%;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    color: #334155;
    cursor: pointer;
    transition: all 0.2s;
  }
  .ls-action-btn:hover {
    background: #f1f5f9;
    border-color: #94a3b8;
    color: #0f172a;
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

  /* Live Summary in Dark Mode */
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
  html[data-theme="dark"] .ls-action-btn {
    background: #151d30;
    border-color: #263445;
    color: #cbd5e1;
  }
  html[data-theme="dark"] .ls-action-btn:hover {
    background: #1c2744;
    color: #ffffff;
    border-color: #3b82f6;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row,
  [data-theme="dark"] .ls-record-body .record-sidebar-row {
    border-color: #1e293b !important;
  }
  html[data-theme="dark"] .ls-record-body span,
  [data-theme="dark"] .ls-record-body span {
    color: #cbd5e1;
  }
  html[data-theme="dark"] .ls-record-body svg,
  [data-theme="dark"] .ls-record-body svg {
    stroke: #94a3b8;
  }
  html[data-theme="dark"] .ls-record-body button,
  [data-theme="dark"] .ls-record-body button {
    background: #1e293b;
    color: #cbd5e1;
  }
`;

const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return String(dateStr);
        return d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return String(dateStr);
    }
};

const IncotermDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [incoterm, setIncoterm] = useState(null);
    const incotermRef = useRef(incoterm);
    useEffect(() => {
        incotermRef.current = incoterm;
    }, [incoterm]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Active tab: 'details' | 'connections'
    const [activeTab, setActiveTab] = useState("details");

    // Record sidebar states
    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);

    // Fetch Users for Record Actions
    useEffect(() => {
        const token = localStorage.getItem("access_token");
        fetch(`${API_BASE_URL}/users`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setOwnerOptions(data);
                else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
            })
            .catch(() => { });
    }, []);

    // Connections Counts State (Real Persisted Counts)
    const [connectionsCounts, setConnectionsCounts] = useState({
        quotation: 0,
        salesOrder: 0,
        rfq: 0,
        supplierQuotation: 0,
        purchaseOrder: 0,
        deliveryNote: 0,
        purchaseReceipt: 0,
        shipment: 0,
        salesInvoice: 0,
        purchaseInvoice: 0,
    });

    // Editable form state
    const [formData, setFormData] = useState({
        code: "",
        title: "",
        description: "",
    });

    // Live Summary Accordion State
    const [openSections, setOpenSections] = useState({
        general: true,
        system: false,
    });

    const toggleSection = (section) => {
        setOpenSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    // Calculate real persisted connections count scoped strictly to current Incoterm
    const fetchConnections = useCallback(async (overrideCode, overrideId, overrideTitle) => {
        const curId = overrideId || id || incotermRef.current?.id;
        if (!curId) return;

        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            ...(token && { Authorization: `Bearer ${token}` })
        };

        const targetCode = String(overrideCode || incotermRef.current?.code || "").trim().toLowerCase();
        const targetId = String(curId).trim().toLowerCase();
        const targetTitle = String(overrideTitle || incotermRef.current?.title || "").trim().toLowerCase();

        // If neither code nor ID nor title is known, don't attempt matching
        if (!targetCode && !targetId && !targetTitle) return;

        const matchesIncoterm = (val) => {
            if (!val) return false;
            if (typeof val === "object") {
                const vCode = String(val.code || val.incoterm_code || val.name || "").trim().toLowerCase();
                const vId = String(val.id || val.incoterm_id || "").trim().toLowerCase();
                const vTitle = String(val.title || "").trim().toLowerCase();
                return (targetCode && (vCode === targetCode || vCode.startsWith(targetCode))) ||
                    (targetId && (vId === targetId || vCode === targetId)) ||
                    (targetTitle && (vTitle === targetTitle || vTitle.includes(targetTitle)));
            }
            const clean = String(val).trim().toLowerCase();
            if (!clean) return false;
            if (targetCode && (clean === targetCode || clean.startsWith(targetCode + " ") || clean.startsWith(targetCode + "-") || clean.includes(`(${targetCode})`))) {
                return true;
            }
            if (targetId && (clean === targetId || clean === `incoterm-${targetId}`)) {
                return true;
            }
            if (targetTitle && (clean === targetTitle || clean.includes(targetTitle))) {
                return true;
            }
            return false;
        };

        let qCount = 0;
        let sqCount = 0;
        let poCount = 0;
        let prCount = 0;
        let siCount = 0;
        let piCount = 0;
        let soCount = 0;
        let dnCount = 0;

        const linkedQuotationIds = new Set();
        const linkedQuotationSeries = new Set();
        const linkedPoIds = new Set();
        const linkedPoSeries = new Set();
        const linkedSoIds = new Set();
        const linkedSoSeries = new Set();

        // 1. Quotations (backend supported: quotations.incoterm)
        try {
            const res = await fetch(`${API_BASE_URL}/quotations/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                const matched = list.filter(item => matchesIncoterm(item.incoterm));
                qCount = matched.length;
                matched.forEach(item => {
                    if (item.id) linkedQuotationIds.add(Number(item.id));
                    if (item.series) linkedQuotationSeries.add(String(item.series).trim().toLowerCase());
                });
            }
        } catch (e) {
            console.error("Error fetching quotations connections:", e);
        }

        // 2. Supplier Quotations (backend supported: supplier_quotations.incoterm)
        try {
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                sqCount = list.filter(item => matchesIncoterm(item.incoterm)).length;
            }
        } catch (e) {
            console.error("Error fetching supplier quotations connections:", e);
        }

        // 3. Purchase Orders (backend supported: purchase_orders.incoterm)
        try {
            const res = await fetch(`${API_BASE_URL}/purchase-orders/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                const matched = list.filter(item => matchesIncoterm(item.incoterm));
                poCount = matched.length;
                matched.forEach(item => {
                    if (item.id) linkedPoIds.add(String(item.id));
                    if (item.series) linkedPoSeries.add(String(item.series).trim().toLowerCase());
                });
            }
        } catch (e) {
            console.error("Error fetching purchase orders connections:", e);
        }

        // 4. Purchase Receipts (backend supported: purchase_receipts.incoterm & linked PO)
        try {
            const res = await fetch(`${API_BASE_URL}/purchase-receipts/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                prCount = list.filter(item => {
                    if (matchesIncoterm(item.incoterm)) return true;
                    if (item.purchase_order) {
                        const poStr = String(item.purchase_order).trim().toLowerCase();
                        if (linkedPoIds.has(String(item.purchase_order)) || linkedPoSeries.has(poStr)) return true;
                    }
                    return false;
                }).length;
            }
        } catch (e) {
            console.error("Error fetching purchase receipts connections:", e);
        }

        // 5. Sales Invoices (backend supported: sales_invoices.incoterm)
        try {
            const res = await fetch(`${API_BASE_URL}/sales-invoices/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                siCount = list.filter(item => matchesIncoterm(item.incoterm)).length;
            }
        } catch (e) {
            console.error("Error fetching sales invoices connections:", e);
        }

        // 6. Purchase Invoices (backend supported: purchase_invoices.incoterm & linked PO)
        try {
            const res = await fetch(`${API_BASE_URL}/purchase-invoices/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                piCount = list.filter(item => {
                    if (matchesIncoterm(item.incoterm)) return true;
                    if (item.purchase_order) {
                        const poStr = String(item.purchase_order).trim().toLowerCase();
                        if (linkedPoIds.has(String(item.purchase_order)) || linkedPoSeries.has(poStr)) return true;
                    }
                    return false;
                }).length;
            }
        } catch (e) {
            console.error("Error fetching purchase invoices connections:", e);
        }

        // 7. Sales Orders (checks incoterm, delivery_terms, tags, or linked Quotation)
        try {
            const res = await fetch(`${API_BASE_URL}/sales-orders/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                const matched = list.filter(item => {
                    if (matchesIncoterm(item.incoterm)) return true;
                    if (matchesIncoterm(item.delivery_terms)) return true;
                    if (matchesIncoterm(item.tags)) return true;
                    if (item.quotation_id && (linkedQuotationIds.has(Number(item.quotation_id)) || linkedQuotationSeries.has(String(item.quotation_id).toLowerCase()))) return true;
                    return false;
                });
                soCount = matched.length;
                matched.forEach(item => {
                    if (item.id) linkedSoIds.add(String(item.id));
                    if (item.series) linkedSoSeries.add(String(item.series).trim().toLowerCase());
                });
            }
        } catch (e) {
            console.error("Error fetching sales orders connections:", e);
        }

        // 8. Delivery Notes (checks incoterm, delivery_terms, tags, or linked Sales Order)
        try {
            const res = await fetch(`${API_BASE_URL}/delivery-notes/`, { headers });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                dnCount = list.filter(item => {
                    if (matchesIncoterm(item.incoterm)) return true;
                    if (matchesIncoterm(item.delivery_terms)) return true;
                    if (matchesIncoterm(item.tags)) return true;
                    if (item.sales_order) {
                        const soStr = String(item.sales_order).trim().toLowerCase();
                        if (linkedSoIds.has(String(item.sales_order)) || linkedSoSeries.has(soStr)) return true;
                    }
                    return false;
                }).length;
            }
        } catch (e) {
            console.error("Error fetching delivery notes connections:", e);
        }

        setConnectionsCounts({
            quotation: qCount,
            salesOrder: soCount,
            rfq: 0,
            supplierQuotation: sqCount,
            purchaseOrder: poCount,
            deliveryNote: dnCount,
            purchaseReceipt: prCount,
            shipment: 0,
            salesInvoice: siCount,
            purchaseInvoice: piCount,
        });
    }, [id]);

    const fetchDetail = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getIncoterm(id);
            setIncoterm(data);
            incotermRef.current = data;
            setFormData({
                code: data.code || "",
                title: data.title || "",
                description: data.description || "",
            });
            // Immediately calculate counts with the fresh Incoterm record
            fetchConnections(data.code, data.id, data.title);
        } catch (err) {
            console.error("Failed to load Incoterm:", err);
            alert(`Error: ${err.message || "Failed to load Incoterm details."}`);
            navigate("/incoterms");
        } finally {
            setLoading(false);
        }
    }, [id, navigate, fetchConnections]);

    // Initial load and auto-refresh when returning to this page via React Router back/forward
    useEffect(() => {
        fetchDetail();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, location.key]);

    // Re-fetch connections when active tab changes to connections
    useEffect(() => {
        if (activeTab === "connections" && (id || incoterm?.id)) {
            fetchConnections();
        }
    }, [activeTab, id, incoterm?.id, fetchConnections]);

    // Live background polling (every 4s) when on Connections tab to catch newly saved records automatically
    useEffect(() => {
        if (activeTab !== "connections" || (!id && !incoterm?.id)) return;
        const interval = setInterval(() => {
            fetchConnections();
        }, 4000);
        return () => clearInterval(interval);
    }, [activeTab, id, incoterm?.id, fetchConnections]);

    // Auto-refresh when user switches back to this browser tab or window
    useEffect(() => {
        const handleActivity = () => {
            if (id || incoterm?.id) {
                fetchConnections();
            }
        };
        window.addEventListener("focus", handleActivity);
        document.addEventListener("visibilitychange", handleActivity);
        return () => {
            window.removeEventListener("focus", handleActivity);
            document.removeEventListener("visibilitychange", handleActivity);
        };
    }, [id, incoterm?.id, fetchConnections]);

    const handleFieldChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSave = async () => {
        const currentCode = (formData.code || "").trim();
        const currentTitle = (formData.title || "").trim();
        const currentDescription = (formData.description || "").trim();

        const initialCode = (incoterm?.code || "").trim();
        const initialTitle = (incoterm?.title || "").trim();
        const initialDescription = (incoterm?.description || "").trim();

        const hasChanges =
            currentCode !== initialCode ||
            currentTitle !== initialTitle ||
            currentDescription !== initialDescription;

        if (!hasChanges) {
            alert("No changes to save.");
            navigate("/incoterms");
            return;
        }

        if (!currentCode) {
            alert("Please enter Incoterm Code.");
            return;
        }

        if (!currentTitle) {
            alert("Please enter Incoterm Title.");
            return;
        }

        const confirmed = window.confirm("Are you sure want to save changes?");
        if (!confirmed) {
            return;
        }

        setSaving(true);
        try {
            const payload = {
                code: currentCode.toUpperCase(),
                title: currentTitle,
                description: currentDescription,
            };

            await updateIncoterm(id, payload);
            navigate("/incoterms");
        } catch (err) {
            console.error("Failed to update incoterm:", err);
            alert(`Error: ${err.message || "Failed to update Incoterm."}`);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete Incoterm "${incoterm?.code || id}"?`)) {
            return;
        }

        setDeleting(true);
        try {
            await deleteIncoterm(id);
            alert("Incoterm deleted successfully.");
            navigate("/incoterms");
        } catch (err) {
            console.error("Failed to delete incoterm:", err);
            alert(`Error: ${err.message || "Failed to delete Incoterm."}`);
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="pl-form-shell">
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: 14 }}>
                    <div style={{
                        width: 32,
                        height: 32,
                        border: '3px solid #263445',
                        borderTopColor: '#3b82f6',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite'
                    }} />
                    <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>Loading Incoterm #{id}...</span>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
            </div>
        );
    }

    if (!incoterm) {
        return null;
    }

    const formattedId = String(incoterm.id).padStart(2, "0");

    return (
        <div className="pl-form-shell">
            <style dangerouslySetInnerHTML={{ __html: css }} />

            {/* Header matching ShippingRuleDetail */}
            <div className="clp-header">
                <div className="clp-header-left">
                    <button
                        type="button"
                        className="uiverse-back-btn"
                        onClick={() => navigate("/incoterms")}
                        title="Back to Incoterms"
                    >
                        <div className="back-arrow-box">
                            <svg className="back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                        </div>
                        <span className="btn-label">Go Back</span>
                    </button>

                    <div className="clp-title-row">
                        <h1 className="clp-title">
                            {formData.code || incoterm.code} — {formData.title || incoterm.title}
                        </h1>
                        <span className="clp-status-pill">
                            <span className="clp-status-dot" />
                            ACTIVE
                        </span>
                    </div>
                </div>

                <div className="clp-header-actions">
                    {/* Signature 3D Save Button */}
                    <button
                        type="button"
                        className="primary-btn-3d clp-save-btn-compact"
                        onClick={handleSave}
                        disabled={saving}
                    >
                        <div className="button-outer">
                            <div className="button-inner">
                                <span>
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                                        <polyline points="17 21 17 13 7 13 7 21" />
                                        <polyline points="7 3 7 8 15 8" />
                                    </svg>
                                    {saving ? "Saving..." : "Save"}
                                </span>
                            </div>
                        </div>
                    </button>
                </div>
            </div>

            {/* Main Page Body */}
            <div className="pl-body">
                <div className="pl-layout">
                    {/* Left Column: Tabs & Main Content */}
                    <div className="pl-main-column">
                        {/* 2 Tabs matching ShippingRuleDetail: 01 Details & 02 Connections */}
                        <div className="clp-stepper-bar" role="tablist">
                            <div
                                className={`clp-step-item ${activeTab === 'details' ? 'active' : ''}`}
                                onClick={() => setActiveTab('details')}
                                role="tab"
                                aria-selected={activeTab === 'details'}
                            >
                                <div className="clp-step-badge">01</div>
                                <div className="clp-step-info">
                                    <span className="clp-step-title">Details</span>
                                </div>
                            </div>

                            <div
                                className={`clp-step-item ${activeTab === 'connections' ? 'active' : ''}`}
                                onClick={() => setActiveTab('connections')}
                                role="tab"
                                aria-selected={activeTab === 'connections'}
                            >
                                <div className="clp-step-badge">02</div>
                                <div className="clp-step-info">
                                    <span className="clp-step-title">Connections</span>
                                </div>
                            </div>
                        </div>

                        {/* TAB 1: DETAILS */}
                        {activeTab === 'details' && (
                            <div className="clp-section-stack">
                                {/* SECTION 1: BASIC INFORMATION */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Basic Information</h3>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        Incoterm Code <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        placeholder="e.g. EXW, FOB, CIF"
                                                        value={formData.code}
                                                        onChange={(e) => handleFieldChange("code", e.target.value.toUpperCase())}
                                                        maxLength={10}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        Title <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        placeholder="e.g. Ex Works, Free on Board"
                                                        value={formData.title}
                                                        onChange={(e) => handleFieldChange("title", e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* SECTION 2: DESCRIPTION & TERMS */}
                                <div className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">Description &amp; Terms</h3>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="pl-field-group">
                                            <label className="pl-field-label">
                                                Description
                                            </label>
                                            <textarea
                                                className="pl-textarea"
                                                rows={6}
                                                placeholder="Specify international commercial terms, delivery location, freight, and risk transfer points..."
                                                value={formData.description}
                                                onChange={(e) => handleFieldChange("description", e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: CONNECTIONS (Original Card Stack Structure: 1 Card Per Row) */}
                        {activeTab === 'connections' && (() => {
                            const activeCode = formData.code || incoterm?.code || "";
                            const activeId = id || incoterm?.id || "";

                            const connectionCards = [
                                {
                                    key: "selling",
                                    title: "Selling",
                                    icon: (
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                                            <circle cx="9" cy="21" r="1" />
                                            <circle cx="20" cy="21" r="1" />
                                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                                        </svg>
                                    ),
                                    subtitle: `Linked Quotation (${connectionsCounts.quotation}), Sales Order (${connectionsCounts.salesOrder})`,
                                    rows: [
                                        {
                                            name: "Quotation",
                                            count: connectionsCounts.quotation,
                                            onView: () => navigate("/quotations", { state: { searchTerm: activeCode, incoterm: activeCode, filterIncoterm: activeCode } }),
                                            onAdd: () => navigate("/quotations/new", { state: { incoterm: activeCode, incoterm_code: activeCode, incoterm_id: activeId, returnUrl: location.pathname } }),
                                        },
                                        {
                                            name: "Sales Order",
                                            count: connectionsCounts.salesOrder,
                                            onView: () => navigate("/sales-orders", { state: { searchTerm: activeCode, incoterm: activeCode } }),
                                            onAdd: () => navigate("/sales-orders/new", { state: { incoterm: activeCode, returnUrl: location.pathname } }),
                                        },
                                    ],
                                },
                                {
                                    key: "buying",
                                    title: "Buying",
                                    icon: (
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                            <line x1="3" y1="6" x2="21" y2="6" />
                                            <path d="M16 10a4 4 0 0 1-8 0" />
                                        </svg>
                                    ),
                                    subtitle: `Linked Request for Quotation (0), Supplier Quotation (${connectionsCounts.supplierQuotation}), Purchase Order (${connectionsCounts.purchaseOrder})`,
                                    rows: [
                                        {
                                            name: "Request for Quotation",
                                            count: 0,
                                            onView: () => alert("Request for Quotation module is not yet configured in KyleCRM."),
                                            onAdd: () => alert("Request for Quotation form is not yet configured in KyleCRM."),
                                        },
                                        {
                                            name: "Supplier Quotation",
                                            count: connectionsCounts.supplierQuotation,
                                            onView: () => navigate("/supplier-quotations", { state: { searchTerm: activeCode, incoterm: activeCode } }),
                                            onAdd: () => navigate("/supplier-quotations/new", { state: { incoterm: activeCode, returnUrl: location.pathname } }),
                                        },
                                        {
                                            name: "Purchase Order",
                                            count: connectionsCounts.purchaseOrder,
                                            onView: () => navigate("/purchase-orders", { state: { searchTerm: activeCode, incoterm: activeCode } }),
                                            onAdd: () => navigate("/purchase-orders/new", { state: { incoterm: activeCode, returnUrl: location.pathname } }),
                                        },
                                    ],
                                },
                                {
                                    key: "stock",
                                    title: "Stock",
                                    icon: (
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                            <line x1="12" y1="22.08" x2="12" y2="12" />
                                        </svg>
                                    ),
                                    subtitle: `Linked Delivery Note (${connectionsCounts.deliveryNote}), Purchase Receipt (${connectionsCounts.purchaseReceipt}), Shipment (0)`,
                                    rows: [
                                        {
                                            name: "Delivery Note",
                                            count: connectionsCounts.deliveryNote,
                                            onView: () => navigate("/delivery-notes", { state: { searchTerm: activeCode, incoterm: activeCode } }),
                                            onAdd: () => navigate("/delivery-notes/new", { state: { incoterm: activeCode, returnUrl: location.pathname } }),
                                        },
                                        {
                                            name: "Purchase Receipt",
                                            count: connectionsCounts.purchaseReceipt,
                                            onView: () => navigate("/purchase-receipts", { state: { searchTerm: activeCode, incoterm: activeCode } }),
                                            onAdd: () => navigate("/purchase-receipts/new", { state: { incoterm: activeCode, returnUrl: location.pathname } }),
                                        },
                                        {
                                            name: "Shipment",
                                            count: 0,
                                            onView: () => alert("Shipment module is not yet configured in KyleCRM."),
                                            onAdd: () => alert("Shipment form is not yet configured in KyleCRM."),
                                        },
                                    ],
                                },
                                {
                                    key: "accounts",
                                    title: "Accounts",
                                    icon: (
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                                            <rect x="2" y="4" width="20" height="16" rx="2" />
                                            <line x1="2" y1="10" x2="22" y2="10" />
                                        </svg>
                                    ),
                                    subtitle: `Linked Sales Invoice (${connectionsCounts.salesInvoice}), Purchase Invoice (${connectionsCounts.purchaseInvoice})`,
                                    rows: [
                                        {
                                            name: "Sales Invoice",
                                            count: connectionsCounts.salesInvoice,
                                            onView: () => navigate("/sales-invoices", { state: { searchTerm: activeCode, incoterm: activeCode } }),
                                            onAdd: () => navigate("/sales-invoices/new", { state: { incoterm: activeCode, returnUrl: location.pathname } }),
                                        },
                                        {
                                            name: "Purchase Invoice",
                                            count: connectionsCounts.purchaseInvoice,
                                            onView: () => navigate("/purchase-invoices", { state: { searchTerm: activeCode, incoterm: activeCode } }),
                                            onAdd: () => navigate("/purchase-invoices/new", { state: { incoterm: activeCode, returnUrl: location.pathname } }),
                                        },
                                    ],
                                },
                            ];

                            return (
                                <div className="mr-conn-grid">
                                    {connectionCards.map((card) => (
                                        <div key={card.key} className="mr-conn-card">
                                            <div className="mr-conn-header">
                                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                                    <div className="mr-conn-header-icon">
                                                        {card.icon}
                                                    </div>
                                                    <div>
                                                        <div className="mr-conn-title">{card.title}</div>
                                                        <div className="mr-conn-subtitle">{card.subtitle}</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {card.rows.map((row) => (
                                                <div key={row.name} className="mr-conn-row">
                                                    <span
                                                        className="mr-conn-label"
                                                        onClick={row.onView}
                                                        title={`View ${row.name}s linked to Incoterm "${activeCode}"`}
                                                    >
                                                        {row.name}
                                                    </span>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                                                        <div
                                                            className={`mr-conn-badge ${row.count > 0 ? 'has-count' : ''}`}
                                                            onClick={row.onView}
                                                            title={`View ${row.name}s linked to Incoterm "${activeCode}"`}
                                                        >
                                                            {row.count}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="mr-conn-plus"
                                                            onClick={row.onAdd}
                                                            title={`Create ${row.name}`}
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            );
                        })()}
                    </div>

                    {/* Right Column: Live Summary Sidebar (Matching ShippingRuleDetail) */}
                    <aside className="pl-summary-column">
                        <div className="ls-panel">
                            {/* Panel Head */}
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
                                <span className="ls-panel-id" title={formData.code || incoterm.code}>
                                    {formData.code || incoterm.code}
                                </span>
                            </div>

                            {/* Section 1: General Details */}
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
                                        <span className="ls-row-preview">{formData.code || 'Active'}</span>
                                        <svg className={`ls-chevron${openSections.general ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>

                                <div className={`ls-body${openSections.general ? ' open' : ''}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Status</span>
                                            <span className="ls-v" style={{ color: '#10b981' }}>Active</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Incoterm Code</span>
                                            <span className="ls-v" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                                                {formData.code || '—'}
                                            </span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Title</span>
                                            <span className="ls-v">{formData.title || '—'}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Description Length</span>
                                            <span className="ls-v">{(formData.description || '').length} chars</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Terms Defined</span>
                                            <span className="ls-v">{formData.description ? 'Yes' : 'No'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: System Information */}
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
                                        <span className="ls-row-preview">{formattedId}</span>
                                        <svg className={`ls-chevron${openSections.system ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>

                                <div className={`ls-body${openSections.system ? ' open' : ''}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Record ID</span>
                                            <span className="ls-v" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formattedId}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Created Date</span>
                                            <span className="ls-v">{formatDate(incoterm.created_at)}</span>
                                        </div>
                                        {incoterm.updated_at && (
                                            <div className="ls-kv">
                                                <span className="ls-k">Last Updated</span>
                                                <span className="ls-v">{formatDate(incoterm.updated_at)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Record Actions */}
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
                                        doctype="incoterms"
                                        docId={String(id)}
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
    );
};

export default IncotermDetail;
