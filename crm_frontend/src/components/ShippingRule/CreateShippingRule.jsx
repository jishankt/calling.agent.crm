import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Settings, Pencil, MoreVertical } from "lucide-react";
import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import ShippingRuleRowEditorModal from "./ShippingRuleRowEditorModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import PermissionGuard from "../PermissionGuard";
import {
    createShippingRule,
    getShippingRule,
    updateShippingRule,
    getCompanies,
    getAccounts,
    getCostCenters,
    getProjects,
    getCountries,
} from "../../services/shippingRuleService";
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

  /* Header (Matching CreatePickList) */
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
    box-sizing: border-box;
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

  /* Blue 3D in Light Mode (same as Pick List & Sales Order) */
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
  .sr-disabled-toggle-group {
    padding-top: 21px;
    min-height: 55px;
    justify-content: center;
  }
  .sr-disabled-toggle .clp-switch-track {
    transform: scale(1.22);
    transform-origin: left center;
    margin-right: 8px;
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
    min-width: 600px;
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
    color: #2563eb;
    background: rgba(37, 99, 235, 0.08);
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

  /* Custom Floating Dropdown (Matching Pick List) */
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
    background: var(--pl-card-bg, #ffffff);
    position: sticky;
    top: 0;
    z-index: 10;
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
  .status-dropdown-list { 
    overflow-y: auto; 
    max-height: 280px;
    display: flex; 
    flex-direction: column; 
  }
  .status-dropdown-option { 
    padding: 9px 12px !important; 
    min-height: 44px;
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
    background: rgba(59, 130, 246, 0.2) !important;
    color: #60a5fa !important;
  }
  .status-dropdown-option-title {
    font-size: 13px;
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
    color: #60a5fa;
  }
  .status-dropdown-option-sublabel {
    font-size: 11px;
    font-weight: 500;
    color: #475569;
    line-height: 1.35;
    display: block;
    margin-top: 2px;
    word-break: break-word;
  }
  html[data-theme="dark"] .status-dropdown-option-sublabel {
    color: #94a3b8;
  }
  .status-dropdown-trigger.compact + .status-dropdown-menu .status-dropdown-option,
  .status-dropdown-menu.compact .status-dropdown-option {
    padding: 6px 10px !important;
    min-height: 36px;
  }
  .status-dropdown-menu.compact .status-dropdown-option-title {
    font-size: 12px;
  }
  .status-dropdown-menu.compact .status-dropdown-option-sublabel {
    font-size: 10.5px;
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
  .status-dropdown-trigger.compact .status-dropdown-input {
    font-size: 11.5px;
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

  /* ================================================================
     UNIFIED RESPONSIVE DESIGN (CREATE SHIPPING RULE PAGE)
     ================================================================ */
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
    .pl-table-wrapper {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      width: 100% !important;
      border-radius: 6px !important;
    }
    .pl-table {
      min-width: 520px !important;
    }
    .pl-table-footer {
      flex-wrap: wrap !important;
      gap: 8px !important;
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
    .status-dropdown-menu.compact {
      min-width: 200px !important;
      max-width: 280px !important;
    }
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
    disabled = false,
    required = false,
    helpText,
    searchPlaceholder,
}) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [dropUp, setDropUp] = useState(false);
    const ref = useRef(null);
    const inputRef = useRef(null);

    const selectedOption = options.find(o => String(o.value) === String(value));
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
        setDropUp(false);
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
                onChange(first.value, first);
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

    const filteredOptions = options.filter(opt => {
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
            className={compact ? "status-dropdown-compact-wrap" : "pl-field-group"}
            ref={ref}
            style={{ position: "relative", width: "100%", zIndex: open ? 100 : 1 }}
        >
            {label && (
                <label className="pl-field-label">
                    {label} {required && <span className="req">*</span>}
                </label>
            )}

            <div
                className={`status-dropdown-trigger ${compact ? "compact" : ""} ${open ? "open" : ""}`}
                style={{ opacity: disabled ? 0.6 : 1, cursor: disabled ? 'not-allowed' : 'text' }}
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
                    style={{ cursor: disabled ? 'not-allowed' : 'text' }}
                />

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    {Boolean(value) && !disabled && (
                        <span
                            onClick={handleClear}
                            style={{
                                cursor: "pointer",
                                color: "var(--pl-text-muted)",
                                fontSize: compact ? "13px" : "16px",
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
                        style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer', padding: '2px' }}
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
                <div className={`status-dropdown-menu ${compact ? "compact" : ""} ${dropUp ? "drop-up" : ""}`}>
                    <div className="status-dropdown-list">
                        {filteredOptions.length === 0 ? (
                            <div style={{ padding: "12px 14px", fontSize: "12px", color: "var(--pl-text-muted)", textAlign: "center" }}>
                                No matching records
                            </div>
                        ) : (
                            filteredOptions.map((opt, i) => {
                                const isSelected = String(opt.value) === String(value);
                                return (
                                    <div
                                        key={opt.value ? `${opt.value}-${i}` : i}
                                        className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                        }}
                                        onClick={() => {
                                            onChange(opt.value, opt);
                                            setSearchTerm(opt.label || opt.value || "");
                                            setOpen(false);
                                        }}
                                    >
                                        <span className="status-dropdown-option-title">
                                            {opt.label}
                                        </span>
                                        {opt.sublabel && (
                                            <span className="status-dropdown-option-sublabel">
                                                {opt.sublabel}
                                            </span>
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
                            }}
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

// Clean ERPNext style account names by removing the trailing company abbr suffix (e.g. " - A", " - FEB")
const getCleanAccountName = (acc) => {
    if (!acc) return "";
    const raw = acc.account_name || acc.accountName || acc.name || "";
    const clean = raw.replace(/\s*-\s*[A-Za-z0-9]{1,10}$/, "").trim();
    return clean || raw;
};

// Generate a unique deduplication key for an account
const getAccountKey = (acc) => {
    if (!acc) return "";
    const clean = getCleanAccountName(acc).toLowerCase();
    if (acc.account_number) {
        return `${String(acc.account_number).trim()}_${clean}`;
    }
    return clean;
};

export default function CreateShippingRule() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const isEditMode = Boolean(id);

    const [loading, setLoading] = useState(isEditMode);
    const [saving, setSaving] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    useDocTypeCustomization("Shipping Rule", {});

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleOpenCustomize = () => {
        const discovered = discoverFormLayoutFromDOM();
        if (discovered && discovered.length > 0) {
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    // Lookups
    const [companiesList, setCompaniesList] = useState([]);
    const [accountsList, setAccountsList] = useState([]);
    const [costCentersList, setCostCentersList] = useState([]);
    const [projectsList, setProjectsList] = useState([]);
    const [countriesList, setCountriesList] = useState([]);
    const lookupsLoadedRef = useRef(false);
    const companiesListRef = useRef([]);

    // Document state
    const [formData, setFormData] = useState({
        shipping_rule_label: "",
        shipping_rule_type: "Selling",
        disabled: false,
        company_id: "",
        shipping_account_id: "",
        cost_center_id: "",
        project_id: "",
        calculate_based_on: "Fixed",
        shipping_amount: "0.00",
    });

    // Child tables
    const [conditions, setConditions] = useState([]);
    const [selectedConditionIndices, setSelectedConditionIndices] = useState(new Set());

    const [countries, setCountries] = useState([]);
    const [selectedCountryIndices, setSelectedCountryIndices] = useState(new Set());

    // Row Editor DocType Modal State
    const [editorState, setEditorState] = useState({
        isOpen: false,
        tableType: null, // "conditions" | "countries"
        rowIndex: null,
        rowData: null,
    });

    const conditionsRef = useRef(conditions);
    conditionsRef.current = conditions;
    const countriesRef = useRef(countries);
    countriesRef.current = countries;

    const openRowEditor = useCallback((rowIndex, tableType) => {
        const list = tableType === "conditions" ? conditionsRef.current : countriesRef.current;
        if (rowIndex < 0 || rowIndex >= list.length) return;
        setEditorState({
            isOpen: true,
            tableType,
            rowIndex,
            rowData: { ...list[rowIndex] },
        });
    }, []);

    const closeRowEditor = useCallback(() => {
        setEditorState({
            isOpen: false,
            tableType: null,
            rowIndex: null,
            rowData: null,
        });
    }, []);

    const handleEditorSave = useCallback((idx, updatedRowData, tableType) => {
        if (tableType === "conditions") {
            setConditions(prev => {
                const next = [...prev];
                next[idx] = { ...next[idx], ...updatedRowData };
                return next;
            });
            setEditorState(prev => ({
                ...prev,
                rowData: { ...prev.rowData, ...updatedRowData },
            }));
        } else if (tableType === "countries") {
            setCountries(prev => {
                const next = [...prev];
                next[idx] = { ...next[idx], ...updatedRowData };
                return next;
            });
            setEditorState(prev => ({
                ...prev,
                rowData: { ...prev.rowData, ...updatedRowData },
            }));
        }
    }, []);

    const handleEditorAction = useCallback((actionType, idx) => {
        const isCond = editorState.tableType === "conditions";
        const list = isCond ? conditionsRef.current : countriesRef.current;
        const setList = isCond ? setConditions : setCountries;

        if (actionType === "delete") {
            const nextList = list.filter((_, i) => i !== idx);
            setList(nextList);
            if (nextList.length === 0) {
                closeRowEditor();
            } else {
                const newIdx = Math.min(idx, nextList.length - 1);
                setEditorState({
                    isOpen: true,
                    tableType: editorState.tableType,
                    rowIndex: newIdx,
                    rowData: { ...nextList[newIdx] },
                });
            }
        } else if (actionType === "insertBelow") {
            const newRow = isCond
                ? { from_value: "", to_value: "", shipping_amount: "" }
                : { country_id: null, country_name: "" };
            const nextList = [...list];
            nextList.splice(idx + 1, 0, newRow);
            setList(nextList);
            setEditorState({
                isOpen: true,
                tableType: editorState.tableType,
                rowIndex: idx + 1,
                rowData: { ...newRow },
            });
        } else if (actionType === "insertAbove") {
            const newRow = isCond
                ? { from_value: "", to_value: "", shipping_amount: "" }
                : { country_id: null, country_name: "" };
            const nextList = [...list];
            nextList.splice(idx, 0, newRow);
            setList(nextList);
            setEditorState({
                isOpen: true,
                tableType: editorState.tableType,
                rowIndex: idx,
                rowData: { ...newRow },
            });
        } else if (actionType === "duplicate") {
            const target = list[idx] || {};
            const clone = { ...target };
            delete clone.id;
            const nextList = [...list];
            nextList.splice(idx + 1, 0, clone);
            setList(nextList);
            setEditorState({
                isOpen: true,
                tableType: editorState.tableType,
                rowIndex: idx + 1,
                rowData: { ...clone },
            });
        } else if (actionType === "moveUp" && idx > 0) {
            const nextList = [...list];
            const temp = nextList[idx];
            nextList[idx] = nextList[idx - 1];
            nextList[idx - 1] = temp;
            setList(nextList);
            setEditorState({
                isOpen: true,
                tableType: editorState.tableType,
                rowIndex: idx - 1,
                rowData: { ...temp },
            });
        } else if (actionType === "moveDown" && idx < list.length - 1) {
            const nextList = [...list];
            const temp = nextList[idx];
            nextList[idx] = nextList[idx + 1];
            nextList[idx + 1] = temp;
            setList(nextList);
            setEditorState({
                isOpen: true,
                tableType: editorState.tableType,
                rowIndex: idx + 1,
                rowData: { ...temp },
            });
        }
    }, [editorState.tableType, closeRowEditor]);

    const handleEditorNavigate = useCallback((newIndex) => {
        const list = editorState.tableType === "conditions" ? conditionsRef.current : countriesRef.current;
        if (newIndex >= 0 && newIndex < list.length) {
            setEditorState({
                isOpen: true,
                tableType: editorState.tableType,
                rowIndex: newIndex,
                rowData: { ...list[newIndex] },
            });
        }
    }, [editorState.tableType]);

    // Robust accounts loader across endpoints
    const fetchAllAccounts = useCallback(async (compTarget = null) => {
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const headers = {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            };

            if (compTarget) {
                const targetCompany = (companiesListRef.current || []).find(c => c.id === compTarget || c.company_name === compTarget);
                const compName = targetCompany?.company_name;
                const compId = targetCompany?.id || compTarget;

                let res = await getAccounts(compId).catch(() => []);
                if (Array.isArray(res) && res.length > 0) return res;

                if (compName && compName !== compId) {
                    res = await getAccounts(compName).catch(() => []);
                    if (Array.isArray(res) && res.length > 0) return res;
                }
            }

            // General fetch 1: service getAccounts
            let all = await getAccounts().catch(() => []);
            if (Array.isArray(all) && all.length > 0) return all;

            // General fetch 2: /accounts
            const r1 = await fetch(`${API_BASE_URL}/accounts`, { headers }).catch(() => null);
            if (r1 && r1.ok) {
                const d1 = await r1.json().catch(() => []);
                if (Array.isArray(d1) && d1.length > 0) return d1;
            }

            // General fetch 3: /accounts?limit=1000
            const r2 = await fetch(`${API_BASE_URL}/accounts?limit=1000`, { headers }).catch(() => null);
            if (r2 && r2.ok) {
                const d2 = await r2.json().catch(() => []);
                if (Array.isArray(d2) && d2.length > 0) return d2;
            }

            // General fetch 4: /accounts/tree
            const rTree = await fetch(`${API_BASE_URL}/accounts/tree`, { headers }).catch(() => null);
            if (rTree && rTree.ok) {
                const tree = await rTree.json().catch(() => []);
                const flatten = (items) => {
                    let out = [];
                    for (const it of items) {
                        out.push(it);
                        if (it.children && it.children.length > 0) {
                            out = out.concat(flatten(it.children));
                        }
                    }
                    return out;
                };
                const flat = flatten(tree);
                if (flat.length > 0) return flat;
            }

            return [];
        } catch (err) {
            console.error("Failed to fetch accounts:", err);
            return [];
        }
    }, []);

    // Fetch lookups
    const loadLookups = useCallback(async () => {
        if (lookupsLoadedRef.current) return;
        try {
            const [comps, ccs, projs, cntrs, accs] = await Promise.all([
                getCompanies().catch(() => []),
                getCostCenters().catch(() => []),
                getProjects().catch(() => []),
                getCountries().catch(() => []),
                fetchAllAccounts().catch(() => []),
            ]);
            lookupsLoadedRef.current = true;
            if (Array.isArray(comps)) {
                setCompaniesList(comps);
                companiesListRef.current = comps;
                if (!isEditMode && comps.length === 1) {
                    setFormData(prev => (prev.company_id ? prev : { ...prev, company_id: comps[0].id }));
                }
            }
            setCostCentersList(Array.isArray(ccs) ? ccs : []);
            setProjectsList(Array.isArray(projs) ? projs : []);
            setCountriesList(Array.isArray(cntrs) ? cntrs : []);
            if (Array.isArray(accs) && accs.length > 0) {
                setAccountsList(accs);
            }
        } catch (err) {
            console.error("Failed to load reference data:", err);
        }
    }, [fetchAllAccounts]);

    // Initial load
    useEffect(() => {
        loadLookups();
    }, [loadLookups]);

    // In edit mode: load existing record
    useEffect(() => {
        if (!isEditMode) return;
        const fetchRecord = async () => {
            setLoading(true);
            try {
                const data = await getShippingRule(id);
                if (data) {
                    setFormData({
                        shipping_rule_label: data.shipping_rule_label || "",
                        shipping_rule_type: data.shipping_rule_type || "Selling",
                        disabled: Boolean(data.disabled),
                        company_id: data.company_id || "",
                        shipping_account_id: data.shipping_account_id || "",
                        cost_center_id: data.cost_center_id ? String(data.cost_center_id) : "",
                        project_id: data.project_id ? String(data.project_id) : "",
                        calculate_based_on: data.calculate_based_on || "Fixed",
                        shipping_amount: Number(data.shipping_amount ?? 0).toFixed(2),
                    });

                    const conds = data.conditions || data.shipping_rule_conditions || [];
                    setConditions(conds.map((c) => ({
                        id: c.id,
                        from_value: c.from_value ?? 0,
                        to_value: c.to_value !== null && c.to_value !== undefined ? c.to_value : "",
                        shipping_amount: c.shipping_amount ?? 0,
                    })));

                    const cntrs = data.countries || data.valid_for_countries || [];
                    setCountries(cntrs.map((c) => ({
                        id: c.id,
                        country_id: c.country_id ?? null,
                        country_name: c.country_name || (c.country ? c.country.country_name : ""),
                    })));
                }
            } catch (err) {
                console.error("Failed to load shipping rule:", err);
                alert(err.message || "Failed to load shipping rule.");
            } finally {
                setLoading(false);
            }
        };
        fetchRecord();
    }, [id, isEditMode]);

    // When company changes, load/update accounts
    useEffect(() => {
        if (formData.company_id) {
            fetchAllAccounts(formData.company_id).then(res => {
                if (Array.isArray(res) && res.length > 0) {
                    setAccountsList(prev => {
                        const existingIds = new Set(prev.map(p => p.id));
                        const additions = res.filter(r => !existingIds.has(r.id));
                        return [...prev, ...additions];
                    });
                }
            });
        }
    }, [formData.company_id, fetchAllAccounts]);

    // Computed accounts list: deduplicate so each account appears only ONCE
    const displayedAccounts = React.useMemo(() => {
        let list = accountsList;

        // If company is chosen, filter to that company's accounts
        if (formData.company_id) {
            const targetCompany = companiesList.find(c => c.id === formData.company_id || c.company_name === formData.company_id);
            const targetCompName = targetCompany?.company_name;
            const targetCompId = targetCompany?.id || formData.company_id;
            const targetCompAbbr = targetCompany?.abbr;

            const companyFiltered = accountsList.filter(a => {
                if (!a.company) return true;
                return (
                    a.company === targetCompId ||
                    (targetCompName && a.company === targetCompName) ||
                    (targetCompAbbr && a.company === targetCompAbbr) ||
                    (targetCompAbbr && (a.account_name || "").endsWith(` - ${targetCompAbbr}`))
                );
            });

            if (companyFiltered.length > 0) {
                list = companyFiltered;
            }
        }

        // Deduplicate accounts by key so every account appears exactly ONCE!
        const map = new Map();
        for (const acc of list) {
            const key = getAccountKey(acc);
            if (!map.has(key)) {
                map.set(key, acc);
            } else if (acc.id === formData.shipping_account_id) {
                // If currently selected, prioritize this specific instance
                map.set(key, acc);
            }
        }

        return Array.from(map.values());
    }, [accountsList, formData.company_id, formData.shipping_account_id, companiesList]);

    const handleAccountChange = (val) => {
        setFormData(prev => {
            const next = { ...prev, shipping_account_id: val };
            // If company is not selected yet, auto-select matching company from chosen account
            if (!next.company_id && val) {
                const chosen = accountsList.find(a => a.id === val);
                if (chosen && chosen.company) {
                    const match = companiesList.find(c => c.id === chosen.company || c.company_name === chosen.company);
                    if (match) {
                        next.company_id = match.id;
                    }
                }
            }
            return next;
        });
    };

    const handleFieldChange = (field, value) => {
        setFormData(prev => {
            const next = { ...prev, [field]: value };
            if (field === "company_id") {
                // If account is selected, find the matching account under the newly selected company
                if (value && next.shipping_account_id) {
                    const currentAcc = accountsList.find(a => a.id === next.shipping_account_id);
                    if (currentAcc) {
                        const currentKey = getAccountKey(currentAcc);
                        const targetComp = companiesList.find(c => c.id === value || c.company_name === value);
                        const targetId = targetComp?.id || value;
                        const targetName = targetComp?.company_name;

                        const matchInNewCompany = accountsList.find(a => {
                            const isNewComp = a.company === targetId || (targetName && a.company === targetName);
                            return isNewComp && getAccountKey(a) === currentKey;
                        });

                        if (matchInNewCompany) {
                            next.shipping_account_id = matchInNewCompany.id;
                        }
                    }
                }
            }
            return next;
        });
    };

    // Conditions row management
    const handleAddConditionRow = () => {
        setConditions(prev => [
            ...prev,
            { from_value: 0, to_value: "", shipping_amount: 0 },
        ]);
    };

    const handleConditionChange = (idx, field, value) => {
        setConditions(prev => {
            const updated = [...prev];
            updated[idx] = { ...updated[idx], [field]: value };
            return updated;
        });
    };

    const handleRemoveConditionRow = (idx) => {
        setConditions(prev => prev.filter((_, i) => i !== idx));
        setSelectedConditionIndices(prev => {
            const next = new Set();
            prev.forEach(i => {
                if (i < idx) next.add(i);
                else if (i > idx) next.add(i - 1);
            });
            return next;
        });
    };

    const handleToggleSelectAllConditions = (e) => {
        if (e.target.checked) {
            setSelectedConditionIndices(new Set(conditions.map((_, i) => i)));
        } else {
            setSelectedConditionIndices(new Set());
        }
    };

    const handleToggleSelectCondition = (idx) => {
        setSelectedConditionIndices(prev => {
            const next = new Set(prev);
            if (next.has(idx)) next.delete(idx);
            else next.add(idx);
            return next;
        });
    };

    const handleDeleteSelectedConditions = () => {
        setConditions(prev => prev.filter((_, i) => !selectedConditionIndices.has(i)));
        setSelectedConditionIndices(new Set());
    };

    // Countries row management
    const handleAddCountryRow = () => {
        setCountries(prev => [
            ...prev,
            { country_id: null, country_name: "" },
        ]);
    };

    const handleCountryChange = (idx, countryVal) => {
        const found = countriesList.find(c => String(c.id) === String(countryVal) || c.country_name === countryVal);
        setCountries(prev => {
            const updated = [...prev];
            updated[idx] = {
                ...updated[idx],
                country_id: found ? found.id : null,
                country_name: found ? found.country_name : countryVal,
            };
            return updated;
        });
    };

    const handleRemoveCountryRow = (idx) => {
        setCountries(prev => prev.filter((_, i) => i !== idx));
        setSelectedCountryIndices(prev => {
            const next = new Set();
            prev.forEach(i => {
                if (i < idx) next.add(i);
                else if (i > idx) next.add(i - 1);
            });
            return next;
        });
    };

    const handleToggleSelectAllCountries = (e) => {
        if (e.target.checked) {
            setSelectedCountryIndices(new Set(countries.map((_, i) => i)));
        } else {
            setSelectedCountryIndices(new Set());
        }
    };

    const handleToggleSelectCountry = (idx) => {
        setSelectedCountryIndices(prev => {
            const next = new Set(prev);
            if (next.has(idx)) next.delete(idx);
            else next.add(idx);
            return next;
        });
    };

    const handleDeleteSelectedCountries = () => {
        setCountries(prev => prev.filter((_, i) => !selectedCountryIndices.has(i)));
        setSelectedCountryIndices(new Set());
    };

    // Submission handler
    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        if (!formData.shipping_rule_label || !formData.shipping_rule_label.trim()) {
            alert("Shipping Rule Label is required.");
            return;
        }
        if (!formData.disabled) {
            if (!formData.company_id) {
                alert("Company is required. Please select a company.");
                return;
            }
            if (!formData.shipping_account_id) {
                alert("Shipping Account is required. Please select a shipping account.");
                return;
            }
        }
        if (!formData.cost_center_id) {
            alert("Cost Center is required. Please select a cost center.");
            return;
        }

        // Validate conditions only when calculate_based_on is not Fixed
        if (formData.calculate_based_on !== "Fixed") {
            for (let i = 0; i < conditions.length; i++) {
                const cond = conditions[i];
                const fromVal = parseFloat(cond.from_value);
                if (isNaN(fromVal) || fromVal < 0) {
                    alert(`Condition row ${i + 1}: From Value must be a non-negative number.`);
                    return;
                }
                if (cond.to_value !== "" && cond.to_value !== null && cond.to_value !== undefined) {
                    const toVal = parseFloat(cond.to_value);
                    if (isNaN(toVal) || toVal < fromVal) {
                        alert(`Condition row ${i + 1}: To Value (${cond.to_value}) must be greater than or equal to From Value (${cond.from_value}).`);
                        return;
                    }
                }
                const shipAmt = parseFloat(cond.shipping_amount);
                if (isNaN(shipAmt) || shipAmt < 0) {
                    alert(`Condition row ${i + 1}: Shipping Amount must be a non-negative number.`);
                    return;
                }
            }
        }

        // Validate duplicate countries
        const seenCountries = new Set();
        for (let i = 0; i < countries.length; i++) {
            const c = countries[i];
            const cKey = c.country_id || c.country_name;
            if (!cKey) {
                alert(`Country row ${i + 1}: Please select a country.`);
                return;
            }
            if (seenCountries.has(String(cKey).toLowerCase())) {
                alert(`Duplicate country "${c.country_name || cKey}" in restricted countries table.`);
                return;
            }
            seenCountries.add(String(cKey).toLowerCase());
        }

        const fallbackCompany = formData.company_id || (companiesList[0]?.id ? String(companiesList[0].id) : "");
        const fallbackAccount = formData.shipping_account_id || (displayedAccounts[0]?.id ? String(displayedAccounts[0].id) : (accountsList[0]?.id ? String(accountsList[0].id) : ""));

        const payload = {
            shipping_rule_label: formData.shipping_rule_label.trim(),
            shipping_rule_type: formData.shipping_rule_type,
            disabled: formData.disabled,
            company_id: formData.disabled ? fallbackCompany : formData.company_id,
            shipping_account_id: formData.disabled ? fallbackAccount : formData.shipping_account_id,
            cost_center_id: parseInt(formData.cost_center_id, 10),
            project_id: formData.project_id ? parseInt(formData.project_id, 10) : null,
            calculate_based_on: formData.calculate_based_on,
            shipping_amount: parseFloat(formData.shipping_amount) || 0.0,
            conditions: formData.calculate_based_on === "Fixed" ? [] : conditions.map((c, idx) => ({
                ...(c.id ? { id: c.id } : {}),
                from_value: parseFloat(c.from_value) || 0.0,
                to_value: c.to_value !== "" && c.to_value !== null && c.to_value !== undefined ? parseFloat(c.to_value) : null,
                shipping_amount: parseFloat(c.shipping_amount) || 0.0,
                row_order: idx + 1,
            })),
            countries: countries.map((c, idx) => ({
                ...(c.id ? { id: c.id } : {}),
                country_id: c.country_id ? parseInt(c.country_id, 10) : null,
                country_name: c.country_name ? c.country_name.trim() : null,
                row_order: idx + 1,
            })),
        };

        setSaving(true);
        try {
            let res;
            if (isEditMode) {
                res = await updateShippingRule(id, payload);
            } else {
                res = await createShippingRule(payload);
            }

            const returnUrl = location.state?.returnUrl || location.state?.returnTo;
            if (!isEditMode && returnUrl) {
                const createdLabel = res?.shipping_rule_label || payload.shipping_rule_label;
                sessionStorage.setItem('newlyCreatedShippingRule', createdLabel);
                navigate(returnUrl, {
                    state: {
                        ...(location.state || {}),
                        newlyCreatedShippingRule: createdLabel
                    }
                });
                return;
            }

            const redirectId = res?.id || id;
            navigate(`/shipping-rules/${encodeURIComponent(redirectId)}`);
        } catch (err) {
            console.error("Failed to save shipping rule:", err);
            alert(err.message || "Failed to save Shipping Rule.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ color: '#94a3b8' }}>Loading Shipping Rule...</div>
                </div>
            </>
        );
    }

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="pl-form-shell">
                {/* Header (Matching CreatePickList) */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <div className="clp-title-row pl-title-row">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={() => {
                                    const backTarget = location.state?.returnUrl || location.state?.returnTo;
                                    if (backTarget) {
                                        navigate(backTarget, { replace: true, state: location.state });
                                    } else {
                                        navigate(isEditMode ? `/shipping-rules/${encodeURIComponent(id)}` : "/shipping-rules");
                                    }
                                }}
                            >
                                <div className="green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M19 12H5M12 19l-7-7 7-7" />
                                    </svg>
                                </div>
                                <span className="btn-label">Go Back</span>
                            </button>

                            <h1 className="clp-title pl-title">
                                {isEditMode ? (formData.shipping_rule_label || "Edit Shipping Rule") : "New Shipping Rule"}
                            </h1>
                            <div className="clp-status-pill pl-status-pill">
                                <div className={`clp-status-dot ${!isEditMode ? 'not-saved' : (formData.disabled ? 'disabled' : '')}`} />
                                {isEditMode ? (formData.disabled ? "Disabled" : "Enabled") : "Not Saved"}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        <PermissionGuard doctype="ShippingRule" action={isEditMode ? "write" : "create"}>
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSubmit}
                                disabled={saving}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            {saving ? "Saving..." : isEditMode ? "Update" : "Save"}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </PermissionGuard>

                        <div style={{ position: "relative" }} ref={moreMenuRef} data-has-customize-form="true">
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                style={{ padding: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
                                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                                title="More Options"
                            >
                                <MoreVertical size={16} />
                            </button>
                            {isMoreMenuOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        right: 0,
                                        top: "100%",
                                        marginTop: "4px",
                                        background: "var(--clp-card-bg, #fff)",
                                        border: "1px solid var(--clp-border, #e2e8f0)",
                                        borderRadius: "8px",
                                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                                        zIndex: 50,
                                        minWidth: "160px",
                                        overflow: "hidden"
                                    }}
                                >
                                    <button
                                        type="button"
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            width: "100%",
                                            padding: "10px 14px",
                                            border: "none",
                                            background: "none",
                                            cursor: "pointer",
                                            fontSize: "13px",
                                            color: "var(--clp-text-primary, #374151)",
                                            textAlign: "left"
                                        }}
                                        onClick={() => {
                                            setIsMoreMenuOpen(false);
                                            handleOpenCustomize();
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = "var(--clp-card-hover, #f3f4f6)"}
                                        onMouseLeave={e => e.currentTarget.style.background = "none"}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Form Body */}
                <div className="pl-body">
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
                                    {/* Left Column */}
                                    <div className="pl-col">
                                        <div className="pl-field-group">
                                            <label className="pl-field-label">
                                                Shipping Rule Label <span className="req">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="pl-input"
                                                placeholder="e.g. Standard Ground Shipping"
                                                value={formData.shipping_rule_label}
                                                onChange={(e) => handleFieldChange("shipping_rule_label", e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="pl-field-group">
                                            <label className="pl-field-label">
                                                Shipping Rule Type
                                            </label>
                                            <select
                                                className="pl-select"
                                                value={formData.shipping_rule_type}
                                                onChange={(e) => handleFieldChange("shipping_rule_type", e.target.value)}
                                            >
                                                <option value="Selling">Selling</option>
                                                <option value="Buying">Buying</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Right Column */}
                                    <div className="pl-col">
                                        <div className="pl-checkbox-group sr-disabled-toggle-group">
                                            <ToggleSwitch
                                                className="sr-disabled-toggle"
                                                checked={formData.disabled}
                                                onChange={(e) => handleFieldChange("disabled", e.target.checked)}
                                                label="Disabled"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 2: ACCOUNTING (Hidden if disabled is true) */}
                        {!formData.disabled && (
                            <div className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">02</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">Accounting</h3>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                    <div className="pl-grid-2">
                                        <div className="pl-col">
                                            <StatusStyleDropdown
                                                label="Company"
                                                required={true}
                                                value={formData.company_id}
                                                placeholder="Select Company..."
                                                options={companiesList.map(c => ({
                                                    value: c.id,
                                                    label: c.company_name || c.id,
                                                    sublabel: c.abbr ? `Abbr: ${c.abbr}` : null,
                                                }))}
                                                onChange={(val) => handleFieldChange("company_id", val)}
                                                onCreateNew={() => navigate('/companies/new', { state: { returnUrl: location.pathname } })}
                                                createNewText="Create a new Company"
                                            />
                                        </div>

                                        <div className="pl-col">
                                            <StatusStyleDropdown
                                                label="Shipping Account"
                                                required={true}
                                                value={formData.shipping_account_id}
                                                placeholder="Select Account..."
                                                options={displayedAccounts.map(a => {
                                                    const cleanLabel = getCleanAccountName(a);
                                                    const subParts = [];
                                                    if (a.account_number) {
                                                        subParts.push(`No: ${a.account_number}`);
                                                    }
                                                    if (a.root_type) {
                                                        subParts.push(a.root_type);
                                                    } else if (a.account_type) {
                                                        subParts.push(a.account_type);
                                                    }
                                                    if (formData.company_id) {
                                                        const comp = companiesList.find(c => c.id === a.company || c.company_name === a.company);
                                                        if (comp?.company_name) {
                                                            subParts.push(comp.company_name);
                                                        }
                                                    }
                                                    return {
                                                        value: a.id,
                                                        label: cleanLabel || a.account_name || a.id,
                                                        sublabel: subParts.length > 0 ? subParts.join(" • ") : null,
                                                    };
                                                })}
                                                onChange={handleAccountChange}
                                                onCreateNew={() => navigate('/accounts/new', { state: { returnUrl: location.pathname } })}
                                                createNewText="Create a new Account"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* SECTION 3: ACCOUNTING DIMENSIONS */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">{formData.disabled ? "02" : "03"}</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">Accounting Dimensions</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="pl-grid-2">
                                    <div className="pl-col">
                                        <StatusStyleDropdown
                                            label="Cost Center"
                                            required={true}
                                            value={formData.cost_center_id}
                                            placeholder="Select Cost Center..."
                                            options={costCentersList.map(cc => ({
                                                value: String(cc.id),
                                                label: cc.cost_center_name || `Cost Center #${cc.id}`,
                                                sublabel: cc.cost_center_number ? `No: ${cc.cost_center_number}` : null,
                                            }))}
                                            onChange={(val) => handleFieldChange("cost_center_id", val)}
                                            onCreateNew={() => navigate('/cost-centers/new', { state: { returnUrl: location.pathname } })}
                                            createNewText="Create a new Cost Center"
                                        />
                                    </div>

                                    <div className="pl-col">
                                        <StatusStyleDropdown
                                            label="Project"
                                            required={false}
                                            value={formData.project_id}
                                            placeholder="Select Project (Optional)..."
                                            options={projectsList.map(p => ({
                                                value: String(p.id),
                                                label: p.projectName || p.project_name || `Project #${p.id}`,
                                                sublabel: p.status ? `Status: ${p.status}` : null,
                                            }))}
                                            onChange={(val) => handleFieldChange("project_id", val)}
                                            onCreateNew={() => navigate('/create-project', { state: { returnUrl: location.pathname } })}
                                            createNewText="Create a new Project"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 4: SHIPPING CALCULATION */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">{formData.disabled ? "03" : "04"}</div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">Shipping Calculation</h3>
                                    </div>
                                </div>
                            </div>
                            <div className="clp-section-body">
                                <div className="pl-grid-2">
                                    <div className="pl-col">
                                        <div className="pl-field-group">
                                            <label className="pl-field-label">Calculate Based On</label>
                                            <select
                                                className="pl-select"
                                                value={formData.calculate_based_on}
                                                onChange={(e) => handleFieldChange("calculate_based_on", e.target.value)}
                                            >
                                                <option value="Fixed">Fixed</option>
                                                <option value="Net Total">Net Total</option>
                                                <option value="Net Weight">Net Weight</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="pl-col">
                                        <div className="pl-field-group">
                                            <label className="pl-field-label">
                                                Shipping Amount <span className="req">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                className="pl-input"
                                                style={{ textAlign: 'right' }}
                                                placeholder="0.00"
                                                value={formData.shipping_amount}
                                                onFocus={(e) => {
                                                    const val = e.target.value;
                                                    if (val === "" || Number(val) === 0) {
                                                        handleFieldChange("shipping_amount", "");
                                                    }
                                                }}
                                                onChange={(e) => handleFieldChange("shipping_amount", e.target.value)}
                                                onBlur={(e) => {
                                                    const val = e.target.value;
                                                    if (val === "") {
                                                        handleFieldChange("shipping_amount", "0.00");
                                                    } else if (!Number.isNaN(Number(val))) {
                                                        handleFieldChange("shipping_amount", Number(val).toFixed(2));
                                                    }
                                                }}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 5: SHIPPING RULE CONDITIONS TABLE (Visible only for Net Total or Net Weight) */}
                        {formData.calculate_based_on !== "Fixed" && (
                            <div className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">{formData.disabled ? "04" : "05"}</div>
                                        <div className="clp-section-title-wrap">
                                            <h3 className="clp-section-title">Shipping Rule Conditions</h3>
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
                                                            checked={conditions.length > 0 && selectedConditionIndices.size === conditions.length}
                                                            onChange={handleToggleSelectAllConditions}
                                                        />
                                                    </th>
                                                    <th style={{ width: '45px', textAlign: 'center' }}>No.</th>
                                                    <th style={{ width: '32%' }}>
                                                        From Value <span className="req">*</span>
                                                    </th>
                                                    <th style={{ width: '32%' }}>To Value</th>
                                                    <th style={{ width: '32%' }}>
                                                        Shipping Amount <span className="req">*</span>
                                                    </th>
                                                    <th style={{ width: '40px', textAlign: 'center' }}>
                                                        <Settings size={14} style={{ color: 'var(--pl-th-color, #64748b)', display: 'inline-block', verticalAlign: 'middle' }} />
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {conditions.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="6">
                                                            <div className="pl-empty-table">
                                                                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                                                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                                    <polyline points="14 2 14 8 20 8" />
                                                                    <line x1="16" y1="13" x2="8" y2="13" />
                                                                    <line x1="16" y1="17" x2="8" y2="17" />
                                                                </svg>
                                                                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '8px' }}>
                                                                    No Conditions Added
                                                                </span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    conditions.map((row, idx) => (
                                                        <tr key={row.id || idx}>
                                                            <td style={{ textAlign: 'center' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    className="pl-checkbox"
                                                                    checked={selectedConditionIndices.has(idx)}
                                                                    onChange={() => handleToggleSelectCondition(idx)}
                                                                />
                                                            </td>
                                                            <td style={{ textAlign: 'center', color: 'var(--pl-text-muted)' }}>
                                                                {idx + 1}
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    className="pl-table-input"
                                                                    value={row.from_value}
                                                                    onChange={(e) => handleConditionChange(idx, "from_value", e.target.value)}
                                                                    required
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    className="pl-table-input"
                                                                    placeholder="Optional"
                                                                    value={row.to_value}
                                                                    onChange={(e) => handleConditionChange(idx, "to_value", e.target.value)}
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    min="0"
                                                                    className="pl-table-input"
                                                                    style={{ textAlign: 'right' }}
                                                                    placeholder="0.00"
                                                                    value={row.shipping_amount}
                                                                    onFocus={(e) => {
                                                                        const val = e.target.value;
                                                                        if (val === "" || Number(val) === 0) {
                                                                            handleConditionChange(idx, "shipping_amount", "");
                                                                        }
                                                                    }}
                                                                    onChange={(e) => handleConditionChange(idx, "shipping_amount", e.target.value)}
                                                                    onBlur={(e) => {
                                                                        const val = e.target.value;
                                                                        if (val === "") {
                                                                            handleConditionChange(idx, "shipping_amount", "0.00");
                                                                        } else if (!Number.isNaN(Number(val))) {
                                                                            handleConditionChange(idx, "shipping_amount", Number(val).toFixed(2));
                                                                        }
                                                                    }}
                                                                    required
                                                                />
                                                            </td>
                                                            <td style={{ textAlign: 'center' }}>
                                                                <button
                                                                    type="button"
                                                                    className="pl-row-action-btn"
                                                                    title="Edit row"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        openRowEditor(idx, "conditions");
                                                                    }}
                                                                >
                                                                    <Pencil size={13} strokeWidth={1.8} />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Table Action Footer */}
                                    <div className="pl-table-footer">
                                        <button
                                            type="button"
                                            className="pl-btn-secondary"
                                            onClick={handleAddConditionRow}
                                        >
                                            Add Row
                                        </button>

                                        {selectedConditionIndices.size > 0 && (
                                            <button
                                                type="button"
                                                className="pl-btn-secondary"
                                                onClick={handleDeleteSelectedConditions}
                                                style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                                            >
                                                Delete Selected ({selectedConditionIndices.size})
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* SECTION 6: RESTRICT TO COUNTRIES TABLE */}
                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">
                                        {String((formData.disabled ? 4 : 5) + (formData.calculate_based_on !== "Fixed" ? 1 : 0)).padStart(2, "0")}
                                    </div>
                                    <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">Restrict to Countries (Valid for Countries)</h3>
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
                                                        checked={countries.length > 0 && selectedCountryIndices.size === countries.length}
                                                        onChange={handleToggleSelectAllCountries}
                                                    />
                                                </th>
                                                <th style={{ width: '45px', textAlign: 'center' }}>No.</th>
                                                <th style={{ width: '85%' }}>
                                                    Country <span className="req">*</span>
                                                </th>
                                                <th style={{ width: '40px', textAlign: 'center' }}>
                                                    <Settings size={14} style={{ color: 'var(--pl-th-color, #64748b)', display: 'inline-block', verticalAlign: 'middle' }} />
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {countries.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4">
                                                        <div className="pl-empty-table">
                                                            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                                                                <circle cx="12" cy="12" r="10" />
                                                                <line x1="2" y1="12" x2="22" y2="12" />
                                                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                                            </svg>
                                                            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '8px' }}>
                                                                Valid for all countries (No restrictions)
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : (
                                                countries.map((row, idx) => (
                                                    <tr key={row.id || idx}>
                                                        <td style={{ textAlign: 'center' }}>
                                                            <input
                                                                type="checkbox"
                                                                className="pl-checkbox"
                                                                checked={selectedCountryIndices.has(idx)}
                                                                onChange={() => handleToggleSelectCountry(idx)}
                                                            />
                                                        </td>
                                                        <td style={{ textAlign: 'center', color: 'var(--pl-text-muted)' }}>
                                                            {idx + 1}
                                                        </td>
                                                        <td>
                                                            <StatusStyleDropdown
                                                                compact={true}
                                                                showSearchBox={true}
                                                                searchPlaceholder="Search Country..."
                                                                value={row.country_name || (row.country_id ? String(row.country_id) : "")}
                                                                placeholder="Select Country..."
                                                                options={countriesList.map(c => ({
                                                                    value: c.country_name || String(c.id),
                                                                    label: c.country_name,
                                                                    sublabel: c.code ? `Code: ${c.code}` : null,
                                                                }))}
                                                                onChange={(val) => handleCountryChange(idx, val)}
                                                            />
                                                        </td>
                                                        <td style={{ textAlign: 'center' }}>
                                                            <button
                                                                type="button"
                                                                className="pl-row-action-btn"
                                                                title="Edit row"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    openRowEditor(idx, "countries");
                                                                }}
                                                            >
                                                                <Pencil size={13} strokeWidth={1.8} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Table Action Footer */}
                                <div className="pl-table-footer">
                                    <button
                                        type="button"
                                        className="pl-btn-secondary"
                                        onClick={handleAddCountryRow}
                                    >
                                        Add Row
                                    </button>

                                    {selectedCountryIndices.size > 0 && (
                                        <button
                                            type="button"
                                            className="pl-btn-secondary"
                                            onClick={handleDeleteSelectedCountries}
                                            style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                                        >
                                            Delete Selected ({selectedCountryIndices.size})
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Dedicated Shipping Rule Child Row Editor DocType Modal */}
                <ShippingRuleRowEditorModal
                    isOpen={editorState.isOpen}
                    onClose={closeRowEditor}
                    rowIndex={editorState.rowIndex !== null ? editorState.rowIndex : 0}
                    rowData={editorState.rowData}
                    tableType={editorState.tableType}
                    totalRows={editorState.tableType === "conditions" ? conditions.length : countries.length}
                    countriesList={countriesList}
                    onSave={handleEditorSave}
                    onAction={handleEditorAction}
                    onNavigate={handleEditorNavigate}
                />
            </div>

            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="Shipping Rule"
                defaultSections={discoveredSections}
            />
        </>
    );
}