import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from "react-router-dom";
import DeliveryTripStopsTable from "./DeliveryTripStopsTable";
import SearchableSelect from "../common/SearchableSelect";
import AddressModal from "../addressList/AddressModal";
import CustomerModal from "../customer/CustomerModal";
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
    --clp-primary: #2563eb;
    --clp-card-bg: #ffffff;
    --clp-border: #e2e8f0;
    --clp-text-primary: #0f172a;
    --clp-card-hover: #f8fafc;
    --clp-text-muted: #64748b;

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
    --clp-primary: #00A878;
    --clp-card-bg: #111726;
    --clp-border: #263445;
    --clp-text-primary: #ffffff;
    --clp-card-hover: #182235;
    --clp-text-muted: #94a3b8;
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

  /* Back Button (Matching Company Create Modal / PickList) */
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
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: #0f172a;
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif !important;
  }
  html[data-theme="dark"] .clp-title,
  [data-theme="dark"] .clp-title,
  html[data-theme="dark"] .pl-title,
  [data-theme="dark"] .pl-title {
    color: #ffffff !important;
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

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.35);
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06);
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
    box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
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
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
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
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important;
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

  /* Section Header & Number Badge (Matching Company Create Modal: 01, 02, 03) */
  .card-header,
  .pl-section-header {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .card-header-left,
  .pl-section-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .card-header-left .pl-section-title,
  .pl-section-header-left .pl-section-title {
    margin: 0 !important;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }

  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
  }

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0 !important;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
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
    .clp-header, .pl-header { padding: 0 16px; }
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
    font-weight: 700;
  }

  .pl-field-help {
    font-size: 10.5px;
    color: var(--pl-checkbox-desc);
    line-height: 1.35;
  }

  /* Input & Select Styling */
  .pl-input, .pl-select, .so-select, .searchable-select-input {
    height: 32px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 7px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12px !important;
    outline: none !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: 'Inter', sans-serif !important;
  }
  .pl-input:focus, .pl-select:focus, .so-select:focus, .searchable-select-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
  }

  /* Driver Address Display Pill */
  .pl-address-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    height: 32px;
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    background: var(--pl-input-bg);
    box-sizing: border-box;
  }
  .pl-address-link {
    color: var(--pl-text);
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pl-address-link:hover {
    color: #2563eb;
    text-decoration: underline;
  }
  html[data-theme="dark"] .pl-address-link:hover,
  [data-theme="dark"] .pl-address-link:hover {
    color: #38bdf8;
  }
  .pl-clear-icon {
    cursor: pointer;
    color: var(--pl-text-muted);
    display: flex;
    align-items: center;
    padding: 2px;
    border-radius: 4px;
    transition: color 0.15s;
    margin-left: 6px;
    flex-shrink: 0;
  }
  .pl-clear-icon:hover {
    color: #ef4444;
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

  /* In-table SearchableSelect inputs */
  .pl-table .so-select,
  .pl-table .searchable-select-input {
    height: 28px !important;
    font-size: 11.5px !important;
    border-radius: 6px !important;
    padding: 0 8px !important;
  }

  .pl-empty-table {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 16px;
    color: var(--pl-text-muted);
    font-size: 12px;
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

  .pl-btn-secondary, .clp-btn-ghost {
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
    font-family: 'Inter', sans-serif;
  }
  .pl-btn-secondary:hover:not(:disabled), .clp-btn-ghost:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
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
`;

const CreateDeliveryTrip = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const amendIdParam = searchParams.get('id') || searchParams.get('amendedId');
  const isAmend = Boolean(location.state?.isAmend || amendIdParam);
  const amendedId = location.state?.amendedId || location.state?.sourceData?.id || amendIdParam;
  const sourceData = location.state?.sourceData;

  const [formData, setFormData] = useState({
    series: sourceData?.isFromDeliveryNote ? "" : (sourceData?.series || ""),
    company: sourceData?.company || "",
    driver: sourceData?.driver || "",
    vehicle: sourceData?.vehicle || "",
    driver_address: sourceData?.driver_address || "",
    departure_time: sourceData?.departure_time || "",
    initial_email_notification_sent: sourceData?.initial_email_notification_sent || false,
    status: "Draft",
  });

  const [stops, setStops] = useState(() => {
    if (sourceData?.stops && Array.isArray(sourceData.stops) && sourceData.stops.length > 0) {
      return sourceData.stops.map((s, idx) => ({
        id: s.id || idx + 1,
        customer: s.customer || "",
        address_name: s.address_name || "",
        locked: Boolean(s.locked),
        delivery_note: s.delivery_note || "",
        estimated_arrival: s.estimated_arrival || ""
      }));
    }
    if (sourceData?.isFromDeliveryNote && sourceData?.deliveryNoteId) {
      return [
        {
          id: 1,
          customer: sourceData.customer || "",
          address_name: sourceData.customer_address || sourceData.shipping_address_name || "",
          locked: false,
          delivery_note: sourceData.deliveryNoteId,
          estimated_arrival: ""
        }
      ];
    }
    return [
      { id: 1, customer: "", address_name: "", locked: false, delivery_note: "", estimated_arrival: "" }
    ];
  });

  const [seriesOptions, setSeriesOptions] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressModalTarget, setAddressModalTarget] = useState(null);
  const [preModalAddresses, setPreModalAddresses] = useState(null);

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [customerModalTarget, setCustomerModalTarget] = useState(null);
  const [preModalCustomers, setPreModalCustomers] = useState(null);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch Series
      const seriesRes = await fetch(`${API_BASE_URL}/naming-series-setup/Delivery Trip?t=${new Date().getTime()}`, { headers });
      if (seriesRes.ok) {
        const seriesData = await seriesRes.json();
        if (seriesData && seriesData.series_list) {
          const seriesList = seriesData.series_list.split('\n').map(s => s.trim()).filter(Boolean);
          setSeriesOptions(seriesList);
          if (seriesList.length > 0) {
            setFormData(prev => ({ ...prev, series: prev.series || seriesList[0] }));
          }
        }
      }

      // Fetch Addresses
      const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers });
      if (addrRes.ok) {
        const addrData = await addrRes.json();
        const addrList = addrData.data || addrData;
        setAddresses(addrList);
        if (Array.isArray(addrList) && addrList.length > 0) {
          setStops(prev => prev.map(s => {
            if (!s.address_name) return s;
            const matched = addrList.find(a => String(a.id) === String(s.address_name));
            if (matched) {
              return { ...s, address_name: matched.address_title || matched.name || s.address_name };
            }
            return s;
          }));
        }
      }

      // Fetch Customers
      const custRes = await fetch(`${API_BASE_URL}/customers`, { headers });
      if (custRes.ok) {
        const custData = await custRes.json();
        setCustomers(custData.data || custData);
      }

      // Fetch Companies
      const compRes = await fetch(`${API_BASE_URL}/companies`, { headers });
      if (compRes.ok) {
        const compData = await compRes.json();
        const companiesList = compData.data || compData;
        setCompanies(companiesList);
        setFormData(prev => {
          if (!prev.company && companiesList.length > 0) {
            const defaultCompany = companiesList.find(c => c.is_default) || companiesList[0];
            return { ...prev, company: defaultCompany.company_name || defaultCompany.name || "" };
          }
          return prev;
        });
      }

      // Fetch Drivers
      const driverRes = await fetch(`${API_BASE_URL}/drivers/lookup`, { headers });
      if (driverRes.ok) {
        const driverData = await driverRes.json();
        setDrivers(driverData.data || driverData);
      }

      // Fetch Vehicles
      const vehicleRes = await fetch(`${API_BASE_URL}/vehicles/lookup`, { headers });
      if (vehicleRes.ok) {
        const vehicleData = await vehicleRes.json();
        setVehicles(vehicleData.data || vehicleData);
      }

      // If amending and sourceData wasn't passed via state, fetch from server
      if (isAmend && amendedId && !sourceData) {
        try {
          const tripRes = await fetch(`${API_BASE_URL}/delivery-trips/${amendedId}`, { headers });
          if (tripRes.ok) {
            const tripData = await tripRes.json();
            setFormData({
              series: tripData.series || "",
              company: tripData.company || "",
              driver: tripData.driver || "",
              vehicle: tripData.vehicle || "",
              driver_address: tripData.driver_address || "",
              departure_time: tripData.departure_time || "",
              initial_email_notification_sent: tripData.initial_email_notification_sent || false,
              status: "Draft",
            });
            if (tripData.stops && tripData.stops.length > 0) {
              setStops(tripData.stops.map((s, idx) => ({
                id: s.id || idx + 1,
                customer: s.customer || "",
                address_name: s.address_name || "",
                locked: Boolean(s.locked),
                delivery_note: s.delivery_note || "",
                estimated_arrival: s.estimated_arrival || ""
              })));
            }
          }
        } catch (err) {
          console.error("Error fetching amended trip details:", err);
        }
      }
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  const handleNavigateForCreation = (path, entityType, currentList) => {
    sessionStorage.setItem("deliveryTripDraft", JSON.stringify(formData));
    sessionStorage.setItem("deliveryTripDraftStops", JSON.stringify(stops));
    sessionStorage.setItem("awaitingNewEntity", entityType);
    sessionStorage.setItem("oldEntityIds", JSON.stringify(currentList.map(item => item.company_name || item.full_name || item.license_plate || item.name || item.id)));
    navigate(path, { state: { returnTo: location.pathname } });
  };

  useEffect(() => {
    const draft = sessionStorage.getItem("deliveryTripDraft");
    if (draft) {
      setFormData(JSON.parse(draft));
      sessionStorage.removeItem("deliveryTripDraft");
    }
    const draftStops = sessionStorage.getItem("deliveryTripDraftStops");
    if (draftStops) {
      setStops(JSON.parse(draftStops));
      sessionStorage.removeItem("deliveryTripDraftStops");
    }

    fetchData();
  }, []);

  useEffect(() => {
    const awaiting = sessionStorage.getItem("awaitingNewEntity");
    if (!awaiting) return;

    const oldIdsStr = sessionStorage.getItem("oldEntityIds");
    if (!oldIdsStr) return;
    const oldIds = JSON.parse(oldIdsStr);

    let newList = [];
    let stateKey = "";

    if (awaiting === "company" && companies.length > 0) {
      newList = companies;
      stateKey = "company";
    } else if (awaiting === "driver" && drivers.length > 0) {
      newList = drivers;
      stateKey = "driver";
    } else if (awaiting === "vehicle" && vehicles.length > 0) {
      newList = vehicles;
      stateKey = "vehicle";
    }

    if (newList.length > 0) {
      const newlyCreatedCompanyName = awaiting === "company" ? sessionStorage.getItem("newlyCreatedCompany") : null;
      const newItem = newList.find(item => !oldIds.includes(item.company_name || item.full_name || item.license_plate || item.name || item.id))
        || (newlyCreatedCompanyName ? newList.find(item => (item.company_name || item.name) === newlyCreatedCompanyName) : null);
      if (newItem) {
        const val = newItem.company_name || newItem.full_name || newItem.license_plate || newItem.name || newItem.id;
        setFormData(prev => {
          const updates = { ...prev, [stateKey]: val };
          if (stateKey === "driver" && newItem.address) {
            updates.driver_address = newItem.address;
          }
          return updates;
        });
      }
      sessionStorage.removeItem("awaitingNewEntity");
      sessionStorage.removeItem("oldEntityIds");
      sessionStorage.removeItem("newlyCreatedCompany");
    }
  }, [companies, drivers, vehicles]);

  const handleOpenAddressModal = (target) => {
    setPreModalAddresses(addresses.map(a => a.address_title || a.name || a.id));
    setAddressModalTarget(target);
    setShowAddressModal(true);
  };

  const handleAddressCreated = (newAddr) => {
    if (!newAddr) return;
    const val = newAddr.address_title || newAddr.name || newAddr.id;
    if (val) {
      setAddresses(prev => {
        const exists = prev.some(a => (a.address_title || a.name || a.id) === val);
        return exists ? prev : [...prev, newAddr];
      });
      if (addressModalTarget === 'driver') {
        setFormData(prev => ({ ...prev, driver_address: val }));
      } else if (addressModalTarget) {
        setStops(prev => prev.map(s => s.id === addressModalTarget ? { ...s, address_name: val } : s));
      }
    }
    setPreModalAddresses(null);
    setAddressModalTarget(null);
  };

  const handleCloseAddressModal = async () => {
    setShowAddressModal(false);
    try {
      const token = localStorage.getItem("access_token");
      const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
      if (addrRes.ok) {
        const addrData = await addrRes.json();
        const newAddresses = addrData.data || addrData;
        setAddresses(newAddresses);

        if (preModalAddresses && addressModalTarget) {
          const newItem = newAddresses.find(a => !preModalAddresses.includes(a.address_title || a.name || a.id));
          if (newItem) {
            const val = newItem.address_title || newItem.name || newItem.id;
            if (addressModalTarget === 'driver') {
              setFormData(prev => ({ ...prev, driver_address: val }));
            } else {
              setStops(prev => prev.map(s => s.id === addressModalTarget ? { ...s, address_name: val } : s));
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    setPreModalAddresses(null);
    setAddressModalTarget(null);
    fetchData();
  };

  const handleOpenCustomerModal = (target) => {
    setPreModalCustomers(customers.map(c => c.customer_name || c.name || c.id));
    setCustomerModalTarget(target);
    setShowCustomerModal(true);
  };

  const handleCustomerCreated = async (newCust) => {
    setShowCustomerModal(false);
    if (newCust) {
      const val = newCust.customer_name || newCust.name || newCust.id;
      if (val) {
        setCustomers(prev => {
          const exists = prev.some(c => (c.customer_name || c.name || c.id) === val);
          return exists ? prev : [...prev, newCust];
        });
        if (customerModalTarget) {
          setStops(prev => prev.map(s => s.id === customerModalTarget ? { ...s, customer: val } : s));
        }
      }
    }
    setPreModalCustomers(null);
    setCustomerModalTarget(null);
    try {
      const token = localStorage.getItem("access_token");
      const custRes = await fetch(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
      if (custRes.ok) {
        const custData = await custRes.json();
        setCustomers(custData.data || custData);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCloseCustomerModal = async () => {
    setShowCustomerModal(false);
    try {
      const token = localStorage.getItem("access_token");
      const custRes = await fetch(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
      if (custRes.ok) {
        const custData = await custRes.json();
        const newCustomers = custData.data || custData;
        setCustomers(newCustomers);

        if (preModalCustomers && customerModalTarget) {
          const newItem = newCustomers.find(c => !preModalCustomers.includes(c.customer_name || c.name || c.id));
          if (newItem) {
            const val = newItem.customer_name || newItem.name || newItem.id;
            setStops(prev => prev.map(s => s.id === customerModalTarget ? { ...s, customer: val } : s));
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
    setPreModalCustomers(null);
    setCustomerModalTarget(null);
    fetchData();
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const missing = [];

    if (!formData.company || !formData.company.toString().trim()) {
      missing.push("Company");
    }

    if (!formData.vehicle || !formData.vehicle.toString().trim()) {
      missing.push("Vehicle");
    }

    if (missing.length > 0) {
      if (missing.length === 1) {
        alert(`${missing[0]} is required. Please select a ${missing[0].toLowerCase()}.`);
      } else {
        alert(`Please fill all required fields:\n• ${missing.join("\n• ")}`);
      }
      return;
    }

    // Check stops if any stop has data but missing customer
    if (stops && stops.length > 0) {
      for (let i = 0; i < stops.length; i++) {
        const stop = stops[i];
        const hasSomeData = (stop.customer && stop.customer.trim()) ||
          (stop.address_name && stop.address_name.trim()) ||
          (stop.delivery_note && stop.delivery_note.trim()) ||
          (stop.estimated_arrival && stop.estimated_arrival.trim());
        if (hasSomeData && (!stop.customer || !stop.customer.trim())) {
          alert(`Row #${i + 1} in Delivery Stops: Customer is required.`);
          return;
        }
      }
    }

    // Filter out completely blank stop rows
    const cleanedStops = stops.filter(s =>
      (s.customer && s.customer.trim()) ||
      (s.address_name && s.address_name.trim()) ||
      (s.delivery_note && s.delivery_note.trim()) ||
      (s.estimated_arrival && s.estimated_arrival.trim())
    );

    try {
      setLoading(true);
      const payload = { ...formData, stops: cleanedStops };
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const isUpdating = Boolean(isAmend && amendedId);
      const url = isUpdating
        ? `${API_BASE_URL}/delivery-trips/${amendedId}`
        : `${API_BASE_URL}/delivery-trips/`;
      const method = isUpdating ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        navigate(`/delivery-trips/${data?.id || amendedId}`);
      } else {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.detail || "Failed to save Delivery Trip");
      }
    } catch (error) {
      console.error("Error saving delivery trip:", error);
      alert("Error saving delivery trip");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Header - Matching CreatePickList */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => (isAmend && amendedId ? navigate(`/delivery-trips/${amendedId}`) : navigate('/delivery-trips'))}
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {isAmend ? (formData.series || `Delivery Trip ${amendedId}`) : `Create ${getDoctypeAlias('Delivery Trip')}`}
              </h1>
              <div className="clp-status-pill pl-status-pill">
                <div className="clp-status-dot" style={isAmend ? { background: '#64748b' } : {}} />
                {isAmend ? "Draft" : "Not Saved"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <PermissionGuard doctype="Delivery Trip" action="create">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={loading}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {loading ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </div>

        {/* Form Body & Separated Section Cards */}
        <div className="pl-body">
          <form onSubmit={handleSubmit} className="clp-section-stack">

            {/* SECTION 1: GENERAL DETAILS */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">
                      {getDoctypeAlias('General')} Details
                    </h3>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pl-grid-2">
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">Series</label>
                      <SearchableSelect
                        value={formData.series}
                        onChange={(val) => handleChange({ target: { name: "series", value: val } })}
                        options={seriesOptions.map(s => ({ value: s, label: s }))}
                        placeholder="Select Series..."
                        onCreateNew={() => navigate("/naming-series")}
                        createNewText="+ Create a new Series"
                      />
                    </div>
                  </div>

                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        Company <span className="req">*</span>
                      </label>
                      <SearchableSelect
                        value={formData.company}
                        onChange={(val) => handleChange({ target: { name: "company", value: val } })}
                        options={Array.isArray(companies) ? companies.map(c => ({ value: c.company_name || c.name || c.id, label: c.company_name || c.name })) : []}
                        placeholder="Select Company..."
                        onCreateNew={() => handleNavigateForCreation("/companies/new", "company", companies)}
                        createNewText="+ Create a new Company"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: DELIVERY DETAILS */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">02</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">
                      {getDoctypeAlias('Delivery')} Details
                    </h3>
                  </div>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pl-grid-2">
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">Driver</label>
                      <SearchableSelect
                        value={formData.driver}
                        onChange={(val) => {
                          handleChange({ target: { name: "driver", value: val } });
                          const selectedDriver = Array.isArray(drivers) ? drivers.find(d => (d.full_name || d.name || d.id) === val) : null;
                          if (selectedDriver && selectedDriver.address) {
                            handleChange({ target: { name: "driver_address", value: selectedDriver.address } });
                          }
                        }}
                        options={Array.isArray(drivers) ? drivers.map(d => ({ value: d.full_name || d.name || d.id, label: d.full_name || d.name })) : []}
                        placeholder="Select Driver..."
                        onCreateNew={() => handleNavigateForCreation("/drivers/new", "driver", drivers)}
                        createNewText="+ Create a new Driver"
                      />
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Driver Address</label>
                      <SearchableSelect
                        value={formData.driver_address}
                        onChange={(val) => handleChange({ target: { name: "driver_address", value: val } })}
                        options={Array.isArray(addresses) ? addresses.map(a => ({ value: a.address_title || a.name || a.id, label: a.address_title || a.name })) : []}
                        placeholder="Select address..."
                        onCreateNew={() => handleOpenAddressModal('driver')}
                        createNewText="+ Create a new Address"
                      />
                    </div>
                  </div>

                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        Vehicle <span className="req">*</span>
                      </label>
                      <SearchableSelect
                        value={formData.vehicle}
                        onChange={(val) => handleChange({ target: { name: "vehicle", value: val } })}
                        options={Array.isArray(vehicles) ? vehicles.map(v => ({ value: v.license_plate || v.name || v.id, label: v.license_plate || v.name })) : []}
                        placeholder="Select Vehicle..."
                        onCreateNew={() => handleNavigateForCreation("/vehicles/new", "vehicle", vehicles)}
                        createNewText="+ Create a new Vehicle"
                      />
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Departure Time</label>
                      <input
                        className="pl-input"
                        type="datetime-local"
                        name="departure_time"
                        value={formData.departure_time}
                        onChange={handleChange}
                      />
                      <span className="pl-field-help" style={{ marginLeft: 0, marginTop: '2px' }}>
                        Time zone: Asia/Kolkata
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 3: DELIVERY STOPS */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">03</div>
                  <div className="clp-section-title-wrap">
                    <h3 className="clp-section-title">
                      Delivery Stops
                    </h3>
                  </div>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--pl-text-muted, #64748b)', fontWeight: 500 }}>
                  {stops.length} {stops.length === 1 ? 'stop' : 'stops'} configured
                </span>
              </div>
              <div className="clp-section-body">
                <DeliveryTripStopsTable
                  stops={stops}
                  setStops={setStops}
                  customers={customers}
                  addresses={addresses}
                  onAddCustomer={(stopId) => handleOpenCustomerModal(stopId)}
                  onAddAddress={(stopId) => handleOpenAddressModal(stopId)}
                />
              </div>
            </div>

          </form>
        </div>
      </div>

      {showAddressModal && (
        <AddressModal
          isOpen={showAddressModal}
          onSubmit={handleAddressCreated}
          onClose={handleCloseAddressModal}
        />
      )}

      {showCustomerModal && (
        <CustomerModal
          isOpen={showCustomerModal}
          onSuccess={handleCustomerCreated}
          onClose={handleCloseCustomerModal}
        />
      )}
    </>
  );
};

export default CreateDeliveryTrip;