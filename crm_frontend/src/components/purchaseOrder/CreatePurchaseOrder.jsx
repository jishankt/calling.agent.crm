import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { Settings, Barcode, MoreVertical } from "lucide-react";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";

import SearchableSelect from "../common/SearchableSelect";
import ItemTable from "../item/ItemTable";
import PurchaseTaxTable, { fetchAndApplyTaxTemplate } from "./PurchaseTaxTable";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import SupplierModal from "../supplier/SupplierModal";
import CostCenterForm from '../CostCenter/CostCenterForm';
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from "react-router-dom";
import { getExchangeRate } from "../../services/exchangeRateService";
import { getShippingRuleLookup as getShippingRules } from "../../services/shippingRuleService";
import { getIncotermLookup as getIncoterms } from "../../services/incotermService";
import GlobalAddressSection from "../common/GlobalAddressSection";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  /* ================================================================
     THEME TOKENS: LIGHT THEME (DEFAULT) - MATCHING BOM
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
    --clp-bg: #f8fafc;
    --clp-card-bg: #ffffff;
    --clp-card-header-bg: #ffffff;
    --clp-border: #e2e8f0;
    --clp-border-subtle: #f1f5f9;
    --clp-input-bg: #ffffff;
    --clp-input-border: #cbd5e1;
    --clp-input-hover: #94a3b8;
    --clp-text-primary: #0f172a;
    --clp-text-secondary: #475569;
    --clp-text-muted: #64748b;
    --clp-primary: #2563eb;
    --clp-primary-tint: #eff6ff;

    background: var(--pl-bg);
    min-height: calc(100vh - 72px);
    display: flex;
    flex-direction: column;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: var(--pl-text);
    font-size: 13.5px;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME (APPLIED WHEN [data-theme="dark"]) - MATCHING BOM
     ================================================================ */
  html[data-theme="dark"] .pl-form-shell,
  [data-theme="dark"] .pl-form-shell {
    color-scheme: dark;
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
    --clp-bg: #0b0f19;
    --clp-card-bg: #111726;
    --clp-card-header-bg: #111726;
    --clp-border: #1e293b;
    --clp-border-subtle: #1e293b;
    --clp-input-bg: #0b0e17;
    --clp-input-border: #263445;
    --clp-input-hover: #3e546e;
    --clp-text-primary: #f1f5f9;
    --clp-text-secondary: #94a3b8;
    --clp-text-muted: #64748b;
    --clp-primary: #00A878;
    --clp-primary-tint: rgba(0, 168, 120, 0.15);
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

  /* Back Button (Matching BOM / PickList) */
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
    color: var(--pl-text, #0f172a) !important;
    letter-spacing: -0.01em !important;
    margin: 0 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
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
  .clp-save-btn-compact,
  .clp-save-btn-compact .button-outer,
  .clp-save-btn-compact .button-inner {
    border-radius: 8px !important;
  }
  .clp-status-dot, .pl-status-dot {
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
    margin-left: auto !important;
  }

  /* 3D Primary Button (Exact from BOM / PickList) */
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

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR (From BOM Create Page)
     ================================================================ */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    -webkit-overflow-scrolling: touch !important;
    scrollbar-width: none !important;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar { display: none !important; }
  .clp-step-item {
    flex: 1 0 auto !important;
    min-width: max-content !important;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    padding: 0 16px !important;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transform: none !important;
    transition: all 0.15s ease;
    white-space: nowrap !important;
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
    width: 20px !important;
    height: 20px !important;
    border-radius: 50% !important;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-family: 'DM Sans', sans-serif !important;
    flex-shrink: 0 !important;
  }
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  .clp-step-info {
    min-width: max-content !important;
    overflow: visible !important;
    display: inline-flex !important;
    flex-direction: row !important;
    align-items: center !important;
  }
  .clp-step-title {
    display: inline-block !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif !important;
    white-space: nowrap !important;
    overflow: visible !important;
    text-overflow: clip !important;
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
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
  }

  /* Reset any nested so-card container to avoid double borders/padding */
  .pl-form-container .so-card,
  .clp-section-card .so-card {
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    padding: 0 !important;
    box-shadow: none !important;
    margin-bottom: 0 !important;
  }
  .pl-form-container .so-card-header,
  .clp-section-card .so-card-header {
    display: none !important;
  }

  /* ================================================================
     SECTION CARDS & GRID LAYOUT (MATCHING TERRITORY CREATE PAGE)
     ================================================================ */
  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
  }

  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 10px;
    box-shadow: var(--pl-card-shadow);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    overflow: visible;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-section-card:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-section-header {
    padding: 10px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: default;
    user-select: none;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    border-radius: 9px 9px 0 0;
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
    gap: 1px;
    min-width: 0;
  }

  .clp-section-title {
    font-size: 13px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    letter-spacing: -0.01em !important;
    margin: 0 !important;
    display: flex !important;
    align-items: center !important;
    gap: 7px !important;
    word-break: break-word;
    font-family: 'DM Sans', sans-serif !important;
  }

  .clp-section-desc {
    font-size: 11px;
    color: var(--pl-text-muted);
    margin: 0;
    word-break: break-word;
  }

  .clp-section-body {
    padding: 14px 18px;
    box-sizing: border-box;
    width: 100%;
  }

  /* ================================================================
     HEADINGS & SECTION STYLES (MATCHING BOM EXACTLY)
     ================================================================ */
  .pl-section-title {
    font-size: 13px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    margin-bottom: 12px !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    font-family: 'DM Sans', sans-serif !important;
    letter-spacing: normal !important;
    text-transform: none !important;
  }

  .clp-section-number-badge {
    width: 22px !important;
    height: 22px !important;
    border-radius: 5px !important;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0 !important;
    font-family: 'DM Sans', sans-serif !important;
  }
  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
  }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 18px 0;
  }

  .pl-grid-2,
  .clp-grid-2:not([data-custom-grid-override="true"]) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    column-gap: 24px;
    row-gap: 14px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .pl-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .pl-field-group,
  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 100%;
    min-width: 0;
  }
  .pl-field-label, .so-label, .clp-label {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 3px !important;
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--pl-field-label) !important;
    font-family: inherit !important;
    text-transform: none !important;
    letter-spacing: normal !important;
    margin-bottom: 0 !important;
  }
  .pl-field-label .req, .so-label .so-star, .clp-required-star {
    color: #ef4444 !important;
    margin-left: 2px !important;
    font-weight: 600 !important;
  }

  /* ================================================================
     INPUT FIELDS & SELECTS (MATCHING BOM EXACTLY)
     ================================================================ */
  .pl-input, .pl-select, .so-input, .so-select, .clp-input, .clp-select {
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
    font-family: inherit !important;
  }
  .pl-input:focus, .pl-input.dropdown-open, .pl-select:focus, .so-input:focus, .so-select:focus, .clp-input:focus, .clp-select:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
  }
  html[data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-input.dropdown-open,
  [data-theme="dark"] .pl-input.dropdown-open,
  html[data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .pl-select:focus,
  html[data-theme="dark"] .so-input:focus,
  [data-theme="dark"] .so-input:focus,
  html[data-theme="dark"] .so-select:focus,
  [data-theme="dark"] .so-select:focus,
  html[data-theme="dark"] .clp-input:focus,
  [data-theme="dark"] .clp-input:focus,
  html[data-theme="dark"] .clp-select:focus,
  [data-theme="dark"] .clp-select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }
  .pl-input:disabled, .pl-input[readonly], .so-input:disabled, .so-input[readonly], .clp-input:disabled, .clp-input[readonly] {
    background: #f8fafc !important;
    color: #475569 !important;
    cursor: not-allowed !important;
    border-color: #e2e8f0 !important;
  }
  html[data-theme="dark"] .pl-input:disabled,
  html[data-theme="dark"] .pl-input[readonly],
  html[data-theme="dark"] .so-input:disabled,
  html[data-theme="dark"] .so-input[readonly],
  html[data-theme="dark"] .clp-input:disabled,
  html[data-theme="dark"] .clp-input[readonly],
  [data-theme="dark"] .pl-input:disabled,
  [data-theme="dark"] .pl-input[readonly],
  [data-theme="dark"] .so-input:disabled,
  [data-theme="dark"] .so-input[readonly],
  [data-theme="dark"] .clp-input:disabled,
  [data-theme="dark"] .clp-input[readonly] {
    background: #0b0e17 !important;
    color: #94a3b8 !important;
    border-color: #1e293b !important;
  }
  .pl-input[type="date"] {
    position: relative;
    cursor: pointer;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    margin-right: -2px;
  }
  html[data-theme="dark"] .pl-input[type="date"],
  [data-theme="dark"] .pl-input[type="date"] {
    color-scheme: dark !important;
  }
  html[data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1) brightness(1.2) !important;
  }

  .pl-select option, .so-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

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
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--pl-checkbox-title) !important;
    user-select: none;
    font-family: inherit;
  }
  .pl-form-shell input[type="number"] {
    text-align: right;
  }
  .pl-form-shell input[type="checkbox"]:not(.pl-checkbox),
  .so-table input[type="checkbox"] {
    width: 15px !important;
    height: 15px !important;
    cursor: pointer;
    accent-color: #2563eb !important;
    border-radius: 4px;
    margin: 0;
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox {
    appearance: none !important;
    -webkit-appearance: none !important;
    position: relative;
    width: 38px !important;
    height: 20px !important;
    border-radius: 6px !important;
    background: #e2e8f0 !important;
    border: 1.2px solid #cbd5e1 !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
    cursor: pointer;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    flex-shrink: 0;
    margin: 0;
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox::before {
    content: "×";
    position: absolute;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    line-height: 1;
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox::after {
    content: "|||";
    position: absolute;
    left: 1.5px;
    top: 1px;
    width: 16px;
    height: 16px;
    border-radius: 4.5px;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 7px;
    letter-spacing: 0.5px;
    color: #cbd5e1;
    font-weight: 700;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox:checked::before {
    content: "✓";
    left: 5px;
    right: auto;
    color: #ffffff;
    font-size: 11px;
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox:checked::after {
    transform: translateX(17.5px);
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::before,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::before {
    color: #94A3B8;
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::after,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::after {
    background: #F8FAFC;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    color: #94A3B8;
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4);
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked::before,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked::before {
    color: #ffffff;
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"]:not(.pl-checkbox),
  [data-theme="dark"] .pl-form-shell input[type="checkbox"]:not(.pl-checkbox),
  html[data-theme="dark"] .so-table input[type="checkbox"],
  [data-theme="dark"] .so-table input[type="checkbox"] {
    accent-color: #00A878 !important;
  }

  .pl-form-shell table input[type="checkbox"],
  .pl-form-shell table input[type="checkbox"].pl-checkbox {
    appearance: auto !important;
    -webkit-appearance: checkbox !important;
    width: 15px !important;
    height: 15px !important;
    border-radius: 4px !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    accent-color: #2563eb !important;
  }
  .pl-form-shell table input[type="checkbox"]::before,
  .pl-form-shell table input[type="checkbox"]::after {
    display: none !important;
    content: none !important;
  }
  html[data-theme="dark"] .pl-form-shell table input[type="checkbox"],
  [data-theme="dark"] .pl-form-shell table input[type="checkbox"] {
    accent-color: #00A878 !important;
  }
  /* ================================================================
     TABLE STYLES & SIZES (MATCHING BOM EXACTLY)
     ================================================================ */
  .pl-table-wrapper, .so-table-wrap {
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch;
    width: 100% !important;
    max-width: 100% !important;
    border: 1px solid var(--pl-table-wrapper-border) !important;
    border-radius: 8px !important;
    background: var(--pl-table-wrapper-bg) !important;
  }
  .pl-table-wrapper::-webkit-scrollbar, .so-table-wrap::-webkit-scrollbar { height: 6px; }
  .pl-table-wrapper::-webkit-scrollbar-thumb, .so-table-wrap::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 3px;
  }

  .pl-table, .so-table {
    width: 100% !important;
    border-collapse: collapse !important;
    font-size: 12px !important;
    min-width: 780px;
  }
  .pl-table th, .so-table th {
    background: var(--pl-th-bg) !important;
    color: var(--pl-th-color) !important;
    font-weight: 600 !important;
    padding: 8px 12px !important;
    border-bottom: 1px solid var(--pl-th-border) !important;
    border-right: 1px solid var(--pl-th-border) !important;
    text-align: left !important;
    white-space: nowrap !important;
    font-size: 10.5px !important;
    letter-spacing: 0.02em !important;
    text-transform: uppercase !important;
    font-family: inherit !important;
  }
  .pl-table th:last-child, .so-table th:last-child {
    border-right: none !important;
  }
  .pl-table td, .so-table td {
    padding: 6px 10px !important;
    border-bottom: 1px solid var(--pl-td-border) !important;
    border-right: 1px solid var(--pl-td-border) !important;
    color: var(--pl-td-color) !important;
    vertical-align: middle !important;
    position: relative !important;
    font-size: 12px !important;
    background: transparent !important;
  }
  .pl-table td:last-child, .so-table td:last-child {
    border-right: none !important;
  }
  .pl-table tr:last-child td, .so-table tr:last-child td {
    border-bottom: none !important;
  }
  .pl-table tr:hover td, .so-table tr:hover td {
    background: var(--pl-td-hover) !important;
  }

  /* Table Input Fields */
  .pl-table-input, .so-ti, .pst-input {
    height: 28px !important;
    background: var(--pl-table-input-bg) !important;
    border: 1px solid var(--pl-table-input-border) !important;
    border-radius: 6px !important;
    padding: 0 8px !important;
    color: var(--pl-table-input-text) !important;
    font-size: 11.5px !important;
    outline: none !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: inherit !important;
    transition: border-color 0.15s, box-shadow 0.15s !important;
  }
  .pl-table-input:focus, .so-ti:focus, .pst-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
  }
  html[data-theme="dark"] .pl-table-input:focus,
  [data-theme="dark"] .pl-table-input:focus,
  html[data-theme="dark"] .so-ti:focus,
  [data-theme="dark"] .so-ti:focus,
  html[data-theme="dark"] .pst-input:focus,
  [data-theme="dark"] .pst-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }

  /* Table Select Dropdowns (Type, Account Head, Payment Term) */
  select.so-ti,
  select.pst-input {
    appearance: none !important;
    -webkit-appearance: none !important;
    -moz-appearance: none !important;
    height: 28px !important;
    background-color: var(--pl-table-input-bg) !important;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>") !important;
    background-repeat: no-repeat !important;
    background-position: right 8px center !important;
    background-size: 12px 12px !important;
    padding: 0 24px 0 8px !important;
    border: 1px solid var(--pl-table-input-border) !important;
    border-radius: 6px !important;
    color: var(--pl-table-input-text) !important;
    font-size: 11.5px !important;
    font-family: inherit !important;
    outline: none !important;
    width: 100% !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    transition: border-color 0.15s, box-shadow 0.15s !important;
  }
  select.so-ti:focus,
  select.pst-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
  }
  html[data-theme="dark"] select.so-ti,
  [data-theme="dark"] select.so-ti,
  html[data-theme="dark"] select.pst-input,
  [data-theme="dark"] select.pst-input {
    appearance: none !important;
    -webkit-appearance: none !important;
    -moz-appearance: none !important;
    background-color: var(--pl-table-input-bg) !important;
    border-color: var(--pl-table-input-border) !important;
    color: var(--pl-table-input-text) !important;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>") !important;
    background-repeat: no-repeat !important;
    background-position: right 8px center !important;
    background-size: 12px 12px !important;
  }
  html[data-theme="dark"] select.so-ti:focus,
  [data-theme="dark"] select.so-ti:focus,
  html[data-theme="dark"] select.pst-input:focus,
  [data-theme="dark"] select.pst-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }
  select.so-ti:has(option:checked[value=""]),
  select.pst-input:has(option:checked[value=""]) {
    color: var(--pl-text-muted) !important;
  }
  select.so-ti option,
  select.pst-input option {
    background: var(--pl-card-bg) !important;
    color: var(--pl-text) !important;
    font-size: 12px !important;
    padding: 6px 10px !important;
  }
  html[data-theme="dark"] select.so-ti option,
  [data-theme="dark"] select.so-ti option,
  html[data-theme="dark"] select.pst-input option,
  [data-theme="dark"] select.pst-input option {
    background: #151D27 !important;
    color: #F1F5F9 !important;
  }
  select.so-ti option[value="CREATE_NEW"],
  select.pst-input option[value="CREATE_NEW"] {
    font-weight: 600 !important;
    color: #099268 !important;
  }
  html[data-theme="dark"] select.so-ti option[value="CREATE_NEW"],
  [data-theme="dark"] select.so-ti option[value="CREATE_NEW"],
  html[data-theme="dark"] select.pst-input option[value="CREATE_NEW"],
  [data-theme="dark"] select.pst-input option[value="CREATE_NEW"] {
    color: #00A878 !important;
  }

  .ro-cell {
    display: flex !important;
    align-items: center !important;
    height: 28px !important;
    padding: 0 8px !important;
    font-size: 11.5px !important;
    color: var(--pl-td-color) !important;
    background: var(--pl-table-input-bg) !important;
    border-radius: 6px !important;
    border: 1px solid transparent !important;
  }

  .pl-row-action-btn, .del-btn {
    background: transparent !important;
    border: none !important;
    color: var(--pl-text-muted) !important;
    cursor: pointer !important;
    padding: 4px !important;
    border-radius: 4px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    transition: all 0.15s !important;
    font-size: 14px !important;
  }
  .pl-row-action-btn:hover, .del-btn:hover {
    color: #ef4444 !important;
    background: rgba(239, 68, 68, 0.12) !important;
  }

  .pl-btn-secondary, .so-btn-ghost {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 5px !important;
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 10px !important;
    border-radius: 6px !important;
    border: 1px solid var(--pl-btn-secondary-border) !important;
    background: var(--pl-btn-secondary-bg) !important;
    color: var(--pl-btn-secondary-text) !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    transition: all 0.15s ease !important;
    outline: none !important;
    white-space: nowrap !important;
    font-family: inherit !important;
  }
  .pl-btn-secondary:hover, .so-btn-ghost:hover {
    background: var(--pl-btn-secondary-hover-bg) !important;
    border-color: #94a3b8 !important;
  }

  /* ================================================================
     DROPDOWNS & CREATE NEW BUTTONS (MATCHING BOM EXACTLY)
     ================================================================ */
  .status-dropdown-menu,
  .searchable-select-menu {
    background: var(--pl-card-bg) !important;
    border: 1px solid var(--pl-card-border) !important;
    border-radius: 8px !important;
    box-shadow: 0 8px 24px rgba(0,0,0,0.15) !important;
    overflow: hidden !important;
    display: flex !important;
    flex-direction: column !important;
    z-index: 99999 !important;
  }
  .item-table-dropdown {
    background: var(--pl-card-bg) !important;
    border: 1px solid var(--pl-card-border) !important;
    border-radius: 8px !important;
    box-shadow: 0 8px 24px rgba(0,0,0,0.15) !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    display: block !important;
    z-index: 99999 !important;
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu,
  html[data-theme="dark"] .searchable-select-menu,
  [data-theme="dark"] .searchable-select-menu,
  html[data-theme="dark"] .item-table-dropdown,
  [data-theme="dark"] .item-table-dropdown {
    box-shadow: 0 8px 24px rgba(0,0,0,0.5) !important;
  }

  .status-dropdown-option,
  .searchable-select-item,
  .item-table-dropdown-item {
    padding: 7px 10px !important;
    font-size: 12px !important;
    cursor: pointer !important;
    color: var(--pl-td-color) !important;
    transition: background 0.15s, color 0.15s !important;
    background: transparent !important;
    white-space: nowrap !important;
    text-align: left !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    border-bottom: 1px solid var(--pl-td-border) !important;
    box-sizing: border-box !important;
  }
  .status-dropdown-option:hover,
  .searchable-select-item:hover,
  .item-table-dropdown-item:hover {
    background: var(--pl-td-hover) !important;
    color: var(--pl-text) !important;
  }
  .status-dropdown-option.selected,
  .searchable-select-item.selected {
    background: #eff6ff !important;
    color: #2563eb !important;
    font-weight: 600 !important;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected,
  html[data-theme="dark"] .searchable-select-item.selected,
  [data-theme="dark"] .searchable-select-item.selected {
    background: rgba(59, 130, 246, 0.2) !important;
    color: #60a5fa !important;
  }

  /* Create New Buttons in Dropdowns */
  .status-dropdown-create-btn,
  .searchable-select-action,
  .item-table-dropdown-action {
    display: flex !important;
    align-items: center !important;
    gap: 7px !important;
    padding: 8px 12px !important;
    border-top: 1px solid var(--pl-card-border) !important;
    background: var(--pl-bg) !important;
    color: #2563eb !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    transition: background 0.15s, color 0.15s !important;
    user-select: none !important;
    text-align: left !important;
    box-sizing: border-box !important;
  }
  .status-dropdown-create-btn:hover,
  .searchable-select-action:hover,
  .item-table-dropdown-action:hover {
    background: rgba(37, 99, 235, 0.08) !important;
    color: #1d4ed8 !important;
  }
  html[data-theme="dark"] .status-dropdown-create-btn,
  [data-theme="dark"] .status-dropdown-create-btn,
  html[data-theme="dark"] .searchable-select-action,
  [data-theme="dark"] .searchable-select-action,
  html[data-theme="dark"] .item-table-dropdown-action,
  [data-theme="dark"] .item-table-dropdown-action {
    color: #00A878 !important;
    background: var(--pl-bg) !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover,
  html[data-theme="dark"] .searchable-select-action:hover,
  [data-theme="dark"] .searchable-select-action:hover,
  html[data-theme="dark"] .item-table-dropdown-action:hover,
  [data-theme="dark"] .item-table-dropdown-action:hover {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34D399 !important;
  }

  /* Responsive Rules */
  @media (max-width: 1024px) {
    .clp-header, .pl-header { padding: 0 16px !important; }
    .pl-body { padding: 16px 16px 36px !important; }
    .pl-form-container { padding: 20px 22px !important; }
    .pl-grid-2, .clp-grid-2:not([data-custom-grid-override="true"]) { column-gap: 20px; }
  }

  @media (max-width: 900px) {
    .clp-stepper-bar {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      scrollbar-width: none !important;
      padding: 4px 0 12px 0 !important;
      gap: 8px !important;
      width: 100% !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      padding: 0 14px !important;
      height: 36px !important;
      gap: 7px !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      flex-direction: row !important;
      align-items: center !important;
      min-width: max-content !important;
      overflow: visible !important;
    }
    .clp-step-title {
      display: inline-block !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      max-height: 48px !important;
      padding: 0 12px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: visible !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 86px !important;
      min-width: 86px !important;
      max-width: 86px !important;
      height: 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 10.5px !important;
      padding-left: 17px !important;
      white-space: nowrap !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 20px !important;
      height: 20px !important;
      left: 2.5px !important;
      top: 2.5px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 11px !important;
      height: 11px !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      line-height: 1.2 !important;
      margin: 0 !important;
      padding: 0 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex: 0 1 auto !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
      font-size: 9.5px !important;
      padding: 2px 6px !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    .pl-grid-2,
    .clp-grid-2:not([data-custom-grid-override="true"]) {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
    .pl-body {
      padding: 12px 10px 32px !important;
      gap: 12px !important;
    }
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px !important;
    }
    .clp-form-column {
      gap: 12px !important;
    }
    .clp-section-header {
      padding: 10px 14px !important;
    }
    .clp-section-body {
      padding: 12px 14px !important;
    }
    .clp-stepper-bar {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      scrollbar-width: none !important;
      padding: 4px 0 10px 0 !important;
      gap: 7px !important;
      width: 100% !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      padding: 0 13px !important;
      height: 34px !important;
      gap: 7px !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      flex-direction: row !important;
      align-items: center !important;
      min-width: max-content !important;
      overflow: visible !important;
    }
    .clp-step-title {
      font-size: 11.5px !important;
      font-weight: 600 !important;
      display: inline-block !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }
  }

  /* HIGH-SPECIFICITY OVERRIDES - GUARANTEES STEPPER TAB NAMES ALWAYS VISIBLE ON ALL SCREENS */
  #root .pl-form-shell .po-stepper-bar,
  #root .pl-form-shell .clp-stepper-bar,
  .pl-form-shell .po-stepper-bar,
  .pl-form-shell .clp-stepper-bar,
  div.pl-form-shell .po-stepper-bar,
  div.pl-form-shell .clp-stepper-bar,
  .po-stepper-bar,
  .clp-stepper-bar {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 8px !important;
    padding: 4px 0 12px 0 !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    -webkit-overflow-scrolling: touch !important;
    scrollbar-width: none !important;
    flex-wrap: nowrap !important;
    width: 100% !important;
  }
  #root .pl-form-shell .po-stepper-bar::-webkit-scrollbar,
  #root .pl-form-shell .clp-stepper-bar::-webkit-scrollbar,
  .pl-form-shell .po-stepper-bar::-webkit-scrollbar,
  .pl-form-shell .clp-stepper-bar::-webkit-scrollbar {
    display: none !important;
  }

  #root .pl-form-shell .po-step-item,
  #root .pl-form-shell .clp-step-item,
  #root .pl-form-shell .clp-stepper-bar .po-step-item,
  #root .pl-form-shell .clp-stepper-bar .clp-step-item,
  .pl-form-shell .po-step-item,
  .pl-form-shell .clp-step-item,
  div.pl-form-shell .po-step-item,
  div.pl-form-shell .clp-step-item,
  .po-step-item,
  .clp-step-item {
    flex: 1 0 auto !important;
    width: auto !important;
    min-width: max-content !important;
    max-width: none !important;
    height: 36px !important;
    min-height: 36px !important;
    padding: 0 14px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    white-space: nowrap !important;
    box-sizing: border-box !important;
    border-radius: 9px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
  }

  #root .pl-form-shell .po-step-info,
  #root .pl-form-shell .clp-step-info,
  #root .pl-form-shell .po-step-item .po-step-info,
  #root .pl-form-shell .clp-step-item .clp-step-info,
  .pl-form-shell .po-step-info,
  .pl-form-shell .clp-step-info,
  div.pl-form-shell .po-step-info,
  div.pl-form-shell .clp-step-info,
  .po-step-info,
  .clp-step-info {
    display: inline-flex !important;
    visibility: visible !important;
    opacity: 1 !important;
    flex-direction: row !important;
    align-items: center !important;
    min-width: max-content !important;
    width: auto !important;
    overflow: visible !important;
  }

  #root .pl-form-shell .po-step-title,
  #root .pl-form-shell .clp-step-title,
  #root .pl-form-shell .po-step-item .po-step-title,
  #root .pl-form-shell .clp-step-item .clp-step-title,
  .pl-form-shell .po-step-title,
  .pl-form-shell .clp-step-title,
  div.pl-form-shell .po-step-title,
  div.pl-form-shell .clp-step-title,
  .po-step-title,
  .clp-step-title {
    display: inline-block !important;
    visibility: visible !important;
    opacity: 1 !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    white-space: nowrap !important;
    overflow: visible !important;
    text-overflow: clip !important;
    width: auto !important;
    color: #0f172a !important;
    font-family: 'DM Sans', sans-serif !important;
  }

  #root .pl-form-shell .po-step-item.active,
  #root .pl-form-shell .clp-step-item.active,
  .pl-form-shell .po-step-item.active,
  .pl-form-shell .clp-step-item.active,
  .po-step-item.active,
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15) !important;
  }

  #root .pl-form-shell .po-step-item.active .po-step-title,
  #root .pl-form-shell .clp-step-item.active .clp-step-title,
  .pl-form-shell .po-step-item.active .po-step-title,
  .pl-form-shell .clp-step-item.active .clp-step-title,
  .po-step-item.active .po-step-title,
  .clp-step-item.active .clp-step-title {
    color: #1d4ed8 !important;
    font-weight: 700 !important;
  }

  #root .pl-form-shell .po-step-badge,
  #root .pl-form-shell .clp-step-badge,
  .pl-form-shell .po-step-badge,
  .pl-form-shell .clp-step-badge,
  .po-step-badge,
  .clp-step-badge {
    width: 20px !important;
    height: 20px !important;
    border-radius: 50% !important;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    flex-shrink: 0 !important;
  }

  #root .pl-form-shell .po-step-item.active .po-step-badge,
  #root .pl-form-shell .clp-step-item.active .clp-step-badge,
  .pl-form-shell .po-step-item.active .po-step-badge,
  .pl-form-shell .clp-step-item.active .clp-step-badge,
  .po-step-item.active .po-step-badge,
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item,
  [data-theme="dark"] #root .pl-form-shell .po-step-item,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item,
  html[data-theme="dark"] .po-step-item,
  [data-theme="dark"] .po-step-item,
  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item {
    background: #111726 !important;
    border: 1px solid #1e293b !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item:not(.active):hover,
  [data-theme="dark"] #root .pl-form-shell .po-step-item:not(.active):hover,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item:not(.active):hover,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item:not(.active):hover {
    background: #151d30 !important;
    border-color: #263445 !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item.active,
  [data-theme="dark"] #root .pl-form-shell .po-step-item.active,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item.active,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item.active,
  html[data-theme="dark"] .po-step-item.active,
  [data-theme="dark"] .po-step-item.active,
  html[data-theme="dark"] .clp-step-item.active,
  [data-theme="dark"] .clp-step-item.active {
    background: rgba(0, 168, 120, 0.15) !important;
    border: 1px solid #00A878 !important;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25) !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-badge,
  [data-theme="dark"] #root .pl-form-shell .po-step-badge,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-badge,
  [data-theme="dark"] #root .pl-form-shell .clp-step-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-badge,
  [data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-badge,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-title,
  [data-theme="dark"] #root .pl-form-shell .po-step-title,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-title,
  [data-theme="dark"] #root .pl-form-shell .clp-step-title,
  html[data-theme="dark"] .po-step-title,
  [data-theme="dark"] .po-step-title,
  html[data-theme="dark"] .clp-step-title,
  [data-theme="dark"] .clp-step-title {
    color: #f1f5f9 !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-title,
  [data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-title,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-title,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-title,
  html[data-theme="dark"] .po-step-item.active .po-step-title,
  [data-theme="dark"] .po-step-item.active .po-step-title,
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700 !important;
  }

  @media (max-width: 600px) {
    #root .pl-form-shell .po-stepper-bar,
    #root .pl-form-shell .clp-stepper-bar,
    .po-stepper-bar,
    .clp-stepper-bar {
      gap: 7px !important;
      padding: 3px 0 10px 0 !important;
      display: flex !important;
      overflow-x: auto !important;
      width: 100% !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      flex: 0 0 auto !important;
      width: auto !important;
      min-width: max-content !important;
      max-width: none !important;
      height: 34px !important;
      min-height: 34px !important;
      padding: 0 12px !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 7px !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      min-width: max-content !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-title,
    #root .pl-form-shell .clp-step-title,
    .po-step-title,
    .clp-step-title {
      font-size: 11.5px !important;
      font-weight: 600 !important;
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      white-space: nowrap !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-badge,
    #root .pl-form-shell .clp-step-badge,
    .po-step-badge,
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
  }

  @media (max-width: 480px) {
    #root .pl-form-shell .clp-header,
    .clp-header, .pl-header {
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      padding: 0 8px !important;
      gap: 6px !important;
    }
    #root .pl-form-shell .clp-header-left,
    .clp-header-left, .pl-header-left,
    #root .pl-form-shell .clp-title-row,
    .clp-title-row, .pl-title-row {
      gap: 6px !important;
    }
    #root .pl-form-shell .uiverse-back-btn,
    .uiverse-back-btn {
      width: 78px !important;
      min-width: 78px !important;
      max-width: 78px !important;
      height: 26px !important;
      padding-right: 6px !important;
    }
    #root .pl-form-shell .uiverse-back-btn .btn-label,
    .uiverse-back-btn .btn-label {
      font-size: 9.5px !important;
      padding-left: 15px !important;
    }
    #root .pl-form-shell .uiverse-back-btn .green-box,
    #root .pl-form-shell .uiverse-back-btn .back-arrow-box,
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 18px !important;
      height: 18px !important;
      left: 2px !important;
      top: 2px !important;
      padding-left: 3.5px !important;
    }
    #root .pl-form-shell .clp-title,
    .clp-title, .pl-title {
      font-size: 11.5px !important;
    }
    #root .pl-form-shell .clp-status-pill,
    .clp-status-pill, .pl-status-pill {
      font-size: 8.5px !important;
      padding: 1.5px 5px !important;
    }
    #root .pl-form-shell .clp-save-btn-compact .button-inner,
    .clp-save-btn-compact .button-inner {
      height: 26px !important;
      min-height: 26px !important;
      padding: 0 8px !important;
    }
    #root .pl-form-shell .clp-save-btn-compact .button-inner span,
    .clp-save-btn-compact .button-inner span {
      font-size: 10px !important;
      gap: 4px !important;
    }
    #root .pl-form-shell .po-stepper-bar,
    #root .pl-form-shell .clp-stepper-bar,
    .po-stepper-bar,
    .clp-stepper-bar {
      gap: 6px !important;
      padding: 2px 0 8px 0 !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    #root .pl-form-shell .clp-stepper-bar .po-step-item,
    #root .pl-form-shell .clp-stepper-bar .clp-step-item,
    .pl-form-shell .po-step-item,
    .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      padding: 0 11px !important;
      height: 32px !important;
      min-height: 32px !important;
      width: auto !important;
      min-width: max-content !important;
      gap: 6px !important;
      display: inline-flex !important;
      align-items: center !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    #root .pl-form-shell .po-step-item .po-step-info,
    #root .pl-form-shell .clp-step-item .clp-step-info,
    .pl-form-shell .po-step-info,
    .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      min-width: max-content !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-title,
    #root .pl-form-shell .clp-step-title,
    #root .pl-form-shell .po-step-item .po-step-title,
    #root .pl-form-shell .clp-step-item .clp-step-title,
    .pl-form-shell .po-step-title,
    .pl-form-shell .clp-step-title,
    .po-step-title,
    .clp-step-title {
      font-size: 11px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      overflow: visible !important;
      text-overflow: clip !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-badge,
    #root .pl-form-shell .clp-step-badge,
    .po-step-badge,
    .clp-step-badge {
      width: 17px !important;
      height: 17px !important;
      font-size: 9.5px !important;
      flex-shrink: 0 !important;
    }
  }
`;

const TABS = [
  { id: "Details", badge: "01", label: "Details" },
  { id: "Address & Contact", badge: "02", label: "Address & Contact" },
  { id: "Terms", badge: "03", label: "Terms" },
  { id: "More Info", badge: "04", label: "More Info" },
];

const CreatePurchase = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const companyCurrency = useCompanyCurrency();
  const [activeTab, setActiveTab] = useState("Details");

  const [form, setForm] = useState(() => {
    const navEntries = window.performance?.getEntriesByType?.("navigation");
    const isReload = navEntries && navEntries.length > 0 && navEntries[0].type === "reload";

    const returningFromItem = !!sessionStorage.getItem('itemTableCreatedItem');
    const returningFromTax = !!sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
    const returningFromCategory = !!sessionStorage.getItem('newlyCreatedTaxCategory');
    const returningFromPaymentTerm = !!sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
    const returningFromPriceList = !!sessionStorage.getItem('newlyCreatedPriceList');
    const returningFromWarehouse = !!sessionStorage.getItem('newlyCreatedWarehouse');
    const returningFromShippingRule = !!sessionStorage.getItem('newlyCreatedShippingRule');
    const returningFromIncoterm = !!sessionStorage.getItem('newlyCreatedIncoterm');
    const hasLocationState = location.state && (location.state.newProject || location.state.newSupplierValue || location.state.preservedForm || location.state.newlyCreatedShippingRule || location.state.newlyCreatedIncoterm);

    const isReturningFromSubpage = hasLocationState || returningFromItem || returningFromTax || returningFromCategory || returningFromPaymentTerm || returningFromPriceList || returningFromWarehouse || returningFromShippingRule || returningFromIncoterm;

    if (isReload && !isReturningFromSubpage) {
      sessionStorage.removeItem('poFormData');
      sessionStorage.removeItem('poItemsData');
      sessionStorage.removeItem('poTaxesData');
      sessionStorage.removeItem('poPaymentScheduleData');
      sessionStorage.removeItem('poAddressesData');
    }

    const saved = (!isReload || isReturningFromSubpage) ? sessionStorage.getItem('poFormData') : null;
    const defaultForm = {
      series: "",
      date: new Date().toISOString().split("T")[0],
      supplier: "",
      required_by: "",
      apply_tax_withholding_amount: false,
      is_subcontracted: false,
      cost_center: "",
      project: "",
      scan_barcode: "",
      set_target_warehouse: "",
      total_quantity: 0,
      total: 0,
      tax_category: "",
      shipping_rule: "",
      incoterm: "",
      purchase_taxes_and_charges_template: "",
      total_taxes_and_charges: 0,
      grand_total: 0,
      disable_rounded_total: true,
      advance_paid: 0,
      payment_terms: "",
      tc_name: "",
      permit_number: "",
      reverse_charge_applicable_vat1: "N",
      recoverable_standard_rated_expenses: "0.00",
      reverse_charge_applicable_vat2: "N",
      print_heading: "",
      print_language: "",
      from_date: "",
      to_date: "",
      is_internal_supplier: false,
      amended_from: "",
      status: "Draft",
      net_total: 0,
      exchange_rate: 1,
      base_currency: "",
      base_amount: 0,
      tags: "",
      custom_fields: {}
    };
    if (location.state && location.state.sourceData) {
      const isAmend = Boolean(
        location.state?.isAmend ||
        location.state?.amendedId ||
        location.state?.sourceData?.amended_from
      );
      if (isAmend) {
        const { name: _name, created_at: _createdAt, updated_at: _updatedAt, ...source } = location.state.sourceData;
        return {
          ...defaultForm,
          ...source,
          id: location.state.amendedId || source.id,
          series: source.series || defaultForm.series,
          status: "Draft",
          date: source.date || new Date().toISOString().split("T")[0]
        };
      }
      const { series: _series, id: _id, doc_status: _docStatus, status: _status, ...sourceWithoutSeries } = location.state.sourceData;
      return { ...defaultForm, ...sourceWithoutSeries, status: "Draft" };
    }
    return saved ? JSON.parse(saved) : defaultForm;
  });

  const isAmend = Boolean(
    location.state?.isAmend ||
    location.state?.amendedId ||
    location.state?.sourceData?.amended_from
  );

  const purchaseOrderCustom = useDocTypeCustomization("Purchase Order", {
    form,
    setForm,
    custom_fields: form?.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setForm((prev) => ({
        ...prev,
        custom_fields: typeof nextCustom === "function" ? nextCustom(prev.custom_fields || {}) : nextCustom,
      }));
    },
  });
  const { validateForm: validatePOForm } = purchaseOrderCustom || {};

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const actionMenuRef = useRef(null);

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    setActionMenuOpen(false);
    const formEl = document.getElementById("purchase-order-form") || document.querySelector(".clp-form-column") || document.querySelector(".pl-form-container");
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const renderCustomFieldsForSection = (secKeyOrLabel) => {
    let fields = [];
    if (purchaseOrderCustom && typeof purchaseOrderCustom.getSectionCustomFields === "function") {
      fields = purchaseOrderCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && purchaseOrderCustom?.customFields && purchaseOrderCustom.customFields.length > 0) {
      const targetNorm = String(secKeyOrLabel || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      fields = purchaseOrderCustom.customFields.filter((f) => {
        const fSecNorm = String(f.section || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        return (
          (fSecNorm !== "" && (fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm))) ||
          (targetNorm.includes("general") && (fSecNorm === "" || fSecNorm === "default"))
        );
      });
    }
    if (!fields || fields.length === 0) return null;
    const rendered = fields
      .map((f) => {
        const fn = f.fieldname;
        if (purchaseOrderCustom?.isFieldHidden?.(fn)) return null;
        return (
          <CustomFormField
            key={fn}
            fieldname={fn}
            section={secKeyOrLabel}
            customization={purchaseOrderCustom}
            label={f.label}
            required={f.reqd || f.required}
            readOnly={f.read_only}
            className="pl-field-group clp-form-group"
            showLabel={false}
          >
            <DynamicCustomField
              field={f}
              value={form.custom_fields?.[fn] ?? ""}
              onChange={(val) => {
                setForm((prev) => ({
                  ...prev,
                  custom_fields: { ...(prev.custom_fields || {}), [fn]: val },
                }));
              }}
              disabled={Boolean(f.read_only) || Boolean(purchaseOrderCustom?.isFieldReadOnly?.(fn))}
              labelClassName="pl-field-label clp-label"
              inputClassName="pl-input clp-input"
            />
          </CustomFormField>
        );
      })
      .filter(Boolean);
    return rendered.length > 0 ? rendered : null;
  };

  const resolvedTabs = React.useMemo(() => {
    if (purchaseOrderCustom?.getDynamicStepConfig) {
      return purchaseOrderCustom.getDynamicStepConfig(TABS, { includeReview: false });
    }
    return TABS;
  }, [purchaseOrderCustom]);

  React.useEffect(() => {
    if (resolvedTabs.length > 0 && !resolvedTabs.some((t) => t.id === activeTab)) {
      setActiveTab(resolvedTabs[0].id);
    }
  }, [resolvedTabs, activeTab]);

  const getCustomSections = () => {
    if (!purchaseOrderCustom?.sections || purchaseOrderCustom.sections.length === 0) return [];
    const STANDARD_KEYS = new Set([
      "general_details", "accounting_dimensions", "currency_pricelist",
      "items_section", "taxes_charges", "totals",
      "address", "terms", "more_info",
    ]);
    return purchaseOrderCustom.sections.filter((s) => {
      if (!s || s.parent_key) return false;
      const k = toSnake(s.key || s.id || s.label || "");
      const lbl = toSnake(s.label || "");
      if (/^sec-[0-9]+$/i.test(String(s.key || "")) || k === "custom_fields") return false;
      return !STANDARD_KEYS.has(k) && !STANDARD_KEYS.has(lbl);
    });
  };

  const getTabCustomSections = (tabId, isDefaultTab = false) =>
    getCustomSections().filter((sec) =>
      purchaseOrderCustom?.doesSectionBelongToTab
        ? purchaseOrderCustom.doesSectionBelongToTab(sec, tabId, { defaultTabId: "Details" })
        : isDefaultTab
    );

  const renderCustomSection = (sec, idx = 0) => {
    const secKey = sec?.key || sec?.name || `custom_section_${idx + 1}`;
    if (!sec || sec.hidden || purchaseOrderCustom?.isSectionHidden?.(secKey)) return null;
    const secLabel = purchaseOrderCustom?.getSectionLabel?.(secKey, sec.label || sec.name || "Custom Section") || sec.label || sec.name || "Custom Section";
    const fields = renderCustomFieldsForSection(secKey) || renderCustomFieldsForSection(sec.label);
    if (!fields && !sec.is_custom) return null;
    return (
      <div
        key={secKey}
        className="clp-section-card"
        data-section={secKey}
        data-section-key={secKey}
        data-section-label={secLabel}
        data-custom-section="true"
        style={{ order: purchaseOrderCustom?.getSectionOrder?.(secKey, 7 + idx) ?? (7 + idx) }}
      >
        <div id={`slot-section-${secKey}`} className="section-dynamic-slot" style={{ display: "contents" }}></div>
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">
              {String(7 + idx).padStart(2, "0")}
            </div>
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">{secLabel}</h3>
              {sec.description && <p className="clp-section-desc">{sec.description}</p>}
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div
            className="clp-grid-2 clp-section-fields-grid"
            data-section-grid="true"
            style={{ width: "100%" }}
          >
            {fields}
          </div>
        </div>
      </div>
    );
  };

  const [items, setItems] = useState(() => {
    let savedItems = null;
    if (location.state && location.state.sourceData && location.state.sourceData.items) {
      savedItems = location.state.sourceData.items.map(i => ({ ...i, id: i.id || Date.now() + Math.random(), qty: i.qty ?? i.quantity ?? 0 }));
    } else {
      const saved = sessionStorage.getItem('poItemsData');
      if (saved) {
        try { savedItems = JSON.parse(saved); } catch { /* ignore invalid session storage */ }
      }
    }
    if (!savedItems) {
      savedItems = [{ id: Date.now(), item_code: "", qty: 0, uom: "Nos", rate: 0, amount: 0 }];
    }

    const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
    const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
    if (createdItemStr && rowIndexStr !== null) {
      try {
        const createdItem = JSON.parse(createdItemStr);
        const rowIndex = parseInt(rowIndexStr, 10);
        if (savedItems[rowIndex]) {
          savedItems[rowIndex] = {
            ...savedItems[rowIndex],
            item_code: createdItem.item_code || createdItem.name || createdItem.id,
            item_name: createdItem.item_name || createdItem.name || "",
            description: createdItem.description || createdItem.item_name || createdItem.name || "",
            uom: createdItem.stock_uom_id || createdItem.uom || "Nos",
            rate: createdItem.selling_price || createdItem.standard_rate || 0
          };
          savedItems[rowIndex].amount = (parseFloat(savedItems[rowIndex].qty) || 0) * (parseFloat(savedItems[rowIndex].rate) || 0);
        }
      } catch { /* ignore invalid session storage */ }
      sessionStorage.removeItem('itemTableCreatedItem');
      sessionStorage.removeItem('itemTableRowIndex');
    }

    return savedItems;
  });
  const [taxes, setTaxes] = useState(() => {
    let savedTaxes = null;
    if (location.state && location.state.sourceData && location.state.sourceData.taxes) {
      savedTaxes = location.state.sourceData.taxes.map(t => ({ ...t, id: t.id || Date.now() + Math.random() }));
    } else {
      const saved = sessionStorage.getItem('poTaxesData');
      if (saved) {
        try { savedTaxes = JSON.parse(saved); } catch { /* ignore invalid session storage */ }
      }
    }
    if (!savedTaxes) {
      savedTaxes = [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    }
    return savedTaxes;
  });

  const [payment_schedule, setPaymentSchedule] = useState(() => {
    let savedPaymentSchedule = null;
    if (location.state && location.state.sourceData && location.state.sourceData.payment_schedule) {
      savedPaymentSchedule = location.state.sourceData.payment_schedule.map(ps => ({ ...ps, id: ps.id || Date.now() + Math.random() }));
    } else {
      const saved = sessionStorage.getItem('poPaymentScheduleData');
      if (saved) {
        try { savedPaymentSchedule = JSON.parse(saved); } catch { /* ignore invalid session storage */ }
      }
    }
    if (!savedPaymentSchedule) {
      savedPaymentSchedule = [{ id: Date.now(), payment_term: "", due_date: "", invoice_portion: 0, payment_amount: 0 }];
    }
    return savedPaymentSchedule;
  });

  const fetchExchangeRate = async (selectedCurrency) => {
    if (!companyCurrency) {
      alert("Company Currency is not set. Please set it in System Settings.");
      return;
    }
    let baseCompanyCurrency = companyCurrency.trim().substring(0, 3);

    let targetCode = selectedCurrency ? selectedCurrency.trim().substring(0, 3) : "";

    if (!targetCode || targetCode === baseCompanyCurrency) {
      setForm(prev => ({
        ...prev,
        exchange_rate: 1,
        base_currency: baseCompanyCurrency
      }));
      return;
    }

    try {
      const data = await getExchangeRate(baseCompanyCurrency, targetCode);
      if (data.rate) {
        setForm(prev => ({
          ...prev,
          exchange_rate: data.rate,
          base_currency: data.to_currency
        }));
      }
    } catch (error) {
      console.error("Error fetching exchange rate:", error);
      alert(`Could not fetch live exchange rate: ${error.message}.`);
    }
  };
  const handleChange = (field, value) => {
    if (field === "currency" && value) {
      fetchExchangeRate(value);
    }
    if (field === "supplier" && value && value !== "CREATE_NEW") {
      const selectedSupplier = suppliers.find(s => s.supplier_name === value || s.name === value || (s.id && s.id.toString() === value));
      if (selectedSupplier && (selectedSupplier.supplier_code || selectedSupplier.name)) {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const linkName = selectedSupplier.supplier_code || selectedSupplier.name;
        fetch(`${API_BASE_URL}/addresses?link_doctype=Supplier&link_name=${linkName}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            const addrs = Array.isArray(data) ? data : (data.data || []);
            if (addrs.length > 0) {
              setAddresses(prev => {
                const existingIds = new Set(prev.map(a => String(a.address_id || a.id)));
                const mapped = addrs
                  .filter(a => !existingIds.has(String(a.id)))
                  .map(a => ({
                    address_id: a.id,
                    address_title: a.address_title,
                    address_type: a.address_type || "Office",
                    is_primary_address: a.is_primary_address || false,
                    is_shipping_address: a.is_shipping_address || false,
                    city: a.city,
                    country: a.country,
                    address_line1: a.address_line1,
                    address_line2: a.address_line2
                  }));
                return [...prev, ...mapped];
              });
            }
          })
          .catch(err => console.error("Error fetching supplier addresses:", err));
      }
    }

    setForm(prev => {
      const newData = { ...prev, [field]: value };
      if (field === "payment_terms" && value && value !== "CREATE_NEW") {
        const foundTemplate = paymentTermTemplates.find(t =>
          t.template_name === value || t.name === value || (t.id && t.id.toString() === value)
        );

        if (foundTemplate && foundTemplate.rows) {
          const netTotal = newData.grand_total || newData.total || 0;
          const newSchedule = foundTemplate.rows.map(row => {
            const portion = parseFloat(row.invoice_portion) || 0;
            const termName = row.payment_term?.term_name || row.payment_term?.name || "";
            const matchedTerm = paymentTermsList.find(t =>
              (row.payment_term_id && String(t.id) === String(row.payment_term_id)) ||
              (termName && (t.term_name === termName || t.name === termName))
            );
            return {
              id: Date.now() + Math.random(),
              payment_term: termName || matchedTerm?.term_name || "",
              description: row.description || row.payment_term?.description || matchedTerm?.description || foundTemplate.description || "",
              due_date: "",
              invoice_portion: portion,
              payment_amount: (netTotal * portion) / 100
            };
          });
          setPaymentSchedule(newSchedule);
        }
      }
      return newData;
    });
  };

  const [addresses, setAddresses] = useState(() => {
    if (location.state && location.state.sourceData && location.state.sourceData.addresses) {
      return location.state.sourceData.addresses.map(a => ({ ...a, id: a.id || Date.now() + Math.random() }));
    }
    const saved = sessionStorage.getItem('poAddressesData');
    return saved ? JSON.parse(saved) : [];
  });

  const [seriesOptions, setSeriesOptions] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showSupplierModal, setShowSupplierModal] = useState(false);

  const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [termsList, setTermsList] = useState([]);
  const [tcDetails, setTcDetails] = useState("");

  const [costCenters, setCostCenters] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showCostCenterModal, setShowCostCenterModal] = useState(false);
  const [purchaseTaxesTemplates, setPurchaseTaxesTemplates] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [shippingRules, setShippingRules] = useState([]);
  const [incoterms, setIncoterms] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

  useEffect(() => {
    sessionStorage.setItem('poFormData', JSON.stringify(form));
    sessionStorage.setItem('poItemsData', JSON.stringify(items));
    sessionStorage.setItem('poTaxesData', JSON.stringify(taxes));
    sessionStorage.setItem('poPaymentScheduleData', JSON.stringify(payment_schedule));
    sessionStorage.setItem('poAddressesData', JSON.stringify(addresses));
  }, [form, items, taxes, payment_schedule, addresses]);

  useEffect(() => {
    if (location.state) {
      if (location.state.newSupplierValue) {
        setForm(prev => ({ ...prev, supplier: location.state.newSupplierValue }));
        setSuppliers(prev => [...prev, { name: location.state.newSupplierValue, supplier_name: location.state.newSupplierValue }]);
      }
      if (location.state.newProject) {
        setForm(prev => ({ ...prev, project: location.state.newProject }));
        setProjects(prev => [...prev, { name: location.state.newProject, project_name: location.state.newProject }]);
      }
      window.history.replaceState({}, document.title);
    }
    const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
    if (newPriceList) {
      setForm(prev => ({ ...prev, price_list: newPriceList }));
      setPriceLists(prev => {
        const exists = prev.some(p => (p.name || p.price_list_name) === newPriceList);
        return exists ? prev : [...prev, { name: newPriceList, price_list_name: newPriceList }];
      });
      sessionStorage.removeItem('newlyCreatedPriceList');
    }
    const newWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
    if (newWarehouse) {
      setForm(prev => ({ ...prev, set_target_warehouse: newWarehouse }));
      sessionStorage.removeItem('newlyCreatedWarehouse');
    }
  }, [location.state]);

  useEffect(() => {
    let tQty = 0;
    let tSubtotal = 0;
    items.forEach(i => {
      tQty += Number(i.qty || 0);
      tSubtotal += Number(i.amount || 0);
    });

    let tTaxes = 0;
    taxes.forEach(t => {
      tTaxes += Number(t.amount || 0);
    });

    let grandTotal = tSubtotal + tTaxes;

    setForm(prev => ({
      ...prev,
      total_quantity: tQty,
      total: tSubtotal,
      net_total: tSubtotal,
      total_taxes_and_charges: tTaxes,
      grand_total: grandTotal,
      base_amount: Number((grandTotal * (Number(prev.exchange_rate) || 1)).toFixed(2))
    }));
  }, [items, taxes, form.exchange_rate]);

  useEffect(() => {
    if (form.supplier && suppliers.length > 0) {
      const selectedSupplier = suppliers.find(s => (s.supplier_name === form.supplier || s.name === form.supplier || s.id === form.supplier));
      if (selectedSupplier && (selectedSupplier.supplier_code || selectedSupplier.name)) {
        const token = localStorage.getItem('access_token');
        const linkName = selectedSupplier.supplier_code || selectedSupplier.name;
        fetch(`${API_BASE_URL}/addresses?link_doctype=Supplier&link_name=${linkName}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            const addrs = Array.isArray(data) ? data : (data.data || []);
            if (addrs.length > 0) {
              setAddresses(prev => {
                const existingIds = new Set(prev.map(a => String(a.address_id || a.id)));
                const mapped = addrs
                  .filter(a => !existingIds.has(String(a.id)))
                  .map(a => ({
                    address_id: a.id,
                    address_title: a.address_title,
                    address_type: a.address_type || "Office",
                    is_primary_address: a.is_primary_address || false,
                    is_shipping_address: a.is_shipping_address || false,
                    city: a.city,
                    country: a.country,
                    address_line1: a.address_line1,
                    address_line2: a.address_line2
                  }));
                return [...prev, ...mapped];
              });
            }
          })
          .catch(err => console.error("Error fetching supplier addresses:", err));
      }
    }
  }, [form.supplier, suppliers]);

  useEffect(() => {
    const fetchTermsData = async () => {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
      try {
        fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setPaymentTermsList(Array.isArray(data) ? data : (data.data || [])));

        fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            const templatesList = Array.isArray(data) ? data : (data.data || []);
            setPaymentTermTemplates(templatesList);

            const newPTT = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate') || location.state?.newPaymentTermsTemplate;
            if (newPTT) {
              const foundTemplate = templatesList.find(t =>
                t.template_name === newPTT || t.name === newPTT || (t.id && t.id.toString() === newPTT)
              );
              setForm(prev => {
                const updated = { ...prev, payment_terms: newPTT };
                if (foundTemplate && foundTemplate.rows) {
                  const netTotal = updated.grand_total || updated.total || 0;
                  const newSchedule = foundTemplate.rows.map(row => {
                    const portion = parseFloat(row.invoice_portion) || 0;
                    const termName = row.payment_term?.term_name || row.payment_term?.name || "";
                    return {
                      id: Date.now() + Math.random(),
                      payment_term: termName || row.payment_term_id || row.payment_term?.id || "",
                      description: row.description || row.payment_term?.description || foundTemplate.description || "",
                      due_date: "",
                      invoice_portion: portion,
                      payment_amount: (netTotal * portion) / 100
                    };
                  });
                  setPaymentSchedule(newSchedule);
                }
                return updated;
              });
              setTimeout(() => sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate'), 500);
            }
          });

        fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setTermsList(Array.isArray(data) ? data : (data.data || [])));

        fetch(`${API_BASE_URL}/suppliers?skip=0&limit=500&t=${new Date().getTime()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            const supplierList = Array.isArray(data) ? data : (data.data || []);
            setSuppliers(supplierList);
          })
          .catch(err => console.error("Error fetching suppliers:", err));

        fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setCostCenters(Array.isArray(data) ? data : (data.data || [])))
          .catch(err => console.error("Error fetching cost centers:", err));

        fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setProjects(Array.isArray(data) ? data : (data.data || [])))
          .catch(err => console.error("Error fetching projects:", err));

        fetch(`${API_BASE_URL}/warehouses`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setWarehouses(Array.isArray(data) ? data : (data.data || [])))
          .catch(err => console.error("Error fetching warehouses:", err));

        fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setCurrencies(Array.isArray(data) ? data : (data.data || [])))
          .catch(err => console.error("Error fetching currencies:", err));

        fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setPriceLists(Array.isArray(data) ? data : (data.data || [])))
          .catch(err => console.error("Error fetching price lists:", err));

        fetch(`${API_BASE_URL}/purchase-taxes-templates`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            const templates = Array.isArray(data) ? data : (data.data || []);
            setPurchaseTaxesTemplates(templates);

            const newTemplate = sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
            if (newTemplate) {
              setForm(prev => ({ ...prev, purchase_taxes_and_charges_template: newTemplate }));
              fetchAndApplyTaxTemplate(newTemplate, templates, setTaxes);
              sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplate');
            }
          })
          .catch(err => console.error("Error fetching purchase taxes templates:", err));

        fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            setTaxCategories(Array.isArray(data) ? data : (data.data || []));
            const newTaxCat = sessionStorage.getItem('newlyCreatedTaxCategory');
            if (newTaxCat) {
              setForm(prev => ({ ...prev, tax_category: newTaxCat }));
              sessionStorage.removeItem('newlyCreatedTaxCategory');
            }
          })
          .catch(err => console.error("Error fetching tax categories:", err));

        getShippingRules({ limit: 200 })
          .then(data => {
            const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
            const newRule = sessionStorage.getItem('newlyCreatedShippingRule') || location.state?.newlyCreatedShippingRule;
            if (newRule) {
              const exists = list.some(r => (r.shipping_rule_label || r.label || r.title || r.name || r.id) === newRule);
              setShippingRules(exists ? list : [...list, { shipping_rule_label: newRule, label: newRule, name: newRule }]);
              setForm(prev => ({ ...prev, shipping_rule: newRule }));
              setTimeout(() => sessionStorage.removeItem('newlyCreatedShippingRule'), 500);
            } else {
              setShippingRules(list);
            }
          })
          .catch(err => console.error("Error fetching shipping rules:", err));

        getIncoterms({ limit: 200 })
          .then(data => {
            const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
            const newIncoterm = sessionStorage.getItem('newlyCreatedIncoterm') || location.state?.newlyCreatedIncoterm;
            if (newIncoterm) {
              const exists = list.some(inc => (inc.code || inc.title || inc.name || inc.id) === newIncoterm);
              setIncoterms(exists ? list : [...list, { code: newIncoterm, title: newIncoterm, name: newIncoterm }]);
              setForm(prev => ({ ...prev, incoterm: newIncoterm }));
              setTimeout(() => sessionStorage.removeItem('newlyCreatedIncoterm'), 500);
            } else {
              setIncoterms(list);
            }
          })
          .catch(err => console.error("Error fetching incoterms:", err));

        fetch(`${API_BASE_URL}/naming-series-setup/Purchase Order?t=${new Date().getTime()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : {})
          .then(data => {
            if (data && data.series_list) {
              const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
              setSeriesOptions(seriesArray);
              setForm(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
            } else {
              setSeriesOptions([]);
            }
          })
          .catch(err => console.error("Error fetching series:", err));
      } catch (err) {
        console.error("Error fetching terms data:", err);
      }
    };
    fetchTermsData();
  }, []);

  const [isScanningBarcode, setIsScanningBarcode] = useState(false);
  const handleBarcodeScan = async (e) => {
    if (e && e.key && e.key !== "Enter") return;
    if (e && e.preventDefault) e.preventDefault();
    const code = form.scan_barcode;
    if (!code || !code.trim() || isScanningBarcode) return;
    setIsScanningBarcode(true);
    await scanBarcodeAndAddItem({
      barcode: code,
      items,
      setItems,
      priceType: "purchase",
      defaultWarehouse: form.set_target_warehouse || "",
      onSuccess: () => {
        setForm((prev) => ({ ...prev, scan_barcode: "" }));
      },
    });
    setIsScanningBarcode(false);
  };

  const handleSave = async () => {
    const statusBeingSaved = form?.status || "";
    if (statusBeingSaved === "Submitted") {
      const confirmSubmit = window.confirm("Would you like to submit?");
      if (!confirmSubmit) return;
    }
    const validItems = (items || []).filter(item => item && (item.item_code || item.item_name) && Number(item.qty) > 0);
    if (validatePOForm) {
      const valRes = validatePOForm({ ...form, items: validItems, taxes, payment_schedule });
      if (!valRes.valid) {
        alert(valRes.message || `Please fill in required fields: ${valRes.errors.join(", ")}`);
        return;
      }
    }
    const missingFields = [];
    if (!form.series) missingFields.push("Series");
    if (!form.date) missingFields.push("Date");
    if (!form.supplier) missingFields.push("Supplier");
    if (!form.cost_center) missingFields.push("Cost Center");
    if (!form.purchase_taxes_and_charges_template) missingFields.push("Purchase Taxes Template");

    if (missingFields.length > 0) {
      alert(`Please fill the following required fields: ${missingFields.join(", ")}`);
      return;
    }
    if (!validItems || validItems.length === 0) {
      alert("Please ensure at least one item is added and every item has an Item Code and a valid Quantity.");
      return;
    }
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };

      const isAmend = Boolean(
        location.state?.isAmend ||
        location.state?.amendedId ||
        location.state?.sourceData?.amended_from
      );
      const existingDocId = location.state?.amendedId || (isAmend ? (location.state?.sourceData?.id || form?.id) : null);

      const payload = {
        ...form,
        id: existingDocId || undefined,
        series: form.series,
        status: "Draft",
        amended_from: null,
        date: form.date || null,
        required_by: form.required_by || null,
        from_date: form.from_date || null,
        to_date: form.to_date || null,
        exchange_rate: Number(form.exchange_rate) || 1,
        base_amount: Number(form.base_amount) || 0,
        reverse_charge_applicable: form.reverse_charge_applicable_vat1 || "N",
        tc_details: tcDetails || "",
        items: validItems.map(i => ({ ...i, qty: Number(i.qty) || 0, rate: Number(i.rate) || 0, amount: Number(i.amount) || 0 })),
        taxes: taxes.map(t => ({ ...t, tax_rate: Number(t.tax_rate) || 0, amount: Number(t.amount) || 0, total: Number(t.total) || 0 })),
        payment_schedule: payment_schedule.map(ps => ({
          ...ps,
          payment_term: ps.payment_term ? String(ps.payment_term) : "",
          due_date: ps.due_date || null,
          invoice_portion: Number(ps.invoice_portion) || 0,
          payment_amount: Number(ps.payment_amount) || 0
        })),
        addresses: addresses,
        tags: form.tags || null,
        custom_fields: { ...(form.custom_fields || {}) }
      };

      const method = existingDocId ? "PUT" : "POST";
      const url = existingDocId
        ? `${API_BASE_URL}/purchase-orders/${existingDocId}`
        : `${API_BASE_URL}/purchase-orders/`;

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const responseData = await res.json().catch(() => ({}));
        const targetId = existingDocId || responseData.purchase_order_id || responseData.id || responseData.name;
        alert(existingDocId ? "Purchase Order updated successfully!" : "Purchase Order created successfully!");
        sessionStorage.removeItem('poFormData');
        sessionStorage.removeItem('poItemsData');
        sessionStorage.removeItem('poTaxesData');
        sessionStorage.removeItem('poPaymentScheduleData');
        sessionStorage.removeItem('poAddressesData');
        if (targetId) {
          navigate(`/purchase-orders/${targetId}`);
        } else {
          navigate("/purchase-orders");
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to save: ${errData.detail || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Error saving purchase order:", err);
      alert("Error saving purchase order");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Header (Matching BOM / PickList KyleCRM Pattern) */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate("/purchase-orders")}
                title="Back to Purchase Order List"
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                  </svg>
                </div>
                <span className="btn-label"> Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {isAmend ? form.series || "Edit" : "New"} Purchase Order
              </h1>

              <div className="clp-status-pill pl-status-pill">
                <div
                  className="clp-status-dot pl-status-dot"
                  style={{
                    background: form.status === "Submitted" ? "#10b981" : "#f59e0b"
                  }}
                />
                {isAmend ? (form.status || "Draft") : (form.status || "Draft")}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              title="Save Purchase Order"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Save
                  </span>
                </div>
              </div>
            </button>
            <div style={{ position: "relative" }} ref={actionMenuRef}>
              <button
                type="button"
                className="pl-btn-secondary"
                style={{ padding: "0 8px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center" }}
                onClick={() => setActionMenuOpen((prev) => !prev)}
                title="More Actions"
                aria-label="More Actions - Customize Form"
              >
                <MoreVertical size={16} />
              </button>
              {actionMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    right: 0,
                    background: "var(--pl-card-bg, #ffffff)",
                    border: "1px solid var(--pl-card-border, #e2e8f0)",
                    borderRadius: "8px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                    zIndex: 1000,
                    minWidth: "160px",
                    padding: "4px 0",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleOpenCustomize}
                    style={{
                      width: "100%",
                      padding: "8px 14px",
                      background: "none",
                      border: "none",
                      textAlign: "left",
                      fontSize: "13px",
                      color: "var(--pl-text, #1e293b)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <Settings size={14} color="#64748b" />
                    Customize Form
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Body */}
        <div className="pl-body">
          {/* Horizontal Stepper Bar */}
          <div className="clp-stepper-bar po-stepper-bar" role="tablist">
            {resolvedTabs.map((tab) => (
              <div
                key={tab.id}
                className={`clp-step-item po-step-item ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={activeTab === tab.id}
              >
                <div className="clp-step-badge po-step-badge">{tab.badge}</div>
                <div className="po-step-info">
                  <span className="clp-step-title po-step-title">{tab.label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Section-Based Form Container (Matching Territory Create Layout) */}
          <div id="purchase-order-form">
            {/* TAB 1: DETAILS */}
            <div
              className="clp-form-column"
              style={{ display: activeTab === "Details" ? "flex" : "none" }}
            >
              {!purchaseOrderCustom?.isSectionHidden?.("general_details") && (
                <div
                  className="clp-section-card"
                  data-section="general_details"
                  data-section-key="general_details"
                  data-section-label={`${getDoctypeAlias('General')} Details`}
                  style={{ order: purchaseOrderCustom?.getSectionOrder?.("general_details", 1) ?? 1 }}
                >
                  <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("general_details", `${getDoctypeAlias('General')} Details`) || `${getDoctypeAlias('General')} Details`}
                        </h3>
                        <p className="clp-section-desc">
                          Series, transaction dates, supplier, and order configuration
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div
                      className="clp-grid-2 clp-section-fields-grid"
                      data-section-grid="true"
                      style={{ width: "100%" }}
                    >
                      <CustomFormField fieldname="series" section="general_details" customization={purchaseOrderCustom} label={"Series"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("series", "Series") || "Series"}
                          {purchaseOrderCustom?.isFieldRequired?.("series", true) && <span className="req clp-required-star">*</span>}
                        </label>
                        <select
                          className="pl-select clp-select"
                          value={form.series || ""}
                          onChange={e => handleChange("series", e.target.value)}
                          disabled={isAmend}
                        >
                          {form.series && !seriesOptions.includes(form.series) && (
                            <option value={form.series}>{form.series}</option>
                          )}
                          {(Array.isArray(seriesOptions) ? seriesOptions : []).map((opt, i) => (
                            <option key={i} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </CustomFormField>
                      <CustomFormField fieldname="date" section="general_details" customization={purchaseOrderCustom} label={"Date"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("date", "Date") || "Date"}
                          {purchaseOrderCustom?.isFieldRequired?.("date", true) && <span className="req clp-required-star">*</span>}
                        </label>
                        <input type="date" className="pl-input clp-input" value={form.date} onChange={(e) => handleChange("date", e.target.value)} />
                      </CustomFormField>
                      <CustomFormField fieldname="required_by" section="general_details" customization={purchaseOrderCustom} label={"Required By"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("required_by", "Required By") || "Required By"}
                          {purchaseOrderCustom?.isFieldRequired?.("required_by", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <input type="date" className="pl-input clp-input" value={form.required_by} onChange={(e) => handleChange("required_by", e.target.value)} />
                      </CustomFormField>
                      <CustomFormField fieldname="supplier" section="general_details" customization={purchaseOrderCustom} label={"Supplier"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("supplier", "Supplier") || "Supplier"}
                          {purchaseOrderCustom?.isFieldRequired?.("supplier", true) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                          value={form.supplier}
                          onChange={(val) => handleChange("supplier", val)}
                          placeholder="Select a supplier..."
                          onCreateNew={() => navigate('/create-supplier', {
                            state: {
                              returnTo: location.pathname,
                              preservedForm: form,
                              preservedItems: items,
                              preservedTaxes: taxes
                            }
                          })}
                          createNewText="+ Create a new Supplier"
                        />
                      </CustomFormField>
                      <CustomFormField fieldname="apply_tax_withholding_amount" section="general_details" customization={purchaseOrderCustom} label={"Apply Tax Withholding Amount"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                        <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                          <input type="checkbox" className="pl-checkbox" checked={form.apply_tax_withholding_amount} onChange={(e) => handleChange("apply_tax_withholding_amount", e.target.checked)} />
                          <span>{purchaseOrderCustom?.getFieldLabel?.("apply_tax_withholding_amount", "Apply Tax Withholding Amount") || "Apply Tax Withholding Amount"}</span>
                        </label>
                      </CustomFormField>
                      <CustomFormField fieldname="is_subcontracted" section="general_details" customization={purchaseOrderCustom} label={"Is Subcontracted"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                        <label className="pl-checkbox-label" style={{ marginTop: "4px" }}>
                          <input type="checkbox" className="pl-checkbox" checked={form.is_subcontracted} onChange={(e) => handleChange("is_subcontracted", e.target.checked)} />
                          <span>{purchaseOrderCustom?.getFieldLabel?.("is_subcontracted", "Is Subcontracted") || "Is Subcontracted"}</span>
                        </label>
                      </CustomFormField>
                      {renderCustomFieldsForSection("general_details")}
                    </div>
                  </div>
                </div>
              )}

              {!purchaseOrderCustom?.isSectionHidden?.("accounting_dimensions") && (
                <div
                  className="clp-section-card"
                  data-section="accounting_dimensions"
                  data-section-key="accounting_dimensions"
                  data-section-label={"Accounting & Links"}
                  style={{ order: purchaseOrderCustom?.getSectionOrder?.("accounting_dimensions", 2) ?? 2 }}
                >
                  <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">02</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("accounting_dimensions", "Accounting & Links") || "Accounting & Links"}
                        </h3>
                        <p className="clp-section-desc">
                          Cost center attribution and linked project assignment
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div
                      className="clp-grid-2 clp-section-fields-grid"
                      data-section-grid="true"
                      style={{ width: "100%" }}
                    >
                      <CustomFormField fieldname="cost_center" section="accounting_dimensions" customization={purchaseOrderCustom} label={"Cost Center"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("cost_center", "Cost Center") || "Cost Center"}
                          {purchaseOrderCustom?.isFieldRequired?.("cost_center", true) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.cost_center}
                          onChange={(val) => handleChange("cost_center", val)}
                          options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
                          placeholder="Select Cost Center..."
                          onCreateNew={() => setShowCostCenterModal(true)}
                          createNewText="+ Create a new Cost Center"
                        />
                      </CustomFormField>
                      <CustomFormField fieldname="project" section="accounting_dimensions" customization={purchaseOrderCustom} label={"Project"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("project", "Project") || "Project"}
                          {purchaseOrderCustom?.isFieldRequired?.("project", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.project}
                          onChange={(val) => handleChange("project", val)}
                          options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                          placeholder="Select Project..."
                          onCreateNew={() => navigate("/create-project", {
                            state: {
                              returnTo: location.pathname,
                              preservedForm: form,
                              preservedItems: items,
                              preservedTaxes: taxes
                            }
                          })}
                          createNewText="+ Create a new Project"
                        />
                      </CustomFormField>
                      {renderCustomFieldsForSection("accounting_dimensions")}
                    </div>
                  </div>
                </div>
              )}
              {!purchaseOrderCustom?.isSectionHidden?.("currency_pricelist") && (
                <div
                  className="clp-section-card"
                  data-section="currency_pricelist"
                  data-section-key="currency_pricelist"
                  data-section-label={"Currency and Price List"}
                  style={{ order: purchaseOrderCustom?.getSectionOrder?.("currency_pricelist", 3) ?? 3 }}
                >
                  <div id="slot-section-currency_pricelist" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">03</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("currency_pricelist", "Currency and Price List") || "Currency and Price List"}
                        </h3>
                        <p className="clp-section-desc">
                          Transaction currency, exchange conversion, and supplier price list
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div
                      className="clp-grid-2 clp-section-fields-grid"
                      data-section-grid="true"
                      style={{ width: "100%" }}
                    >
                      <CustomFormField fieldname="currency" section="currency_pricelist" customization={purchaseOrderCustom} label={"Currency"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("currency", "Currency") || "Currency"}
                          {purchaseOrderCustom?.isFieldRequired?.("currency", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.currency}
                          onChange={(val) => {
                            if (val === "CREATE_NEW") {
                              navigate("/create-currency");
                            } else {
                              handleChange("currency", val);
                            }
                          }}
                          options={currencies.map((item) => ({
                            value: item.name || item.currency_name || item.id,
                            label: item.name || item.currency_name
                          }))}
                          placeholder="Select Currency..."
                        />
                      </CustomFormField>
                      {form.currency && companyCurrency && form.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                        <>
                          <CustomFormField fieldname="exchange_rate" section="currency_pricelist" customization={purchaseOrderCustom} label={"Exchange Rate"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                            <label className="pl-field-label clp-label">
                              {purchaseOrderCustom?.getFieldLabel?.("exchange_rate", "Exchange Rate") || "Exchange Rate"}
                              {purchaseOrderCustom?.isFieldRequired?.("exchange_rate", false) && <span className="req clp-required-star">*</span>}
                            </label>
                            <input
                              type="number"
                              className="pl-input clp-input"
                              name="exchange_rate"
                              value={form.exchange_rate ?? ''}
                              onFocus={() => {
                                if (form.exchange_rate !== '' && Number(form.exchange_rate) === 0) {
                                  setForm(prev => ({ ...prev, exchange_rate: '' }));
                                }
                              }}
                              onBlur={() => {
                                if (form.exchange_rate === '' || form.exchange_rate === null || form.exchange_rate === undefined) {
                                  setForm(prev => ({ ...prev, exchange_rate: 0 }));
                                }
                              }}
                              onChange={(e) => handleChange("exchange_rate", e.target.value)}
                            />
                            <div style={{ fontSize: '10.5px', color: 'var(--pl-text-muted, #6c757d)', marginTop: '2px' }}>
                              1 {form.currency || '[?]'} = {form.exchange_rate || 0} {companyCurrency || ''}
                            </div>
                          </CustomFormField>
                          <CustomFormField fieldname="base_currency" section="currency_pricelist" customization={purchaseOrderCustom} label={"Base Currency"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                            <label className="pl-field-label clp-label">
                              {purchaseOrderCustom?.getFieldLabel?.("base_currency", "Base Currency") || "Base Currency"}
                              {purchaseOrderCustom?.isFieldRequired?.("base_currency", false) && <span className="req clp-required-star">*</span>}
                            </label>
                            <input
                              type="text"
                              className="pl-input clp-input"
                              name="base_currency"
                              value={form.base_currency || ''}
                              readOnly
                            />
                          </CustomFormField>
                          <CustomFormField fieldname="base_amount" section="currency_pricelist" customization={purchaseOrderCustom} label={"Base Amount"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                            <label className="pl-field-label clp-label">
                              {purchaseOrderCustom?.getFieldLabel?.("base_amount", "Base Amount") || "Base Amount"}
                              {purchaseOrderCustom?.isFieldRequired?.("base_amount", false) && <span className="req clp-required-star">*</span>}
                            </label>
                            <input
                              type="number"
                              className="pl-input clp-input"
                              name="base_amount"
                              value={form.base_amount ?? ''}
                              onFocus={() => {
                                if (form.base_amount !== '' && Number(form.base_amount) === 0) {
                                  setForm(prev => ({ ...prev, base_amount: '' }));
                                }
                              }}
                              onBlur={() => {
                                if (form.base_amount === '' || form.base_amount === null || form.base_amount === undefined) {
                                  setForm(prev => ({ ...prev, base_amount: 0 }));
                                }
                              }}
                              onChange={(e) => handleChange("base_amount", e.target.value)}
                            />
                          </CustomFormField>
                        </>
                      )}
                      <CustomFormField fieldname="price_list" section="currency_pricelist" customization={purchaseOrderCustom} label={"Price List"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("price_list", "Price List") || "Price List"}
                          {purchaseOrderCustom?.isFieldRequired?.("price_list", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.price_list}
                          onChange={(val) => handleChange("price_list", val)}
                          options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
                          placeholder="Select Price List..."
                          onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: "/purchase-orders/new" } })}
                          createNewText="+ Create a new Price List"
                        />
                      </CustomFormField>
                      {renderCustomFieldsForSection("currency_pricelist")}
                    </div>
                  </div>
                </div>
              )}
              {!purchaseOrderCustom?.isSectionHidden?.("items_section") && (
                <div
                  className="clp-section-card"
                  data-section="items_section"
                  data-section-key="items_section"
                  data-section-label={"Items"}
                  style={{ order: purchaseOrderCustom?.getSectionOrder?.("items_section", 4) ?? 4 }}
                >
                  <div id="slot-section-items_section" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">04</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("items_section", "Items") || "Items"}
                        </h3>
                        <p className="clp-section-desc">
                          Barcode scanner, target warehouse, and ordered item lines
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div
                      className="clp-grid-2 clp-section-fields-grid"
                      data-section-grid="true"
                      style={{ marginBottom: "16px", width: "100%" }}
                    >
                      <CustomFormField fieldname="scan_barcode" section="items_section" customization={purchaseOrderCustom} label={"Scan Barcode"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("scan_barcode", "Scan Barcode") || "Scan Barcode"}
                          {purchaseOrderCustom?.isFieldRequired?.("scan_barcode", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <div style={{ position: "relative" }}>
                          <input
                            type="text"
                            className="pl-input clp-input"
                            value={form.scan_barcode || ""}
                            onChange={(e) => handleChange("scan_barcode", e.target.value)}
                            onKeyDown={handleBarcodeScan}
                            placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                            disabled={isScanningBarcode}
                            style={{ paddingRight: "32px" }}
                          />
                          <Barcode
                            onClick={handleBarcodeScan}
                            style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: isScanningBarcode ? "#10b981" : "#94a3b8", cursor: "pointer" }}
                            title="Scan barcode"
                          />
                        </div>
                      </CustomFormField>
                      <CustomFormField fieldname="set_target_warehouse" section="items_section" customization={purchaseOrderCustom} label={"Set Target Warehouse"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("set_target_warehouse", "Set Target Warehouse") || "Set Target Warehouse"}
                          {purchaseOrderCustom?.isFieldRequired?.("set_target_warehouse", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.set_target_warehouse || ""}
                          onChange={(val) => handleChange("set_target_warehouse", val)}
                          options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                          placeholder="Search Warehouse..."
                          onCreateNew={() => {
                            sessionStorage.setItem('warehouseModalIsOpen', 'true');
                            navigate("/warehouses", { state: { returnUrl: location.pathname } });
                          }}
                          createNewText="+ Create a new Warehouse"
                        />
                      </CustomFormField>
                    </div>
                    <ItemTable items={items} setItems={setItems} currency={form.currency || ""} hideHeader={true} />
                    {renderCustomFieldsForSection("items_section") && (
                      <div className="clp-grid-2 clp-section-fields-grid" style={{ marginTop: "14px", width: "100%" }}>
                        {renderCustomFieldsForSection("items_section")}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {!purchaseOrderCustom?.isSectionHidden?.("taxes_charges") && (
                <div
                  className="clp-section-card"
                  data-section="taxes_charges"
                  data-section-key="taxes_charges"
                  data-section-label={"Taxes and Charges"}
                  style={{ order: purchaseOrderCustom?.getSectionOrder?.("taxes_charges", 5) ?? 5 }}
                >
                  <div id="slot-section-taxes_charges" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">05</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("taxes_charges", "Taxes and Charges") || "Taxes and Charges"}
                        </h3>
                        <p className="clp-section-desc">
                          Tax category, shipping rule, incoterm, and itemized tax breakdown
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div
                      className="clp-grid-2 clp-section-fields-grid"
                      data-section-grid="true"
                      style={{ marginBottom: "16px", width: "100%" }}
                    >
                      <CustomFormField fieldname="tax_category" section="taxes_charges" customization={purchaseOrderCustom} label={"Tax Category"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("tax_category", "Tax Category") || "Tax Category"}
                          {purchaseOrderCustom?.isFieldRequired?.("tax_category", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.tax_category}
                          onChange={(val) => handleChange("tax_category", val)}
                          options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                          placeholder="Select Tax Category..."
                          onCreateNew={() => navigate("/create-tax-category", {
                            state: {
                              returnUrl: location.pathname,
                              preservedForm: form,
                              preservedItems: items,
                              preservedTaxes: taxes
                            }
                          })}
                          createNewText="+ Create a new Tax Category"
                        />
                      </CustomFormField>
                      <CustomFormField fieldname="shipping_rule" section="taxes_charges" customization={purchaseOrderCustom} label={"Shipping Rule"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("shipping_rule", "Shipping Rule") || "Shipping Rule"}
                          {purchaseOrderCustom?.isFieldRequired?.("shipping_rule", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.shipping_rule}
                          onChange={(val) => handleChange("shipping_rule", val)}
                          options={shippingRules.map(r => ({
                            value: r.shipping_rule_label || r.label || r.title || r.name || r.id,
                            label: r.shipping_rule_label || r.label || r.title || r.name
                          }))}
                          placeholder="Select Shipping Rule..."
                          onCreateNew={() => navigate("/shipping-rules/new", {
                            state: {
                              returnUrl: location.pathname,
                              preservedForm: form,
                              preservedItems: items,
                              preservedTaxes: taxes
                            }
                          })}
                          createNewText="+ Create a new Shipping Rule"
                        />
                      </CustomFormField>
                      <CustomFormField fieldname="incoterm" section="taxes_charges" customization={purchaseOrderCustom} label={"Incoterm"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("incoterm", "Incoterm") || "Incoterm"}
                          {purchaseOrderCustom?.isFieldRequired?.("incoterm", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.incoterm}
                          onChange={(val) => handleChange("incoterm", val)}
                          options={incoterms.map(inc => ({
                            value: inc.code || inc.title || inc.name || inc.id,
                            label: inc.code && inc.title ? `${inc.code} - ${inc.title}` : (inc.title || inc.code || inc.name)
                          }))}
                          placeholder="Select Incoterm..."
                          onCreateNew={() => navigate("/incoterms/new", {
                            state: {
                              returnUrl: location.pathname,
                              preservedForm: form,
                              preservedItems: items,
                              preservedTaxes: taxes
                            }
                          })}
                          createNewText="+ Create a new Incoterm"
                        />
                      </CustomFormField>
                      <CustomFormField fieldname="purchase_taxes_and_charges_template" section="taxes_charges" customization={purchaseOrderCustom} label={"Purchase Taxes and Charges Template"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("purchase_taxes_and_charges_template", "Purchase Taxes and Charges Template") || "Purchase Taxes and Charges Template"}
                          {purchaseOrderCustom?.isFieldRequired?.("purchase_taxes_and_charges_template", true) && <span className="req clp-required-star">*</span>}
                        </label>
                        <SearchableSelect
                          className="pl-input"
                          value={form.purchase_taxes_and_charges_template}
                          onChange={(val) => {
                            handleChange("purchase_taxes_and_charges_template", val);
                            if (val) fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                          }}
                          options={purchaseTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                          placeholder="Select Template..."
                          onCreateNew={() => navigate("/purchase-taxes-templates/new", {
                            state: {
                              returnUrl: location.pathname,
                              preservedForm: form,
                              preservedItems: items,
                              preservedTaxes: taxes
                            }
                          })}
                          createNewText="+ Create a new Template"
                        />
                      </CustomFormField>
                    </div>

                    <div>
                      <PurchaseTaxTable
                        taxes={taxes}
                        setTaxes={setTaxes}
                        subtotal={form.total || 0}
                        totalQuantity={form.total_quantity || 0}
                      />
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "16px" }}>
                      <CustomFormField fieldname="total_taxes_and_charges" section="taxes_charges" customization={purchaseOrderCustom} label={`Total Taxes and Charges (${(form?.currency || companyCurrency || '')})`} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ maxWidth: "340px" }}>
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("total_taxes_and_charges", `Total Taxes and Charges (${(form?.currency || companyCurrency || '')})`) || `Total Taxes and Charges (${(form?.currency || companyCurrency || '')})`}
                          {purchaseOrderCustom?.isFieldRequired?.("total_taxes_and_charges", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} value={`${(form?.currency || companyCurrency || '')} ${(Number(form.total_taxes_and_charges) || 0).toFixed(2)}`} readOnly />
                      </CustomFormField>
                    </div>

                    {renderCustomFieldsForSection("taxes_charges") && (
                      <div className="clp-grid-2 clp-section-fields-grid" style={{ marginTop: "14px", width: "100%" }}>
                        {renderCustomFieldsForSection("taxes_charges")}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {!purchaseOrderCustom?.isSectionHidden?.("totals") && (
                <div
                  className="clp-section-card"
                  data-section="totals"
                  data-section-key="totals"
                  data-section-label={"Totals"}
                  style={{ order: purchaseOrderCustom?.getSectionOrder?.("totals", 6) ?? 6 }}
                >
                  <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">06</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("totals", "Totals") || "Totals"}
                        </h3>
                        <p className="clp-section-desc">
                          Grand total, rounding options, and advance payment summary
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div
                      className="clp-grid-2 clp-section-fields-grid"
                      data-section-grid="true"
                      style={{ width: "100%" }}
                    >
                      <CustomFormField fieldname="grand_total" section="totals" customization={purchaseOrderCustom} label={`Grand Total (${(form?.currency || companyCurrency || '')})`} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("grand_total", `Grand Total (${(form?.currency || companyCurrency || '')})`) || `Grand Total (${(form?.currency || companyCurrency || '')})`}
                          {purchaseOrderCustom?.isFieldRequired?.("grand_total", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <input type="text" className="pl-input clp-input" value={`${(form?.currency || companyCurrency || '')} ${(Number(form.grand_total) || 0).toFixed(2)}`} readOnly style={{ fontWeight: 700, fontSize: "13px", textAlign: "right" }} />
                      </CustomFormField>
                      <CustomFormField fieldname="advance_paid" section="totals" customization={purchaseOrderCustom} label={"Advance Paid"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                        <label className="pl-field-label clp-label">
                          {purchaseOrderCustom?.getFieldLabel?.("advance_paid", "Advance Paid") || "Advance Paid"}
                          {purchaseOrderCustom?.isFieldRequired?.("advance_paid", false) && <span className="req clp-required-star">*</span>}
                        </label>
                        <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} value={`${(form?.currency || companyCurrency || '')} ${(Number(form.advance_paid) || 0).toFixed(2)}`} readOnly />
                      </CustomFormField>
                      <CustomFormField fieldname="disable_rounded_total" section="totals" customization={purchaseOrderCustom} label={"Disable Rounded Total"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                        <label className="pl-checkbox-label">
                          <input type="checkbox" className="pl-checkbox" checked={form.disable_rounded_total} onChange={(e) => handleChange("disable_rounded_total", e.target.checked)} />
                          <span>{purchaseOrderCustom?.getFieldLabel?.("disable_rounded_total", "Disable Rounded Total") || "Disable Rounded Total"}</span>
                        </label>
                      </CustomFormField>
                      {renderCustomFieldsForSection("totals")}
                    </div>
                  </div>
                </div>
              )}
              {getTabCustomSections("Details", true).map((sec, idx) => renderCustomSection(sec, idx))}
            </div>

            {/* TAB 2: ADDRESS & CONTACT */}
            <div
              className="clp-form-column"
              style={{ display: activeTab === "Address & Contact" ? "flex" : "none" }}
            >
              {!purchaseOrderCustom?.isSectionHidden?.("address") && (
                <div
                  className="clp-section-card"
                  data-section="address"
                  data-section-key="address"
                  data-section-label={"Address & Contact"}
                >
                  <div id="slot-section-address" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("address", "Address & Contact") || "Address & Contact"}
                        </h3>
                        <p className="clp-section-desc">
                          Dynamic mapped office locations, billing, and shipping addresses
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                    {renderCustomFieldsForSection("address") && (
                      <div className="clp-grid-2 clp-section-fields-grid" data-section-grid="true" style={{ marginTop: "14px", width: "100%" }}>
                        {renderCustomFieldsForSection("address")}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {getTabCustomSections("Address & Contact").map((sec, idx) => renderCustomSection(sec, idx))}
            </div>

            {/* TAB 3: TERMS */}
            <div
              className="clp-form-column"
              style={{ display: activeTab === "Terms" ? "flex" : "none" }}
            >
              {!purchaseOrderCustom?.isSectionHidden?.("terms") && (
                <div
                  className="clp-section-card"
                  data-section="terms"
                  data-section-key="terms"
                  data-section-label={"Terms & Payment Schedule"}
                >
                  <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("terms", "Terms & Payment Schedule") || "Terms & Payment Schedule"}
                        </h3>
                        <p className="clp-section-desc">
                          Payment terms template, installment schedule, and terms &amp; conditions
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div style={{ marginBottom: 20 }}>
                      <div className="clp-grid-2 clp-section-fields-grid" data-section-grid="true" style={{ marginBottom: "16px", width: "100%" }}>
                        <CustomFormField fieldname="payment_terms" section="terms" customization={purchaseOrderCustom} label={"Payment Terms Template"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("payment_terms", "Payment Terms Template") || "Payment Terms Template"}
                            {purchaseOrderCustom?.isFieldRequired?.("payment_terms", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <SearchableSelect
                            className="pl-input"
                            value={form.payment_terms}
                            onChange={(val) => handleChange("payment_terms", val)}
                            options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
                            placeholder="Select Template..."
                            isReadOnly={false}
                            onCreateNew={() => navigate("/create-payment-terms-template", {
                              state: {
                                returnUrl: location.pathname,
                                preservedForm: form,
                                preservedItems: items,
                                preservedTaxes: taxes
                              }
                            })}
                            createNewText="+ Create a new Template"
                          />
                        </CustomFormField>
                      </div>

                      <PaymentScheduleTable
                        payment_schedule={payment_schedule}
                        setPaymentSchedule={setPaymentSchedule}
                        paymentTermsList={paymentTermsList}
                        baseDate={form.date}
                        isReadOnly={false}
                      />
                    </div>

                    <div className="pl-section-divider" />

                    <TermsandCondition
                      tcName={form.tc_name}
                      onTcNameChange={(val) => handleChange('tc_name', val)}
                      tcDetails={tcDetails}
                      onTcDetailsChange={setTcDetails}
                      termsList={termsList}
                      isReadOnly={false}
                    />

                    {renderCustomFieldsForSection("terms") && (
                      <div className="clp-grid-2 clp-section-fields-grid" style={{ marginTop: "14px", width: "100%" }}>
                        {renderCustomFieldsForSection("terms")}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {getTabCustomSections("Terms").map((sec, idx) => renderCustomSection(sec, idx))}
            </div>

            {/* TAB 4: MORE INFO */}
            <div
              className="clp-form-column"
              style={{ display: activeTab === "More Info" ? "flex" : "none" }}
            >
              {!purchaseOrderCustom?.isSectionHidden?.("more_info") && (
                <div
                  className="clp-section-card"
                  data-section="more_info"
                  data-section-key="more_info"
                  data-section-label={"More Information"}
                >
                  <div id="slot-section-more_info" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">
                          {purchaseOrderCustom?.getSectionLabel?.("more_info", "More Information") || "More Information"}
                        </h3>
                        <p className="clp-section-desc">
                          Order status, VAT compliance details, auto repeat dates, and supplier flags
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    {/* Order Status Section */}
                    <div style={{ marginBottom: "18px" }}>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)" }}>Order Status</span>
                      </div>
                      <div className="clp-grid-2" style={{ borderTop: "1px solid var(--clp-border-subtle)", paddingTop: "12px" }}>
                        <CustomFormField fieldname="status" section="more_info" customization={purchaseOrderCustom} label={"Status"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("status", "Status") || "Status"}
                            {purchaseOrderCustom?.isFieldRequired?.("status", true) && <span className="req clp-required-star">*</span>}
                          </label>
                          <input type="text" className="pl-input clp-input" value={form.status} onChange={(e) => handleChange("status", e.target.value)} />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* VAT Details Section */}
                    <div style={{ marginBottom: "18px" }}>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)" }}>{getDoctypeAlias('VAT')} Details</span>
                      </div>
                      <div className="clp-grid-2" style={{ borderTop: "1px solid var(--clp-border-subtle)", paddingTop: "12px" }}>
                        <CustomFormField fieldname="permit_number" section="more_info" customization={purchaseOrderCustom} label={"Permit Number"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("permit_number", "Permit Number") || "Permit Number"}
                            {purchaseOrderCustom?.isFieldRequired?.("permit_number", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <input type="text" className="pl-input clp-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} />
                        </CustomFormField>
                        <CustomFormField fieldname="reverse_charge_applicable_vat1" section="more_info" customization={purchaseOrderCustom} label={"Reverse Charge Applicable"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("reverse_charge_applicable_vat1", "Reverse Charge Applicable") || "Reverse Charge Applicable"}
                            {purchaseOrderCustom?.isFieldRequired?.("reverse_charge_applicable_vat1", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <select className="pl-select clp-select" value={form.reverse_charge_applicable_vat1} onChange={(e) => handleChange("reverse_charge_applicable_vat1", e.target.value)}>
                            <option value="N">N</option>
                            <option value="Y">Y</option>
                          </select>
                        </CustomFormField>
                        <CustomFormField fieldname="recoverable_standard_rated_expenses" section="more_info" customization={purchaseOrderCustom} label={"Recoverable Standard Rated Expenses (AED)"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("recoverable_standard_rated_expenses", "Recoverable Standard Rated Expenses (AED)") || "Recoverable Standard Rated Expenses (AED)"}
                            {purchaseOrderCustom?.isFieldRequired?.("recoverable_standard_rated_expenses", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <input
                            type="text"
                            className="pl-input clp-input"
                            style={{ textAlign: "right" }}
                            value={form.recoverable_standard_rated_expenses}
                            onFocus={() => {
                              const val = form.recoverable_standard_rated_expenses;
                              if (val !== '' && val !== null && val !== undefined && !isNaN(Number(val)) && Number(val) === 0) {
                                setForm(prev => ({ ...prev, recoverable_standard_rated_expenses: "" }));
                              }
                            }}
                            onBlur={() => {
                              const val = form.recoverable_standard_rated_expenses;
                              if (val === '' || val === null || val === undefined) {
                                setForm(prev => ({ ...prev, recoverable_standard_rated_expenses: "0.00" }));
                              } else if (!isNaN(Number(val))) {
                                handleChange("recoverable_standard_rated_expenses", Number(val).toFixed(2));
                              }
                            }}
                            onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)}
                          />
                        </CustomFormField>
                        <CustomFormField fieldname="reverse_charge_applicable_vat2" section="more_info" customization={purchaseOrderCustom} label={"Reverse Charge Applicable"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("reverse_charge_applicable_vat2", "Reverse Charge Applicable") || "Reverse Charge Applicable"}
                            {purchaseOrderCustom?.isFieldRequired?.("reverse_charge_applicable_vat2", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <select className="pl-select clp-select" value={form.reverse_charge_applicable_vat2} onChange={(e) => handleChange("reverse_charge_applicable_vat2", e.target.value)}>
                            <option value="N">N</option>
                            <option value="Y">Y</option>
                          </select>
                        </CustomFormField>
                        <CustomFormField fieldname="print_heading" section="more_info" customization={purchaseOrderCustom} label={"Print Heading"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("print_heading", "Print Heading") || "Print Heading"}
                            {purchaseOrderCustom?.isFieldRequired?.("print_heading", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <input type="text" className="pl-input clp-input" value={form.print_heading} onChange={(e) => handleChange("print_heading", e.target.value)} />
                        </CustomFormField>
                        <CustomFormField fieldname="print_language" section="more_info" customization={purchaseOrderCustom} label={"Print Language"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("print_language", "Print Language") || "Print Language"}
                            {purchaseOrderCustom?.isFieldRequired?.("print_language", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <input type="text" className="pl-input clp-input" value={form.print_language} onChange={(e) => handleChange("print_language", e.target.value)} />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* Auto Repeat Section */}
                    <div style={{ marginBottom: "18px" }}>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)" }}>Auto Repeat</span>
                      </div>
                      <div className="clp-grid-2" style={{ borderTop: "1px solid var(--clp-border-subtle)", paddingTop: "12px" }}>
                        <CustomFormField fieldname="from_date" section="more_info" customization={purchaseOrderCustom} label={"From Date"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("from_date", "From Date") || "From Date"}
                            {purchaseOrderCustom?.isFieldRequired?.("from_date", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <input type="date" className="pl-input clp-input" value={form.from_date} onChange={(e) => handleChange("from_date", e.target.value)} />
                        </CustomFormField>
                        <CustomFormField fieldname="to_date" section="more_info" customization={purchaseOrderCustom} label={"To Date"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                          <label className="pl-field-label clp-label">
                            {purchaseOrderCustom?.getFieldLabel?.("to_date", "To Date") || "To Date"}
                            {purchaseOrderCustom?.isFieldRequired?.("to_date", false) && <span className="req clp-required-star">*</span>}
                          </label>
                          <input type="date" className="pl-input clp-input" value={form.to_date} onChange={(e) => handleChange("to_date", e.target.value)} />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* Additional Info Section */}
                    <div>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)" }}>Additional Info</span>
                      </div>
                      <div className="clp-grid-2" style={{ borderTop: "1px solid var(--clp-border-subtle)", paddingTop: "12px" }}>
                        <CustomFormField fieldname="is_internal_supplier" section="more_info" customization={purchaseOrderCustom} label={"Is Internal Supplier"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                          <label className="pl-checkbox-label">
                            <input type="checkbox" className="pl-checkbox" checked={form.is_internal_supplier} onChange={(e) => handleChange("is_internal_supplier", e.target.checked)} />
                            <span>{purchaseOrderCustom?.getFieldLabel?.("is_internal_supplier", "Is Internal Supplier") || "Is Internal Supplier"}</span>
                          </label>
                        </CustomFormField>
                      </div>
                    </div>

                    {renderCustomFieldsForSection("more_info") && (
                      <div className="clp-grid-2 clp-section-fields-grid" style={{ marginTop: "14px", width: "100%" }}>
                        {renderCustomFieldsForSection("more_info")}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {getTabCustomSections("More Info").map((sec, idx) => renderCustomSection(sec, idx))}
            </div>
            {resolvedTabs
              .filter((t) => !TABS.some((bt) => bt.id === t.id))
              .map((customTab) => (
                <div
                  key={customTab.id}
                  className="clp-form-column"
                  style={{ display: activeTab === customTab.id ? "flex" : "none" }}
                >
                  {getTabCustomSections(customTab.id).map((sec, idx) => renderCustomSection(sec, idx))}
                </div>
              ))}
          </div>
        </div>

        {/* Sub Modals */}
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Purchase Order"
          defaultSections={discoveredSections}
          discoveredSections={discoveredSections}
          onSave={() => purchaseOrderCustom?.refresh?.() || purchaseOrderCustom?.refreshCustomLayout?.() || purchaseOrderCustom?.refetch?.()}
          onLayoutSaved={() => purchaseOrderCustom?.refresh?.() || purchaseOrderCustom?.refreshCustomLayout?.() || purchaseOrderCustom?.refetch?.()}
        />

        {showSupplierModal && (
          <div className="sub-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowSupplierModal(false); }} style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", zIndex: 9999, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div data-no-close="true" onClick={e => e.stopPropagation()}>
              <SupplierModal
                isOpen={true}
                onClose={() => setShowSupplierModal(false)}
                onSuccess={(newSupplier) => {
                  setSuppliers(prev => [...prev, newSupplier]);
                  handleChange("supplier", newSupplier.supplier_name || newSupplier.name);
                  setShowSupplierModal(false);
                }}
              />
            </div>
          </div>
        )}

        {showCostCenterModal && (
          <CostCenterForm
            isModal={true}
            onClose={() => setShowCostCenterModal(false)}
            onSuccess={(newCostCenter) => {
              setShowCostCenterModal(false);
              if (newCostCenter) {
                const ccName = newCostCenter.cost_center_name || newCostCenter.id;
                setCostCenters(prev => [...prev, newCostCenter]);
                setForm(prev => ({ ...prev, cost_center: ccName }));
              }
            }}
          />
        )}
      </div>
    </>
  );
};

export default CreatePurchase;
