import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { ChevronDown, ChevronUp, Settings, Barcode, MoreVertical } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import SearchableSelect from "../common/SearchableSelect";
import ItemTable from "../item/ItemTable";
import ConsumedItemsTable from "../consumedItems/ConsumedItemsTable";
import PurchaseTaxTable, { fetchAndApplyTaxTemplate } from "../purchaseOrder/PurchaseTaxTable";
import RecordSidebar from "../common/RecordSidebar";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import SupplierModal from "../supplier/SupplierModal";
import CostCenterForm from "../CostCenter/CostCenterForm";
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getExchangeRate } from "../../services/exchangeRateService";
import { getShippingRuleLookup as getShippingRules } from "../../services/shippingRuleService";
import { getIncotermLookup as getIncoterms } from "../../services/incotermService";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";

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
     THEME TOKENS: DARK THEME (APPLIED WHEN [data-theme="dark"])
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

  /* Header (Matching KyleCRM Standards) */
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

  /* Back Button (Matching BOM and Employee Create) */
  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 98px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px;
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
    padding: 2px 9px;
    border-radius: 6px;
    font-family: var(--clp-font-family, inherit);
    font-size: 10.5px;
    font-weight: 600;
    background: var(--clp-btn-ghost-bg, #f1f5f9);
    color: var(--clp-text-secondary, #475569);
    border: 1px solid var(--clp-border, #e2e8f0);
    flex-shrink: 0;
  }
  .clp-status-dot, .pl-status-dot {
    width: 6px;
    height: 6px;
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
  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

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

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR
     ================================================================ */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar { height: 4px; }
  .clp-stepper-bar::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 4px; }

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
    padding: 0 12px;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transition: all 0.15s ease;
    user-select: none;
    white-space: nowrap;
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
    font-size: 12.5px;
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

  .pl-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-number-badge {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 10.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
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
  .pl-grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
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
  .pl-field-label,
  .clp-label {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 3px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
    margin-bottom: 0;
  }
  .pl-field-label .req,
  .clp-required-star {
    color: #ef4444;
    margin-left: 2px;
  }
  .pl-field-help {
    font-size: 11px;
    color: var(--pl-checkbox-desc);
    line-height: 1.35;
    margin-top: 2px;
  }

  .pl-input, .pl-select, .so-input, .so-select, .clp-input, .clp-select {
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
    font-family: inherit;
  }
  .pl-input:focus, .pl-input.dropdown-open, .pl-select:focus, .so-input:focus, .so-select:focus, .clp-input:focus, .clp-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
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
  .clp-input:disabled, .clp-input[readonly] {
    background: var(--pl-bg);
    color: var(--pl-text-muted);
    cursor: not-allowed;
  }
  .pl-input[type="date"], .pl-input[type="time"] {
    position: relative;
    cursor: pointer;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  .pl-input[type="time"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    margin-right: -2px;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator:hover,
  .pl-input[type="time"]::-webkit-calendar-picker-indicator:hover {
    opacity: 1 !important;
  }
  html[data-theme="dark"] .pl-input[type="date"],
  [data-theme="dark"] .pl-input[type="date"],
  html[data-theme="dark"] .pl-input[type="time"],
  [data-theme="dark"] .pl-input[type="time"],
  html[data-theme="dark"] input[type="date"],
  [data-theme="dark"] input[type="date"] {
    color-scheme: dark !important;
  }
  html[data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  html[data-theme="dark"] .pl-input[type="time"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-input[type="time"]::-webkit-calendar-picker-indicator {
    filter: invert(1) brightness(1.2) !important;
  }

  .pl-select option, .so-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

  .pl-textarea {
    min-height: 72px;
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
  html[data-theme="dark"] .pl-textarea:focus,
  [data-theme="dark"] .pl-textarea:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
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
  .pl-form-shell input[type="number"] {
    text-align: right;
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox,
  .pl-form-shell .pl-checkbox-label input[type="checkbox"] {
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
  .pl-form-shell input[type="checkbox"].pl-checkbox::before,
  .pl-form-shell .pl-checkbox-label input[type="checkbox"]::before {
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
  .pl-form-shell input[type="checkbox"].pl-checkbox::after,
  .pl-form-shell .pl-checkbox-label input[type="checkbox"]::after {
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
  .pl-form-shell input[type="checkbox"].pl-checkbox:checked,
  .pl-form-shell .pl-checkbox-label input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox:checked::before,
  .pl-form-shell .pl-checkbox-label input[type="checkbox"]:checked::before {
    content: "✓";
    left: 5px;
    right: auto;
    color: #ffffff;
    font-size: 11px;
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox:checked::after,
  .pl-form-shell .pl-checkbox-label input[type="checkbox"]:checked::after {
    transform: translateX(17.5px);
  }
  .pl-form-shell input[type="checkbox"].pl-checkbox:disabled,
  .pl-form-shell .pl-checkbox-label input[type="checkbox"]:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox,
  html[data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"],
  [data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"] {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::before,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::before,
  html[data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]::before,
  [data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]::before {
    color: #94A3B8;
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::after,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox::after,
  html[data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]::after,
  [data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]::after {
    background: #F8FAFC;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    color: #94A3B8;
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked,
  html[data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]:checked,
  [data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4);
  }
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked::before,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"].pl-checkbox:checked::before,
  html[data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]:checked::before,
  [data-theme="dark"] .pl-form-shell .pl-checkbox-label input[type="checkbox"]:checked::before {
    color: #ffffff;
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
     TABLE STYLING (EXACT FROM EMPLOYEE CREATE PROFILE TAB)
     ================================================================ */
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
    min-width: 680px;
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
  .pl-table th:last-child { border-right: none; }
  .pl-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--pl-td-border);
    border-right: 1px solid var(--pl-td-border);
    color: var(--pl-td-color);
    vertical-align: middle;
    font-size: 12px;
  }
  .pl-table td:last-child { border-right: none; }
  .pl-table tr:last-child td { border-bottom: none; }
  .pl-table tr:hover td { background: var(--pl-td-hover); }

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
    font-family: inherit;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .pl-table-input:focus, .pl-table-input.dropdown-open {
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
  }
  html[data-theme="dark"] .pl-table-input:focus,
  [data-theme="dark"] .pl-table-input:focus,
  html[data-theme="dark"] .pl-table-input.dropdown-open,
  [data-theme="dark"] .pl-table-input.dropdown-open {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }

  .pl-table-input[type="date"] {
    position: relative;
    cursor: pointer;
  }
  .pl-table-input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 13px;
  }
  html[data-theme="dark"] .pl-table-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-table-input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1) brightness(1.2) !important;
  }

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
    margin-top: 10px;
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

  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-btn-secondary-text);
    background: var(--pl-btn-secondary-bg);
    border: 1px solid var(--pl-btn-secondary-border);
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .pl-btn-secondary:hover {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }

  /* Custom Floating Searchable Dropdowns for Tables */
  .status-dropdown-menu { 
    background: var(--pl-card-bg); 
    border: 1px solid var(--pl-card-border); 
    border-radius: 8px; 
    box-shadow: 0 8px 24px rgba(0,0,0,0.15); 
    overflow: hidden;
    display: flex; 
    flex-direction: column; 
    z-index: 99999;
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu {
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  }
  .status-dropdown-list {
    overflow-y: auto !important; 
    max-height: 220px !important;
    display: flex !important; 
    flex-direction: column !important;
  }
  .status-dropdown-list::-webkit-scrollbar { width: 5px; }
  .status-dropdown-list::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 4px;
  }
  .status-dropdown-option { 
    padding: 7px 12px !important; 
    font-size: 12px !important; 
    line-height: 1.4 !important;
    min-height: 30px !important;
    box-sizing: border-box !important;
    display: flex !important; 
    flex-direction: column !important;
    justify-content: center !important;
    cursor: pointer; 
    color: var(--pl-text, #0f172a) !important; 
    transition: background 0.15s, color 0.15s; 
    background: transparent; 
    white-space: nowrap; 
    text-align: left;
    overflow: hidden; 
    text-overflow: ellipsis; 
  }
  .status-dropdown-option:hover { 
    background: var(--pl-td-hover, rgba(0, 0, 0, 0.04)) !important; 
    color: var(--pl-text, #0f172a) !important;
  }
  .status-dropdown-option.selected { 
    background: #eff6ff !important; 
    color: #2563eb !important; 
    font-weight: 600 !important;
  }
  html[data-theme="dark"] .status-dropdown-option,
  [data-theme="dark"] .status-dropdown-option {
    color: #e2e8f0 !important;
  }
  html[data-theme="dark"] .status-dropdown-option:hover,
  [data-theme="dark"] .status-dropdown-option:hover {
    background: rgba(255, 255, 255, 0.08) !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #34D399 !important;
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
    flex-shrink: 0 !important;
  }
  .status-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.08);
    color: #1d4ed8;
  }
  html[data-theme="dark"] .status-dropdown-create-btn,
  [data-theme="dark"] .status-dropdown-create-btn {
    color: #00A878 !important;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34D399 !important;
  }

  /* Responsive Rules */
  @media (max-width: 1024px) {
    .clp-header, .pl-header { padding: 0 16px; }
    .pl-body { padding: 16px 16px 36px; }
    .pl-form-container { padding: 20px 22px; }
    .pl-grid-2 { column-gap: 24px; }
    .pl-grid-3 { grid-template-columns: 1fr 1fr; column-gap: 20px; }
  }

  @media (max-width: 900px) {
    .clp-stepper-bar {
      flex-wrap: wrap;
      gap: 6px;
    }
    .clp-step-item {
      min-width: calc(50% - 6px);
      flex: 1 1 calc(50% - 6px);
      padding: 0 8px;
      height: 34px !important;
    }
    .clp-step-title { font-size: 11.5px; }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 12px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: visible !important;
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
      width: 90px !important;
      min-width: 90px !important;
      height: 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 10.5px !important;
      padding-left: 18px !important;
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
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      max-width: 130px !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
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
    .pl-grid-2, .pl-grid-3,
    .clp-grid-2:not([data-custom-grid-override="true"]) {
      grid-template-columns: minmax(0, 1fr) !important;
      column-gap: 0 !important;
      row-gap: 12px;
    }
    .clp-section-header {
      padding: 8px 14px !important;
    }
    .clp-section-body {
      padding: 12px 14px !important;
    }
    .pl-body { padding: 12px 10px 32px !important; gap: 12px; }
    .pl-form-container { padding: 16px 12px !important; border-radius: 10px; }
    .pl-section-divider { margin: 16px 0; }
  }

  @media (max-width: 580px) {
    .clp-header, .pl-header {
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 10px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      width: 86px !important;
      min-width: 86px !important;
      height: 27px !important;
      padding-right: 6px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10px !important;
      padding-left: 16px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 19px !important;
      height: 19px !important;
      left: 2.5px !important;
      top: 2.5px !important;
      padding-left: 4px !important;
    }
    .clp-title, .pl-title {
      font-size: 12.5px !important;
      max-width: 110px !important;
    }
    .clp-stepper-bar {
      display: flex;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px;
      gap: 6px;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap;
      padding: 0 10px;
      height: 32px !important;
    }
    .clp-step-title { font-size: 11px; }
    .clp-step-badge { width: 16px; height: 16px; font-size: 9.5px; }
  }
`;

// Reusable Custom Searchable Floating Dropdown for Table Cells
function TableDropdownSelect({
    value,
    onChange,
    options = [],
    placeholder = "Select...",
    onCreateNew,
    createNewText,
    extraAction,
    readOnly = false
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 280 });
    const containerRef = useRef(null);

    useEffect(() => {
        const selected = options.find((o) => {
            const optVal = typeof o === "object" ? o.value || o.name || o.id : o;
            return String(optVal) === String(value);
        });
        if (selected) {
            setSearch(typeof selected === "object" ? selected.label || selected.name || selected.value : selected);
        } else {
            setSearch(value || "");
        }
    }, [value, options]);

    useEffect(() => {
        const handler = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const handleFocus = () => {
        if (readOnly) return;
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setDropdownPos({
                top: rect.bottom + 4,
                left: rect.left,
                width: Math.max(rect.width, 240)
            });
        }
        setOpen(true);
    };

    const filteredOptions = options.filter((opt) => {
        if (!search) return true;
        const q = String(search).toLowerCase();
        const label = typeof opt === "object" ? opt.label || opt.name || opt.value || "" : String(opt);
        const sublabel = typeof opt === "object" ? opt.sublabel || opt.description || "" : "";
        return label.toLowerCase().includes(q) || sublabel.toLowerCase().includes(q);
    });

    return (
        <div ref={containerRef} style={{ position: "relative", width: "100%", display: "flex", alignItems: "center" }}>
            <input
                type="text"
                className={`pl-table-input ${open ? "dropdown-open" : ""}`}
                placeholder={placeholder}
                value={search}
                disabled={readOnly}
                readOnly={readOnly}
                onChange={(e) => {
                    const val = e.target.value;
                    setSearch(val);
                    onChange(val);
                    if (!open) handleFocus();
                }}
                onFocus={handleFocus}
                onClick={handleFocus}
                style={{ paddingRight: extraAction ? "28px" : "8px" }}
            />
            {extraAction}
            {open && !readOnly && (
                <div
                    className="status-dropdown-menu"
                    style={{
                        position: "fixed",
                        top: dropdownPos.top,
                        left: dropdownPos.left,
                        width: dropdownPos.width,
                        zIndex: 99999,
                    }}
                >
                    <div className="status-dropdown-list" style={{ maxHeight: "200px" }}>
                        {filteredOptions.length === 0 ? (
                            <div style={{ padding: "10px 12px", fontSize: "11.5px", color: "var(--pl-text-muted)", textAlign: "center" }}>
                                No matching records
                            </div>
                        ) : (
                            filteredOptions.slice(0, 30).map((opt, i) => {
                                const optVal = typeof opt === "object" ? opt.value ?? opt.name ?? opt.id : opt;
                                const optLabel = typeof opt === "object" ? opt.label ?? opt.name ?? opt.value : String(opt);
                                const optSub = typeof opt === "object" ? opt.sublabel || opt.description : null;
                                const isSelected = String(optVal) === String(value);

                                return (
                                    <div
                                        key={optVal || i}
                                        className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            setSearch(optLabel);
                                            onChange(optVal, opt);
                                            setOpen(false);
                                        }}
                                    >
                                        <div style={{ fontWeight: isSelected ? 600 : 500 }}>{optLabel}</div>
                                        {optSub && (
                                            <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "1px" }}>
                                                {optSub}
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
        </div>
    );
}

const recalculateTaxes = (taxesList, currentSubtotal, totalQty) => {
    let runningTotal = Number(currentSubtotal || 0);
    return taxesList.map((tax, index) => {
        let amt = 0;
        const rate = Number(tax.tax_rate || 0);
        const prevRow = index > 0 ? taxesList[index - 1] : null;

        if (tax.type === 'On Net Total') {
            amt = (Number(currentSubtotal) * rate) / 100;
        } else if (tax.type === 'Actual') {
            amt = Number(tax.amount || 0);
        } else if (tax.type === 'On Previous Row Amount') {
            const prevAmount = prevRow ? Number(prevRow.amount || 0) : 0;
            amt = (prevAmount * rate) / 100;
        } else if (tax.type === 'On Previous Row Total') {
            const prevTotal = prevRow ? Number(prevRow.total || 0) : 0;
            amt = (prevTotal * rate) / 100;
        } else if (tax.type === 'On Item Quantity') {
            amt = Number(totalQty || 0) * rate;
        } else {
            amt = Number(tax.amount || 0);
        }

        runningTotal += amt;
        return {
            ...tax,
            amount: Number(amt.toFixed(2)),
            total: Number(runningTotal.toFixed(2))
        };
    });
};

const CreatePurchaseReceipt = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const purchaseOrderId = searchParams.get("purchase_order_id") || "";
    const companyCurrency = useCompanyCurrency();

    const [activeTab, setActiveTab] = useState("Details");

    const [selectedItemRows, setSelectedItemRows] = useState([]);
    const [selectedTaxRows, setSelectedTaxRows] = useState([]);
    const [selectedConsumedRows, setSelectedConsumedRows] = useState([]);
    const [selectedPaymentRows, setSelectedPaymentRows] = useState([]);

    const [availableItems, setAvailableItems] = useState([]);
    const [accounts, setAccounts] = useState([]);

    const [form, setForm] = useState(() => {
        const navEntries = window.performance?.getEntriesByType?.("navigation");
        const isReload = navEntries && navEntries.length > 0 && navEntries[0].type === "reload";

        const returningFromItem = !!sessionStorage.getItem('itemTableCreatedItem');
        const returningFromTax = !!sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
        const returningFromCategory = !!sessionStorage.getItem('newlyCreatedTaxCategory');
        const returningFromPaymentTerm = !!sessionStorage.getItem('newlyCreatedPaymentTermsTemplate') || !!sessionStorage.getItem('newlyCreatedPaymentTerm');
        const returningFromWarehouse = !!sessionStorage.getItem('newlyCreatedWarehouse');
        const returningFromPriceList = !!sessionStorage.getItem('newlyCreatedPriceList');
        const returningFromShippingRule = !!sessionStorage.getItem('newlyCreatedShippingRule');
        const returningFromIncoterm = !!sessionStorage.getItem('newlyCreatedIncoterm');
        const returningFromAccount = !!sessionStorage.getItem('newlyCreatedAccount');
        const returningFromTerms = !!sessionStorage.getItem('newlyCreatedTerms');
        const returningFromFlag = !!sessionStorage.getItem('prReturningFromSubpage');
        const hasLocationState = location.state && (
            location.state.newProject ||
            location.state.newSupplierValue ||
            location.state.preservedForm ||
            location.state.newPriceList ||
            location.state.newlyCreatedPriceList ||
            location.state.newlyCreatedShippingRule ||
            location.state.newlyCreatedIncoterm ||
            location.state.returnUrl ||
            location.state.returnTo
        );

        const isReturningFromSubpage = hasLocationState || returningFromFlag || returningFromItem || returningFromTax || returningFromCategory || returningFromPaymentTerm || returningFromWarehouse || returningFromPriceList || returningFromShippingRule || returningFromIncoterm || returningFromAccount || returningFromTerms;

        if (isReload && !isReturningFromSubpage) {
            sessionStorage.removeItem('prFormData');
            sessionStorage.removeItem('prItemsData');
            sessionStorage.removeItem('prConsumedItemsData');
            sessionStorage.removeItem('prTaxesData');
            sessionStorage.removeItem('prPaymentScheduleData');
            sessionStorage.removeItem('prAddressesData');
            sessionStorage.removeItem('prTcDetails');
        }

        const saved = (!isReload || isReturningFromSubpage) ? sessionStorage.getItem('prFormData') : null;
        if (saved && !location.state?.sourceData) {
            try { return JSON.parse(saved); } catch (e) { }
        }
        const defaultForm = {
            series: "",
            date: new Date().toISOString().split("T")[0],
            currency: "",
            exchange_rate: 1,
            base_currency: "",
            base_amount: "0.00",
            price_list: "",
            supplier: "",
            purchase_order: purchaseOrderId,
            posting_time: new Date().toLocaleTimeString('en-US', { hour12: false }),
            supplier_delivery_note: "",
            edit_posting_date_and_time: false,
            apply_putaway_rule: false,
            is_return: false,
            cost_center: "",
            project: "",
            scan_barcode: "",
            accepted_warehouse: "",
            rejected_warehouse: "",
            is_subcontracted: false,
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
            transporter_name: "",
            vehicle_number: "",
            vehicle_date: "",
            instructions: "",
            remarks: "",
            is_internal_supplier: false,
            amended_from: "",
            status: "Draft",
            custom_fields: {}
        };
        if (location.state && location.state.sourceData) {
            const isAmend = Boolean(
                location.state?.isAmend ||
                location.state?.amendedId ||
                (location.state?.sourceData?.amended_from && !location.state?.sourceData?.is_return)
            );
            const isReturn = location.state.sourceData.is_return;

            if (isAmend) {
                const { name, created_at, updated_at, ...source } = location.state.sourceData;
                return {
                    ...defaultForm,
                    ...source,
                    id: location.state.amendedId || source.id,
                    series: source.series || defaultForm.series,
                    status: "Draft",
                    date: source.date || new Date().toISOString().split("T")[0]
                };
            }

            const { id, name, series, status, created_at, updated_at, ...source } = location.state.sourceData;
            return {
                ...defaultForm,
                ...source,
                accepted_warehouse: source.accepted_warehouse || source.set_target_warehouse || defaultForm.accepted_warehouse,
                total_quantity: isReturn ? -(Math.abs(parseFloat(source.total_quantity) || 0)) : source.total_quantity,
                total: isReturn ? -(Math.abs(parseFloat(source.total) || 0)) : source.total,
                total_taxes_and_charges: isReturn ? -(Math.abs(parseFloat(source.total_taxes_and_charges) || 0)) : source.total_taxes_and_charges,
                grand_total: isReturn ? -(Math.abs(parseFloat(source.grand_total) || 0)) : source.grand_total,
                status: "Draft",
                date: new Date().toISOString().split("T")[0]
            };
        }
        return defaultForm;
    });

    const currentCurrency = form?.currency || companyCurrency || "";
    const isAmend = Boolean(
        location.state?.isAmend ||
        location.state?.amendedId ||
        (location.state?.sourceData?.amended_from && !location.state?.sourceData?.is_return)
    );
    const existingDocId = location.state?.amendedId || (isAmend ? (location.state?.sourceData?.id || form?.id) : null);

    const purchaseReceiptCustom = useDocTypeCustomization("PurchaseReceipt", {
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
    const { validateForm: validateReceiptForm } = purchaseReceiptCustom;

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
        const formEl = document.getElementById("purchase-receipt-form") || document.querySelector(".clp-form-column") || document.querySelector(".pl-form-container");
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const renderCustomFieldsForSection = (secKeyOrLabel) => {
        let fields = [];
        if (purchaseReceiptCustom && typeof purchaseReceiptCustom.getSectionCustomFields === "function") {
            fields = purchaseReceiptCustom.getSectionCustomFields(secKeyOrLabel);
        }
        if ((!fields || fields.length === 0) && purchaseReceiptCustom?.customFields && purchaseReceiptCustom.customFields.length > 0) {
            const targetNorm = String(secKeyOrLabel || "").toLowerCase().replace(/[^a-z0-9]/g, "");
            fields = purchaseReceiptCustom.customFields.filter((f) => {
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
                if (purchaseReceiptCustom?.isFieldHidden?.(fn)) return null;
                return (
                    <CustomFormField
                        key={fn}
                        fieldname={fn}
                        section={secKeyOrLabel}
                        customization={purchaseReceiptCustom}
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
                            disabled={Boolean(f.read_only) || Boolean(purchaseReceiptCustom?.isFieldReadOnly?.(fn))}
                            labelClassName="pl-field-label clp-label"
                            inputClassName="pl-input clp-input"
                        />
                    </CustomFormField>
                );
            })
            .filter(Boolean);
        return rendered.length > 0 ? rendered : null;
    };

    const getCustomSections = () => {
        if (!purchaseReceiptCustom?.sections || purchaseReceiptCustom.sections.length === 0) return [];
        const STANDARD_KEYS = new Set([
            "general_details", "accounting_and_links", "currency_and_price_list",
            "items", "taxes_and_charges", "totals", "additional_discount",
            "raw_materials_consumed", "address_and_contact", "terms", "more_info",
        ]);
        return purchaseReceiptCustom.sections.filter((s) => {
            if (!s || s.parent_key) return false;
            const k = toSnake(s.key || s.id || s.label || "");
            const lbl = toSnake(s.label || "");
            if (/^sec-[0-9]+$/i.test(String(s.key || "")) || k === "custom_fields") return false;
            return !STANDARD_KEYS.has(k) && !STANDARD_KEYS.has(lbl);
        });
    };

    const getTabCustomSections = (tabName, includeUntabbed = false) => {
        return getCustomSections().filter((sec) => {
            const hasExplicitTab = Boolean(sec?.tab_key || sec?.tab);
            if (!hasExplicitTab) return includeUntabbed;
            return Boolean(purchaseReceiptCustom?.doesSectionBelongToTab?.(sec, tabName));
        });
    };

    const renderCustomSection = (sec, idx = 0) => {
        const secKey = sec?.key || sec?.name || `custom_section_${idx + 1}`;
        if (!sec || sec.hidden || purchaseReceiptCustom?.isSectionHidden?.(secKey)) return null;
        const secLabel = purchaseReceiptCustom?.getSectionLabel?.(secKey, sec.label || sec.name || "Custom Section") || sec.label || sec.name || "Custom Section";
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
                style={{ order: purchaseReceiptCustom?.getSectionOrder?.(secKey, 9 + idx) ?? (9 + idx) }}
            >
                <div id={`slot-section-${secKey}`} className="section-dynamic-slot" style={{ display: "contents" }}></div>
                <div className="clp-section-header">
                    <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">
                            {String(9 + idx).padStart(2, "0")}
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
        const saved = sessionStorage.getItem('prItemsData');
        if (saved && !location.state?.sourceData) {
            try { savedItems = JSON.parse(saved); } catch (e) { }
        } else if (location.state && location.state.sourceData && location.state.sourceData.items) {
            const isReturn = location.state.sourceData.is_return;
            savedItems = location.state.sourceData.items.map(i => {
                const qty = isReturn ? -(Math.abs(parseFloat(i.qty) || 0)) : i.qty;
                const amount = isReturn ? -(Math.abs(parseFloat(i.amount) || 0)) : i.amount;
                return { ...i, qty, amount, id: i.id || Date.now() + Math.random() };
            });
        }
        if (!savedItems) {
            savedItems = [{ id: Date.now(), item_code: "", item_name: "", description: "", qty: 1, uom: "Nos", rate: 0, amount: 0 }];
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
            } catch (e) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }

        return savedItems;
    });

    const [consumedItems, setConsumedItems] = useState(() => {
        let savedItems = null;
        const saved = sessionStorage.getItem('prConsumedItemsData');
        if (saved && !location.state?.sourceData) {
            try { savedItems = JSON.parse(saved); } catch (e) { }
        } else if (location.state && location.state.sourceData && location.state.sourceData.consumed_items) {
            savedItems = location.state.sourceData.consumed_items;
        }
        return savedItems || [];
    });

    const [taxes, setTaxes] = useState(() => {
        const saved = sessionStorage.getItem('prTaxesData');
        if (saved && !location.state?.sourceData) {
            try { return JSON.parse(saved); } catch (e) { }
        }
        if (location.state && location.state.sourceData && location.state.sourceData.taxes) {
            return location.state.sourceData.taxes.map(t => ({ ...t, id: t.id || Date.now() + Math.random() }));
        }
        return [{ id: Date.now(), type: "On Net Total", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    const handleChange = (field, value) => {
        if (field === "currency" && value) {
            fetchExchangeRate(value);
        }
        if (field === "supplier" && value && value !== "CREATE_NEW") {
            const selectedSupplier = suppliers.find(
                s =>
                    s.supplier_name === value ||
                    s.name === value ||
                    (s.id && s.id.toString() === value)
            );

            if (selectedSupplier && (selectedSupplier.supplier_code || selectedSupplier.name)) {
                const token =
                    localStorage.getItem("access_token") ||
                    localStorage.getItem("token");
                const linkName = selectedSupplier.supplier_code || selectedSupplier.name;

                fetch(
                    `${API_BASE_URL}/addresses?link_doctype=Supplier&link_name=${linkName}`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                )
                    .then(res => (res.ok ? res.json() : []))
                    .then(data => {
                        const addrs = Array.isArray(data) ? data : data.data || [];
                        if (addrs.length > 0) {
                            setAddresses(
                                addrs.map(a => ({
                                    address_id: a.id,
                                    address_title: a.address_title,
                                    address_type: a.address_type || "Office",
                                    is_primary_address: a.is_primary_address || false,
                                    is_shipping_address: a.is_shipping_address || false,
                                    city: a.city,
                                    country: a.country,
                                    address_line1: a.address_line1,
                                    address_line2: a.address_line2
                                }))
                            );
                        } else {
                            setAddresses([]);
                        }
                    })
                    .catch(err =>
                        console.error("Error fetching supplier addresses:", err)
                    );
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
                        const termName =
                            row.payment_term?.term_name ||
                            row.payment_term?.name ||
                            "";
                        const matchedTerm = paymentTermsList.find(t =>
                            (row.payment_term_id && String(t.id) === String(row.payment_term_id)) ||
                            (row.payment_term?.id && String(t.id) === String(row.payment_term.id)) ||
                            (termName && (t.term_name === termName || t.name === termName))
                        );
                        return {
                            id: Date.now() + Math.random(),
                            payment_term:
                                termName ||
                                matchedTerm?.term_name ||
                                matchedTerm?.name ||
                                row.payment_term_id ||
                                row.payment_term?.id ||
                                "",
                            description: row.description || row.payment_term?.description || matchedTerm?.description || foundTemplate.description || "",
                            due_date: "",
                            invoice_portion: portion,
                            payment_amount: ((netTotal * portion) / 100).toFixed(2)
                        };
                    });
                    setPaymentSchedule(newSchedule);
                }
            }
            return newData;
        });
    };

    const BASE_TABS = useMemo(() => ["Details", "Address & Contact", "Terms", "More Info"], []);
    const tabs = useMemo(() => {
        if (typeof purchaseReceiptCustom?.getDynamicStepConfig === "function") {
            const baseStepObjs = BASE_TABS.map((t, idx) => ({
                id: t,
                key: t,
                title: t,
                label: t,
                num: String(idx + 1).padStart(2, "0"),
            }));
            const dynamic = purchaseReceiptCustom.getDynamicStepConfig(baseStepObjs, { includeReview: false });
            if (Array.isArray(dynamic) && dynamic.length > 0) {
                const mapped = dynamic.map((s) => s.label || s.title || s.id || s.key).filter(Boolean);
                if (mapped.length > 0) return mapped;
            }
        }
        return BASE_TABS;
    }, [purchaseReceiptCustom, BASE_TABS]);

    useEffect(() => {
        if (tabs.length > 0 && !tabs.includes(activeTab)) {
            setActiveTab(tabs[0]);
        }
    }, [tabs, activeTab]);

    const [addresses, setAddresses] = useState(() => {
        const saved = sessionStorage.getItem('prAddressesData');
        if (saved && !location.state?.sourceData) {
            try { return JSON.parse(saved); } catch (e) { }
        }
        if (location.state && location.state.sourceData && location.state.sourceData.addresses) {
            return location.state.sourceData.addresses.map(a => ({ ...a, id: a.id || Date.now() + Math.random() }));
        }
        return [];
    });

    const [seriesOptions, setSeriesOptions] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [showSupplierModal, setShowSupplierModal] = useState(false);

    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState(() => {
        const saved = sessionStorage.getItem('prTcDetails');
        if (saved && !location.state?.sourceData) return saved;
        if (location.state?.sourceData?.tc_details !== undefined) {
            return location.state.sourceData.tc_details || "";
        }
        return "";
    });
    const [payment_schedule, setPaymentSchedule] = useState(() => {
        const saved = sessionStorage.getItem('prPaymentScheduleData');
        if (saved && !location.state?.sourceData) {
            try { return JSON.parse(saved); } catch (e) { }
        }
        if (location.state && location.state.sourceData && location.state.sourceData.payment_schedule) {
            return location.state.sourceData.payment_schedule.map(ps => ({ ...ps, id: ps.id || Date.now() + Math.random() }));
        }
        return [];
    });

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

    React.useEffect(() => {
        sessionStorage.setItem('prFormData', JSON.stringify(form));
        sessionStorage.setItem('prItemsData', JSON.stringify(items));
        sessionStorage.setItem('prConsumedItemsData', JSON.stringify(consumedItems));
        sessionStorage.setItem('prTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('prPaymentScheduleData', JSON.stringify(payment_schedule));
        sessionStorage.setItem('prAddressesData', JSON.stringify(addresses));
        sessionStorage.setItem('prTcDetails', tcDetails || "");
    }, [form, items, consumedItems, taxes, payment_schedule, addresses, tcDetails]);

    React.useEffect(() => {
        if (!purchaseOrderId || location.state?.sourceData || form.supplier) return;
        const token = localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const fetchPOForReceipt = async () => {
            try {
                let po = null;
                if (/^\d+$/.test(purchaseOrderId)) {
                    const res = await fetch(`${API_BASE_URL}/purchase-orders/${purchaseOrderId}`, { headers });
                    if (res.ok) po = await res.json();
                } else {
                    const res = await fetch(`${API_BASE_URL}/purchase-orders/`, { headers });
                    if (res.ok) {
                        const list = await res.json();
                        const arr = Array.isArray(list) ? list : (list.data || list.items || []);
                        po = arr.find(o => o.series === purchaseOrderId || String(o.id) === String(purchaseOrderId)) || null;
                    }
                }
                if (!po) return;
                const poRef = po.series || String(po.id || purchaseOrderId);
                setForm(prev => ({
                    ...prev,
                    supplier: po.supplier || prev.supplier,
                    purchase_order: poRef,
                    currency: po.currency || prev.currency,
                    exchange_rate: po.exchange_rate || prev.exchange_rate || 1,
                    base_currency: po.base_currency || prev.base_currency,
                    base_amount: po.base_amount || prev.base_amount,
                    price_list: po.price_list || prev.price_list,
                    cost_center: po.cost_center || prev.cost_center,
                    project: po.project || prev.project,
                    accepted_warehouse: po.set_target_warehouse || po.accepted_warehouse || prev.accepted_warehouse,
                    is_subcontracted: po.is_subcontracted ?? prev.is_subcontracted,
                    is_internal_supplier: po.is_internal_supplier ?? prev.is_internal_supplier,
                    tax_category: po.tax_category || prev.tax_category,
                    shipping_rule: po.shipping_rule || prev.shipping_rule,
                    incoterm: po.incoterm || prev.incoterm,
                    purchase_taxes_and_charges_template: po.purchase_taxes_and_charges_template || prev.purchase_taxes_and_charges_template,
                    payment_terms: po.payment_terms || prev.payment_terms,
                    tc_name: po.tc_name || prev.tc_name,
                    permit_number: po.permit_number || prev.permit_number,
                    reverse_charge_applicable_vat1: po.reverse_charge_applicable_vat1 || po.reverse_charge_applicable || prev.reverse_charge_applicable_vat1,
                    recoverable_standard_rated_expenses: po.recoverable_standard_rated_expenses || prev.recoverable_standard_rated_expenses,
                    reverse_charge_applicable_vat2: po.reverse_charge_applicable_vat2 || prev.reverse_charge_applicable_vat2,
                    print_heading: po.print_heading || prev.print_heading,
                    print_language: po.print_language || prev.print_language,
                    disable_rounded_total: po.disable_rounded_total ?? prev.disable_rounded_total,
                    total_quantity: po.total_quantity || 0,
                    total: po.total || 0,
                    total_taxes_and_charges: po.total_taxes_and_charges || 0,
                    grand_total: po.grand_total || 0,
                    advance_paid: po.advance_paid || 0,
                    custom_fields: po.custom_fields || prev.custom_fields || {}
                }));
                if (po.tc_details) setTcDetails(po.tc_details);
                if (Array.isArray(po.items) && po.items.length > 0) {
                    setItems(po.items.map(i => ({ ...i, id: i.id || Date.now() + Math.random(), purchase_order: poRef, purchase_order_id: poRef })));
                }
                if (Array.isArray(po.taxes) && po.taxes.length > 0) {
                    setTaxes(po.taxes.map(t => ({ ...t, id: t.id || Date.now() + Math.random() })));
                }
                if (Array.isArray(po.payment_schedule) && po.payment_schedule.length > 0) {
                    setPaymentSchedule(po.payment_schedule.map(ps => ({ ...ps, id: ps.id || Date.now() + Math.random() })));
                }
                if (Array.isArray(po.addresses) && po.addresses.length > 0) {
                    setAddresses(po.addresses.map(a => ({ ...a, id: a.id || a.address_id || Date.now() + Math.random() })));
                }
            } catch (err) {
                console.error("Failed to fetch Purchase Order for Purchase Receipt:", err);
            }
        };
        fetchPOForReceipt();
    }, [purchaseOrderId]);

    React.useEffect(() => {
        sessionStorage.removeItem('prReturningFromSubpage');
        const newWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
        if (newWarehouse) {
            const target = sessionStorage.getItem('warehouseCreationTarget');
            if (target === 'accepted_warehouse') {
                setForm(prev => ({ ...prev, accepted_warehouse: newWarehouse }));
            } else if (target === 'rejected_warehouse') {
                setForm(prev => ({ ...prev, rejected_warehouse: newWarehouse }));
            } else {
                setForm(prev => ({ ...prev, accepted_warehouse: newWarehouse }));
            }
            setWarehouses(prev => prev.some(w => (w.warehouse_name || w.name) === newWarehouse) ? prev : [...prev, { name: newWarehouse, warehouse_name: newWarehouse }]);
            sessionStorage.removeItem('newlyCreatedWarehouse');
            sessionStorage.removeItem('warehouseCreationTarget');
        }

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
    }, [location.state]);

    const fetchExchangeRate = async (targetCurrency) => {
        if (!targetCurrency) return;
        const targetCode = typeof targetCurrency === 'string' ? targetCurrency.trim().substring(0, 3) : '';
        const baseCompanyCurrency = companyCurrency ? companyCurrency.trim().substring(0, 3) : '';
        if (!targetCode || !baseCompanyCurrency) return;

        if (targetCode === baseCompanyCurrency) {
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

    // Calculate item and tax totals
    React.useEffect(() => {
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

        setForm(prev => {
            const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
            if (
                Number(prev.total_quantity) === tQty &&
                Number(prev.total) === tSubtotal &&
                Number(prev.total_taxes_and_charges) === tTaxes &&
                Number(prev.grand_total) === grandTotal &&
                Number(prev.base_amount) === newBaseAmount
            ) {
                return prev;
            }
            return {
                ...prev,
                total_quantity: tQty,
                total: tSubtotal,
                total_taxes_and_charges: tTaxes,
                grand_total: grandTotal,
                base_amount: newBaseAmount.toFixed(2)
            };
        });
    }, [items, taxes, form.exchange_rate]);

    // Recalculate taxes when subtotal or total quantity changes
    useEffect(() => {
        if (taxes && taxes.length > 0) {
            setTaxes(prevTaxes => recalculateTaxes(prevTaxes, form.total, form.total_quantity));
        }
    }, [form.total, form.total_quantity]);

    React.useEffect(() => {
        const fetchTermsData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
            try {
                fetch(`${API_BASE_URL}/items/`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setAvailableItems(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching items:", err));

                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data.data || []);
                        const newAccount = sessionStorage.getItem('newlyCreatedAccount');
                        const rowIdxStr = sessionStorage.getItem('newlyCreatedAccountRowIndex');
                        if (newAccount) {
                            const matched = list.find(a => (a.account_name || a.name) === newAccount);
                            const finalList = matched ? list : [...list, { name: newAccount, account_name: newAccount }];
                            setAccounts(finalList);
                            const rowIdx = rowIdxStr !== null ? parseInt(rowIdxStr, 10) : 0;
                            setTaxes(prev => prev.map((row, idx) => idx === rowIdx ? {
                                ...row,
                                account_head: newAccount,
                                ...(matched?.tax_rate != null && Number(matched.tax_rate) > 0 ? { tax_rate: Number(matched.tax_rate) } : {})
                            } : row));
                            sessionStorage.removeItem('newlyCreatedAccount');
                            sessionStorage.removeItem('newlyCreatedAccountRowIndex');
                        } else {
                            setAccounts(list);
                        }
                    })
                    .catch(err => console.error("Error fetching accounts:", err));

                fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data.data || []);
                        const newTerm = sessionStorage.getItem('newlyCreatedPaymentTerm');
                        const rowIdxStr = sessionStorage.getItem('newlyCreatedPaymentTermRowIndex');
                        if (newTerm) {
                            const matched = list.find(t => (t.term_name || t.name || String(t.id)) === newTerm);
                            const finalList = matched ? list : [...list, { name: newTerm, term_name: newTerm }];
                            setPaymentTermsList(finalList);
                            const rowIdx = rowIdxStr !== null ? parseInt(rowIdxStr, 10) : 0;
                            setPaymentSchedule(prev => prev.map((row, idx) => idx === rowIdx ? {
                                ...row,
                                payment_term: newTerm,
                                ...(matched?.description ? { description: matched.description } : {})
                            } : row));
                            sessionStorage.removeItem('newlyCreatedPaymentTerm');
                            sessionStorage.removeItem('newlyCreatedPaymentTermRowIndex');
                        } else {
                            setPaymentTermsList(list);
                            setPaymentSchedule(prev => prev.map(row => {
                                if (!row.description && row.payment_term) {
                                    const m = list.find(t => (t.term_name || t.name || String(t.id)) === String(row.payment_term));
                                    if (m?.description) return { ...row, description: m.description };
                                }
                                return row;
                            }));
                        }
                    });

                fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data.data || []);
                        setPaymentTermTemplates(list);
                        const newPaymentTerm = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
                        if (newPaymentTerm) {
                            setForm(prev => ({ ...prev, payment_terms: newPaymentTerm }));
                            const foundTemplate = list.find(t =>
                                t.template_name === newPaymentTerm || t.name === newPaymentTerm || (t.id && t.id.toString() === newPaymentTerm)
                            );
                            if (foundTemplate && foundTemplate.rows) {
                                const netTotal = Number(form.grand_total || form.total || 0);
                                setPaymentSchedule(foundTemplate.rows.map(row => {
                                    const portion = parseFloat(row.invoice_portion) || 0;
                                    const termName =
                                        row.payment_term?.term_name ||
                                        row.payment_term?.name ||
                                        "";
                                    const matchedTerm = paymentTermsList.find(t =>
                                        (row.payment_term_id && String(t.id) === String(row.payment_term_id)) ||
                                        (row.payment_term?.id && String(t.id) === String(row.payment_term.id)) ||
                                        (termName && (t.term_name === termName || t.name === termName))
                                    );
                                    return {
                                        id: Date.now() + Math.random(),
                                        payment_term:
                                            termName ||
                                            matchedTerm?.term_name ||
                                            matchedTerm?.name ||
                                            row.payment_term_id ||
                                            row.payment_term?.id ||
                                            "",
                                        description: row.description || row.payment_term?.description || matchedTerm?.description || foundTemplate.description || "",
                                        due_date: "",
                                        invoice_portion: portion,
                                        payment_amount: ((netTotal * portion) / 100).toFixed(2)
                                    };
                                }));
                            }
                            sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
                        }
                    });

                fetch(`${API_BASE_URL}/terms?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data.data || []);
                        const newTerms = sessionStorage.getItem('newlyCreatedTerms');
                        if (newTerms) {
                            const matched = list.find(t => String(t.title || t.name || t.id) === String(newTerms));
                            setTermsList(matched ? list : [...list, { title: newTerms, name: newTerms }]);
                            setForm(prev => ({ ...prev, tc_name: newTerms }));
                            if (matched?.terms_and_conditions) {
                                setTcDetails(matched.terms_and_conditions);
                            }
                            sessionStorage.removeItem('newlyCreatedTerms');
                        } else {
                            setTermsList(list);
                        }
                    });

                fetch(`${API_BASE_URL}/suppliers?skip=0&limit=500&t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setSuppliers(Array.isArray(data) ? data : (data.data || [])))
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
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data.data || []);
                        const newPriceList = location.state?.newPriceList || location.state?.newlyCreatedPriceList || sessionStorage.getItem('newlyCreatedPriceList');
                        if (newPriceList) {
                            const exists = list.some(p => (p.name || p.price_list_name || String(p.id)) === newPriceList);
                            setPriceLists(exists ? list : [...list, { name: newPriceList, price_list_name: newPriceList }]);
                            setForm(prev => ({ ...prev, price_list: newPriceList }));
                            sessionStorage.removeItem('newlyCreatedPriceList');
                        } else {
                            setPriceLists(list);
                        }
                    })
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
                        const newShippingRule = location.state?.newlyCreatedShippingRule || sessionStorage.getItem('newlyCreatedShippingRule');
                        if (newShippingRule) {
                            const exists = list.some(r => (r.shipping_rule_label || r.label || r.title || r.name || String(r.id)) === newShippingRule);
                            setShippingRules(exists ? list : [...list, { shipping_rule_label: newShippingRule, label: newShippingRule, name: newShippingRule }]);
                            setForm(prev => ({ ...prev, shipping_rule: newShippingRule }));
                            sessionStorage.removeItem('newlyCreatedShippingRule');
                        } else {
                            setShippingRules(list);
                        }
                    })
                    .catch(err => console.error("Error fetching shipping rules:", err));

                getIncoterms({ limit: 200 })
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
                        const newIncoterm = location.state?.newlyCreatedIncoterm || sessionStorage.getItem('newlyCreatedIncoterm');
                        if (newIncoterm) {
                            const exists = list.some(inc => (inc.code || inc.title || inc.name || String(inc.id)) === newIncoterm);
                            setIncoterms(exists ? list : [...list, { code: newIncoterm, title: newIncoterm, name: newIncoterm }]);
                            setForm(prev => ({ ...prev, incoterm: newIncoterm }));
                            sessionStorage.removeItem('newlyCreatedIncoterm');
                        } else {
                            setIncoterms(list);
                        }
                    })
                    .catch(err => console.error("Error fetching incoterms:", err));

                fetch(`${API_BASE_URL}/naming-series-setup/Purchase Receipt?t=${new Date().getTime()}`, { method: "GET", headers })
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

    // Item Table Handlers
    const handleItemChange = (index, field, value) => {
        setItems(prevItems => {
            const newItems = [...prevItems];
            const item = { ...newItems[index], [field]: value };

            if (field === "qty" || field === "rate") {
                const qty = parseFloat(field === "qty" ? value : item.qty) || 0;
                const rate = parseFloat(field === "rate" ? value : item.rate) || 0;
                item.amount = (qty * rate).toFixed(2);
            }

            newItems[index] = item;
            return newItems;
        });
    };

    const addItemRow = () => {
        setItems(prev => [
            ...prev,
            { id: Date.now() + Math.random(), item_code: "", item_name: "", description: "", qty: 1, uom: "Nos", rate: 0, amount: 0 }
        ]);
    };

    const removeItemRow = (index) => {
        setItems(prev => prev.filter((_, i) => i !== index));
    };

    // Tax Table Handlers
    const handleTaxChange = (index, field, value) => {
        setTaxes(prevTaxes => {
            const newTaxes = [...prevTaxes];
            newTaxes[index] = { ...newTaxes[index], [field]: value };
            return recalculateTaxes(newTaxes, form.total, form.total_quantity);
        });
    };

    const addTaxRow = () => {
        setTaxes(prev => {
            const newTaxes = [
                ...prev,
                { id: Date.now() + Math.random(), type: "On Net Total", account_head: "", tax_rate: 0, amount: 0, total: 0 }
            ];
            return recalculateTaxes(newTaxes, form.total, form.total_quantity);
        });
    };

    const removeTaxRow = (index) => {
        setTaxes(prev => {
            const newTaxes = prev.filter((_, i) => i !== index);
            return recalculateTaxes(newTaxes, form.total, form.total_quantity);
        });
    };

    // Consumed Items Handlers
    const handleConsumedChange = (index, field, value) => {
        setConsumedItems(prev => {
            const newItems = [...prev];
            newItems[index] = { ...newItems[index], [field]: value };
            return newItems;
        });
    };

    const addConsumedRow = () => {
        setConsumedItems(prev => [
            ...prev,
            { id: Date.now() + Math.random(), item_code: "", raw_material_item_code: "", available_qty: 0, qty_to_be_consumed: 0, current_stock: 0 }
        ]);
    };

    const removeConsumedRow = (index) => {
        setConsumedItems(prev => prev.filter((_, i) => i !== index));
    };

    // Payment Schedule Handlers
    const handlePaymentRowChange = (index, field, value) => {
        setPaymentSchedule(prev => {
            const newSchedule = [...prev];
            const row = { ...newSchedule[index], [field]: value };

            if (field === "invoice_portion") {
                const netTotal = form.grand_total || form.total || 0;
                const portion = parseFloat(value) || 0;
                row.payment_amount = ((netTotal * portion) / 100).toFixed(2);
            }

            newSchedule[index] = row;
            return newSchedule;
        });
    };

    const addPaymentRow = () => {
        setPaymentSchedule(prev => [
            ...prev,
            { id: Date.now() + Math.random(), payment_term: "", description: "", due_date: "", invoice_portion: 0, payment_amount: 0 }
        ]);
    };

    const removePaymentRow = (index) => {
        setPaymentSchedule(prev => prev.filter((_, i) => i !== index));
    };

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
            defaultWarehouse: form.accepted_warehouse || form.set_target_warehouse || "",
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
        const validItems = (items || []).filter(item => item && (item.item_code || item.item_name) && Number(item.qty) !== 0);
        if (validateReceiptForm) {
            const valRes = validateReceiptForm({ ...form, posting_date: form.posting_date || form.date, items: validItems, taxes, payment_schedule });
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
            alert("Please ensure at least one item is added and every item has an Item Code and a valid non-zero Quantity.");
            return;
        }
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            const payload = {
                ...form,
                id: existingDocId || undefined,
                series: form.series,
                status: "Draft",
                amended_from: null,
                purchase_order: new URLSearchParams(window.location.search).get("purchase_order_id") || form.purchase_order || "",
                date: form.date || null,
                required_by: form.required_by || null,
                from_date: form.from_date || null,
                to_date: form.to_date || null,
                exchange_rate: Number(form.exchange_rate) || 1,
                base_amount: Number(form.base_amount) || 0,
                additional_discount_percentage: Number(form.additional_discount_percentage) || 0,
                additional_discount_amount: Number(form.additional_discount_amount) || 0,
                reverse_charge_applicable: form.reverse_charge_applicable_vat1 || "N",
                tc_details: tcDetails || "",
                items: (validItems.length > 0 ? validItems : items).map(i => ({ ...i, qty: Number(i.qty) || 0, rate: Number(i.rate) || 0, amount: Number(i.amount) || 0 })),
                taxes: taxes.map(t => ({ ...t, tax_rate: Number(t.tax_rate) || 0, amount: Number(t.amount) || 0, total: Number(t.total) || 0 })),
                consumed_items: (consumedItems || []).map(ci => ({
                    ...ci,
                    main_item_code: ci.main_item_code || ci.item_code || "",
                    raw_material_code: ci.raw_material_code || ci.raw_material_item_code || "",
                    raw_material_name: ci.raw_material_name || ci.raw_material_item_code || "",
                    required_qty: Number(ci.required_qty ?? ci.available_qty) || 0,
                    consumed_qty: Number(ci.consumed_qty ?? ci.qty_to_be_consumed) || 0,
                    rate: Number(ci.rate) || 0,
                    amount: Number(ci.amount) || 0
                })),
                payment_schedule: payment_schedule.map(ps => ({
                    ...ps,
                    payment_term: ps.payment_term ? String(ps.payment_term) : "",
                    due_date: ps.due_date || null,
                    invoice_portion: Number(ps.invoice_portion) || 0,
                    payment_amount: Number(ps.payment_amount) || 0
                })),
                addresses: addresses,
                custom_fields: { ...(form.custom_fields || {}) }
            };

            const method = existingDocId ? "PUT" : "POST";
            const url = existingDocId
                ? `${API_BASE_URL}/purchase-receipts/${existingDocId}`
                : `${API_BASE_URL}/purchase-receipts/`;

            const res = await fetch(url, {
                method,
                headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const responseData = await res.json().catch(() => ({}));
                const targetId = existingDocId || responseData.purchase_receipt_id || responseData.id || responseData.name;
                if (targetId && location.state?.sourceData?.isFromPurchaseReceipt && location.state?.sourceData?.is_return && location.state?.sourceData?.original_receipt_id) {
                    try {
                        const origId = String(location.state.sourceData.original_receipt_id);
                        const retKey = `pr_linked_returns_${origId}`;
                        const existing = JSON.parse(localStorage.getItem(retKey) || "[]").map(String);
                        const updated = Array.from(new Set([...existing, String(targetId)]));
                        localStorage.setItem(retKey, JSON.stringify(updated));
                        sessionStorage.removeItem("pr_pending_return_link");
                    } catch (e) { }
                }
                alert(existingDocId ? "Purchase Receipt updated successfully!" : "Purchase Receipt created successfully!");
                sessionStorage.removeItem('prFormData');
                sessionStorage.removeItem('prItemsData');
                sessionStorage.removeItem('prConsumedItemsData');
                sessionStorage.removeItem('prTaxesData');
                sessionStorage.removeItem('prPaymentScheduleData');
                sessionStorage.removeItem('prAddressesData');
                sessionStorage.removeItem('prTcDetails');
                if (targetId) {
                    navigate(`/purchase-receipts/${targetId}`);
                } else {
                    navigate("/purchase-receipts");
                }
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`Failed to save: ${errData.detail || "Unknown error"}`);
            }
        } catch (err) {
            console.error("Error saving purchase receipt:", err);
            alert("Error saving purchase receipt");
        }
    };

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="pl-form-shell">
                {/* Header (Matching Employee Create & KyleCRM Standards) */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => {
                                if (location.state?.returnUrl) {
                                    navigate(location.state.returnUrl);
                                } else {
                                    navigate("/purchase-receipts");
                                }
                            }}
                            title="Go Back to Purchase Receipt List"
                        >
                            <div className="green-box back-arrow-box">
                                <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title-row pl-title-row">
                            <h1 className="clp-title pl-title">
                                {isAmend ? form.series || "Edit" : getDoctypeAlias("New")} Purchase Receipt
                            </h1>

                            <div className="clp-status-pill pl-status-pill">
                                <div className="clp-status-dot pl-status-dot" />
                                {isAmend ? (form.status || "Draft") : (form.status || "Not Saved")}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSave}
                            title="Save Purchase Receipt"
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
                        <div style={{ position: "relative" }} ref={actionMenuRef} data-has-customize-form="true">
                            <button
                                type="button"
                                className="pl-btn-secondary"
                                style={{ padding: "0 8px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center" }}
                                onClick={() => setActionMenuOpen((prev) => !prev)}
                                title="More Actions"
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

                {/* Form Body */}
                <div className="pl-body">
                    {/* Horizontal Tabs / Stepper Bar */}
                    <div className="clp-stepper-bar">
                        {tabs.map((tab, idx) => (
                            <div
                                key={tab}
                                className={`clp-step-item ${activeTab === tab ? "active" : ""}`}
                                onClick={() => setActiveTab(tab)}
                                role="tab"
                                aria-selected={activeTab === tab}
                            >
                                <div className="clp-step-badge">{String(idx + 1).padStart(2, '0')}</div>
                                <div className="clp-step-info">
                                    <span className="clp-step-title">{tab}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Section-Based Form Container (Matching Territory Create Layout) */}
                    <div id="purchase-receipt-form">
                        {/* TAB 1: DETAILS */}
                        <div
                            className="clp-form-column"
                            style={{ display: activeTab === "Details" ? "flex" : "none" }}
                        >
                            {!purchaseReceiptCustom?.isSectionHidden?.("general_details") && (
                                <div
                                    className="clp-section-card"
                                    data-section="general_details"
                                    data-section-key="general_details"
                                    data-section-label={`${getDoctypeAlias('General')} Details`}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("general_details", 1) ?? 1 }}
                                >
                                    <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("general_details", `${getDoctypeAlias('General')} Details`) || `${getDoctypeAlias('General')} Details`}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Series, posting schedule, supplier, and return configuration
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
                                            <CustomFormField fieldname="series" section="general_details" customization={purchaseReceiptCustom} label={"Series"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("series", "Series") || "Series"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("series", true) && <span className="req clp-required-star">*</span>}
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

                                            <CustomFormField fieldname="posting_date" section="general_details" customization={purchaseReceiptCustom} label={"Date"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("posting_date", "Date") || "Date"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("posting_date", true) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="date"
                                                    className="pl-input clp-input"
                                                    value={form.date}
                                                    onChange={(e) => handleChange("date", e.target.value)}
                                                    readOnly={!form.edit_posting_date_and_time}
                                                    style={!form.edit_posting_date_and_time ? { background: "var(--pl-bg, #f1f5f9)", cursor: "not-allowed", color: "var(--pl-text-muted, #475569)" } : { cursor: "pointer" }}
                                                    onClick={(e) => { if (form.edit_posting_date_and_time && e.target.showPicker) e.target.showPicker(); }}
                                                />
                                            </CustomFormField>

                                            <CustomFormField fieldname="posting_time" section="general_details" customization={purchaseReceiptCustom} label={"Posting Time"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("posting_time", "Posting Time") || "Posting Time"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("posting_time", true) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="time"
                                                    step="1"
                                                    className="pl-input clp-input"
                                                    value={form.posting_time}
                                                    onChange={(e) => handleChange("posting_time", e.target.value)}
                                                    readOnly={!form.edit_posting_date_and_time}
                                                    style={!form.edit_posting_date_and_time ? { background: "var(--pl-bg, #f1f5f9)", cursor: "not-allowed", color: "var(--pl-text-muted, #475569)" } : { cursor: "pointer" }}
                                                    onClick={(e) => { if (form.edit_posting_date_and_time && e.target.showPicker) e.target.showPicker(); }}
                                                />
                                            </CustomFormField>

                                            <CustomFormField fieldname="supplier" section="general_details" customization={purchaseReceiptCustom} label={"Supplier"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("supplier", "Supplier") || "Supplier"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("supplier", true) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                    value={form.supplier}
                                                    onChange={(val) => handleChange("supplier", val)}
                                                    placeholder="Select a supplier..."
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate('/create-supplier', {
                                                            state: {
                                                                returnTo: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Supplier"
                                                />
                                            </CustomFormField>

                                            <CustomFormField fieldname="supplier_delivery_note" section="general_details" customization={purchaseReceiptCustom} label={"Supplier Delivery Note"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("supplier_delivery_note", "Supplier Delivery Note") || "Supplier Delivery Note"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("supplier_delivery_note", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input clp-input"
                                                    value={form.supplier_delivery_note || ""}
                                                    onChange={(e) => handleChange("supplier_delivery_note", e.target.value)}
                                                    placeholder="Enter Delivery Note"
                                                />
                                            </CustomFormField>

                                            <CustomFormField fieldname="edit_posting_date_and_time" section="general_details" customization={purchaseReceiptCustom} label={"Edit Posting Date and Time"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                                                    <input
                                                        type="checkbox"
                                                        className="pl-checkbox"
                                                        checked={form.edit_posting_date_and_time}
                                                        onChange={(e) => handleChange("edit_posting_date_and_time", e.target.checked)}
                                                    />
                                                    <span>{purchaseReceiptCustom?.getFieldLabel?.("edit_posting_date_and_time", "Edit Posting Date and Time") || "Edit Posting Date and Time"}</span>
                                                </label>
                                            </CustomFormField>

                                            <CustomFormField fieldname="apply_putaway_rule" section="general_details" customization={purchaseReceiptCustom} label={"Apply Putaway Rule"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                <label className="pl-checkbox-label" style={{ marginTop: "4px" }}>
                                                    <input
                                                        type="checkbox"
                                                        className="pl-checkbox"
                                                        checked={form.apply_putaway_rule}
                                                        onChange={(e) => handleChange("apply_putaway_rule", e.target.checked)}
                                                    />
                                                    <span>{purchaseReceiptCustom?.getFieldLabel?.("apply_putaway_rule", "Apply Putaway Rule") || "Apply Putaway Rule"}</span>
                                                </label>
                                            </CustomFormField>

                                            <CustomFormField fieldname="is_return" section="general_details" customization={purchaseReceiptCustom} label={"Is Return"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                <label className="pl-checkbox-label" style={{ marginTop: "4px" }}>
                                                    <input
                                                        type="checkbox"
                                                        className="pl-checkbox"
                                                        checked={form.is_return}
                                                        onChange={(e) => handleChange("is_return", e.target.checked)}
                                                        disabled={location.state?.sourceData?.isFromPurchaseReceipt}
                                                    />
                                                    <span>{purchaseReceiptCustom?.getFieldLabel?.("is_return", "Is Return") || "Is Return"}</span>
                                                </label>
                                            </CustomFormField>

                                            {form.is_return && (
                                                <CustomFormField fieldname="return_against" section="general_details" customization={purchaseReceiptCustom} label={"Return Against"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("return_against", "Return Against") || "Return Against"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("return_against", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        value={form.return_against || location.state?.sourceData?.return_against || location.state?.sourceData?.name || location.state?.sourceData?.id || location.state?.sourceData?.original_receipt_id || ""}
                                                        readOnly
                                                        style={{ background: "var(--pl-bg, #f1f5f9)", cursor: "not-allowed", color: "var(--pl-text-muted, #475569)" }}
                                                    />
                                                </CustomFormField>
                                            )}

                                            {renderCustomFieldsForSection("general_details")}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!purchaseReceiptCustom?.isSectionHidden?.("accounting_and_links") && (
                                <div
                                    className="clp-section-card"
                                    data-section="accounting_and_links"
                                    data-section-key="accounting_and_links"
                                    data-section-label={"Accounting & Links"}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("accounting_and_links", 2) ?? 2 }}
                                >
                                    <div id="slot-section-accounting_and_links" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("accounting_and_links", "Accounting & Links") || "Accounting & Links"}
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
                                            <CustomFormField fieldname="cost_center" section="accounting_and_links" customization={purchaseReceiptCustom} label={"Cost Center"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("cost_center", "Cost Center") || "Cost Center"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("cost_center", true) && <span className="req clp-required-star">*</span>}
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
                                            <CustomFormField fieldname="project" section="accounting_and_links" customization={purchaseReceiptCustom} label={"Project"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("project", "Project") || "Project"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("project", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    value={form.project}
                                                    onChange={(val) => handleChange("project", val)}
                                                    options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                                    placeholder="Select Project..."
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate("/create-project", {
                                                            state: {
                                                                returnTo: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Project"
                                                />
                                            </CustomFormField>
                                            {renderCustomFieldsForSection("accounting_and_links")}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!purchaseReceiptCustom?.isSectionHidden?.("currency_and_price_list") && (
                                <div
                                    className="clp-section-card"
                                    data-section="currency_and_price_list"
                                    data-section-key="currency_and_price_list"
                                    data-section-label={"Currency and Price List"}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("currency_and_price_list", 3) ?? 3 }}
                                >
                                    <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">03</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("currency_and_price_list", "Currency and Price List") || "Currency and Price List"}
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
                                            <CustomFormField fieldname="currency" section="currency_and_price_list" customization={purchaseReceiptCustom} label={"Currency"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("currency", "Currency") || "Currency"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("currency", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id || JSON.stringify(c) }))}
                                                    value={form.currency}
                                                    onChange={(val) => handleChange("currency", val)}
                                                    placeholder="Select Currency..."
                                                />
                                            </CustomFormField>
                                            {form.currency && companyCurrency && form.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                <>
                                                    <CustomFormField fieldname="conversion_rate" section="currency_and_price_list" customization={purchaseReceiptCustom} label={"Exchange Rate"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">
                                                            {purchaseReceiptCustom?.getFieldLabel?.("conversion_rate", "Exchange Rate") || "Exchange Rate"}
                                                            {purchaseReceiptCustom?.isFieldRequired?.("conversion_rate", false) && <span className="req clp-required-star">*</span>}
                                                        </label>
                                                        <input
                                                            type="number"
                                                            className="pl-input clp-input"
                                                            name="exchange_rate"
                                                            style={{ textAlign: "right" }}
                                                            value={form.exchange_rate ?? ''}
                                                            onFocus={() => { if (form.exchange_rate === 0 || form.exchange_rate === "0" || form.exchange_rate === "0.00") handleChange("exchange_rate", ""); }}
                                                            onBlur={() => { if (form.exchange_rate === "" || form.exchange_rate === null || form.exchange_rate === undefined) handleChange("exchange_rate", 0); }}
                                                            onChange={(e) => handleChange("exchange_rate", e.target.value)}
                                                        />
                                                        <div style={{ fontSize: '11px', color: 'var(--pl-text-muted, #6c757d)', marginTop: '2px' }}>
                                                            1 {form.currency || '[?]'} = {form.exchange_rate || 0} {companyCurrency || ''}
                                                        </div>
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="base_currency" section="currency_and_price_list" customization={purchaseReceiptCustom} label={"Base Currency"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">
                                                            {purchaseReceiptCustom?.getFieldLabel?.("base_currency", "Base Currency") || "Base Currency"}
                                                            {purchaseReceiptCustom?.isFieldRequired?.("base_currency", false) && <span className="req clp-required-star">*</span>}
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="pl-input clp-input"
                                                            name="base_currency"
                                                            value={form.base_currency || ''}
                                                            readOnly
                                                            style={{ background: "var(--pl-bg, #f8fafc)", cursor: "not-allowed" }}
                                                        />
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="base_amount" section="currency_and_price_list" customization={purchaseReceiptCustom} label={"Base Amount"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">
                                                            {purchaseReceiptCustom?.getFieldLabel?.("base_amount", "Base Amount") || "Base Amount"}
                                                            {purchaseReceiptCustom?.isFieldRequired?.("base_amount", false) && <span className="req clp-required-star">*</span>}
                                                        </label>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            className="pl-input clp-input"
                                                            name="base_amount"
                                                            style={{ textAlign: "right" }}
                                                            value={form.base_amount ?? ''}
                                                            onFocus={() => { if (form.base_amount === 0 || form.base_amount === "0" || form.base_amount === "0.00") handleChange("base_amount", ""); }}
                                                            onBlur={() => { handleChange("base_amount", Number(form.base_amount || 0).toFixed(2)); }}
                                                            onChange={(e) => handleChange("base_amount", e.target.value)}
                                                        />
                                                    </CustomFormField>
                                                </>
                                            )}
                                            <CustomFormField fieldname="buying_price_list" section="currency_and_price_list" customization={purchaseReceiptCustom} label={"Price List"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("buying_price_list", "Price List") || "Price List"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("buying_price_list", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    value={form.price_list}
                                                    onChange={(val) => handleChange("price_list", val)}
                                                    options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
                                                    placeholder="Select Price List..."
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate("/price-lists/new", {
                                                            state: {
                                                                returnUrl: location.pathname + location.search,
                                                                returnTo: location.pathname + location.search,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Price List"
                                                />
                                            </CustomFormField>
                                            {renderCustomFieldsForSection("currency_and_price_list")}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {!purchaseReceiptCustom?.isSectionHidden?.("items") && (
                                <div
                                    className="clp-section-card"
                                    data-section="items"
                                    data-section-key="items"
                                    data-section-label={"Items"}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("items", 4) ?? 4 }}
                                >
                                    <div id="slot-section-items" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">04</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("items", "Items") || "Items"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Barcode scanner, warehouse routing, and received item lines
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
                                            <CustomFormField fieldname="scan_barcode" section="items" customization={purchaseReceiptCustom} label={"Scan Barcode"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("scan_barcode", "Scan Barcode") || "Scan Barcode"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("scan_barcode", false) && <span className="req clp-required-star">*</span>}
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
                                            <CustomFormField fieldname="accepted_warehouse" section="items" customization={purchaseReceiptCustom} label={"Accepted Warehouse"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("accepted_warehouse", "Accepted Warehouse") || "Accepted Warehouse"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("accepted_warehouse", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    value={form.accepted_warehouse || ""}
                                                    onChange={(val) => handleChange("accepted_warehouse", val)}
                                                    options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                                                    placeholder="Search Warehouse..."
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        sessionStorage.setItem('warehouseCreationTarget', 'accepted_warehouse');
                                                        navigate("/warehouses/new", { state: { returnUrl: location.pathname + location.search, returnTo: location.pathname + location.search, preservedForm: form } });
                                                    }}
                                                    createNewText="+ Create a new Warehouse"
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="rejected_warehouse" section="items" customization={purchaseReceiptCustom} label={"Rejected Warehouse"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("rejected_warehouse", "Rejected Warehouse") || "Rejected Warehouse"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("rejected_warehouse", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    value={form.rejected_warehouse || ""}
                                                    onChange={(val) => handleChange("rejected_warehouse", val)}
                                                    options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                                                    placeholder="Search Warehouse..."
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        sessionStorage.setItem('warehouseCreationTarget', 'rejected_warehouse');
                                                        navigate("/warehouses/new", { state: { returnUrl: location.pathname + location.search, returnTo: location.pathname + location.search, preservedForm: form } });
                                                    }}
                                                    createNewText="+ Create a new Warehouse"
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="is_subcontracted" section="items" customization={purchaseReceiptCustom} label={"Is Subcontracted"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                                                    <input
                                                        type="checkbox"
                                                        className="pl-checkbox"
                                                        checked={form.is_subcontracted}
                                                        onChange={(e) => handleChange("is_subcontracted", e.target.checked)}
                                                    />
                                                    <span>{purchaseReceiptCustom?.getFieldLabel?.("is_subcontracted", "Is Subcontracted") || "Is Subcontracted"}</span>
                                                </label>
                                            </CustomFormField>
                                        </div>

                                        <div className="pl-section-divider" />

                                        {/* Items Table Container */}
                                        <div className="pl-table-wrapper">
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "36px", textAlign: "center" }}>
                                                            <input
                                                                type="checkbox"
                                                                className="pl-checkbox"
                                                                checked={items.length > 0 && selectedItemRows.length === items.length}
                                                                onChange={(e) => setSelectedItemRows(e.target.checked ? items.map((_, i) => i) : [])}
                                                            />
                                                        </th>
                                                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                                                        <th style={{ minWidth: "190px" }}>Item Code <span className="req">*</span></th>
                                                        <th style={{ minWidth: "220px" }}>Description</th>
                                                        <th style={{ width: "110px", textAlign: "right" }}>Qty <span className="req">*</span></th>
                                                        <th style={{ width: "130px", textAlign: "right" }}>Rate{currentCurrency ? ` (${currentCurrency})` : ''}</th>
                                                        <th style={{ width: "140px", textAlign: "right" }}>Amount{currentCurrency ? ` (${currentCurrency})` : ''}</th>
                                                        <th style={{ width: "42px", textAlign: "center" }}>
                                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                                                <line x1="6" y1="6" x2="18" y2="18"></line>
                                                            </svg>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {items.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="8">
                                                                <div className="pl-empty-table">
                                                                    <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                                                                        No items added
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        items.map((row, index) => (
                                                            <tr key={row.id || index}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="pl-checkbox"
                                                                        checked={selectedItemRows.includes(index)}
                                                                        onChange={() => setSelectedItemRows(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index])}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                                                                    {index + 1}
                                                                </td>
                                                                <td>
                                                                    <TableDropdownSelect
                                                                        value={row.item_code}
                                                                        placeholder="Search / Select Item..."
                                                                        options={availableItems.map(item => ({
                                                                            value: item.item_code || item.name || item.id,
                                                                            label: item.item_code || item.name,
                                                                            description: item.item_name || item.description,
                                                                            raw: item
                                                                        }))}
                                                                        onChange={(val, optObj) => {
                                                                            handleItemChange(index, "item_code", val);
                                                                            if (optObj && optObj.raw) {
                                                                                const raw = optObj.raw;
                                                                                const desc = raw.item_name || raw.description || "";
                                                                                handleItemChange(index, "item_name", desc);
                                                                                handleItemChange(index, "description", desc);
                                                                                const rate = raw.selling_price || raw.standard_rate || 0;
                                                                                handleItemChange(index, "rate", rate);
                                                                                handleItemChange(index, "uom", raw.stock_uom || raw.uom || "Nos");
                                                                            }
                                                                        }}
                                                                        onCreateNew={() => {
                                                                            sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                                            sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
                                                                            sessionStorage.setItem('itemTableRowIndex', index);
                                                                            navigate("/create-item");
                                                                        }}
                                                                        createNewText="+ Create a new Item"
                                                                        extraAction={row.item_code ? (
                                                                            <div
                                                                                style={{ position: 'absolute', right: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', zIndex: 10, padding: '2px' }}
                                                                                onMouseDown={() => navigate(`/items/${row.item_code}`)}
                                                                                title="View Item Details"
                                                                            >
                                                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                                                                    <polyline points="15 3 21 3 21 9"></polyline>
                                                                                    <line x1="10" y1="14" x2="21" y2="3"></line>
                                                                                </svg>
                                                                            </div>
                                                                        ) : null}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="pl-table-input"
                                                                        placeholder="Description"
                                                                        value={row.item_name || row.description || ""}
                                                                        onChange={(e) => {
                                                                            handleItemChange(index, "item_name", e.target.value);
                                                                            handleItemChange(index, "description", e.target.value);
                                                                        }}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0"
                                                                        value={row.qty ?? ""}
                                                                        onFocus={() => { if (row.qty === 0 || row.qty === "0" || row.qty === "0.00") handleItemChange(index, "qty", ""); }}
                                                                        onBlur={() => { if (row.qty === "" || row.qty === null || row.qty === undefined) handleItemChange(index, "qty", 0); }}
                                                                        onChange={(e) => handleItemChange(index, "qty", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="0.01"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0.00"
                                                                        value={row.rate ?? ""}
                                                                        onFocus={() => { if (row.rate === 0 || row.rate === "0" || row.rate === "0.00") handleItemChange(index, "rate", ""); }}
                                                                        onBlur={() => { handleItemChange(index, "rate", Number(row.rate || 0).toFixed(2)); }}
                                                                        onChange={(e) => handleItemChange(index, "rate", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right", background: "var(--pl-bg, #f8fafc)", fontWeight: 600 }}
                                                                        readOnly
                                                                        value={Number(row.amount || 0).toFixed(2)}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="pl-row-action-btn"
                                                                        onClick={() => removeItemRow(index)}
                                                                        title="Delete row"
                                                                    >
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                        </svg>
                                                                    </button>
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
                                                onClick={addItemRow}
                                            >
                                                + Add Row
                                            </button>
                                        </div>

                                        {renderCustomFieldsForSection("items") && (
                                            <div className="clp-grid-2 clp-section-fields-grid" style={{ marginTop: "14px", width: "100%" }}>
                                                {renderCustomFieldsForSection("items")}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {!purchaseReceiptCustom?.isSectionHidden?.("taxes_and_charges") && (
                                <div
                                    className="clp-section-card"
                                    data-section="taxes_and_charges"
                                    data-section-key="taxes_and_charges"
                                    data-section-label={"Taxes and Charges"}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("taxes_and_charges", 5) ?? 5 }}
                                >
                                    <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">05</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("taxes_and_charges", "Taxes and Charges") || "Taxes and Charges"}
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
                                            style={{ width: "100%" }}
                                        >
                                            <CustomFormField fieldname="tax_category" section="taxes_and_charges" customization={purchaseReceiptCustom} label={"Tax Category"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("tax_category", "Tax Category") || "Tax Category"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("tax_category", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    value={form.tax_category}
                                                    onChange={(val) => handleChange("tax_category", val)}
                                                    options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                                                    placeholder="Select Tax Category..."
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate("/create-tax-category", {
                                                            state: {
                                                                returnUrl: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Tax Category"
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="shipping_rule" section="taxes_and_charges" customization={purchaseReceiptCustom} label={"Shipping Rule"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("shipping_rule", "Shipping Rule") || "Shipping Rule"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("shipping_rule", false) && <span className="req clp-required-star">*</span>}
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
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate("/shipping-rules/new", {
                                                            state: {
                                                                returnUrl: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Shipping Rule"
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="incoterm" section="taxes_and_charges" customization={purchaseReceiptCustom} label={"Incoterm"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("incoterm", "Incoterm") || "Incoterm"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("incoterm", false) && <span className="req clp-required-star">*</span>}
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
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate("/incoterms/new", {
                                                            state: {
                                                                returnUrl: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Incoterm"
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="purchase_taxes_and_charges_template" section="taxes_and_charges" customization={purchaseReceiptCustom} label={"Purchase Taxes and Charges Template"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("purchase_taxes_and_charges_template", "Purchase Taxes and Charges Template") || "Purchase Taxes and Charges Template"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("purchase_taxes_and_charges_template", true) && <span className="req clp-required-star">*</span>}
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
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate("/purchase-taxes-templates/new", {
                                                            state: {
                                                                returnUrl: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Template"
                                                />
                                            </CustomFormField>
                                        </div>

                                        <div className="pl-section-divider" />

                                        {/* Taxes Table Container */}
                                        <div className="pl-table-wrapper">
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "36px", textAlign: "center" }}>
                                                            <input
                                                                type="checkbox"
                                                                className="pl-checkbox"
                                                                checked={taxes.length > 0 && selectedTaxRows.length === taxes.length}
                                                                onChange={(e) => setSelectedTaxRows(e.target.checked ? taxes.map((_, i) => i) : [])}
                                                            />
                                                        </th>
                                                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                                                        <th style={{ minWidth: "160px" }}>Type <span className="req">*</span></th>
                                                        <th style={{ minWidth: "220px" }}>Account Head <span className="req">*</span></th>
                                                        <th style={{ width: "110px", textAlign: "right" }}>Rate (%)</th>
                                                        <th style={{ width: "130px", textAlign: "right" }}>Amount{currentCurrency ? ` (${currentCurrency})` : ''}</th>
                                                        <th style={{ width: "140px", textAlign: "right" }}>Total{currentCurrency ? ` (${currentCurrency})` : ''}</th>
                                                        <th style={{ width: "42px", textAlign: "center" }}>
                                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                                                <line x1="6" y1="6" x2="18" y2="18"></line>
                                                            </svg>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {taxes.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="8">
                                                                <div className="pl-empty-table">
                                                                    <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                                                                        No taxes or charges added
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        taxes.map((row, index) => (
                                                            <tr key={row.id || index}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="pl-checkbox"
                                                                        checked={selectedTaxRows.includes(index)}
                                                                        onChange={() => setSelectedTaxRows(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index])}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                                                                    {index + 1}
                                                                </td>
                                                                <td>
                                                                    <select
                                                                        className="pl-table-input"
                                                                        value={row.type || "On Net Total"}
                                                                        onChange={(e) => handleTaxChange(index, "type", e.target.value)}
                                                                    >
                                                                        <option value="On Net Total">On Net Total</option>
                                                                        <option value="Actual">Actual</option>
                                                                        <option value="On Previous Row Amount">On Previous Row Amount</option>
                                                                        <option value="On Previous Row Total">On Previous Row Total</option>
                                                                        <option value="On Item Quantity">On Item Quantity</option>
                                                                    </select>
                                                                </td>
                                                                <td>
                                                                    <TableDropdownSelect
                                                                        value={row.account_head}
                                                                        placeholder="Select Account Head..."
                                                                        options={accounts.map(acc => ({
                                                                            value: acc.account_name || acc.name || acc.id,
                                                                            label: acc.account_name || acc.name || acc.id,
                                                                            sublabel: acc.account_type || acc.root_type || "",
                                                                            raw: acc
                                                                        }))}
                                                                        onChange={(val, optObj) => {
                                                                            handleTaxChange(index, "account_head", val);
                                                                            if (optObj && optObj.raw && optObj.raw.tax_rate != null && Number(optObj.raw.tax_rate) > 0) {
                                                                                handleTaxChange(index, "tax_rate", Number(optObj.raw.tax_rate));
                                                                            }
                                                                        }}
                                                                        onCreateNew={() => {
                                                                            sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                                            sessionStorage.setItem('newlyCreatedAccountRowIndex', String(index));
                                                                            navigate("/accounts/new", {
                                                                                state: {
                                                                                    returnUrl: location.pathname + location.search,
                                                                                    returnTo: location.pathname + location.search,
                                                                                    preservedForm: form,
                                                                                    preservedItems: items,
                                                                                    preservedTaxes: taxes
                                                                                }
                                                                            });
                                                                        }}
                                                                        createNewText=" Create a new Account Head"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0"
                                                                        value={row.tax_rate ?? ""}
                                                                        onFocus={() => { if (row.tax_rate === 0 || row.tax_rate === "0" || row.tax_rate === "0.00") handleTaxChange(index, "tax_rate", ""); }}
                                                                        onBlur={() => { if (row.tax_rate === "" || row.tax_rate === null || row.tax_rate === undefined) handleTaxChange(index, "tax_rate", 0); }}
                                                                        onChange={(e) => handleTaxChange(index, "tax_rate", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="0.01"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        readOnly={row.type !== "Actual"}
                                                                        placeholder="0.00"
                                                                        value={row.type !== "Actual" ? Number(row.amount || 0).toFixed(2) : (row.amount ?? "")}
                                                                        onFocus={() => { if (row.type === "Actual" && (row.amount === 0 || row.amount === "0" || row.amount === "0.00")) handleTaxChange(index, "amount", ""); }}
                                                                        onBlur={() => { if (row.type === "Actual") handleTaxChange(index, "amount", Number(row.amount || 0).toFixed(2)); }}
                                                                        onChange={(e) => handleTaxChange(index, "amount", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right", background: "var(--pl-bg, #f8fafc)", fontWeight: 600 }}
                                                                        readOnly
                                                                        value={Number(row.total || 0).toFixed(2)}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="pl-row-action-btn"
                                                                        onClick={() => removeTaxRow(index)}
                                                                        title="Delete row"
                                                                    >
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                        </svg>
                                                                    </button>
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
                                                onClick={addTaxRow}
                                            >
                                                + Add Row
                                            </button>
                                        </div>

                                        <div className="pl-grid-3" style={{ marginTop: "18px" }}>
                                            <CustomFormField fieldname="taxes_and_charges_added" section="taxes_and_charges" customization={purchaseReceiptCustom} label={`Taxes and Charges Added (${currentCurrency})`} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("taxes_and_charges_added", `Taxes and Charges Added (${currentCurrency})`) || `Taxes and Charges Added (${currentCurrency})`}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("taxes_and_charges_added", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input clp-input"
                                                    value={`${currentCurrency} ${form.taxes_and_charges_added || '0.00'}`}
                                                    readOnly
                                                    style={{ background: "var(--pl-bg, #f8fafc)", textAlign: "right" }}
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="taxes_and_charges_deducted" section="taxes_and_charges" customization={purchaseReceiptCustom} label={`Taxes and Charges Deducted (${currentCurrency})`} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("taxes_and_charges_deducted", `Taxes and Charges Deducted (${currentCurrency})`) || `Taxes and Charges Deducted (${currentCurrency})`}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("taxes_and_charges_deducted", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input clp-input"
                                                    value={`${currentCurrency} ${form.taxes_and_charges_deducted || '0.00'}`}
                                                    readOnly
                                                    style={{ background: "var(--pl-bg, #f8fafc)", textAlign: "right" }}
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="total_taxes_and_charges" section="taxes_and_charges" customization={purchaseReceiptCustom} label={`Total Taxes and Charges (${currentCurrency})`} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("total_taxes_and_charges", `Total Taxes and Charges (${currentCurrency})`) || `Total Taxes and Charges (${currentCurrency})`}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("total_taxes_and_charges", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input clp-input"
                                                    value={`${currentCurrency} ${form.total_taxes_and_charges.toFixed(2)}`}
                                                    readOnly
                                                    style={{ background: "var(--pl-bg, #f8fafc)", textAlign: "right" }}
                                                />
                                            </CustomFormField>
                                        </div>

                                        {renderCustomFieldsForSection("taxes_and_charges") && (
                                            <div className="clp-grid-2 clp-section-fields-grid" style={{ marginTop: "14px", width: "100%" }}>
                                                {renderCustomFieldsForSection("taxes_and_charges")}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {!purchaseReceiptCustom?.isSectionHidden?.("totals") && (
                                <div
                                    className="clp-section-card"
                                    data-section="totals"
                                    data-section-key="totals"
                                    data-section-label={"Totals"}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("totals", 6) ?? 6 }}
                                >
                                    <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">06</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("totals", "Totals") || "Totals"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Grand total summary and rounding preferences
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
                                            <CustomFormField fieldname="grand_total" section="totals" customization={purchaseReceiptCustom} label={`Grand Total (${currentCurrency})`} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("grand_total", `Grand Total (${currentCurrency})`) || `Grand Total (${currentCurrency})`}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("grand_total", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="pl-input clp-input"
                                                    value={`${currentCurrency} ${form.grand_total.toFixed(2)}`}
                                                    readOnly
                                                    style={{ background: "var(--pl-bg, #f8fafc)", fontWeight: 700, fontSize: "14px", textAlign: "right" }}
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="disable_rounded_total" section="totals" customization={purchaseReceiptCustom} label={"Disable Rounded Total"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                                                    <input
                                                        type="checkbox"
                                                        className="pl-checkbox"
                                                        checked={form.disable_rounded_total}
                                                        onChange={(e) => handleChange("disable_rounded_total", e.target.checked)}
                                                    />
                                                    <span>{purchaseReceiptCustom?.getFieldLabel?.("disable_rounded_total", "Disable Rounded Total") || "Disable Rounded Total"}</span>
                                                </label>
                                            </CustomFormField>
                                            {renderCustomFieldsForSection("totals")}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!purchaseReceiptCustom?.isSectionHidden?.("additional_discount") && (
                                <div
                                    className="clp-section-card"
                                    data-section="additional_discount"
                                    data-section-key="additional_discount"
                                    data-section-label={"Additional Discount"}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("additional_discount", 7) ?? 7 }}
                                >
                                    <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">07</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("additional_discount", "Additional Discount") || "Additional Discount"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Discount basis, percentage rate, and fixed discount amount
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
                                            <CustomFormField fieldname="apply_additional_discount_on" section="additional_discount" customization={purchaseReceiptCustom} label={"Apply Additional Discount On"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("apply_additional_discount_on", "Apply Additional Discount On") || "Apply Additional Discount On"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("apply_additional_discount_on", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    options={[{ value: 'Grand Total', label: 'Grand Total' }, { value: 'Net Total', label: 'Net Total' }]}
                                                    value={form.apply_additional_discount_on || 'Grand Total'}
                                                    onChange={(val) => handleChange("apply_additional_discount_on", val)}
                                                    placeholder="Apply on..."
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="additional_discount_percentage" section="additional_discount" customization={purchaseReceiptCustom} label={"Additional Discount Percentage"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("additional_discount_percentage", "Additional Discount Percentage") || "Additional Discount Percentage"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("additional_discount_percentage", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="number"
                                                    className="pl-input clp-input"
                                                    style={{ textAlign: "right" }}
                                                    placeholder="0"
                                                    value={form.additional_discount_percentage ?? ""}
                                                    onFocus={() => { if (form.additional_discount_percentage === 0 || form.additional_discount_percentage === "0" || form.additional_discount_percentage === "0.00") handleChange("additional_discount_percentage", ""); }}
                                                    onBlur={() => { if (form.additional_discount_percentage === "" || form.additional_discount_percentage === null || form.additional_discount_percentage === undefined) handleChange("additional_discount_percentage", 0); }}
                                                    onChange={(e) => handleChange("additional_discount_percentage", e.target.value)}
                                                />
                                            </CustomFormField>
                                            <CustomFormField fieldname="additional_discount_amount" section="additional_discount" customization={purchaseReceiptCustom} label={`Additional Discount Amount (${currentCurrency})`} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("additional_discount_amount", `Additional Discount Amount (${currentCurrency})`) || `Additional Discount Amount (${currentCurrency})`}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("additional_discount_amount", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    className="pl-input clp-input"
                                                    style={{ textAlign: "right" }}
                                                    placeholder="0.00"
                                                    value={form.additional_discount_amount ?? ""}
                                                    onFocus={() => { if (form.additional_discount_amount === 0 || form.additional_discount_amount === "0" || form.additional_discount_amount === "0.00") handleChange("additional_discount_amount", ""); }}
                                                    onBlur={() => { handleChange("additional_discount_amount", Number(form.additional_discount_amount || 0).toFixed(2)); }}
                                                    onChange={(e) => handleChange("additional_discount_amount", e.target.value)}
                                                />
                                            </CustomFormField>
                                            {renderCustomFieldsForSection("additional_discount")}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!purchaseReceiptCustom?.isSectionHidden?.("raw_materials_consumed") && (
                                <div
                                    className="clp-section-card"
                                    data-section="raw_materials_consumed"
                                    data-section-key="raw_materials_consumed"
                                    data-section-label={"Raw Materials Consumed"}
                                    style={{ order: purchaseReceiptCustom?.getSectionOrder?.("raw_materials_consumed", 8) ?? 8 }}
                                >
                                    <div id="slot-section-raw_materials_consumed" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">08</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("raw_materials_consumed", "Raw Materials Consumed") || "Raw Materials Consumed"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Subcontracted components and raw materials consumed during receipt
                                                </p>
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
                                                                checked={consumedItems.length > 0 && selectedConsumedRows.length === consumedItems.length}
                                                                onChange={(e) => setSelectedConsumedRows(e.target.checked ? consumedItems.map((_, i) => i) : [])}
                                                            />
                                                        </th>
                                                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                                                        <th style={{ minWidth: "160px" }}>Item Code</th>
                                                        <th style={{ minWidth: "180px" }}>Raw Material Item Code</th>
                                                        <th style={{ width: "150px", textAlign: "right" }}>Available Qty</th>
                                                        <th style={{ width: "150px", textAlign: "right" }}>Qty to Be Consumed <span className="req">*</span></th>
                                                        <th style={{ width: "130px", textAlign: "right" }}>Current Stock</th>
                                                        <th style={{ width: "42px", textAlign: "center" }}>
                                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                                                <line x1="6" y1="6" x2="18" y2="18"></line>
                                                            </svg>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {consumedItems.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="8">
                                                                <div className="pl-empty-table">
                                                                    <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                                                                        No consumed items added
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        consumedItems.map((row, index) => (
                                                            <tr key={row.id || index}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="pl-checkbox"
                                                                        checked={selectedConsumedRows.includes(index)}
                                                                        onChange={() => setSelectedConsumedRows(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index])}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                                                                    {index + 1}
                                                                </td>
                                                                <td>
                                                                    <TableDropdownSelect
                                                                        value={row.item_code}
                                                                        placeholder="Item Code"
                                                                        options={availableItems.map(item => ({
                                                                            value: item.item_code || item.name || item.id,
                                                                            label: item.item_code || item.name,
                                                                            description: item.item_name || item.description
                                                                        }))}
                                                                        onChange={(val) => handleConsumedChange(index, "item_code", val)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <TableDropdownSelect
                                                                        value={row.raw_material_item_code}
                                                                        placeholder="Raw Material"
                                                                        options={availableItems.map(item => ({
                                                                            value: item.item_code || item.name || item.id,
                                                                            label: item.item_code || item.name,
                                                                            description: item.item_name || item.description
                                                                        }))}
                                                                        onChange={(val) => handleConsumedChange(index, "raw_material_item_code", val)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0"
                                                                        value={row.available_qty ?? ""}
                                                                        onFocus={() => { if (row.available_qty === 0 || row.available_qty === "0" || row.available_qty === "0.00") handleConsumedChange(index, "available_qty", ""); }}
                                                                        onBlur={() => { if (row.available_qty === "" || row.available_qty === null || row.available_qty === undefined) handleConsumedChange(index, "available_qty", 0); }}
                                                                        onChange={(e) => handleConsumedChange(index, "available_qty", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0"
                                                                        value={row.qty_to_be_consumed ?? ""}
                                                                        onFocus={() => { if (row.qty_to_be_consumed === 0 || row.qty_to_be_consumed === "0" || row.qty_to_be_consumed === "0.00") handleConsumedChange(index, "qty_to_be_consumed", ""); }}
                                                                        onBlur={() => { if (row.qty_to_be_consumed === "" || row.qty_to_be_consumed === null || row.qty_to_be_consumed === undefined) handleConsumedChange(index, "qty_to_be_consumed", 0); }}
                                                                        onChange={(e) => handleConsumedChange(index, "qty_to_be_consumed", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0"
                                                                        value={row.current_stock ?? ""}
                                                                        onFocus={() => { if (row.current_stock === 0 || row.current_stock === "0" || row.current_stock === "0.00") handleConsumedChange(index, "current_stock", ""); }}
                                                                        onBlur={() => { if (row.current_stock === "" || row.current_stock === null || row.current_stock === undefined) handleConsumedChange(index, "current_stock", 0); }}
                                                                        onChange={(e) => handleConsumedChange(index, "current_stock", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="pl-row-action-btn"
                                                                        onClick={() => removeConsumedRow(index)}
                                                                        title="Delete row"
                                                                    >
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                        </svg>
                                                                    </button>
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
                                                onClick={addConsumedRow}
                                            >
                                                + Add Row
                                            </button>
                                        </div>

                                        {renderCustomFieldsForSection("raw_materials_consumed") && (
                                            <div
                                                className="clp-grid-2 clp-section-fields-grid"
                                                data-section-grid="true"
                                                style={{ marginTop: "14px", width: "100%" }}
                                            >
                                                {renderCustomFieldsForSection("raw_materials_consumed")}
                                            </div>
                                        )}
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
                            {!purchaseReceiptCustom?.isSectionHidden?.("address_and_contact") && (
                                <div
                                    className="clp-section-card"
                                    data-section="address_and_contact"
                                    data-section-key="address_and_contact"
                                    data-section-label={"Address & Contact"}
                                >
                                    <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("address_and_contact", "Address & Contact") || "Address & Contact"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Dynamic mapped office locations, billing, and shipping addresses
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                                        {renderCustomFieldsForSection("address_and_contact") && (
                                            <div
                                                className="clp-grid-2 clp-section-fields-grid"
                                                data-section-grid="true"
                                                style={{ marginTop: "14px", width: "100%" }}
                                            >
                                                {renderCustomFieldsForSection("address_and_contact")}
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
                            {!purchaseReceiptCustom?.isSectionHidden?.("terms") && (
                                <div
                                    className="clp-section-card"
                                    data-section="terms"
                                    data-section-key="terms"
                                    data-section-label={"Payment Terms"}
                                >
                                    <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("terms", "Payment Terms") || "Payment Terms"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Payment terms template, installment schedule, and terms & conditions
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        <div className="clp-grid-2 clp-section-fields-grid" data-section-grid="true" style={{ marginBottom: "16px", width: "100%" }}>
                                            <CustomFormField fieldname="payment_terms" section="terms" customization={purchaseReceiptCustom} label={"Payment Terms Template"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                <label className="pl-field-label clp-label">
                                                    {purchaseReceiptCustom?.getFieldLabel?.("payment_terms", "Payment Terms Template") || "Payment Terms Template"}
                                                    {purchaseReceiptCustom?.isFieldRequired?.("payment_terms", false) && <span className="req clp-required-star">*</span>}
                                                </label>
                                                <SearchableSelect
                                                    className="pl-input"
                                                    value={form.payment_terms}
                                                    onChange={(val) => handleChange("payment_terms", val)}
                                                    options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
                                                    placeholder="Select Template..."
                                                    isReadOnly={false}
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                        navigate("/create-payment-terms-template", {
                                                            state: {
                                                                returnUrl: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        });
                                                    }}
                                                    createNewText="+ Create a new Template"
                                                />
                                            </CustomFormField>
                                        </div>

                                        {/* Payment Schedule Table */}
                                        <div className="pl-table-wrapper">
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "36px", textAlign: "center" }}>
                                                            <input
                                                                type="checkbox"
                                                                className="pl-checkbox"
                                                                checked={payment_schedule.length > 0 && selectedPaymentRows.length === payment_schedule.length}
                                                                onChange={(e) => setSelectedPaymentRows(e.target.checked ? payment_schedule.map((_, i) => i) : [])}
                                                            />
                                                        </th>
                                                        <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                                                        <th style={{ minWidth: "180px" }}>Payment Term <span className="req">*</span></th>
                                                        <th style={{ minWidth: "200px" }}>Description</th>
                                                        <th style={{ width: "140px" }}>Due Date</th>
                                                        <th style={{ width: "130px", textAlign: "right" }}>Invoice Portion (%)</th>
                                                        <th style={{ width: "140px", textAlign: "right" }}>Payment Amount{currentCurrency ? ` (${currentCurrency})` : ''}</th>
                                                        <th style={{ width: "42px", textAlign: "center" }}>
                                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                                                <line x1="6" y1="6" x2="18" y2="18"></line>
                                                            </svg>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {payment_schedule.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="8">
                                                                <div className="pl-empty-table">
                                                                    <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                                                                        No payment schedule rows added
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        payment_schedule.map((row, index) => (
                                                            <tr key={row.id || index}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="pl-checkbox"
                                                                        checked={selectedPaymentRows.includes(index)}
                                                                        onChange={() => setSelectedPaymentRows(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index])}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 500 }}>
                                                                    {index + 1}
                                                                </td>
                                                                <td>
                                                                    <TableDropdownSelect
                                                                        value={row.payment_term}
                                                                        placeholder="Select Term..."
                                                                        options={paymentTermsList.map(term => ({
                                                                            value: term.term_name || term.name || term.id,
                                                                            label: term.term_name || term.name || term.id,
                                                                            description: term.description || ""
                                                                        }))}
                                                                        onChange={(val) => handlePaymentRowChange(index, "payment_term", val)}
                                                                        onCreateNew={() => {
                                                                            sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                                            sessionStorage.setItem('newlyCreatedPaymentTermRowIndex', String(index));
                                                                            navigate("/create-payment-terms", {
                                                                                state: {
                                                                                    returnUrl: location.pathname + location.search,
                                                                                    returnTo: location.pathname + location.search,
                                                                                    preservedForm: form
                                                                                }
                                                                            });
                                                                        }}
                                                                        createNewText=" Create a new Payment Term"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="pl-table-input"
                                                                        placeholder="Description"
                                                                        value={row.description || ""}
                                                                        onChange={(e) => handlePaymentRowChange(index, "description", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="date"
                                                                        className="pl-table-input"
                                                                        value={row.due_date || ""}
                                                                        onChange={(e) => handlePaymentRowChange(index, "due_date", e.target.value)}
                                                                        onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="any"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0"
                                                                        value={row.invoice_portion ?? ""}
                                                                        onFocus={() => { if (row.invoice_portion === 0 || row.invoice_portion === "0" || row.invoice_portion === "0.00") handlePaymentRowChange(index, "invoice_portion", ""); }}
                                                                        onBlur={() => { if (row.invoice_portion === "" || row.invoice_portion === null || row.invoice_portion === undefined) handlePaymentRowChange(index, "invoice_portion", 0); }}
                                                                        onChange={(e) => handlePaymentRowChange(index, "invoice_portion", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="number"
                                                                        step="0.01"
                                                                        className="pl-table-input"
                                                                        style={{ textAlign: "right" }}
                                                                        placeholder="0.00"
                                                                        value={row.payment_amount ?? ""}
                                                                        onFocus={() => { if (row.payment_amount === 0 || row.payment_amount === "0" || row.payment_amount === "0.00") handlePaymentRowChange(index, "payment_amount", ""); }}
                                                                        onBlur={() => { handlePaymentRowChange(index, "payment_amount", Number(row.payment_amount || 0).toFixed(2)); }}
                                                                        onChange={(e) => handlePaymentRowChange(index, "payment_amount", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="pl-row-action-btn"
                                                                        onClick={() => removePaymentRow(index)}
                                                                        title="Delete row"
                                                                    >
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                            <polyline points="3 6 5 6 21 6"></polyline>
                                                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                        </svg>
                                                                    </button>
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
                                                onClick={addPaymentRow}
                                            >
                                                + Add Row
                                            </button>
                                        </div>

                                        <div className="pl-section-divider" />

                                        <div style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)", marginBottom: "12px" }}>
                                            Terms and Conditions
                                        </div>
                                        <TermsandCondition
                                            tcName={form.tc_name}
                                            onTcNameChange={(val) => handleChange('tc_name', val)}
                                            tcDetails={tcDetails}
                                            onTcDetailsChange={setTcDetails}
                                            termsList={termsList}
                                            isReadOnly={false}
                                            onCreateNew={() => {
                                                sessionStorage.setItem('prReturningFromSubpage', 'true');
                                                navigate("/terms/new", {
                                                    state: {
                                                        returnUrl: location.pathname + location.search,
                                                        returnTo: location.pathname + location.search,
                                                        preservedForm: form
                                                    }
                                                });
                                            }}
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
                            {!purchaseReceiptCustom?.isSectionHidden?.("more_info") && (
                                <div
                                    className="clp-section-card"
                                    data-section="more_info"
                                    data-section-key="more_info"
                                    data-section-label={"Status"}
                                >
                                    <div id="slot-section-more_info" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h3 className="clp-section-title">
                                                    {purchaseReceiptCustom?.getSectionLabel?.("more_info", "Status") || "Status"}
                                                </h3>
                                                <p className="clp-section-desc">
                                                    Receipt status, VAT compliance details, transporter, and additional remarks
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="clp-section-body">
                                        {/* Status */}
                                        <div style={{ marginBottom: "18px" }}>
                                            <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                                                <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)" }}>Status</span>
                                            </div>
                                            <div className="clp-grid-2" style={{ borderTop: "1px solid var(--clp-border-subtle)", paddingTop: "12px" }}>
                                                <CustomFormField fieldname="status" section="more_info" customization={purchaseReceiptCustom} label={"Status"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("status", "Status") || "Status"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("status", true) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        value={form.status}
                                                        onChange={(e) => handleChange("status", e.target.value)}
                                                    />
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
                                                <CustomFormField fieldname="permit_number" section="more_info" customization={purchaseReceiptCustom} label={"Permit Number"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("permit_number", "Permit Number") || "Permit Number"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("permit_number", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        value={form.permit_number}
                                                        onChange={(e) => handleChange("permit_number", e.target.value)}
                                                    />
                                                </CustomFormField>
                                                <CustomFormField fieldname="reverse_charge_applicable_vat1" section="more_info" customization={purchaseReceiptCustom} label={"Reverse Charge Applicable"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("reverse_charge_applicable_vat1", "Reverse Charge Applicable") || "Reverse Charge Applicable"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("reverse_charge_applicable_vat1", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <select
                                                        className="pl-select clp-select"
                                                        value={form.reverse_charge_applicable_vat1}
                                                        onChange={(e) => handleChange("reverse_charge_applicable_vat1", e.target.value)}
                                                    >
                                                        <option value="N">N</option>
                                                        <option value="Y">Y</option>
                                                    </select>
                                                </CustomFormField>
                                                <CustomFormField fieldname="recoverable_standard_rated_expenses" section="more_info" customization={purchaseReceiptCustom} label={"Recoverable Standard Rated Expenses (AED)"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("recoverable_standard_rated_expenses", "Recoverable Standard Rated Expenses (AED)") || "Recoverable Standard Rated Expenses (AED)"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("recoverable_standard_rated_expenses", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        style={{ textAlign: "right" }}
                                                        value={form.recoverable_standard_rated_expenses}
                                                        onFocus={() => { if (form.recoverable_standard_rated_expenses === 0 || form.recoverable_standard_rated_expenses === "0" || form.recoverable_standard_rated_expenses === "0.00") handleChange("recoverable_standard_rated_expenses", ""); }}
                                                        onBlur={() => { handleChange("recoverable_standard_rated_expenses", Number(form.recoverable_standard_rated_expenses || 0).toFixed(2)); }}
                                                        onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)}
                                                    />
                                                </CustomFormField>
                                                <CustomFormField fieldname="reverse_charge_applicable_vat2" section="more_info" customization={purchaseReceiptCustom} label={"Reverse Charge Applicable"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("reverse_charge_applicable_vat2", "Reverse Charge Applicable") || "Reverse Charge Applicable"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("reverse_charge_applicable_vat2", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <select
                                                        className="pl-select clp-select"
                                                        value={form.reverse_charge_applicable_vat2}
                                                        onChange={(e) => handleChange("reverse_charge_applicable_vat2", e.target.value)}
                                                    >
                                                        <option value="N">N</option>
                                                        <option value="Y">Y</option>
                                                    </select>
                                                </CustomFormField>
                                                <CustomFormField fieldname="print_heading" section="more_info" customization={purchaseReceiptCustom} label={"Print Heading"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("print_heading", "Print Heading") || "Print Heading"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("print_heading", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        value={form.print_heading}
                                                        onChange={(e) => handleChange("print_heading", e.target.value)}
                                                    />
                                                </CustomFormField>
                                                <CustomFormField fieldname="print_language" section="more_info" customization={purchaseReceiptCustom} label={"Print Language"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("print_language", "Print Language") || "Print Language"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("print_language", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        value={form.print_language}
                                                        onChange={(e) => handleChange("print_language", e.target.value)}
                                                    />
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div className="pl-section-divider" />

                                        {/* Transporter Section */}
                                        <div style={{ marginBottom: "18px" }}>
                                            <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                                                <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)" }}>Transporter</span>
                                            </div>
                                            <div className="clp-grid-2" style={{ borderTop: "1px solid var(--clp-border-subtle)", paddingTop: "12px" }}>
                                                <CustomFormField fieldname="transporter_name" section="more_info" customization={purchaseReceiptCustom} label={"Transporter Name"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("transporter_name", "Transporter Name") || "Transporter Name"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("transporter_name", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        value={form.transporter_name}
                                                        onChange={(e) => handleChange("transporter_name", e.target.value)}
                                                    />
                                                </CustomFormField>
                                                <CustomFormField fieldname="vehicle_date" section="more_info" customization={purchaseReceiptCustom} label={"Vehicle Date"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("vehicle_date", "Vehicle Date") || "Vehicle Date"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("vehicle_date", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="date"
                                                        className="pl-input clp-input"
                                                        value={form.vehicle_date}
                                                        onChange={(e) => handleChange("vehicle_date", e.target.value)}
                                                        onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                                    />
                                                </CustomFormField>
                                                <CustomFormField fieldname="vehicle_number" section="more_info" customization={purchaseReceiptCustom} label={"Vehicle Number"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("vehicle_number", "Vehicle Number") || "Vehicle Number"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("vehicle_number", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input clp-input"
                                                        value={form.vehicle_number}
                                                        onChange={(e) => handleChange("vehicle_number", e.target.value)}
                                                    />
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
                                                <CustomFormField fieldname="instructions" section="more_info" customization={purchaseReceiptCustom} label={"Instructions"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("instructions", "Instructions") || "Instructions"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("instructions", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <textarea
                                                        className="pl-textarea"
                                                        rows={4}
                                                        value={form.instructions}
                                                        onChange={(e) => handleChange("instructions", e.target.value)}
                                                        placeholder="Enter instructions..."
                                                    />
                                                </CustomFormField>
                                                <CustomFormField fieldname="remarks" section="more_info" customization={purchaseReceiptCustom} label={"Remarks"} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                    <label className="pl-field-label clp-label">
                                                        {purchaseReceiptCustom?.getFieldLabel?.("remarks", "Remarks") || "Remarks"}
                                                        {purchaseReceiptCustom?.isFieldRequired?.("remarks", false) && <span className="req clp-required-star">*</span>}
                                                    </label>
                                                    <textarea
                                                        className="pl-textarea"
                                                        rows={4}
                                                        value={form.remarks}
                                                        onChange={(e) => handleChange("remarks", e.target.value)}
                                                        placeholder="Enter remarks..."
                                                    />
                                                </CustomFormField>
                                                <CustomFormField fieldname="is_internal_supplier" section="more_info" customization={purchaseReceiptCustom} label={"Is Internal Supplier"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                    <label className="pl-checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            className="pl-checkbox"
                                                            checked={form.is_internal_supplier}
                                                            onChange={(e) => handleChange("is_internal_supplier", e.target.checked)}
                                                        />
                                                        <span>{purchaseReceiptCustom?.getFieldLabel?.("is_internal_supplier", "Is Internal Supplier") || "Is Internal Supplier"}</span>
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

                        {tabs.filter((t) => !BASE_TABS.includes(t)).map((customTab) => (
                            <div
                                key={customTab}
                                className="clp-form-column"
                                style={{ display: activeTab === customTab ? "flex" : "none" }}
                            >
                                {getTabCustomSections(customTab).map((sec, idx) => renderCustomSection(sec, idx))}
                            </div>
                        ))}
                    </div>
                </div>

                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    doctype="Purchase Receipt"
                    defaultSections={discoveredSections}
                    discoveredSections={discoveredSections}
                    onSave={() => {
                        if (typeof purchaseReceiptCustom?.refresh === "function") {
                            purchaseReceiptCustom.refresh();
                        } else if (typeof purchaseReceiptCustom?.refetchCustomFields === "function") {
                            purchaseReceiptCustom.refetchCustomFields();
                        }
                    }}
                    onLayoutSaved={() => {
                        if (typeof purchaseReceiptCustom?.refresh === "function") {
                            purchaseReceiptCustom.refresh();
                        } else if (typeof purchaseReceiptCustom?.refetchCustomFields === "function") {
                            purchaseReceiptCustom.refetchCustomFields();
                        }
                    }}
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

export default CreatePurchaseReceipt;
