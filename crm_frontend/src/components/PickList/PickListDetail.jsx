import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, ChevronDown, Package, Truck } from "lucide-react";
import {
    getPickList,
    submitPickList,
    cancelPickList,
    deletePickList,
} from "../../services/pickListService";
import RecordSidebar from "../common/RecordSidebar";
import { API_BASE_URL } from "../../config";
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

  /* Header (Matching CreatePickList / CreateMaterialRequest) */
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
    z-index: 10;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover .green-box {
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
  }
  .clp-status-pill.status-submitted .clp-status-dot { background: #10b981; }
  .clp-status-pill.status-cancelled .clp-status-dot { background: #ef4444; }

  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill {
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

  /* Standard secondary & ghost buttons */
  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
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
  }
  .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }
  .pl-btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Create Menu Dropdown */
  .top-create-menu-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
  }
  .top-create-dropdown-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 27px;
    min-height: 27px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid rgba(37, 99, 235, 0.25);
    background: #eff6ff;
    color: #1d4ed8;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    box-shadow: 0 1px 2px rgba(37, 99, 235, 0.08);
  }
  .top-create-dropdown-btn:hover {
    background: #dbeafe;
    border-color: rgba(37, 99, 235, 0.45);
    color: #1e40af;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.16);
  }
  html[data-theme="dark"] .top-create-dropdown-btn,
  [data-theme="dark"] .top-create-dropdown-btn {
    background: rgba(0, 168, 120, 0.14);
    border-color: rgba(0, 168, 120, 0.35);
    color: #34d399;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  }
  html[data-theme="dark"] .top-create-dropdown-btn:hover,
  [data-theme="dark"] .top-create-dropdown-btn:hover {
    background: rgba(0, 168, 120, 0.26);
    border-color: #00A878;
    color: #6ee7b7;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.35);
  }
  .top-create-menu-dropdown {
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    z-index: 100;
    min-width: 160px;
    padding: 4px;
    display: flex;
    flex-direction: column;
    animation: plFadeIn 0.15s ease-out;
  }
  .top-create-menu-item {
    padding: 7px 12px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--pl-text);
    transition: background 0.15s ease, color 0.15s ease;
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
    font-family: inherit;
  }
  .top-create-menu-item:hover {
    background: var(--pl-btn-secondary-hover-bg);
    color: #2563eb;
  }
  html[data-theme="dark"] .top-create-menu-item:hover,
  [data-theme="dark"] .top-create-menu-item:hover {
    background: rgba(0, 168, 120, 0.16);
    color: #34d399;
  }
  @keyframes plFadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Red Cancel Button (Solid red with slight hover effect) */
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
  .cancel-btn:active:not(:disabled) {
    transform: scale(0.98);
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
  html[data-theme="light"] .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
  }

  /* Compact Amend button */
  .pl-amend-btn {
    font-size: 10px;
  }
  .pl-amend-btn .button-inner {
    min-height: 15px !important;
    padding: 0 9px !important;
  }
  .pl-amend-btn .button-inner span {
    font-size: 10px !important;
    gap: 4px !important;
  }
  .pl-amend-btn .button-inner svg {
    width: 10px !important;
    height: 10px !important;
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

  .pl-input {
    height: 32px;
    border: 1px solid var(--pl-input-border);
    background: var(--pl-input-bg);
    border-radius: 7px;
    padding: 0 10px;
    font-size: 12px;
    color: var(--pl-input-text);
    outline: none;
    width: 100%;
    box-sizing: border-box;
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
    font-size: 12px;
    font-weight: 600;
    color: var(--pl-checkbox-title);
  }

  .pl-checkbox {
    width: 15px;
    height: 15px;
    border-radius: 4px;
    accent-color: #2563eb;
    margin: 0;
  }
  html[data-theme="dark"] .pl-checkbox,
  [data-theme="dark"] .pl-checkbox {
    accent-color: #00A878 !important;
  }

  .pl-field-help {
    font-size: 10.5px;
    color: var(--pl-checkbox-desc);
    margin-left: 22px;
    line-height: 1.35;
  }

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 10px;
    font-family: 'DM Sans', sans-serif;
  }

  /* Table */
  .pl-table-wrapper {
    background: var(--pl-table-wrapper-bg);
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    overflow-x: auto;
    margin-top: 8px;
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
    font-size: 10.5px;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }

  .pl-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-td-border);
    color: var(--pl-td-color);
    vertical-align: middle;
  }

  .pl-table tbody tr:hover {
    background: var(--pl-td-hover);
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
    flex: 0 0 310px;
    min-width: 290px;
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

  /* ===== ACCORDION LIVE SUMMARY & RECORD ACTIONS (Matching DetailsMaterialRequest) ===== */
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

  /* Record Actions in sidebar */
  .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 8px;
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
    padding: 4px 0 6px;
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
  html[data-theme="dark"] .ls-record-head, [data-theme="dark"] .ls-record-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon, [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
  }
  html[data-theme="dark"] .ls-panel-icon svg, html[data-theme="dark"] .ls-row-icon svg,
  [data-theme="dark"] .ls-panel-icon svg, [data-theme="dark"] .ls-row-icon svg {
    stroke: #00A878 !important;
  }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }

  /* Overrides for RecordSidebar inline styles */
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
  html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
  html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR (01 Details, 02 Connections)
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
    transform: none !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover {
    background: #111726 !important;
    border-color: #1e293b !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2) !important;
    transform: none !important;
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
    transform: none !important;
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

  /* ================================================================
     CONNECTIONS CARD
     ================================================================ */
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
    padding: 18px 20px 14px;
    border-bottom: 1px solid #f1f5f9;
  }
  .mr-conn-header-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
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
    font-size: 11.5px;
    color: #64748b;
    font-family: 'DM Sans', sans-serif;
    margin-top: 2px;
  }
  .mr-conn-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    height: 52px;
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
    font-size: 13.5px;
    font-weight: 600;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    flex: 1;
    user-select: none;
    transition: color 0.15s;
  }
  .mr-conn-label:hover {
    color: #2563eb;
  }
  .mr-conn-badge {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #e2e8f0;
    color: #64748b;
    font-size: 12px;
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
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #475569;
    font-size: 18px;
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
    border-color: #263445 !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-plus:hover,
  [data-theme="dark"] .mr-conn-plus:hover {
    background: rgba(0, 168, 120, 0.2) !important;
    color: #34D399 !important;
    border-color: #00A878 !important;
  }

  /* ================================================================
     UNIFIED RESPONSIVE DESIGN (DETAIL PAGE & CONNECTIONS SECTION)
     ALL SIZES FULLY IDENTICAL ACROSS LIGHT & DARK THEMES
     ================================================================ */
  @media (max-width: 1080px) {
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
    .pl-header {
      height: auto !important;
      min-height: 48px !important;
      padding: 10px 14px !important;
      flex-wrap: wrap !important;
      gap: 10px !important;
    }
    .pl-header-left {
      flex-wrap: wrap !important;
      gap: 10px !important;
      width: 100% !important;
    }
    .pl-title-row {
      flex-wrap: wrap !important;
      gap: 8px !important;
    }
    .pl-header-actions,
    .clp-header-actions {
      width: 100% !important;
      justify-content: flex-end !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
      margin-left: auto !important;
    }
    .pl-body {
      padding: 12px 12px 30px !important;
      gap: 12px !important;
    }
    .pl-form-container {
      padding: 16px 14px !important;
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

    /* Responsive Connections Card */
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
    .pl-header {
      padding: 8px 10px !important;
      height: auto !important;
    }
    .pl-header-actions,
    .clp-header-actions {
      width: 100% !important;
      justify-content: flex-end !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 6px !important;
      margin-left: auto !important;
    }
    .pl-body {
      padding: 10px 8px 24px !important;
    }
    .pl-form-container {
      padding: 14px 10px !important;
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
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      min-width: 18px !important;
      font-size: 9.5px !important;
      flex-shrink: 0 !important;
    }
    .mr-conn-header {
      padding: 12px 10px 10px !important;
    }
    .mr-conn-header-icon {
      width: 28px !important;
      height: 28px !important;
    }
    .mr-conn-title {
      font-size: 13px !important;
    }
    .mr-conn-subtitle {
      font-size: 10.5px !important;
    }
    .mr-conn-row {
      padding: 0 10px !important;
      height: 46px !important;
      gap: 8px !important;
    }
    .mr-conn-label {
      font-size: 12.5px !important;
    }
    .mr-conn-badge {
      width: 24px !important;
      height: 24px !important;
      font-size: 10.5px !important;
    }
    .mr-conn-plus {
      width: 24px !important;
      height: 24px !important;
      font-size: 15px !important;
    }
  }
`;

export default function PickListDetail() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [doc, setDoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState("details"); // "details" | "connections"
    const [connectionsCounts, setConnectionsCounts] = useState({
        stockEntry: 0,
        salesOrder: 0,
        deliveryNote: 0
    });
    const [openSection, setOpenSection] = useState("general");
    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const createDropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (createDropdownRef.current && !createDropdownRef.current.contains(event.target)) {
                setIsCreateDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Create Stock Entry handler
    const handleCreateStockEntry = () => {
        setIsCreateDropdownOpen(false);
        if (!doc) return;

        const isManufacture = (doc.purpose || "").trim().toLowerCase() === "material transfer for manufacture";
        const entryType = isManufacture
            ? "Material Transfer for Manufacture"
            : "Material Transfer";

        const stockItems = (doc.items || []).map(it => {
            const picked = Number(it.picked_qty_in_stock_uom);
            const qtyVal = (!isNaN(picked) && picked > 0)
                ? picked
                : (Number(it.qty_in_stock_uom) || Number(it.qty) || 0);

            const rateVal = Number(it.valuation_rate || it.basic_rate || it.rate || 0);

            return {
                item_code: it.item_code,
                item_name: it.item_name || it.item_code,
                qty: qtyVal,
                uom: it.stock_uom || it.uom || "Nos",
                stock_uom: it.stock_uom || it.uom || "Nos",
                source_warehouse_id: it.warehouse || doc.warehouse || "",
                target_warehouse_id: "",
                valuation_rate: rateVal,
                basic_rate: rateVal,
                amount: qtyVal * rateVal,
                description: it.description || "",
                conversion_factor: Number(it.uom_conversion_factor) || 1
            };
        });

        const sourceData = {
            entry_type: entryType,
            company: doc.company || "",
            work_order: doc.work_order || "",
            remarks: `Against Pick List ${doc.id}`,
            default_source_warehouse: doc.warehouse || (doc.items && doc.items[0]?.warehouse) || "",
            default_target_warehouse: "",
            items: stockItems
        };

        sessionStorage.setItem('seFormData', JSON.stringify(sourceData));

        navigate(`/stock-entries/new?pick_list_id=${encodeURIComponent(doc.id)}`, {
            state: { sourceData }
        });
    };

    // Create Delivery Note handler
    const handleCreateDeliveryNote = () => {
        setIsCreateDropdownOpen(false);
        if (!doc) return;

        const dnItems = (doc.items || []).map((it, idx) => {
            const picked = Number(it.picked_qty_in_stock_uom);
            const qtyVal = (!isNaN(picked) && picked > 0)
                ? picked
                : (Number(it.qty_in_stock_uom) || Number(it.qty) || 0);

            const rateVal = Number(it.rate || it.valuation_rate || 0);

            return {
                id: Date.now() + idx,
                item_code: it.item_code,
                item_name: it.item_name || it.item_code,
                description: it.description || "",
                qty: qtyVal,
                uom: it.uom || it.stock_uom || "Nos",
                rate: rateVal,
                amount: qtyVal * rateVal,
                total: qtyVal * rateVal,
                warehouse: it.warehouse || doc.warehouse || "",
                serial_batch_bundle: it.serial_and_batch_bundle || null
            };
        });

        const salesOrder = (doc.items || []).find(i => i.sales_order)?.sales_order || doc.sales_order || "";

        const sourceData = {
            customer: doc.customer || doc.customer_name || "",
            company: doc.company || "",
            set_source_warehouse: doc.warehouse || (doc.items && doc.items[0]?.warehouse) || "",
            sales_order: salesOrder,
            source: `Against Pick List ${doc.id}`,
            tags: [doc.id],
            items: dnItems
        };

        sessionStorage.setItem('dnCreateFormData', JSON.stringify(sourceData));
        sessionStorage.setItem('dnCreateItemsData', JSON.stringify(dnItems));

        const soParam = salesOrder ? `&sales_order_id=${encodeURIComponent(salesOrder)}` : "";
        navigate(`/delivery-notes/new?pick_list_id=${encodeURIComponent(doc.id)}${soParam}`, {
            state: { sourceData }
        });
    };

    // Create Sales Order handler
    const handleCreateSalesOrder = () => {
        setIsCreateDropdownOpen(false);
        if (!doc) return;

        const soItems = (doc.items || []).map((it, idx) => {
            const picked = Number(it.picked_qty_in_stock_uom);
            const qtyVal = (!isNaN(picked) && picked > 0)
                ? picked
                : (Number(it.qty_in_stock_uom) || Number(it.qty) || 1);
            const rateVal = Number(it.rate || it.valuation_rate || 0);

            return {
                id: Date.now() + idx,
                item_code: it.item_code,
                item_name: it.item_name || it.item_code,
                qty: qtyVal,
                rate: rateVal,
                amount: qtyVal * rateVal,
                uom: it.uom || it.stock_uom || "Nos",
                description: it.description || ""
            };
        });

        const prefillData = {
            customer: doc.customer || doc.customer_name || "",
            company: doc.company || "",
            source: `Against Pick List ${doc.id}`,
            tags: [`Pick List:${doc.id}`, doc.id],
            items: soItems
        };

        sessionStorage.setItem('soPrefillData', JSON.stringify(prefillData));
        sessionStorage.setItem('soItemsData', JSON.stringify(soItems));
        navigate(`/sales-orders/new?pick_list_id=${encodeURIComponent(doc.id)}`, {
            state: { soPrefillData: prefillData }
        });
    };

    const fetchConnections = useCallback(async () => {
        if (!doc?.id) return;
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        let seCount = 0;
        let soCount = 0;
        let dnCount = 0;

        try {
            const seRes = await fetch(`${API_BASE_URL}/stock-entries/`, { headers });
            if (seRes.ok) {
                const seData = await seRes.json();
                if (Array.isArray(seData)) {
                    seCount = seData.filter(se => {
                        const r = (se.remarks || "").toLowerCase();
                        const pid = String(doc.id).toLowerCase();
                        const wo = doc.work_order ? String(doc.work_order).toLowerCase() : null;
                        return r.includes(pid) || (wo && se.work_order && String(se.work_order).toLowerCase() === wo);
                    }).length;
                }
            }
        } catch (e) {
            console.error("Error fetching Stock Entries for connections:", e);
        }

        try {
            const soRes = await fetch(`${API_BASE_URL}/sales-orders/`, { headers });
            if (soRes.ok) {
                const soData = await soRes.json();
                const list = Array.isArray(soData) ? soData : (soData.data || []);
                const pickListSalesOrder = doc.sales_order;
                const itemsSalesOrders = (doc.items || []).map(i => i.sales_order).filter(Boolean);

                soCount = list.filter(so => {
                    const soId = String(so.id);
                    const soSeries = so.series ? String(so.series) : "";
                    const tags = so.tags ? String(so.tags).toLowerCase() : "";
                    const src = so.source ? String(so.source).toLowerCase() : "";
                    const pid = String(doc.id).toLowerCase();

                    if (tags.includes(pid) || src.includes(pid)) return true;
                    if (pickListSalesOrder && (soId === String(pickListSalesOrder) || soSeries === String(pickListSalesOrder))) return true;
                    if (itemsSalesOrders.some(iso => soId === String(iso) || soSeries === String(iso))) return true;
                    return false;
                }).length;
            }
        } catch (e) {
            console.error("Error fetching Sales Orders for connections:", e);
        }

        try {
            const dnRes = await fetch(`${API_BASE_URL}/delivery-notes/`, { headers });
            if (dnRes.ok) {
                const dnData = await dnRes.json();
                const list = Array.isArray(dnData) ? dnData : (dnData.data || []);
                dnCount = list.filter(dn => {
                    const tags = dn.tags ? (Array.isArray(dn.tags) ? dn.tags.join(" ") : String(dn.tags)).toLowerCase() : "";
                    const src = dn.source ? String(dn.source).toLowerCase() : "";
                    const pid = String(doc.id).toLowerCase();
                    return tags.includes(pid) || src.includes(pid);
                }).length;
            }
        } catch (e) {
            console.error("Error fetching Delivery Notes for connections:", e);
        }

        setConnectionsCounts({
            stockEntry: seCount,
            salesOrder: soCount,
            deliveryNote: dnCount
        });
    }, [doc]);

    useEffect(() => {
        if (doc?.id) {
            fetchConnections();
        }
    }, [doc?.id, fetchConnections]);

    useEffect(() => {
        const handleFocus = () => {
            if (doc?.id) {
                fetchConnections();
            }
        };
        window.addEventListener("focus", handleFocus);
        return () => window.removeEventListener("focus", handleFocus);
    }, [doc?.id, fetchConnections]);

    const getCreateOption = () => {
        if (!doc) return null;
        const purpose = (doc.purpose || "").trim().toLowerCase();
        if (purpose === "material transfer") {
            return {
                label: "Stock Entry",
                action: handleCreateStockEntry,
                icon: "package"
            };
        }
        if (purpose === "delivery") {
            return {
                label: "Delivery Note",
                action: handleCreateDeliveryNote,
                icon: "truck"
            };
        }
        if (purpose === "material transfer for manufacture") {
            return {
                label: "Stock Entry",
                action: handleCreateStockEntry,
                icon: "package"
            };
        }
        return null;
    };

    const createOption = getCreateOption();

    useEffect(() => {
        const token = localStorage.getItem("access_token");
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

    const fetchDocument = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getPickList(id);
            setDoc(data);
            if (data?.assigned_to) setAssignedTo(data.assigned_to);
            if (data?.tags) {
                setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
            }
        } catch (err) {
            setError(err.message || "Failed to load Pick List details.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchDocument();
    }, [fetchDocument]);

    // Submit Action
    const handleSubmit = async () => {
        if (!window.confirm("Are you sure you want to submit this Pick List?")) return;
        setActionLoading(true);
        setError(null);
        try {
            await submitPickList(id);
            alert("Pick List submitted successfully.");
            fetchDocument();
        } catch (err) {
            alert(err.message || "Failed to submit Pick List.");
            setError(err.message || "Failed to submit Pick List.");
        } finally {
            setActionLoading(false);
        }
    };

    // Cancel Action
    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel this Pick List?")) return;
        setActionLoading(true);
        setError(null);
        try {
            await cancelPickList(id);
            alert("Pick List cancelled successfully.");
            fetchDocument();
        } catch (err) {
            alert(err.message || "Failed to cancel Pick List.");
            setError(err.message || "Failed to cancel Pick List.");
        } finally {
            setActionLoading(false);
        }
    };

    // Amend Action: Clones cancelled Pick List data and opens Create form in editable draft state
    const handleAmend = () => {
        navigate(`/pick-lists/new?amend_from=${encodeURIComponent(doc.id)}`, {
            state: { sourceData: doc, amendedFrom: doc.id }
        });
    };

    // Delete Draft Document
    const handleDelete = async () => {
        if (!window.confirm(`Permanently delete Pick List '${id}'? This action cannot be undone.`)) return;
        setActionLoading(true);
        try {
            await deletePickList(id);
            navigate('/pick-lists');
        } catch (err) {
            alert(err.message || "Failed to delete Pick List.");
            setError(err.message || "Failed to delete Pick List.");
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusPillClass = (status) => {
        switch (status) {
            case "Submitted": return "status-submitted";
            case "Cancelled": return "status-cancelled";
            default: return "status-draft";
        }
    };

    if (loading) {
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ color: '#94a3b8' }}>Loading Pick List details...</div>
                </div>
            </>
        );
    }

    if (!doc) {
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
                    <div className="pl-form-container" style={{ textAlign: 'center', maxWidth: '440px' }}>
                        <h2 style={{ color: '#ef4444', margin: '0 0 10px 0' }}>Pick List Not Found</h2>
                        <p style={{ color: 'var(--pl-text-muted)', marginBottom: '16px' }}>{error || `Document '${id}' does not exist.`}</p>
                        <button className="pl-btn-secondary" onClick={() => navigate('/pick-lists')}>
                            Back to Pick Lists
                        </button>
                    </div>
                </div>
            </>
        );
    }

    const isDraft = doc.status === "Draft";
    const isSubmitted = doc.status === "Submitted";
    const isCancelled = doc.status === "Cancelled";

    // Calculated metrics for Live Summary
    const itemsCount = doc.items?.length || 0;
    const totalQty = (doc.items || []).reduce((acc, it) => acc + (parseFloat(it.qty) || 0), 0);
    const totalPickedQty = (doc.items || []).reduce((acc, it) => acc + (parseFloat(it.picked_qty_in_stock_uom) || 0), 0);

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="pl-form-shell">
                {/* Header (Exact match to Create page structure) */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <div className="clp-title-row pl-title-row">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={() => {
                                    if (window.history.length > 1) {
                                        navigate(-1);
                                    } else {
                                        navigate('/pick-lists');
                                    }
                                }}
                                title="Go Back"
                            >
                                <div className="green-box">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 1024 1024"
                                        className="back-arrow-icon"
                                    >
                                        <path
                                            d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                                            fill="#ffffff"
                                        />
                                        <path
                                            d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                                            fill="#ffffff"
                                        />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>

                            <h1 className="clp-title pl-title">
                                {doc.id}
                            </h1>

                            <div className={`clp-status-pill pl-status-pill ${getStatusPillClass(doc.status)}`}>
                                <div className="clp-status-dot" />
                                {doc.status}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {!isCancelled && createOption && (
                            <div className="top-create-menu-wrap" ref={createDropdownRef}>
                                <button
                                    type="button"
                                    className="top-create-dropdown-btn"
                                    onClick={() => setIsCreateDropdownOpen(prev => !prev)}
                                    title={`Create ${createOption.label}`}
                                >
                                    <Plus size={12} strokeWidth={2.5} />
                                    <span>Create</span>
                                    <ChevronDown
                                        size={12}
                                        style={{
                                            transform: isCreateDropdownOpen ? "rotate(180deg)" : "none",
                                            transition: "transform 0.2s ease"
                                        }}
                                    />
                                </button>
                                {isCreateDropdownOpen && (
                                    <div className="top-create-menu-dropdown">
                                        <button
                                            type="button"
                                            className="top-create-menu-item"
                                            onClick={createOption.action}
                                            title={`Create ${createOption.label}`}
                                        >
                                            {createOption.icon === "truck" ? (
                                                <Truck size={14} style={{ color: "#2563eb", flexShrink: 0 }} />
                                            ) : (
                                                <Package size={14} style={{ color: "#0f62fe", flexShrink: 0 }} />
                                            )}
                                            <span>{createOption.label}</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {isDraft && (
                            <>
                                <button
                                    type="button"
                                    className="pl-btn-secondary"
                                    onClick={() => navigate(`/pick-lists/edit/${encodeURIComponent(doc.id)}`)}
                                    disabled={actionLoading}
                                >
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                    </svg>
                                    Edit
                                </button>

                                <PermissionGuard doctype="Pick List" action="submit">
                                    <button
                                        type="button"
                                        className="primary-btn-3d"
                                        onClick={handleSubmit}
                                        disabled={actionLoading}
                                    >
                                        <div className="button-outer">
                                            <div className="button-inner">
                                                <span>
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                                        <polyline points="22 4 12 14.01 9 11.01" />
                                                    </svg>
                                                    Submit
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                </PermissionGuard>
                            </>
                        )}

                        {isSubmitted && (
                            <PermissionGuard doctype="Pick List" action="cancel">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={handleCancel}
                                    disabled={actionLoading}
                                >
                                    Cancel
                                </button>
                            </PermissionGuard>
                        )}

                        {isCancelled && (
                            <PermissionGuard doctype="Pick List" action="amend">
                                <button
                                    type="button"
                                    className="primary-btn-3d pl-amend-btn"
                                    onClick={handleAmend}
                                    disabled={actionLoading}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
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

                {/* Form Body & Unified Container */}
                <div className="pl-body">
                    {/* Error Banner */}
                    {error && (
                        <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', color: '#f87171', fontSize: '13px' }}>
                            {error}
                        </div>
                    )}

                    <div className="pl-layout">
                        {/* Left: Main Form Column */}
                        <div className="pl-main-column">
                            {/* Two Tabs: 01 Details & 02 Connections */}
                            <div className="clp-stepper-bar">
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

                            {activeTab === 'details' && (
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
                                            <input
                                                type="text"
                                                className="pl-input"
                                                value={doc.naming_series || "STO-PICK-.YYYY.-"}
                                                readOnly
                                                style={{ cursor: 'default' }}
                                            />
                                        </div>

                                        <div className="pl-field-group">
                                            <label className="pl-field-label">Company</label>
                                            <input
                                                type="text"
                                                className="pl-input"
                                                value={doc.company || "—"}
                                                readOnly
                                                style={{ cursor: 'default', fontWeight: 600 }}
                                            />
                                        </div>

                                        <div className="pl-field-group">
                                            <label className="pl-field-label">Purpose</label>
                                            <input
                                                type="text"
                                                className="pl-input"
                                                value={doc.purpose || "—"}
                                                readOnly
                                                style={{ cursor: 'default' }}
                                            />
                                        </div>

                                        {doc.purpose === "Material Transfer" && (
                                            <div className="pl-field-group">
                                                <label className="pl-field-label">Material Request</label>
                                                <input
                                                    type="text"
                                                    className="pl-input"
                                                    value={doc.material_request || "—"}
                                                    readOnly
                                                    style={{ cursor: 'default' }}
                                                />
                                            </div>
                                        )}

                                        {doc.purpose === "Delivery" && (
                                            <>
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Customer</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={doc.customer || "—"}
                                                        readOnly
                                                        style={{ cursor: 'default' }}
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Customer Name</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={doc.customer_name || doc.customer || "—"}
                                                        readOnly
                                                        style={{ cursor: 'default' }}
                                                    />
                                                </div>

                                                {(doc.sales_order || (doc.items && doc.items.some(i => i.sales_order))) && (
                                                    <div className="pl-field-group">
                                                        <label className="pl-field-label">Sales Order</label>
                                                        <input
                                                            type="text"
                                                            className="pl-input"
                                                            value={doc.sales_order || (doc.items && doc.items.find(i => i.sales_order)?.sales_order) || "—"}
                                                            readOnly
                                                            style={{ cursor: 'default' }}
                                                        />
                                                    </div>
                                                )}
                                            </>
                                        )}

                                    </div>

                                    {/* Right Column */}
                                    <div className="pl-col">
                                        <div className="pl-field-group">
                                            <label className="pl-field-label">Warehouse</label>
                                            <input
                                                type="text"
                                                className="pl-input"
                                                value={doc.warehouse || "—"}
                                                readOnly
                                                style={{ cursor: 'default' }}
                                            />
                                        </div>

                                        <div className="pl-checkbox-group">
                                            <label className="pl-checkbox-label" style={{ cursor: 'default' }}>
                                                <input
                                                    type="checkbox"
                                                    className="pl-checkbox"
                                                    checked={Boolean(doc.consider_rejected_warehouses)}
                                                    disabled
                                                />
                                                <span>Consider Rejected Warehouses</span>
                                            </label>
                                            <span className="pl-field-help">
                                                {doc.consider_rejected_warehouses ? "Enabled: Considers rejected materials to dispatch." : "Disabled"}
                                            </span>
                                        </div>

                                        <div className="pl-checkbox-group">
                                            <label className="pl-checkbox-label" style={{ cursor: 'default' }}>
                                                <input
                                                    type="checkbox"
                                                    className="pl-checkbox"
                                                    checked={Boolean(doc.pick_manually)}
                                                    disabled
                                                />
                                                <span>Pick Manually</span>
                                            </label>
                                            <span className="pl-field-help">
                                                {doc.pick_manually ? "Enabled: System will not override picked quantities or warehouse." : "Disabled"}
                                            </span>
                                        </div>

                                        <div className="pl-checkbox-group">
                                            <label className="pl-checkbox-label" style={{ cursor: 'default' }}>
                                                <input
                                                    type="checkbox"
                                                    className="pl-checkbox"
                                                    checked={Boolean(doc.ignore_pricing_rule)}
                                                    disabled
                                                />
                                                <span>Ignore Pricing Rule</span>
                                            </label>
                                            <span className="pl-field-help">
                                                {doc.ignore_pricing_rule ? "Enabled: Pricing rules skipped for subsequent delivery notes." : "Disabled"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                        </div>
                                    </div>

                                    {/* Section 02: Barcode & Print Settings */}
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Barcode &amp; Print Settings</h3>
                                                    <p className="clp-section-desc">Barcode scanning options and item grouping preferences</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="pl-grid-2">
                                    {/* Left Column: Barcode */}
                                    <div className="pl-col">
                                        <div className="pl-field-group">
                                            <label className="pl-field-label">Scan Barcode</label>
                                            <input
                                                type="text"
                                                className="pl-input"
                                                value={doc.scan_barcode || "—"}
                                                readOnly
                                                style={{ cursor: 'default' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Right Column: Scan Mode, Prompt Qty & Print Settings */}
                                    <div className="pl-col">
                                        <div className="pl-checkbox-group">
                                            <label className="pl-checkbox-label" style={{ cursor: 'default' }}>
                                                <input
                                                    type="checkbox"
                                                    className="pl-checkbox"
                                                    checked={Boolean(doc.scan_mode)}
                                                    disabled
                                                />
                                                <span>Scan Mode</span>
                                            </label>
                                        </div>

                                        <div className="pl-checkbox-group">
                                            <label className="pl-checkbox-label" style={{ cursor: 'default' }}>
                                                <input
                                                    type="checkbox"
                                                    className="pl-checkbox"
                                                    checked={Boolean(doc.prompt_qty)}
                                                    disabled
                                                />
                                                <span>Prompt Qty</span>
                                            </label>
                                        </div>

                                        <div className="pl-checkbox-group">
                                            <label className="pl-checkbox-label" style={{ cursor: 'default' }}>
                                                <input
                                                    type="checkbox"
                                                    className="pl-checkbox"
                                                    checked={Boolean(doc.group_same_items)}
                                                    disabled
                                                />
                                                <span>Group Same Items</span>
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
                                                    <p className="clp-section-desc">Items, warehouses, requested quantities, and picked quantities</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="pl-table-wrapper">
                                    <table className="pl-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '50px', textAlign: 'center' }}>No.</th>
                                                <th style={{ width: '25%' }}>Item Code</th>
                                                <th style={{ width: '22%' }}>Warehouse</th>
                                                <th style={{ width: '13%', textAlign: 'right' }}>Qty</th>
                                                <th style={{ width: '12%' }}>Stock UOM</th>
                                                <th style={{ width: '14%', textAlign: 'right' }}>Qty in Stock UOM</th>
                                                <th style={{ width: '14%', textAlign: 'right' }}>Picked Qty</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {!doc.items || doc.items.length === 0 ? (
                                                <tr>
                                                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: 'var(--pl-text-muted)' }}>
                                                        No items in this Pick List.
                                                    </td>
                                                </tr>
                                            ) : (
                                                doc.items.map((row, idx) => (
                                                    <tr key={row.id || idx}>
                                                        <td style={{ color: '#94a3b8', fontWeight: 600, textAlign: 'center' }}>{row.row_number || idx + 1}</td>
                                                        <td style={{ fontWeight: 600, color: 'var(--pl-text)' }}>{row.item_code}</td>
                                                        <td>{row.warehouse || doc.warehouse || "—"}</td>
                                                        <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.qty}</td>
                                                        <td>{row.stock_uom || "Nos"}</td>
                                                        <td style={{ textAlign: 'right' }}>{row.qty_in_stock_uom ?? row.qty}</td>
                                                        <td style={{ textAlign: 'right', fontWeight: 600, color: (row.picked_qty_in_stock_uom > 0 ? '#10b981' : 'inherit') }}>
                                                            {row.picked_qty_in_stock_uom ?? 0}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'connections' && (
                                <div className="mr-conn-card">
                                    {/* Card Header */}
                                    <div className="mr-conn-header">
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                            <div className="mr-conn-header-icon">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                                                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                                </svg>
                                            </div>
                                            <div>
                                                <div className="mr-conn-title">Connections</div>
                                                <div className="mr-conn-subtitle">
                                                    Linked Stock Entry ({connectionsCounts.stockEntry}), Sales Order ({connectionsCounts.salesOrder}), Delivery Note ({connectionsCounts.deliveryNote}) records
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Connection Row 1: Stock Entry */}
                                    <div className="mr-conn-row">
                                        <span
                                            className="mr-conn-label"
                                            onClick={() => navigate('/stock-entries', { state: { searchTerm: doc.id, pickListId: doc.id } })}
                                        >
                                            Stock Entry
                                        </span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                                            <div
                                                className={`mr-conn-badge${connectionsCounts.stockEntry > 0 ? ' has-count' : ''}`}
                                                onClick={() => navigate('/stock-entries', { state: { searchTerm: doc.id, pickListId: doc.id } })}
                                                title="View linked Stock Entries"
                                            >
                                                {connectionsCounts.stockEntry}
                                            </div>
                                            <button
                                                type="button"
                                                className="mr-conn-plus"
                                                onClick={handleCreateStockEntry}
                                                title="Create Stock Entry"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Connection Row 2: Sales Order */}
                                    <div className="mr-conn-row">
                                        <span
                                            className="mr-conn-label"
                                            onClick={() => navigate('/sales-orders', { state: { searchTerm: doc.id, pickListId: doc.id } })}
                                        >
                                            Sales Order
                                        </span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                                            <div
                                                className={`mr-conn-badge${connectionsCounts.salesOrder > 0 ? ' has-count' : ''}`}
                                                onClick={() => navigate('/sales-orders', { state: { searchTerm: doc.id, pickListId: doc.id } })}
                                                title="View linked Sales Orders"
                                            >
                                                {connectionsCounts.salesOrder}
                                            </div>
                                            <button
                                                type="button"
                                                className="mr-conn-plus"
                                                onClick={handleCreateSalesOrder}
                                                title="Create Sales Order"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Connection Row 3: Delivery Note */}
                                    <div className="mr-conn-row">
                                        <span
                                            className="mr-conn-label"
                                            onClick={() => navigate('/delivery-notes', { state: { searchTerm: doc.id, pickListId: doc.id } })}
                                        >
                                            Delivery Note
                                        </span>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                                            <div
                                                className={`mr-conn-badge${connectionsCounts.deliveryNote > 0 ? ' has-count' : ''}`}
                                                onClick={() => navigate('/delivery-notes', { state: { searchTerm: doc.id, pickListId: doc.id } })}
                                                title="View linked Delivery Notes"
                                            >
                                                {connectionsCounts.deliveryNote}
                                            </div>
                                            <button
                                                type="button"
                                                className="mr-conn-plus"
                                                onClick={handleCreateDeliveryNote}
                                                title="Create Delivery Note"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right: Live Summary Sidebar & Record Actions (Matching Screenshot Exactly) */}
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
                                    <span className="ls-panel-id">{doc.id}</span>
                                </div>

                                {/* Accordion 1: General Details */}
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => setOpenSection(openSection === 'general' ? null : 'general')}>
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
                                            <span className="ls-row-preview">{doc.status}</span>
                                            <svg className={`ls-chevron${openSection === 'general' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSection === 'general' ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Status</span>
                                                <span className="ls-v">{doc.status}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Items</span>
                                                <span className="ls-v">{itemsCount}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Qty</span>
                                                <span className="ls-v">{totalQty}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Purpose</span>
                                                <span className="ls-v">{doc.purpose || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Company</span>
                                                <span className="ls-v">{doc.company || '—'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Warehouse</span>
                                                <span className="ls-v">{doc.warehouse || '—'}</span>
                                            </div>
                                            {doc.customer && (
                                                <div className="ls-kv">
                                                    <span className="ls-k">Customer</span>
                                                    <span className="ls-v">{doc.customer}</span>
                                                </div>
                                            )}
                                            {doc.material_request && (
                                                <div className="ls-kv">
                                                    <span className="ls-k">Material Request</span>
                                                    <span className="ls-v">{doc.material_request}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion 2: Picking Details */}
                                <div className="ls-section">
                                    <div className="ls-row" onClick={() => setOpenSection(openSection === 'picking' ? null : 'picking')}>
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                    <polyline points="14 2 14 8 20 8" />
                                                    <line x1="16" y1="13" x2="8" y2="13" />
                                                    <line x1="16" y1="17" x2="8" y2="17" />
                                                </svg>
                                            </div>
                                            <span className="ls-row-label">Picking Details</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{totalPickedQty > 0 ? `${totalPickedQty} Picked` : '0 Picked'}</span>
                                            <svg className={`ls-chevron${openSection === 'picking' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className={`ls-body${openSection === 'picking' ? ' open' : ''}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Picked Qty</span>
                                                <span className="ls-v" style={{ color: totalPickedQty > 0 ? '#10b981' : 'inherit' }}>{totalPickedQty}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Scan Mode</span>
                                                <span className="ls-v">{doc.scan_mode ? 'Enabled' : 'Disabled'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Prompt Qty</span>
                                                <span className="ls-v">{doc.prompt_qty ? 'Enabled' : 'Disabled'}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Group Same Items</span>
                                                <span className="ls-v">{doc.group_same_items ? 'Yes' : 'No'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Record Actions (Matching Screenshot Exactly) */}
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
                                            doctype="pick-lists"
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
