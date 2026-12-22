import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
    Boxes,
    User,
    Phone,
    Mail,
    Edit3,
    Trash2,
    Copy,
    TrendingUp,
    Sparkles,
    Printer,
    ShieldCheck,
    Calendar,
    Clock,
    Layers,
    FileText,
    DollarSign,
    ChevronDown,
    ChevronRight,
    ChevronUp,
    Plus,
    Settings,
    Truck,
    Info,
    Check,
    X,
    ExternalLink,
    AlertCircle,
    Barcode,
    MoreVertical
} from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import PermissionGuard from "../PermissionGuard";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";

import SearchableSelect from "../common/SearchableSelect";
import RecordSidebar from "../common/RecordSidebar";
import TermsandCondition from "../Terms/TermsandCondition";
import SupplierModal from "../supplier/SupplierModal";
import CostCenterForm from "../CostCenter/CostCenterForm";
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getExchangeRate } from "../../services/exchangeRateService";
import ClickToCopy from "../common/ClickToCopy";
import { fetchAndApplyTaxTemplate } from "../purchaseOrder/PurchaseTaxTable";
import { getShippingRuleLookup as getShippingRules } from "../../services/shippingRuleService";
import { getIncotermLookup as getIncoterms } from "../../services/incotermService";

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
    height: calc(100vh - 72px);
    overflow: hidden;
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

  /* Back Button */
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
  .clp-status-pill.status-submitted, .pl-status-pill.status-submitted,
  .clp-status-pill.status-cancelled, .pl-status-pill.status-cancelled,
  .clp-status-pill.status-draft, .pl-status-pill.status-draft {
    background: #f1f5f9;
    color: #475569;
    border-color: #e2e8f0;
  }
  .clp-status-pill.status-submitted .clp-status-dot,
  .pl-status-pill.status-submitted .pl-status-dot,
  .clp-status-pill.status-cancelled .clp-status-dot,
  .pl-status-pill.status-cancelled .pl-status-dot,
  .clp-status-pill.status-draft .clp-status-dot,
  .pl-status-pill.status-draft .pl-status-dot {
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
    margin-left: auto !important;
  }

  .clp-btn-action {
    height: 34px;
    padding: 0 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    transition: all 0.18s ease;
    text-decoration: none;
    user-select: none;
    box-sizing: border-box;
    outline: none;
    border: 1px solid transparent;
  }
  .clp-btn-action:hover {
    transform: translateY(-1px);
  }
  .clp-btn-action:active {
    transform: translateY(0);
  }
  .clp-btn-submit,
  .clp-btn-submit:hover,
  [data-theme="dark"] .clp-btn-submit,
  [data-theme="dark"] .clp-btn-submit:hover,
  html[data-theme="dark"] .clp-btn-submit,
  html[data-theme="dark"] .clp-btn-submit:hover {
    background: #2563eb !important;
    color: #ffffff !important;
    border: 1px solid #1d4ed8 !important;
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.2);
  }
  .clp-btn-cancel {
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #dc2626;
  }
  .clp-btn-cancel:hover {
    background: #b91c1c;
    border-color: #b91c1c;
    box-shadow: 0 2px 8px rgba(220, 38, 38, 0.25);
  }
  .clp-btn-amend,
  .clp-btn-amend:hover,
  [data-theme="dark"] .clp-btn-amend,
  [data-theme="dark"] .clp-btn-amend:hover,
  html[data-theme="dark"] .clp-btn-amend,
  html[data-theme="dark"] .clp-btn-amend:hover {
    background: #f59e0b !important;
    color: #ffffff !important;
    border: 1px solid #d97706 !important;
    box-shadow: 0 1px 3px rgba(245, 158, 11, 0.2);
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
    padding: 0 12px !important;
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

  /* Light theme: 3D Blue Button */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d,
  :root:not([data-theme="dark"]) .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-outer {
    box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }
  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.35), 0 0 0 0 rgba(30, 58, 138, 0.25), 0 0 0 0 rgba(37, 99, 235, 0.15) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 12px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  /* Dark theme: 3D Button */
  html[data-theme="dark"] .primary-btn-3d,
  [data-theme="dark"] .primary-btn-3d {
    background-color: rgba(0, 0, 0, 0.5) !important;
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-outer,
  [data-theme="dark"] .primary-btn-3d .button-outer {
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18) !important;
  }
  html[data-theme="dark"] .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 0.7), 0 0 0 0 rgba(5, 5, 5, 0.35), 0 0 0 0 rgba(5, 5, 5, 0.18) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner,
  [data-theme="dark"] .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 12px !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner span,
  [data-theme="dark"] .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
  }

  /* Stepper Bar / Horizontal Tabs */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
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
    transform: none !important;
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

  /* Form Body & 2-Column Workspace */
  .pl-body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    padding: 20px 24px 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }

  .pl-layout {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: stretch;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
    height: 100%;
    overflow-y: auto;
    padding-bottom: 40px;
    padding-right: 4px;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }
  main.pl-main-column::-webkit-scrollbar,
  .pl-main-column::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }
  .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
    max-height: 100%;
    overflow-y: auto;
    align-self: flex-start;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 24px;
    z-index: 10;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }
  aside.pl-summary-column::-webkit-scrollbar,
  .pl-summary-column::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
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
    font-family: inherit;
  }
  .pl-input:focus, .pl-select:focus, .clp-input:focus, .clp-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  html[data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .pl-select:focus,
  html[data-theme="dark"] .clp-input:focus,
  [data-theme="dark"] .clp-input:focus,
  html[data-theme="dark"] .clp-select:focus,
  [data-theme="dark"] .clp-select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }
  .pl-input:disabled, .pl-input[readonly], .clp-input:disabled, .clp-input[readonly] {
    background: var(--pl-bg);
    color: var(--pl-text-muted);
    cursor: not-allowed;
  }

  .pl-textarea {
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
  }
  .pl-textarea:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  .pl-checkbox-group {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
  }
  .pl-checkbox-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    font-weight: 500;
    color: var(--pl-checkbox-title);
    cursor: pointer;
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
  /* Table styling matching Employee Profile Tab */
  .pl-table-wrapper {
    background: var(--pl-table-wrapper-bg);
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    overflow-x: auto;
    width: 100%;
    margin-bottom: 12px;
  }
  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    text-align: left;
  }
  .pl-table th {
    background: var(--pl-th-bg);
    color: var(--pl-th-color);
    border-bottom: 1px solid var(--pl-th-border);
    padding: 8px 10px;
    font-weight: 600;
    font-size: 11px;
    white-space: nowrap;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .pl-table td {
    border-bottom: 1px solid var(--pl-td-border);
    padding: 6px 10px;
    color: var(--pl-td-color);
    vertical-align: middle;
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
    border-radius: 5px;
    padding: 0 8px;
    color: var(--pl-table-input-text);
    font-size: 11.5px;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
    transition: border-color 0.15s;
  }
  .pl-table-input:focus, .pl-table-input.dropdown-open {
    border-color: #3b82f6;
  }
  .pl-table-input:disabled, .pl-table-input[readonly] {
    background: var(--pl-bg);
    cursor: default;
  }

  .pl-row-action-btn {
    background: none;
    border: none;
    color: var(--pl-text-muted);
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s, background 0.15s;
  }
  .pl-row-action-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }

  .pl-table-footer {
    display: flex;
    justify-content: flex-start;
    padding: 4px 0 0;
  }

  .pl-btn-secondary {
    height: 28px;
    padding: 0 12px;
    background: var(--pl-btn-secondary-bg);
    border: 1px solid var(--pl-btn-secondary-border);
    border-radius: 6px;
    color: var(--pl-btn-secondary-text);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.15s;
    font-family: inherit;
  }
  .pl-btn-secondary:hover {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }

  .pl-btn-create {
    background: #2563eb !important;
    color: #ffffff !important;
    border: 1px solid #1d4ed8 !important;
    font-weight: 600;
    transition: all 0.2s ease;
  }
  .pl-btn-create:hover {
    background: #1d4ed8 !important;
    border-color: #1e40af !important;
  }
  html[data-theme="dark"] .pl-btn-create,
  [data-theme="dark"] .pl-btn-create,
  .dark .pl-btn-create {
    background: #00A878 !important;
    border-color: #008f66 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .pl-btn-create:hover,
  [data-theme="dark"] .pl-btn-create:hover,
  .dark .pl-btn-create:hover {
    background: #009368 !important;
    border-color: #007a57 !important;
    color: #ffffff !important;
  }

  .pl-empty-table {
    padding: 24px;
    text-align: center;
    color: var(--pl-text-muted);
    font-size: 12px;
  }

  /* Table field dropdowns */
  .status-dropdown-menu {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    overflow: hidden;
  }
  .status-dropdown-list {
    overflow-y: auto;
  }
  .status-dropdown-list::-webkit-scrollbar { width: 4px; }
  .status-dropdown-list::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 4px; }
  .status-dropdown-option {
    padding: 7px 12px;
    font-size: 12px;
    color: var(--pl-text);
    cursor: pointer;
    transition: background 0.15s;
  }
  .status-dropdown-option:hover, .status-dropdown-option.selected {
    background: var(--pl-td-hover);
    color: #2563eb;
  }
  .status-dropdown-create-btn {
    padding: 8px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: #2563eb;
    border-top: 1px solid var(--pl-card-border);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--pl-card-bg);
  }
  .status-dropdown-create-btn:hover {
    background: var(--pl-td-hover);
  }

  /* Live Summary Panel (Right Column) */
  .ls-panel {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    overflow-y: auto;
    max-height: calc(100vh - 120px);
    box-sizing: border-box;
    width: 100%;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
  }
  div.ls-panel::-webkit-scrollbar,
  .ls-panel::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }
  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-bottom: 1px solid var(--pl-card-border);
  }
  .ls-panel-head-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .ls-panel-icon {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  html[data-theme="dark"] .ls-panel-icon {
    background: rgba(0, 168, 120, 0.15);
    color: #00A878;
  }
  .ls-panel-heading {
    font-size: 12px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
  }
  .ls-panel-id {
    font-size: 11px;
    font-weight: 700;
    color: var(--pl-text-muted);
    background: var(--pl-bg);
    padding: 2px 7px;
    border-radius: 4px;
    border: 1px solid var(--pl-card-border);
  }

  .ls-section {
    border-bottom: 1px solid var(--pl-card-border);
  }
  .ls-section:last-child {
    border-bottom: none;
  }
  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px 16px;
    cursor: pointer;
    user-select: none;
    transition: background 0.15s;
  }
  .ls-row:hover {
    background: var(--pl-td-hover);
  }
  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .ls-row-icon {
    width: 18px;
    height: 18px;
    border-radius: 4px;
    background: #eff6ff;
    color: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  html[data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.15);
    color: #00A878;
  }
  .ls-row-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--pl-text);
  }
  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .ls-row-preview {
    font-size: 11.5px;
    color: var(--pl-text-muted);
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ls-chevron {
    width: 14px;
    height: 14px;
    color: #94a3b8;
    transition: transform 0.2s;
  }
  .ls-chevron.open {
    transform: rotate(90deg);
  }

  .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s ease;
  }
  .ls-body.open {
    max-height: 500px;
  }
  .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: 1px solid var(--pl-td-border);
  }
  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 6px 0;
    border-bottom: 1px solid var(--pl-td-border);
    gap: 8px;
  }
  .ls-kv:last-child {
    border-bottom: none;
  }
  .ls-k {
    font-size: 11px;
    color: var(--pl-text-muted);
    font-weight: 500;
  }
  .ls-v {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-text);
    text-align: right;
    word-break: break-word;
  }

  .ls-record-wrap {
    border-top: 1px solid var(--pl-card-border);
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px 8px;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: var(--pl-card-title-color);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .ls-record-body {
    padding: 0 16px 12px;
  }
  .ls-record-body .record-sidebar-root {
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  html[data-theme="dark"] .ls-record-body,
  [data-theme="dark"] .ls-record-body {
    background: transparent !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-root,
  [data-theme="dark"] .ls-record-body .record-sidebar-root {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row,
  [data-theme="dark"] .ls-record-body .record-sidebar-row {
    background: transparent !important;
    border-bottom: 1px solid var(--pl-td-border, #172033) !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row:last-child,
  [data-theme="dark"] .ls-record-body .record-sidebar-row:last-child {
    border-bottom: none !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row-left,
  [data-theme="dark"] .ls-record-body .record-sidebar-row-left {
    color: var(--pl-text, #f1f5f9) !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row-left svg,
  [data-theme="dark"] .ls-record-body .record-sidebar-row-left svg {
    stroke: #ffffff !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-attachment-item,
  [data-theme="dark"] .ls-record-body .record-sidebar-attachment-item {
    background: #111726 !important;
    border-color: #1e293b !important;
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-attachment-item:hover,
  [data-theme="dark"] .ls-record-body .record-sidebar-attachment-item:hover {
    background: #151e33 !important;
    border-color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-tag-item,
  [data-theme="dark"] .ls-record-body .record-sidebar-tag-item {
    background: rgba(0, 168, 120, 0.12) !important;
    border-color: rgba(0, 168, 120, 0.25) !important;
    color: #34D399 !important;
  }

  @media (max-width: 1080px) {
    .pl-form-shell {
      height: auto;
      min-height: calc(100vh - 72px);
      overflow: visible;
    }
    .pl-body {
      overflow-y: visible;
      padding-bottom: 40px;
    }
    .pl-layout {
      flex-direction: column;
      overflow: visible;
    }
    .pl-main-column {
      height: auto;
      overflow: visible;
      padding-bottom: 0;
      padding-right: 0;
    }
    .pl-summary-column {
      width: 100%;
      flex: 1 1 auto;
      position: static;
      max-height: none;
      overflow: visible;
    }
  }

  @media (max-width: 768px) {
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
    .clp-header {
      padding: 0 12px;
    }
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
    border-color: rgba(0, 168, 120, 0.3) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .mr-conn-header-icon svg,
  [data-theme="dark"] .mr-conn-header-icon svg {
    stroke: #00A878 !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .mr-conn-card svg,
  [data-theme="dark"] .mr-conn-card svg {
    stroke: #00A878 !important;
    color: #00A878 !important;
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
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-plus:hover,
  [data-theme="dark"] .mr-conn-plus:hover {
    background: rgba(0, 168, 120, 0.2) !important;
    color: #6EE7B7 !important;
    border-color: #00A878 !important;
  }

  /* ── Connections Body, Grid & Cards ── */
  .connections-body {
    padding: 16px 20px;
  }
  .connections-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 12px;
  }
  .connection-card {
    background: var(--clp-card-subtle, var(--lp-bg-card-secondary, #f8fafc));
    border: 1px solid var(--clp-border, var(--lp-border, #e2e8f0));
    border-radius: 10px;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: all 0.15s ease;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  }
  .connection-card:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .connection-card-left {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    flex: 1;
    min-width: 0;
  }
  .connection-icon-box {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .connection-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--clp-text-primary, var(--lp-text-primary, #0f172a));
  }
  .connection-subtitle {
    font-size: 11px;
    color: var(--clp-text-muted, var(--lp-text-muted, #64748b));
    margin-top: 2px;
  }
  .connection-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .connection-count-badge {
    font-size: 11px;
    font-weight: 700;
    color: #ffffff;
    padding: 2px 8px;
    border-radius: 10px;
    min-width: 20px;
    text-align: center;
  }
  .connection-add-btn {
    background: var(--clp-card-bg, var(--lp-btn-secondary-bg, #ffffff));
    border: 1px solid var(--clp-border, var(--lp-btn-secondary-border, #e2e8f0));
    border-radius: 6px;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--clp-text-secondary, var(--lp-text-secondary, #475569));
    transition: all 0.15s;
    padding: 0;
  }
  .connection-add-btn:hover {
    border-color: var(--clp-primary, #2563eb);
    color: var(--clp-primary, #2563eb);
  }
  .clp-section-desc {
    font-size: 11.5px;
    font-weight: 400;
    color: var(--clp-text-muted);
    line-height: 1.35;
  }
  /* ===== METRIC STRIP ===== */
  .clp-metric-strip {
    padding: 10px 24px;
    background: var(--pl-header-bg, #ffffff);
    border-bottom: 1px solid var(--pl-card-border, #e2e8f0);
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
    box-sizing: border-box;
    width: 100%;
    flex-shrink: 0;
  }
  @media (min-width: 1600px) { .clp-metric-strip { padding: 10px 28px; gap: 16px; } }
  @media (max-width: 1599px) and (min-width: 1440px) { .clp-metric-strip { padding: 10px 20px; gap: 12px; } }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-metric-strip { padding: 8px 18px; gap: 10px; } }
  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-metric-strip { padding: 8px 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-metric-strip { padding: 8px 14px; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 767px) {
    .clp-metric-strip {
      padding: 8px 12px;
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      scrollbar-width: none !important;
      gap: 8px !important;
    }
    .clp-metric-strip::-webkit-scrollbar { display: none !important; }
  }
  .clp-metric-card {
    background: var(--pl-card-bg, #ffffff);
    border: 1px solid var(--pl-card-border, #e2e8f0);
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    min-width: 0;
    box-sizing: border-box;
    transition: all 0.15s ease;
  }
  .clp-metric-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .clp-metric-label {
    font-size: 10px;
    font-weight: 700;
    color: var(--pl-muted, #64748b);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .clp-metric-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-text, #0f172a);
  }
  @media (max-width: 767px) {
    .clp-metric-card {
      flex: 0 0 auto !important;
      min-width: 140px !important;
      max-width: 185px !important;
      padding: 7px 10px !important;
      gap: 8px !important;
      border-radius: 9px !important;
    }
    .clp-metric-icon { width: 28px !important; height: 28px !important; border-radius: 6px !important; }
    .clp-metric-label { font-size: 9px !important; }
    .clp-metric-value { font-size: 12px !important; }
  }
`;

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
                            <Plus size={13} />
                            <span>{createNewText || "+ Create New"}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

const DetailsPurchaseReceipt = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();
    const currentCurrency = companyCurrency || 'AED';

    const [activeTab, setActiveTab] = useState("Details");
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const [isReceiptIdCopied, setIsReceiptIdCopied] = useState(false);
    const [openSummarySection, setOpenSummarySection] = useState("financials");
    const toggleSummarySection = (sec) => setOpenSummarySection(prev => (prev === sec ? null : sec));
    const [openSidebarSections, setOpenSidebarSections] = useState({
        overview: true,
        totals: false,
        logistics: false
    });

    // Connections State
    const [purchaseInvoiceCount, setPurchaseInvoiceCount] = useState(0);
    const [purchaseReturnCount, setPurchaseReturnCount] = useState(0);
    const [linkedPurchaseInvoices, setLinkedPurchaseInvoices] = useState([]);
    const [linkedPurchaseReturns, setLinkedPurchaseReturns] = useState([]);
    const allKnownInvoiceIdsRef = useRef([]);
    const allKnownReceiptIdsRef = useRef([]);
    const prMetaRef = useRef({ series: "", purchase_order: "", supplier: "" });

    const [selectedItemRows, setSelectedItemRows] = useState([]);
    const [selectedTaxRows, setSelectedTaxRows] = useState([]);
    const [selectedConsumedRows, setSelectedConsumedRows] = useState([]);
    const [selectedPaymentRows, setSelectedPaymentRows] = useState([]);

    const [availableItems, setAvailableItems] = useState([]);
    const [accounts, setAccounts] = useState([]);

    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);

    const clearPrDetailDraft = () => {
        sessionStorage.removeItem('prDetailDocId');
        sessionStorage.removeItem('prDetailReturning');
        sessionStorage.removeItem('prDetailFormData');
        sessionStorage.removeItem('prDetailItemsData');
        sessionStorage.removeItem('prDetailConsumedItemsData');
        sessionStorage.removeItem('prDetailTaxesData');
        sessionStorage.removeItem('prDetailPaymentScheduleData');
        sessionStorage.removeItem('prDetailAddressesData');
        sessionStorage.removeItem('prDetailTcDetails');
    };

    const isReturningFromSubpage = Boolean(
        id && sessionStorage.getItem('prDetailDocId') === String(id) && (
            sessionStorage.getItem('prDetailReturning') === 'true' ||
            sessionStorage.getItem('itemTableCreatedItem') ||
            sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate') ||
            sessionStorage.getItem('newlyCreatedTaxCategory') ||
            sessionStorage.getItem('newlyCreatedPaymentTermsTemplate') ||
            sessionStorage.getItem('newlyCreatedPaymentTerm') ||
            sessionStorage.getItem('newlyCreatedWarehouse') ||
            sessionStorage.getItem('newlyCreatedPriceList') ||
            sessionStorage.getItem('newlyCreatedShippingRule') ||
            sessionStorage.getItem('newlyCreatedIncoterm') ||
            sessionStorage.getItem('newlyCreatedAccount') ||
            sessionStorage.getItem('newlyCreatedTerms') ||
            sessionStorage.getItem('newlyCreatedProject') ||
            (location.state && (
                location.state.newProject ||
                location.state.newSupplierValue ||
                location.state.preservedForm ||
                location.state.newlyCreatedShippingRule ||
                location.state.newlyCreatedIncoterm ||
                location.state.returnUrl ||
                location.state.returnTo
            ))
        )
    );
    const isReturningRef = useRef(isReturningFromSubpage);

    const [addresses, setAddresses] = useState(() => {
        if (isReturningFromSubpage) {
            const saved = sessionStorage.getItem('prDetailAddressesData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [];
    });
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [showSupplierModal, setShowSupplierModal] = useState(false);

    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState(() => (isReturningFromSubpage ? (sessionStorage.getItem('prDetailTcDetails') || "") : ""));
    const [payment_schedule, setPaymentSchedule] = useState(() => {
        if (isReturningFromSubpage) {
            const saved = sessionStorage.getItem('prDetailPaymentScheduleData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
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
    const [stockSettings, setStockSettings] = useState(null);

    const [form, setForm] = useState(() => {
        if (isReturningFromSubpage) {
            const saved = sessionStorage.getItem('prDetailFormData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        } else {
            clearPrDetailDraft();
        }
        return {
            series: "",
            date: new Date().toISOString().split("T")[0],
            posting_time: new Date().toLocaleTimeString('en-US', { hour12: false }),
            edit_posting_date_and_time: false,
            supplier: "",
            required_by: "",
            apply_tax_withholding_amount: false,
            is_subcontracted: false,
            cost_center: "",
            project: "",
            scan_barcode: "",
            accepted_warehouse: "",
            rejected_warehouse: "",
            set_target_warehouse: "",
            total_quantity: 0,
            total: 0,
            tax_category: "",
            shipping_rule: "",
            incoterm: "",
            purchase_taxes_and_charges_template: "",
            total_taxes_and_charges: 0,
            taxes_and_charges_added: 0,
            taxes_and_charges_deducted: 0,
            grand_total: 0,
            disable_rounded_total: true,
            apply_additional_discount_on: "Grand Total",
            additional_discount_percentage: "",
            additional_discount_amount: "",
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
            vehicle_date: "",
            vehicle_number: "",
            instructions: "",
            remarks: "",
            from_date: "",
            to_date: "",
            is_internal_supplier: false,
            status: "Draft",
            currency: "",
            exchange_rate: 1,
            base_currency: "",
            base_amount: "0.00",
            price_list: "",
            custom_fields: {}
        };
    });

    const purchaseReceiptCustom = useDocTypeCustomization("PurchaseReceipt", {
        entityType: "PurchaseReceipt",
        entityId: id,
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
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const [isDirty, setIsDirty] = useState(() => isReturningFromSubpage);
    const moreMenuRef = useRef(null);

    useEffect(() => {
        const handleMenuClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleMenuClickOutside);
        return () => document.removeEventListener("mousedown", handleMenuClickOutside);
    }, []);

    const handleOpenCustomize = () => {
        setIsMoreMenuOpen(false);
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
                            value={form.custom_fields?.[fn] ?? form?.[fn] ?? ""}
                            onChange={(val) => {
                                setForm((prev) => ({
                                    ...prev,
                                    custom_fields: { ...(prev.custom_fields || {}), [fn]: val },
                                }));
                            }}
                            disabled={isReadOnly || Boolean(f.read_only) || Boolean(purchaseReceiptCustom?.isFieldReadOnly?.(fn))}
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
        if (isReturningFromSubpage) {
            const saved = sessionStorage.getItem('prDetailItemsData');
            if (saved) {
                try { savedItems = JSON.parse(saved); } catch (e) { }
            }
        }
        if (!savedItems) {
            savedItems = [{ id: Date.now(), item_code: "", item_name: "", description: "", qty: 1, received_qty: 1, uom: "Nos", rate: 0, amount: 0 }];
        }
        const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
        const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
        if (createdItemStr && rowIndexStr !== null) {
            try {
                const createdItem = JSON.parse(createdItemStr);
                const rowIdx = parseInt(rowIndexStr, 10);
                if (!isNaN(rowIdx) && savedItems[rowIdx]) {
                    savedItems[rowIdx] = {
                        ...savedItems[rowIdx],
                        item_code: createdItem.item_code || createdItem.name || createdItem.id,
                        item_name: createdItem.item_name || createdItem.name || "",
                        description: createdItem.description || createdItem.item_name || createdItem.name || "",
                        uom: createdItem.stock_uom_id || createdItem.uom || "Nos",
                        rate: createdItem.selling_price || createdItem.standard_rate || 0,
                        amount: (Number(savedItems[rowIdx].qty) || 1) * Number(createdItem.selling_price || createdItem.standard_rate || 0)
                    };
                }
            } catch (e) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }
        return savedItems;
    });
    const [consumedItems, setConsumedItems] = useState(() => {
        if (isReturningFromSubpage) {
            const saved = sessionStorage.getItem('prDetailConsumedItemsData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [];
    });
    const [taxes, setTaxes] = useState(() => {
        if (isReturningFromSubpage) {
            const saved = sessionStorage.getItem('prDetailTaxesData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [{ id: Date.now(), type: "On Net Total", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    const savePrDetailDraftForSubpage = () => {
        if (!id) return;
        sessionStorage.setItem('prDetailDocId', String(id));
        sessionStorage.setItem('prDetailReturning', 'true');
        sessionStorage.setItem('prDetailFormData', JSON.stringify(form));
        sessionStorage.setItem('prDetailItemsData', JSON.stringify(items));
        sessionStorage.setItem('prDetailConsumedItemsData', JSON.stringify(consumedItems));
        sessionStorage.setItem('prDetailTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('prDetailPaymentScheduleData', JSON.stringify(payment_schedule));
        sessionStorage.setItem('prDetailAddressesData', JSON.stringify(addresses));
        sessionStorage.setItem('prDetailTcDetails', tcDetails || "");
    };

    useEffect(() => {
        if (!id) return;
        if (isReturningRef.current || isDirty) {
            sessionStorage.setItem('prDetailDocId', String(id));
            sessionStorage.setItem('prDetailFormData', JSON.stringify(form));
            sessionStorage.setItem('prDetailItemsData', JSON.stringify(items));
            sessionStorage.setItem('prDetailConsumedItemsData', JSON.stringify(consumedItems));
            sessionStorage.setItem('prDetailTaxesData', JSON.stringify(taxes));
            sessionStorage.setItem('prDetailPaymentScheduleData', JSON.stringify(payment_schedule));
            sessionStorage.setItem('prDetailAddressesData', JSON.stringify(addresses));
            sessionStorage.setItem('prDetailTcDetails', tcDetails || "");
        }
    }, [id, isDirty, form, items, consumedItems, taxes, payment_schedule, addresses, tcDetails]);

    useEffect(() => {
        const newWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
        if (newWarehouse) {
            const target = sessionStorage.getItem('warehouseCreationTarget');
            if (target === 'rejected_warehouse') {
                setForm(prev => ({ ...prev, rejected_warehouse: newWarehouse }));
            } else {
                setForm(prev => ({ ...prev, accepted_warehouse: newWarehouse }));
            }
            setWarehouses(prev => prev.some(w => (w.warehouse_name || w.name) === newWarehouse) ? prev : [...prev, { name: newWarehouse, warehouse_name: newWarehouse }]);
        }
        const newProject = location.state?.newProject || sessionStorage.getItem('newlyCreatedProject');
        if (newProject) {
            setForm(prev => ({ ...prev, project: newProject }));
            setProjects(prev => prev.some(p => (p.project_name || p.name) === newProject) ? prev : [...prev, { name: newProject, project_name: newProject }]);
        }
        if (location.state) {
            if (location.state.newSupplierValue) {
                setForm(prev => ({ ...prev, supplier: location.state.newSupplierValue }));
                setSuppliers(prev => prev.some(s => (s.supplier_name || s.name) === location.state.newSupplierValue) ? prev : [...prev, { name: location.state.newSupplierValue, supplier_name: location.state.newSupplierValue }]);
            }
        }
        const t = setTimeout(() => {
            sessionStorage.removeItem('prDetailReturning');
            if (newWarehouse) {
                sessionStorage.removeItem('newlyCreatedWarehouse');
                sessionStorage.removeItem('warehouseCreationTarget');
            }
            if (newProject) {
                sessionStorage.removeItem('newlyCreatedProject');
            }
            if (location.state) {
                window.history.replaceState({}, document.title);
            }
        }, 500);
        return () => clearTimeout(t);
    }, [location.state]);

    const isReadOnly = form.status === "Submitted" || form.status === "Cancelled";

    const toggleSidebarSection = (section) => {
        setOpenSidebarSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const handleChange = (field, value) => {
        setIsDirty(true);
        let actualField = field;
        let actualValue = value;
        if (field && field.target) {
            actualField = field.target.name;
            actualValue = field.target.type === "checkbox" ? field.target.checked : field.target.value;
        }

        if (actualField === "currency" && actualValue) {
            fetchExchangeRate(actualValue);
        }

        setForm(prev => {
            const newData = { ...prev, [actualField]: actualValue };
            if (actualField === "payment_terms" && actualValue && actualValue !== "CREATE_NEW") {
                const foundTemplate = paymentTermTemplates.find(t =>
                    t.template_name === actualValue || t.name === actualValue || (t.id && t.id.toString() === actualValue)
                );
                if (foundTemplate && foundTemplate.rows) {
                    const netTotal = newData.grand_total || newData.total || 0;
                    const newSchedule = foundTemplate.rows.map(row => {
                        const portion = parseFloat(row.invoice_portion) || 0;
                        return {
                            id: Date.now() + Math.random(),
                            payment_term: row.payment_term_id || row.payment_term?.id || "",
                            description: row.description || row.payment_term?.description || "",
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
        }
    };

    // Calculate item and tax totals
    useEffect(() => {
        let tQty = 0;
        let tSubtotal = 0;
        items.forEach(i => {
            tQty += Number(i.qty || 0);
            tSubtotal += Number(i.amount || 0);
        });

        let tTaxes = 0;
        let tTaxesAdded = 0;
        let tTaxesDeducted = 0;

        taxes.forEach(t => {
            const amt = Number(t.amount || 0);
            tTaxes += amt;
            if (amt > 0) {
                tTaxesAdded += amt;
            } else if (amt < 0) {
                tTaxesDeducted += Math.abs(amt);
            }
        });

        let grandTotal = tSubtotal + tTaxes;

        if (form.apply_additional_discount_on && (form.additional_discount_percentage || form.additional_discount_amount)) {
            const baseForDisc = form.apply_additional_discount_on === "Net Total" ? tSubtotal : grandTotal;
            let discAmt = 0;
            if (form.additional_discount_amount) {
                discAmt = Number(form.additional_discount_amount);
            } else if (form.additional_discount_percentage) {
                discAmt = (baseForDisc * Number(form.additional_discount_percentage)) / 100;
            }
            grandTotal = Math.max(0, grandTotal - discAmt);
        }

        setForm(prev => {
            const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
            if (
                Number(prev.total_quantity) === tQty &&
                Number(prev.total) === tSubtotal &&
                Number(prev.total_taxes_and_charges) === tTaxes &&
                Number(prev.taxes_and_charges_added) === tTaxesAdded &&
                Number(prev.taxes_and_charges_deducted) === tTaxesDeducted &&
                Number(prev.grand_total) === grandTotal &&
                Number(prev.base_amount) === Number(newBaseAmount.toFixed(2))
            ) {
                return prev;
            }
            return {
                ...prev,
                total_quantity: tQty,
                total: tSubtotal,
                total_taxes_and_charges: tTaxes,
                taxes_and_charges_added: tTaxesAdded,
                taxes_and_charges_deducted: tTaxesDeducted,
                grand_total: grandTotal,
                base_amount: newBaseAmount.toFixed(2)
            };
        });
    }, [items, taxes, form.exchange_rate, form.additional_discount_amount, form.additional_discount_percentage, form.apply_additional_discount_on]);

    // Initial Options Loading
    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };

        fetch(`${API_BASE_URL}/items/?limit=500`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setAvailableItems(Array.isArray(data) ? data : (data.items || [])))
            .catch(() => { });

        fetch(`${API_BASE_URL}/accounts?limit=500`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.data || []);
                const newAccount = sessionStorage.getItem('newlyCreatedAccount');
                const rowIdxStr = sessionStorage.getItem('newlyCreatedAccountRowIndex');
                if (newAccount) {
                    const matched = list.find(a => (a.account_name || a.name) === newAccount);
                    setAccounts(matched ? list : [...list, { name: newAccount, account_name: newAccount }]);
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
            .catch(() => { });

        fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.data || []);
                const newTerm = sessionStorage.getItem('newlyCreatedPaymentTerm');
                const rowIdxStr = sessionStorage.getItem('newlyCreatedPaymentTermRowIndex');
                if (newTerm) {
                    const matched = list.find(t => (t.term_name || t.name || String(t.id)) === newTerm);
                    setPaymentTermsList(matched ? list : [...list, { name: newTerm, term_name: newTerm }]);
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
            })
            .catch(() => { });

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
                            const termName = row.payment_term?.term_name || row.payment_term?.name || "";
                            return {
                                id: Date.now() + Math.random(),
                                payment_term: termName || row.payment_term_id || row.payment_term?.id || "",
                                description: row.description || row.payment_term?.description || foundTemplate.description || "",
                                due_date: "",
                                invoice_portion: portion,
                                payment_amount: ((netTotal * portion) / 100).toFixed(2)
                            };
                        }));
                    }
                    sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
                }
            })
            .catch(() => { });

        fetch(`${API_BASE_URL}/terms?t=${Date.now()}`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.data || []);
                const newTerms = sessionStorage.getItem('newlyCreatedTerms');
                if (newTerms) {
                    const matched = list.find(t => String(t.title || t.name || t.id) === String(newTerms));
                    setTermsList(matched ? list : [...list, { title: newTerms, name: newTerms }]);
                    setForm(prev => ({ ...prev, tc_name: newTerms }));
                    if (matched?.terms_and_conditions) setTcDetails(matched.terms_and_conditions);
                    sessionStorage.removeItem('newlyCreatedTerms');
                } else {
                    setTermsList(list);
                }
            })
            .catch(() => { });

        fetch(`${API_BASE_URL}/suppliers?skip=0&limit=500&t=${Date.now()}`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setSuppliers(Array.isArray(data) ? data : (data.data || [])))
            .catch(() => { });

        fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setCostCenters(Array.isArray(data) ? data : (data.data || [])))
            .catch(() => { });

        fetch(`${API_BASE_URL}/projects?t=${Date.now()}`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.data || []);
                const newProj = location.state?.newProject || sessionStorage.getItem('newlyCreatedProject');
                if (newProj) {
                    const exists = list.some(p => (p.project_name || p.name || String(p.id)) === newProj);
                    setProjects(exists ? list : [...list, { name: newProj, project_name: newProj }]);
                    setForm(prev => ({ ...prev, project: newProj }));
                } else {
                    setProjects(list);
                }
            })
            .catch(() => { });

        fetch(`${API_BASE_URL}/warehouses?t=${Date.now()}`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.data || []);
                const newWh = sessionStorage.getItem('newlyCreatedWarehouse');
                if (newWh) {
                    const exists = list.some(w => (w.warehouse_name || w.name || String(w.id)) === newWh);
                    setWarehouses(exists ? list : [...list, { name: newWh, warehouse_name: newWh }]);
                    const target = sessionStorage.getItem('warehouseCreationTarget');
                    if (target === 'rejected_warehouse') {
                        setForm(prev => ({ ...prev, rejected_warehouse: newWh }));
                    } else {
                        setForm(prev => ({ ...prev, accepted_warehouse: newWh }));
                    }
                } else {
                    setWarehouses(list);
                }
            })
            .catch(() => { });

        getShippingRules({ limit: 200 })
            .then(data => {
                const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
                const newRule = location.state?.newlyCreatedShippingRule || sessionStorage.getItem('newlyCreatedShippingRule');
                if (newRule) {
                    const exists = list.some(r => (r.shipping_rule_label || r.label || r.title || r.name || String(r.id)) === newRule);
                    setShippingRules(exists ? list : [...list, { shipping_rule_label: newRule, label: newRule, name: newRule }]);
                    setForm(prev => ({ ...prev, shipping_rule: newRule }));
                    sessionStorage.removeItem('newlyCreatedShippingRule');
                } else {
                    setShippingRules(list);
                }
            })
            .catch(() => { });

        getIncoterms({ limit: 200 })
            .then(data => {
                const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
                const newInc = location.state?.newlyCreatedIncoterm || sessionStorage.getItem('newlyCreatedIncoterm');
                if (newInc) {
                    const exists = list.some(inc => (inc.code || inc.title || inc.name || String(inc.id)) === newInc);
                    setIncoterms(exists ? list : [...list, { code: newInc, title: newInc, name: newInc }]);
                    setForm(prev => ({ ...prev, incoterm: newInc }));
                    sessionStorage.removeItem('newlyCreatedIncoterm');
                } else {
                    setIncoterms(list);
                }
            })
            .catch(() => { });

        fetch(`${API_BASE_URL}/currencies?t=${Date.now()}`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => setCurrencies(Array.isArray(data) ? data : (data.data || [])))
            .catch(() => { });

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
            .catch(() => { });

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
            .catch(() => { });

        fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                const list = Array.isArray(data) ? data : (data.data || []);
                setTaxCategories(list);
                const newTaxCat = sessionStorage.getItem('newlyCreatedTaxCategory');
                if (newTaxCat) {
                    setForm(prev => ({ ...prev, tax_category: newTaxCat }));
                    sessionStorage.removeItem('newlyCreatedTaxCategory');
                }
            })
            .catch(() => { });

        fetch(`${API_BASE_URL}/naming-series-setup/Purchase Receipt?t=${Date.now()}`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : {})
            .then(data => {
                if (data && data.series_list) {
                    const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(Boolean);
                    setSeriesOptions(seriesArray);
                }
            })
            .catch(() => { });

        fetch(`${API_BASE_URL}/stock-settings`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : null)
            .then(data => { if (data) setStockSettings(data); })
            .catch(() => { });
    }, []);

    // Load Purchase Receipt by ID
    useEffect(() => {
        if (!id || id === "new") return;
        const fetchPR = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/purchase-receipts/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    if (isReturningRef.current) {
                        prMetaRef.current = {
                            series: data.series || "",
                            purchase_order: data.purchase_order || "",
                            supplier: data.supplier || ""
                        };
                        fetchConnections(data);
                        return;
                    }
                    setForm({
                        series: data.series || "",
                        date: data.date || new Date().toISOString().split("T")[0],
                        posting_time: data.posting_time || "",
                        edit_posting_date_and_time: Boolean(data.edit_posting_date_and_time),
                        currency: data.currency || "",
                        price_list: data.price_list || "",
                        supplier: data.supplier || "",
                        supplier_delivery_note: data.supplier_delivery_note || "",
                        purchase_order: data.purchase_order || "",
                        required_by: data.required_by || "",
                        apply_tax_withholding_amount: Boolean(data.apply_tax_withholding_amount),
                        is_subcontracted: Boolean(data.is_subcontracted),
                        cost_center: data.cost_center || "",
                        project: data.project || "",
                        scan_barcode: data.scan_barcode || "",
                        accepted_warehouse: data.accepted_warehouse || data.set_target_warehouse || "",
                        rejected_warehouse: data.rejected_warehouse || "",
                        set_target_warehouse: data.set_target_warehouse || data.accepted_warehouse || "",
                        total_quantity: data.total_quantity || 0,
                        total: data.total || 0,
                        tax_category: data.tax_category || "",
                        shipping_rule: data.shipping_rule || "",
                        incoterm: data.incoterm || "",
                        purchase_taxes_and_charges_template: data.purchase_taxes_and_charges_template || "",
                        total_taxes_and_charges: data.total_taxes_and_charges || 0,
                        taxes_and_charges_added: data.taxes_and_charges_added || 0,
                        taxes_and_charges_deducted: data.taxes_and_charges_deducted || 0,
                        grand_total: data.grand_total || 0,
                        disable_rounded_total: data.disable_rounded_total !== false,
                        apply_additional_discount_on: data.apply_additional_discount_on || "Grand Total",
                        additional_discount_percentage: data.additional_discount_percentage || "",
                        additional_discount_amount: data.additional_discount_amount || "",
                        advance_paid: data.advance_paid || 0,
                        payment_terms: data.payment_terms || "",
                        tc_name: data.tc_name || "",
                        permit_number: data.permit_number || "",
                        reverse_charge_applicable_vat1: data.reverse_charge_applicable_vat1 || data.reverse_charge_applicable || "N",
                        recoverable_standard_rated_expenses: data.recoverable_standard_rated_expenses || "0.00",
                        reverse_charge_applicable_vat2: data.reverse_charge_applicable_vat2 || "N",
                        print_heading: data.print_heading || "",
                        print_language: data.print_language || "",
                        transporter_name: data.transporter_name || "",
                        vehicle_date: data.vehicle_date || "",
                        vehicle_number: data.vehicle_number || "",
                        instructions: data.instructions || "",
                        remarks: data.remarks || "",
                        from_date: data.from_date || "",
                        to_date: data.to_date || "",
                        is_internal_supplier: Boolean(data.is_internal_supplier),
                        status: data.status || "Draft",
                        exchange_rate: data.exchange_rate || 1,
                        base_currency: data.base_currency || "",
                        base_amount: data.base_amount || "0.00",
                        custom_fields: data.custom_fields || {}
                    });

                    if (data.tc_details) {
                        setTcDetails(data.tc_details);
                    }
                    if (data.items && data.items.length > 0) {
                        setItems(data.items.map(item => ({ ...item, id: item.id || Date.now() + Math.random() })));
                    }
                    if (data.taxes && data.taxes.length > 0) {
                        setTaxes(data.taxes.map(tax => ({ ...tax, id: tax.id || Date.now() + Math.random() })));
                    }
                    if (data.consumed_items && data.consumed_items.length > 0) {
                        setConsumedItems(data.consumed_items.map(ci => ({
                            ...ci,
                            id: ci.id || Date.now() + Math.random(),
                            main_item_code: ci.main_item_code || ci.item_code || "",
                            raw_material_code: ci.raw_material_code || ci.raw_material_item_code || "",
                            raw_material_name: ci.raw_material_name || ci.raw_material_item_code || "",
                            required_qty: ci.required_qty ?? ci.available_qty ?? 0,
                            consumed_qty: ci.consumed_qty ?? ci.qty_to_be_consumed ?? 0,
                            rate: ci.rate ?? 0,
                            amount: ci.amount ?? 0
                        })));
                    }
                    if (data.payment_schedule && data.payment_schedule.length > 0) {
                        setPaymentSchedule(data.payment_schedule.map(ps => ({ ...ps, id: ps.id || Date.now() + Math.random() })));
                    }
                    if (data.addresses && data.addresses.length > 0) {
                        setAddresses(data.addresses.map(a => ({
                            ...a,
                            address_id: a.id || a.address_id,
                            address_title: a.address_title || '',
                            address_type: a.address_type || 'Office',
                            address_line1: a.address_line1 || a.street || a.building_name || '',
                            address_line2: a.address_line2 || a.area || '',
                            is_primary_address: Boolean(a.is_primary_address),
                            is_shipping_address: Boolean(a.is_shipping_address)
                        })));
                    }
                    if (data.assigned_to) {
                        setAssignedTo(data.assigned_to);
                    }
                    if (data.tags) {
                        setTags(data.tags.split(",").map(t => t.trim()).filter(Boolean));
                    }
                    prMetaRef.current = {
                        series: data.series || "",
                        purchase_order: data.purchase_order || "",
                        supplier: data.supplier || ""
                    };
                    fetchConnections(data);
                }
            } catch (err) {
                console.error("Error fetching purchase receipt:", err);
            }
        };
        fetchPR();
    }, [id]);

    const fetchConnections = async (prOverride = null) => {
        if (!id || id === "new") return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Authorization": `Bearer ${token}` };
            const prIdStr = String(id);
            const prSeries = prOverride?.series ?? form.series ?? prMetaRef.current.series ?? "";
            const prPO = prOverride?.purchase_order ?? form.purchase_order ?? prMetaRef.current.purchase_order ?? "";

            const [invRes, recRes] = await Promise.all([
                fetch(`${API_BASE_URL}/purchase-invoices/`, { headers }).catch(() => null),
                fetch(`${API_BASE_URL}/purchase-receipts`, { headers }).catch(() => null)
            ]);

            if (invRes && invRes.ok) {
                const invData = await invRes.json();
                const allInvoices = Array.isArray(invData) ? invData : (invData.data || invData.items || []);
                allKnownInvoiceIdsRef.current = allInvoices.map(inv => String(inv.id));

                try { sessionStorage.removeItem("pr_pending_invoice_link"); } catch (e) { }

                const prKeys = Array.from(new Set([
                    prIdStr,
                    prOverride?.id ? String(prOverride.id) : "",
                    form.id ? String(form.id) : "",
                    prSeries ? String(prSeries) : ""
                ].filter(Boolean)));
                let storedInvIds = [];
                prKeys.forEach(k => {
                    try {
                        const parsed = JSON.parse(localStorage.getItem(`pr_linked_invoices_${k}`) || "[]");
                        if (Array.isArray(parsed)) {
                            parsed.forEach(invId => storedInvIds.push(String(invId)));
                        }
                    } catch (e) { }
                });

                const storedInvSet = new Set(storedInvIds);
                const isDebitNote = (inv) => Boolean(inv.is_return || (inv.grand_total !== undefined && Number(inv.grand_total) < 0));
                const invoiceMap = new Map();
                allInvoices.forEach(inv => {
                    if (isDebitNote(inv)) return;
                    if (inv.status !== "Submitted" && inv.doc_status !== "Submitted") return;
                    const matchesStored = storedInvSet.has(String(inv.id));
                    const matchesPR = Boolean(inv.purchase_receipt && (String(inv.purchase_receipt) === prIdStr || (prSeries && String(inv.purchase_receipt) === prSeries)));
                    if (matchesStored || matchesPR) {
                        invoiceMap.set(String(inv.id), inv);
                    }
                });
                const matchedInvoices = Array.from(invoiceMap.values()).sort((a, b) => Number(b.id) - Number(a.id));
                setLinkedPurchaseInvoices(matchedInvoices);
                setPurchaseInvoiceCount(matchedInvoices.length);
            }

            if (recRes && recRes.ok) {
                const recData = await recRes.json();
                const allReceipts = Array.isArray(recData) ? recData : (recData.data || recData.items || []);
                allKnownReceiptIdsRef.current = allReceipts.map(r => String(r.id));

                try { sessionStorage.removeItem("pr_pending_return_link"); } catch (e) { }

                const retStorageKey = `pr_linked_returns_${prIdStr}`;
                let storedRetIds = [];
                try {
                    storedRetIds = JSON.parse(localStorage.getItem(retStorageKey) || "[]").map(String);
                } catch (e) {
                    storedRetIds = [];
                }

                const isReturnRecord = (r) => Boolean(r.is_return || (r.grand_total !== undefined && Number(r.grand_total) < 0) || (r.total_quantity !== undefined && Number(r.total_quantity) < 0));

                const storedRetSet = new Set(storedRetIds);
                const returnMap = new Map();
                allReceipts.forEach(ret => {
                    if (String(ret.id) === prIdStr || !isReturnRecord(ret)) return;
                    if (ret.status !== "Submitted" && ret.doc_status !== "Submitted") return;
                    const matchesStored = storedRetSet.has(String(ret.id));
                    const matchesReturnAgainst = Boolean(ret.return_against && (String(ret.return_against) === prIdStr || (prSeries && String(ret.return_against) === prSeries)));
                    if (matchesStored || matchesReturnAgainst) {
                        returnMap.set(String(ret.id), ret);
                    }
                });
                const matchedReturns = Array.from(returnMap.values()).sort((a, b) => Number(b.id) - Number(a.id));
                setLinkedPurchaseReturns(matchedReturns);
                setPurchaseReturnCount(matchedReturns.length);
            }
        } catch (err) {
            console.error("Error fetching purchase receipt connections:", err);
        }
    };

    useEffect(() => {
        if (activeTab === "More Info") {
            fetchConnections();
        }
    }, [activeTab]);

    useEffect(() => {
        const handleRefreshOnReturn = () => {
            if (document.visibilityState === undefined || document.visibilityState === "visible") {
                fetchConnections();
            }
        };
        window.addEventListener("focus", handleRefreshOnReturn);
        window.addEventListener("pageshow", handleRefreshOnReturn);
        document.addEventListener("visibilitychange", handleRefreshOnReturn);
        return () => {
            window.removeEventListener("focus", handleRefreshOnReturn);
            window.removeEventListener("pageshow", handleRefreshOnReturn);
            document.removeEventListener("visibilitychange", handleRefreshOnReturn);
        };
    }, [id]);

    const handleCreatePurchaseInvoice = () => {
        navigate(`/purchase-invoices/new?purchase_receipt_id=${encodeURIComponent(form.series || id || '')}`, {
            state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseReceipt: true, purchase_receipt: form.series || id || '', original_receipt_id: id } }
        });
    };

    const handleCreatePurchaseReturn = () => {
        navigate('/purchase-receipts/new', {
            state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseReceipt: true, is_return: true, original_receipt_id: id, return_against: form.series || String(id || '') } }
        });
    };

    // Table Row Operations: Items
    const handleItemChange = (index, field, value, extraOpt = null) => {
        setIsDirty(true);
        setItems(prev => {
            const next = [...prev];
            const row = { ...next[index], [field]: value };

            if (field === "item_code" && extraOpt) {
                row.item_name = extraOpt.item_name || extraOpt.label || row.item_code;
                row.description = extraOpt.description || extraOpt.item_name || "";
                row.uom = extraOpt.stock_uom_id || extraOpt.uom || row.uom || "Nos";
                if (extraOpt.standard_rate || extraOpt.rate || extraOpt.selling_price) {
                    row.rate = Number(extraOpt.standard_rate || extraOpt.rate || extraOpt.selling_price || 0);
                }
            }

            if (field === "qty" || field === "rate" || field === "item_code") {
                const q = Number(row.qty || 0);
                const r = Number(row.rate || 0);
                row.amount = q * r;
            }

            next[index] = row;
            return next;
        });
    };

    const addItemRow = () => {
        setIsDirty(true);
        setItems(prev => [
            ...prev,
            { id: Date.now() + Math.random(), item_code: "", item_name: "", description: "", qty: 1, received_qty: 1, uom: "Nos", rate: 0, amount: 0 }
        ]);
    };

    const removeItemRow = (index) => {
        setIsDirty(true);
        setItems(prev => prev.filter((_, i) => i !== index));
        setSelectedItemRows(prev => prev.filter(i => i !== index).map(i => (i > index ? i - 1 : i)));
    };

    // Table Row Operations: Taxes
    const handleTaxChange = (index, field, value) => {
        setIsDirty(true);
        setTaxes(prev => {
            const next = [...prev];
            const row = { ...next[index], [field]: value };

            if (field === "tax_rate") {
                const rate = Number(value || 0);
                const subtotal = Number(form.total || 0);
                row.amount = (subtotal * rate) / 100;
                row.total = subtotal + row.amount;
            } else if (field === "amount") {
                const subtotal = Number(form.total || 0);
                row.total = subtotal + Number(value || 0);
            }

            next[index] = row;
            return next;
        });
    };

    const addTaxRow = () => {
        setIsDirty(true);
        setTaxes(prev => [
            ...prev,
            { id: Date.now() + Math.random(), type: "On Net Total", account_head: "", tax_rate: 0, amount: 0, total: 0 }
        ]);
    };

    const removeTaxRow = (index) => {
        setIsDirty(true);
        setTaxes(prev => prev.filter((_, i) => i !== index));
        setSelectedTaxRows(prev => prev.filter(i => i !== index).map(i => (i > index ? i - 1 : i)));
    };

    // Table Row Operations: Consumed Items
    const handleConsumedItemChange = (index, field, value, extraOpt = null) => {
        setIsDirty(true);
        setConsumedItems(prev => {
            const next = [...prev];
            const row = { ...next[index], [field]: value };
            if (field === "raw_material_code" && extraOpt) {
                row.raw_material_name = extraOpt.item_name || extraOpt.label || "";
                row.uom = extraOpt.stock_uom_id || extraOpt.uom || row.uom || "Nos";
            }
            if (field === "consumed_qty" || field === "rate") {
                row.amount = (Number(row.consumed_qty || 0)) * (Number(row.rate || 0));
            }
            next[index] = row;
            return next;
        });
    };

    const addConsumedRow = () => {
        setIsDirty(true);
        setConsumedItems(prev => [
            ...prev,
            { id: Date.now() + Math.random(), main_item_code: "", raw_material_code: "", raw_material_name: "", required_qty: 1, consumed_qty: 1, uom: "Nos", rate: 0, amount: 0 }
        ]);
    };

    const removeConsumedRow = (index) => {
        setIsDirty(true);
        setConsumedItems(prev => prev.filter((_, i) => i !== index));
        setSelectedConsumedRows(prev => prev.filter(i => i !== index).map(i => (i > index ? i - 1 : i)));
    };

    // Table Row Operations: Payment Schedule
    const handlePaymentRowChange = (index, field, value) => {
        setIsDirty(true);
        setPaymentSchedule(prev => {
            const next = [...prev];
            const row = { ...next[index], [field]: value };
            if (field === "invoice_portion") {
                const portion = Number(value || 0);
                const netTotal = form.grand_total || form.total || 0;
                row.payment_amount = (netTotal * portion) / 100;
            }
            next[index] = row;
            return next;
        });
    };

    const addPaymentRow = () => {
        setIsDirty(true);
        setPaymentSchedule(prev => [
            ...prev,
            { id: Date.now() + Math.random(), payment_term: "", description: "", due_date: "", invoice_portion: 100, payment_amount: form.grand_total || 0 }
        ]);
    };

    const removePaymentRow = (index) => {
        setIsDirty(true);
        setPaymentSchedule(prev => prev.filter((_, i) => i !== index));
        setSelectedPaymentRows(prev => prev.filter(i => i !== index).map(i => (i > index ? i - 1 : i)));
    };

    // Document Handlers: Save, Submit, Cancel, Amend
    const handleAmendDocument = async () => {
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/purchase-receipts/${id}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                setForm(prev => ({
                    ...prev,
                    status: "Draft",
                    amended_from: prev.amended_from || String(id)
                }));
                setIsDirty(true);
                setSidebarRefresh(prev => prev + 1);
                alert("Purchase Receipt amended successfully. Status reverted to Draft.");
            } else {
                const errorData = await res.json();
                alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Error amending document.");
        }
    };

    const [isScanningBarcode, setIsScanningBarcode] = useState(false);
    const handleBarcodeScan = async (e) => {
        if (e && e.key && e.key !== "Enter") return;
        if (e && e.preventDefault) e.preventDefault();
        const code = form.scan_barcode;
        if (!code || !code.trim() || isScanningBarcode || isReadOnly) return;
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

    const handleSave = async (newStatus = null) => {
        const statusBeingSaved = (typeof newStatus === "string" && newStatus) ? newStatus : (form?.status || "Draft");
        if (statusBeingSaved === "Submitted") {
            const confirmSubmit = window.confirm("Are you sure want to submit this Purchase Receipt?");
            if (!confirmSubmit) return;
        }
        if (statusBeingSaved === "Cancelled") {
            const confirmCancel = window.confirm("Are you sure want to cancel this Purchase Receipt?");
            if (!confirmCancel) return;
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
                status: statusBeingSaved,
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
                assigned_to: assignedTo || null,
                tags: tags.length > 0 ? tags.join(", ") : null,
                items: (validItems.length > 0 ? validItems : items).map(({ id: _id, purchase_receipt_id: _prid, ...i }) => ({
                    ...i,
                    qty: Number(i.qty) || 0,
                    rate: Number(i.rate) || 0,
                    amount: Number(i.amount) || 0
                })),
                taxes: taxes.map(({ id: _id, purchase_receipt_id: _prid, ...t }) => ({
                    ...t,
                    tax_rate: Number(t.tax_rate) || 0,
                    amount: Number(t.amount) || 0,
                    total: Number(t.total) || 0
                })),
                consumed_items: consumedItems.map(({ id: _id, purchase_receipt_id: _prid, ...ci }) => ({
                    ...ci,
                    required_qty: Number(ci.required_qty) || 0,
                    consumed_qty: Number(ci.consumed_qty) || 0,
                    rate: Number(ci.rate) || 0,
                    amount: Number(ci.amount) || 0
                })),
                payment_schedule: payment_schedule.map(({ id: _id, purchase_receipt_id: _prid, ...ps }) => ({
                    payment_term: ps.payment_term ? String(ps.payment_term) : "",
                    description: ps.description || null,
                    due_date: ps.due_date || null,
                    invoice_portion: Number(ps.invoice_portion) || 0,
                    payment_amount: Number(ps.payment_amount) || 0
                })),
                addresses: addresses,
                custom_fields: { ...(form.custom_fields || {}) }
            };

            const res = await fetch(`${API_BASE_URL}/purchase-receipts/${id}`, {
                method: "PUT",
                headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                let msg = "Purchase Receipt saved successfully!";
                if (statusBeingSaved === "Submitted") msg = "Purchase Receipt submitted successfully!";
                if (statusBeingSaved === "Cancelled") msg = "Purchase Receipt cancelled successfully!";
                if (statusBeingSaved === "Draft" && form.status !== "Draft") msg = "Purchase Receipt amended successfully!";
                alert(msg);
                clearPrDetailDraft();
                setIsDirty(false);
                setForm(prev => ({ ...prev, status: statusBeingSaved }));
                setSidebarRefresh(prev => prev + 1);
            } else {
                const errData = await res.json();
                const errMsg = typeof errData.detail === 'string'
                    ? errData.detail
                    : Array.isArray(errData.detail)
                        ? errData.detail.map(e => `${e.loc?.join('.')} - ${e.msg}`).join('\n')
                        : JSON.stringify(errData.detail);
                alert(`Failed to update: ${errMsg || "Unknown error"}`);
            }
        } catch (err) {
            console.error("Error updating purchase receipt:", err);
            alert("Error updating purchase receipt");
        }
    };

    const BASE_TABS = React.useMemo(() => ["Details", "Address & Contact", "Terms", "More Info"], []);
    const tabs = React.useMemo(() => {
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
                const resolved = dynamic.map((s) => s.label || s.title || s.id || s.key).filter(Boolean);
                if (resolved.length > 0) return resolved;
            }
        }
        return BASE_TABS;
    }, [purchaseReceiptCustom, BASE_TABS]);

    useEffect(() => {
        if (tabs.length > 0 && !tabs.includes(activeTab)) {
            setActiveTab(tabs[0]);
        }
    }, [tabs, activeTab]);

    return (
        <>
            <style>{css}</style>
            <div className="pl-form-shell">
                {/* Header */}
                <header className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => {
                                clearPrDetailDraft();
                                navigate("/purchase-receipts");
                            }}
                            title="Back to Purchase Receipts"
                        >
                            <span className="green-box back-arrow-box">
                                <svg className="back-arrow-icon" viewBox="0 0 24 24">
                                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                                </svg>
                            </span>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-title-row pl-title-row">
                            <h1 className="clp-title pl-title">
                                {getDoctypeAlias("Purchase Receipt")}{" "}
                                <span className="clp-lead-subtitle" style={{ fontSize: "12px", fontWeight: 400, color: "var(--pl-muted, #64748b)" }}>
                                    · {form.series || `PR-${id}`}
                                </span>
                            </h1>
                            <div
                                className={`clp-status-pill pl-status-pill ${form.status === "Submitted"
                                    ? "status-submitted"
                                    : form.status === "Cancelled"
                                        ? "status-cancelled"
                                        : "status-draft"
                                    }`}
                                style={{ borderRadius: "6px" }}
                            >
                                <div className="clp-status-dot pl-status-dot" />
                                {form.status || "Draft"}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {form.status !== "Submitted" && form.status !== "Cancelled" && (
                            isDirty ? (
                                <PermissionGuard doctype="Purchase Receipt" action="write">
                                    <button
                                        type="button"
                                        className="primary-btn-3d clp-save-btn-compact"
                                        onClick={() => handleSave()}
                                        title="Save Purchase Receipt"
                                    >
                                        <div className="button-outer">
                                            <div className="button-inner">
                                                <span>
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="20 6 9 17 4 12" />
                                                    </svg>
                                                    <span>Save</span>
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                </PermissionGuard>
                            ) : (
                                <PermissionGuard doctype="Purchase Receipt" action="submit">
                                    <button
                                        type="button"
                                        className="clp-btn-action clp-btn-submit"
                                        onClick={() => handleSave("Submitted")}
                                        title="Submit Purchase Receipt"
                                    >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }} strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>
                                        <span>Submit</span>
                                    </button>
                                </PermissionGuard>
                            )
                        )}

                        {form.status === "Submitted" && (
                            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                <div style={{ position: "relative" }}>
                                    <button
                                        type="button"
                                        className="clp-btn-action"
                                        style={{
                                            background: "var(--pl-btn-secondary-bg, #ffffff)",
                                            color: "var(--pl-text, #0f172a)",
                                            border: "1px solid var(--pl-btn-secondary-border, #e2e8f0)",
                                        }}
                                        onClick={() => setIsCreateDropdownOpen(!isCreateDropdownOpen)}
                                        onBlur={() => setTimeout(() => setIsCreateDropdownOpen(false), 200)}
                                    >
                                        + Create
                                        <ChevronDown size={14} />
                                    </button>
                                    {isCreateDropdownOpen && (
                                        <div
                                            className="status-dropdown-menu"
                                            style={{
                                                position: "absolute",
                                                top: "calc(100% + 4px)",
                                                right: 0,
                                                minWidth: "160px",
                                                zIndex: 999
                                            }}
                                        >
                                            <div
                                                className="status-dropdown-option"
                                                onMouseDown={handleCreatePurchaseInvoice}
                                            >
                                                Purchase Invoice
                                            </div>
                                            <div
                                                className="status-dropdown-option"
                                                onMouseDown={handleCreatePurchaseReturn}
                                            >
                                                Purchase Return
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <PermissionGuard doctype="Purchase Receipt" action="cancel">
                                    <button
                                        type="button"
                                        className="clp-btn-action clp-btn-cancel"
                                        onClick={() => handleSave("Cancelled")}
                                    >
                                        Cancel
                                    </button>
                                </PermissionGuard>
                            </div>
                        )}

                        {form.status === "Cancelled" && (
                            <PermissionGuard doctype="Purchase Receipt" action="amend">
                                <button
                                    type="button"
                                    className="clp-btn-action clp-btn-amend"
                                    onClick={handleAmendDocument}
                                >
                                    Amend
                                </button>
                            </PermissionGuard>
                        )}

                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="pl-btn-secondary"
                                style={{ padding: "0 8px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center" }}
                                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                                title="More Actions"
                            >
                                <MoreVertical size={16} />
                            </button>
                            {isMoreMenuOpen && (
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
                                    <button
                                        type="button"
                                        onClick={() => { setIsMoreMenuOpen(false); navigate(`/print/Purchase%20Receipt/${id}`); }}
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
                                        <Printer size={14} color="#64748b" />
                                        Print
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* 5-Card Metric Strip (Sales Order style) */}
                <div className="clp-metric-strip">
                    {/* Card 1: Purchase Receipt ID */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)'
                        }}>
                            <FileText size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'visible', flex: 1 }}>
                            <div className="clp-metric-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span>PURCHASE RECEIPT ID</span>
                                {isReceiptIdCopied && (
                                    <span style={{
                                        background: '#10b981',
                                        color: '#ffffff',
                                        padding: '1px 6px',
                                        borderRadius: '4px',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        letterSpacing: '0.3px',
                                        textTransform: 'none'
                                    }}>
                                        Copied!
                                    </span>
                                )}
                            </div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span title={form.series || `PR-${id}`} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {form.series || `PR-${id}`}
                                </span>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const copyVal = form.series || `PR-${id}`;
                                        if (copyVal) {
                                            navigator.clipboard.writeText(copyVal);
                                            setIsReceiptIdCopied(true);
                                            setTimeout(() => setIsReceiptIdCopied(false), 2000);
                                        }
                                    }}
                                    title="Copy Purchase Receipt ID"
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: isReceiptIdCopied ? '#10b981' : 'var(--pl-muted, #64748b)',
                                        padding: '2px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderRadius: '4px',
                                        flexShrink: 0,
                                        transition: 'all 0.15s'
                                    }}
                                >
                                    {isReceiptIdCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Grand Total */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)'
                        }}>
                            <DollarSign size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">GRAND TOTAL</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {(form.currency || currentCurrency || 'INR')} {(parseFloat(form.grand_total) || 0).toFixed(2)}
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Posting Date */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)'
                        }}>
                            <Calendar size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">POSTING DATE</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {form.date || 'Not Set'}
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Supplier */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            background: 'rgba(100, 116, 139, 0.12)', color: 'var(--pl-muted, #64748b)'
                        }}>
                            <User size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">SUPPLIER</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {form.supplier || '—'}
                            </div>
                        </div>
                    </div>

                    {/* Card 5: Status & Warehouse */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            background: 'rgba(100, 116, 139, 0.12)', color: 'var(--pl-muted, #64748b)'
                        }}>
                            <TrendingUp size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">STATUS &amp; WAREHOUSE</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {form.status || 'Draft'} · {form.accepted_warehouse || 'Default'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="pl-body">
                    {/* Stepper Tabs Bar */}
                    <div className="clp-stepper-bar">
                        {tabs.map((tab, idx) => (
                            <div
                                key={tab}
                                className={`clp-step-item ${activeTab === tab ? "active" : ""}`}
                                onClick={() => setActiveTab(tab)}
                                role="tab"
                                aria-selected={activeTab === tab}
                            >
                                <div className="clp-step-badge">{String(idx + 1).padStart(2, "0")}</div>
                                <div className="clp-step-info">
                                    <span className="clp-step-title">{tab}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 2-Column Workspace Layout */}
                    <div className="pl-layout">
                        {/* Main Content Area */}
                        <main className="pl-main-column">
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
                                                            Series, posting schedule, supplier, and tax withholding configuration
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
                                                        <ClickToCopy text={form.series} disabled={isReadOnly}>
                                                            {id && form.series && !(Array.isArray(seriesOptions) ? seriesOptions : []).includes(form.series) ? (
                                                                <input
                                                                    className="pl-input clp-input"
                                                                    type="text"
                                                                    value={form.series}
                                                                    readOnly
                                                                />
                                                            ) : (
                                                                <select
                                                                    className="pl-select clp-select"
                                                                    value={form.series || ""}
                                                                    onChange={e => handleChange("series", e.target.value)}
                                                                    disabled={isReadOnly}
                                                                >
                                                                    {(Array.isArray(seriesOptions) ? seriesOptions : []).map((opt, i) => (
                                                                        <option key={i} value={opt}>{opt}</option>
                                                                    ))}
                                                                </select>
                                                            )}
                                                        </ClickToCopy>
                                                    </CustomFormField>

                                                    <CustomFormField fieldname="posting_date" section="general_details" customization={purchaseReceiptCustom} label={"Date"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">
                                                            {purchaseReceiptCustom?.getFieldLabel?.("posting_date", "Date") || "Date"}
                                                            {purchaseReceiptCustom?.isFieldRequired?.("posting_date", true) && <span className="req clp-required-star">*</span>}
                                                        </label>
                                                        <ClickToCopy text={form.date} disabled={isReadOnly}>
                                                            <input
                                                                type="date"
                                                                className="pl-input clp-input"
                                                                value={form.date}
                                                                onChange={(e) => handleChange("date", e.target.value)}
                                                                readOnly={!form.edit_posting_date_and_time || isReadOnly}
                                                                disabled={isReadOnly}
                                                                onClick={(e) => { if (form.edit_posting_date_and_time && !isReadOnly && e.target.showPicker) e.target.showPicker(); }}
                                                            />
                                                        </ClickToCopy>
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
                                                            value={form.posting_time || ""}
                                                            onChange={(e) => handleChange("posting_time", e.target.value)}
                                                            readOnly={!form.edit_posting_date_and_time || isReadOnly}
                                                            disabled={isReadOnly}
                                                            onClick={(e) => { if (form.edit_posting_date_and_time && !isReadOnly && e.target.showPicker) e.target.showPicker(); }}
                                                        />
                                                    </CustomFormField>

                                                    <CustomFormField fieldname="supplier" section="general_details" customization={purchaseReceiptCustom} label={"Supplier"} required={true} showLabel={false} className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">
                                                            {purchaseReceiptCustom?.getFieldLabel?.("supplier", "Supplier") || "Supplier"}
                                                            {purchaseReceiptCustom?.isFieldRequired?.("supplier", true) && <span className="req clp-required-star">*</span>}
                                                        </label>
                                                        <ClickToCopy text={form.supplier} disabled={isReadOnly}>
                                                            <SearchableSelect
                                                                className="pl-input"
                                                                options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                                value={form.supplier}
                                                                onChange={(val) => handleChange("supplier", val)}
                                                                placeholder="Select a supplier..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => setShowSupplierModal(true)}
                                                                createNewText="+ Create a new Supplier"
                                                            />
                                                        </ClickToCopy>
                                                    </CustomFormField>

                                                    {!isReadOnly && (
                                                        <CustomFormField fieldname="edit_posting_date_and_time" section="general_details" customization={purchaseReceiptCustom} label={"Edit Posting Date and Time"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                            <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={form.edit_posting_date_and_time || false}
                                                                    onChange={(e) => handleChange("edit_posting_date_and_time", e.target.checked)}
                                                                />
                                                                <span>{purchaseReceiptCustom?.getFieldLabel?.("edit_posting_date_and_time", "Edit Posting Date and Time") || "Edit Posting Date and Time"}</span>
                                                            </label>
                                                        </CustomFormField>
                                                    )}

                                                    <CustomFormField fieldname="apply_tax_withholding_amount" section="general_details" customization={purchaseReceiptCustom} label={"Apply Tax Withholding Amount"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                        <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={form.apply_tax_withholding_amount}
                                                                onChange={(e) => handleChange("apply_tax_withholding_amount", e.target.checked)}
                                                                disabled={isReadOnly}
                                                            />
                                                            <span>{purchaseReceiptCustom?.getFieldLabel?.("apply_tax_withholding_amount", "Apply Tax Withholding Amount") || "Apply Tax Withholding Amount"}</span>
                                                        </label>
                                                    </CustomFormField>

                                                    <CustomFormField fieldname="is_subcontracted" section="general_details" customization={purchaseReceiptCustom} label={"Is Subcontracted"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                        <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={form.is_subcontracted}
                                                                onChange={(e) => handleChange("is_subcontracted", e.target.checked)}
                                                                disabled={isReadOnly}
                                                            />
                                                            <span>{purchaseReceiptCustom?.getFieldLabel?.("is_subcontracted", "Is Subcontracted") || "Is Subcontracted"}</span>
                                                        </label>
                                                    </CustomFormField>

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
                                                            isReadOnly={isReadOnly}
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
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
                                                            isReadOnly={isReadOnly}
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
                                                                    disabled={isReadOnly}
                                                                />
                                                                <div style={{ fontSize: '11px', color: 'var(--pl-text-muted)', marginTop: '2px' }}>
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
                                                                    disabled={isReadOnly}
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
                                                                navigate("/price-lists/new", { state: { returnUrl: location.pathname, returnTo: location.pathname, preservedForm: form } });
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
                                                    {stockSettings?.show_barcode_field !== false && (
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
                                                                    disabled={isReadOnly || isScanningBarcode}
                                                                    style={{ paddingRight: "32px" }}
                                                                />
                                                                <Barcode
                                                                    onClick={handleBarcodeScan}
                                                                    style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, color: isScanningBarcode ? "#10b981" : "#94a3b8", cursor: isReadOnly ? "not-allowed" : "pointer" }}
                                                                    title="Scan barcode"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    )}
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
                                                                sessionStorage.setItem('warehouseCreationTarget', 'accepted_warehouse');
                                                                navigate("/warehouses/new", { state: { returnUrl: location.pathname, returnTo: location.pathname, preservedForm: form } });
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
                                                                sessionStorage.setItem('warehouseCreationTarget', 'rejected_warehouse');
                                                                navigate("/warehouses/new", { state: { returnUrl: location.pathname, returnTo: location.pathname, preservedForm: form } });
                                                            }}
                                                            createNewText="+ Create a new Warehouse"
                                                        />
                                                    </CustomFormField>
                                                </div>

                                                <div className="pl-section-divider" />

                                                <div className="pl-table-wrapper">
                                                    <table className="pl-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: "36px", textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={items.length > 0 && selectedItemRows.length === items.length}
                                                                        onChange={(e) => setSelectedItemRows(e.target.checked ? items.map((_, i) => i) : [])}
                                                                        disabled={isReadOnly}
                                                                    />
                                                                </th>
                                                                <th style={{ width: "40px" }}>No.</th>
                                                                <th style={{ minWidth: "160px" }}>Item Code <span className="req">*</span></th>
                                                                <th style={{ minWidth: "140px" }}>Item Name</th>
                                                                <th style={{ width: "90px" }}>Accepted Qty <span className="req">*</span></th>
                                                                <th style={{ width: "80px" }}>UOM</th>
                                                                <th style={{ width: "100px" }}>Rate</th>
                                                                <th style={{ width: "110px" }}>Amount</th>
                                                                <th style={{ width: "40px", textAlign: "center" }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                    </svg>
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {items.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan={9} className="pl-empty-table">
                                                                        No items added yet. Click &quot;+ Add Row&quot; below.
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                items.map((row, index) => (
                                                                    <tr key={row.id || index}>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedItemRows.includes(index)}
                                                                                onChange={(e) => {
                                                                                    if (e.target.checked) setSelectedItemRows(prev => [...prev, index]);
                                                                                    else setSelectedItemRows(prev => prev.filter(i => i !== index));
                                                                                }}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td style={{ color: "var(--pl-text-muted)", fontSize: "11px" }}>{index + 1}</td>
                                                                        <td>
                                                                            <TableDropdownSelect
                                                                                value={row.item_code}
                                                                                onChange={(val, opt) => handleItemChange(index, "item_code", val, opt)}
                                                                                options={availableItems.map(it => ({
                                                                                    value: it.item_code || it.name || it.id,
                                                                                    label: it.item_code || it.name,
                                                                                    sublabel: it.item_name || it.description,
                                                                                    ...it
                                                                                }))}
                                                                                placeholder="Select Item..."
                                                                                readOnly={isReadOnly}
                                                                                onCreateNew={() => {
                                                                                    savePrDetailDraftForSubpage();
                                                                                    sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
                                                                                    sessionStorage.setItem('itemTableRowIndex', index);
                                                                                    navigate("/create-item");
                                                                                }}
                                                                                createNewText="+ Create New Item"
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="pl-table-input"
                                                                                placeholder="Item Name"
                                                                                value={row.item_name || ""}
                                                                                onChange={(e) => handleItemChange(index, "item_name", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                step="any"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right" }}
                                                                                placeholder="1"
                                                                                value={row.qty ?? ""}
                                                                                onFocus={() => { if (row.qty === 0 || row.qty === "0" || row.qty === "0.00") handleItemChange(index, "qty", ""); }}
                                                                                onBlur={() => { if (row.qty === "" || row.qty === null || row.qty === undefined) handleItemChange(index, "qty", 0); }}
                                                                                onChange={(e) => handleItemChange(index, "qty", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="pl-table-input"
                                                                                placeholder="Nos"
                                                                                value={row.uom || ""}
                                                                                onChange={(e) => handleItemChange(index, "uom", e.target.value)}
                                                                                disabled={isReadOnly}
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
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right", background: "var(--pl-bg)" }}
                                                                                readOnly
                                                                                value={Number(row.amount || 0).toFixed(2)}
                                                                            />
                                                                        </td>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            {!isReadOnly && (
                                                                                <button
                                                                                    type="button"
                                                                                    className="pl-row-action-btn"
                                                                                    onClick={() => removeItemRow(index)}
                                                                                    title="Delete row"
                                                                                >
                                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                                    </svg>
                                                                                </button>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                {!isReadOnly && (
                                                    <div className="pl-table-footer">
                                                        <button
                                                            type="button"
                                                            className="pl-btn-secondary"
                                                            onClick={addItemRow}
                                                        >
                                                            + Add Row
                                                        </button>
                                                    </div>
                                                )}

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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
                                                                navigate("/shipping-rules/new", {
                                                                    state: {
                                                                        returnUrl: location.pathname,
                                                                        returnTo: location.pathname,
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
                                                                navigate("/incoterms/new", {
                                                                    state: {
                                                                        returnUrl: location.pathname,
                                                                        returnTo: location.pathname,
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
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

                                                <div className="pl-table-wrapper">
                                                    <table className="pl-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: "36px", textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={taxes.length > 0 && selectedTaxRows.length === taxes.length}
                                                                        onChange={(e) => setSelectedTaxRows(e.target.checked ? taxes.map((_, i) => i) : [])}
                                                                        disabled={isReadOnly}
                                                                    />
                                                                </th>
                                                                <th style={{ width: "40px" }}>No.</th>
                                                                <th style={{ width: "160px" }}>Type</th>
                                                                <th style={{ minWidth: "160px" }}>Account Head <span className="req">*</span></th>
                                                                <th style={{ width: "90px" }}>Tax Rate (%)</th>
                                                                <th style={{ width: "110px" }}>Amount</th>
                                                                <th style={{ width: "110px" }}>Total</th>
                                                                <th style={{ width: "40px", textAlign: "center" }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                    </svg>
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {taxes.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan={8} className="pl-empty-table">
                                                                        No taxes added. Click &quot;+ Add Row&quot; below.
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                taxes.map((row, index) => (
                                                                    <tr key={row.id || index}>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedTaxRows.includes(index)}
                                                                                onChange={(e) => {
                                                                                    if (e.target.checked) setSelectedTaxRows(prev => [...prev, index]);
                                                                                    else setSelectedTaxRows(prev => prev.filter(i => i !== index));
                                                                                }}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td style={{ color: "var(--pl-text-muted)", fontSize: "11px" }}>{index + 1}</td>
                                                                        <td>
                                                                            <select
                                                                                className="pl-table-input"
                                                                                value={row.type || "On Net Total"}
                                                                                onChange={(e) => handleTaxChange(index, "type", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            >
                                                                                <option value="Actual">Actual</option>
                                                                                <option value="On Net Total">On Net Total</option>
                                                                                <option value="On Previous Row Amount">On Previous Row Amount</option>
                                                                                <option value="On Previous Row Total">On Previous Row Total</option>
                                                                                <option value="On Item Quantity">On Item Quantity</option>
                                                                            </select>
                                                                        </td>
                                                                        <td>
                                                                            <TableDropdownSelect
                                                                                value={row.account_head}
                                                                                onChange={(val) => handleTaxChange(index, "account_head", val)}
                                                                                options={accounts.map(a => ({
                                                                                    value: a.account_name || a.name || a.id,
                                                                                    label: a.account_name || a.name
                                                                                }))}
                                                                                placeholder="Select Account Head..."
                                                                                readOnly={isReadOnly}
                                                                                onCreateNew={() => {
                                                                                    savePrDetailDraftForSubpage();
                                                                                    sessionStorage.setItem('newlyCreatedAccountRowIndex', String(index));
                                                                                    navigate("/accounts/new", {
                                                                                        state: {
                                                                                            returnUrl: location.pathname,
                                                                                            returnTo: location.pathname,
                                                                                            preservedForm: form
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
                                                                                placeholder="0.00"
                                                                                value={row.tax_rate ?? ""}
                                                                                onFocus={() => { if (row.tax_rate === 0 || row.tax_rate === "0" || row.tax_rate === "0.00") handleTaxChange(index, "tax_rate", ""); }}
                                                                                onBlur={() => { if (row.tax_rate === "" || row.tax_rate === null || row.tax_rate === undefined) handleTaxChange(index, "tax_rate", 0); }}
                                                                                onChange={(e) => handleTaxChange(index, "tax_rate", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                step="0.01"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right" }}
                                                                                placeholder="0.00"
                                                                                value={row.type !== "Actual" ? Number(row.amount || 0).toFixed(2) : (row.amount ?? "")}
                                                                                onFocus={() => { if (row.amount === 0 || row.amount === "0" || row.amount === "0.00") handleTaxChange(index, "amount", ""); }}
                                                                                onBlur={() => { handleTaxChange(index, "amount", Number(row.amount || 0).toFixed(2)); }}
                                                                                onChange={(e) => handleTaxChange(index, "amount", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right", background: "var(--pl-bg)" }}
                                                                                readOnly
                                                                                value={Number(row.total || 0).toFixed(2)}
                                                                            />
                                                                        </td>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            {!isReadOnly && (
                                                                                <button
                                                                                    type="button"
                                                                                    className="pl-row-action-btn"
                                                                                    onClick={() => removeTaxRow(index)}
                                                                                    title="Delete row"
                                                                                >
                                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                                    </svg>
                                                                                </button>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                {!isReadOnly && (
                                                    <div className="pl-table-footer">
                                                        <button
                                                            type="button"
                                                            className="pl-btn-secondary"
                                                            onClick={addTaxRow}
                                                        >
                                                            + Add Row
                                                        </button>
                                                    </div>
                                                )}

                                                <div className="pl-grid-3" style={{ marginTop: "18px" }}>
                                                    <CustomFormField fieldname="taxes_and_charges_added" section="taxes_and_charges" customization={purchaseReceiptCustom} label={`Taxes and Charges Added (${currentCurrency})`} required={false} showLabel={false} className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">
                                                            {purchaseReceiptCustom?.getFieldLabel?.("taxes_and_charges_added", `Taxes and Charges Added (${currentCurrency})`) || `Taxes and Charges Added (${currentCurrency})`}
                                                            {purchaseReceiptCustom?.isFieldRequired?.("taxes_and_charges_added", false) && <span className="req clp-required-star">*</span>}
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="pl-input clp-input"
                                                            style={{ textAlign: "right" }}
                                                            value={`${currentCurrency} ${(Number(form.taxes_and_charges_added) || 0).toFixed(2)}`}
                                                            readOnly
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
                                                            style={{ textAlign: "right" }}
                                                            value={`${currentCurrency} ${(Number(form.taxes_and_charges_deducted) || 0).toFixed(2)}`}
                                                            readOnly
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
                                                            style={{ textAlign: "right" }}
                                                            value={`${currentCurrency} ${(Number(form.total_taxes_and_charges) || 0).toFixed(2)}`}
                                                            readOnly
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
                                                            value={`${currentCurrency} ${(Number(form.grand_total) || 0).toFixed(2)}`}
                                                            readOnly
                                                            style={{ fontWeight: 700, fontSize: "14px", color: "#10b981", textAlign: "right" }}
                                                        />
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="disable_rounded_total" section="totals" customization={purchaseReceiptCustom} label={"Disable Rounded Total"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                        <label className="pl-checkbox-label" style={{ marginTop: "6px" }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={form.disable_rounded_total}
                                                                onChange={(e) => handleChange("disable_rounded_total", e.target.checked)}
                                                                disabled={isReadOnly}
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
                                                            isReadOnly={isReadOnly}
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
                                                            disabled={isReadOnly}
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
                                                            disabled={isReadOnly}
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
                                                                        checked={consumedItems.length > 0 && selectedConsumedRows.length === consumedItems.length}
                                                                        onChange={(e) => setSelectedConsumedRows(e.target.checked ? consumedItems.map((_, i) => i) : [])}
                                                                        disabled={isReadOnly}
                                                                    />
                                                                </th>
                                                                <th style={{ width: "40px" }}>No.</th>
                                                                <th style={{ minWidth: "140px" }}>Main Item Code</th>
                                                                <th style={{ minWidth: "150px" }}>Raw Material Code</th>
                                                                <th style={{ minWidth: "140px" }}>Raw Material Name</th>
                                                                <th style={{ width: "90px" }}>Required Qty</th>
                                                                <th style={{ width: "90px" }}>Consumed Qty</th>
                                                                <th style={{ width: "100px" }}>Rate</th>
                                                                <th style={{ width: "110px" }}>Amount</th>
                                                                <th style={{ width: "40px", textAlign: "center" }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                    </svg>
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {consumedItems.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan={10} className="pl-empty-table">
                                                                        No subcontracting / consumed items recorded.
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                consumedItems.map((row, index) => (
                                                                    <tr key={row.id || index}>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedConsumedRows.includes(index)}
                                                                                onChange={(e) => {
                                                                                    if (e.target.checked) setSelectedConsumedRows(prev => [...prev, index]);
                                                                                    else setSelectedConsumedRows(prev => prev.filter(i => i !== index));
                                                                                }}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td style={{ color: "var(--pl-text-muted)", fontSize: "11px" }}>{index + 1}</td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="pl-table-input"
                                                                                placeholder="Main Item"
                                                                                value={row.main_item_code || ""}
                                                                                onChange={(e) => handleConsumedItemChange(index, "main_item_code", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <TableDropdownSelect
                                                                                value={row.raw_material_code}
                                                                                onChange={(val, opt) => handleConsumedItemChange(index, "raw_material_code", val, opt)}
                                                                                options={availableItems.map(it => ({
                                                                                    value: it.item_code || it.name || it.id,
                                                                                    label: it.item_code || it.name,
                                                                                    sublabel: it.item_name || it.description,
                                                                                    ...it
                                                                                }))}
                                                                                placeholder="Raw Material..."
                                                                                readOnly={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="pl-table-input"
                                                                                placeholder="Name"
                                                                                value={row.raw_material_name || ""}
                                                                                onChange={(e) => handleConsumedItemChange(index, "raw_material_name", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                step="any"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right" }}
                                                                                placeholder="0"
                                                                                value={row.required_qty ?? ""}
                                                                                onChange={(e) => handleConsumedItemChange(index, "required_qty", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                step="any"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right" }}
                                                                                placeholder="0"
                                                                                value={row.consumed_qty ?? ""}
                                                                                onChange={(e) => handleConsumedItemChange(index, "consumed_qty", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                step="any"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right" }}
                                                                                placeholder="0.00"
                                                                                value={row.rate ?? ""}
                                                                                onChange={(e) => handleConsumedItemChange(index, "rate", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="pl-table-input"
                                                                                style={{ textAlign: "right", background: "var(--pl-bg)" }}
                                                                                readOnly
                                                                                value={Number(row.amount || 0).toFixed(2)}
                                                                            />
                                                                        </td>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            {!isReadOnly && (
                                                                                <button
                                                                                    type="button"
                                                                                    className="pl-row-action-btn"
                                                                                    onClick={() => removeConsumedRow(index)}
                                                                                    title="Delete row"
                                                                                >
                                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                                    </svg>
                                                                                </button>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                {!isReadOnly && (
                                                    <div className="pl-table-footer">
                                                        <button
                                                            type="button"
                                                            className="pl-btn-secondary"
                                                            onClick={addConsumedRow}
                                                        >
                                                            + Add Row
                                                        </button>
                                                    </div>
                                                )}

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
                                            data-section-label={"Address and Contact Information"}
                                        >
                                            <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {purchaseReceiptCustom?.getSectionLabel?.("address_and_contact", "Address and Contact Information") || "Address and Contact Information"}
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
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => {
                                                                savePrDetailDraftForSubpage();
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

                                                <div className="pl-table-wrapper">
                                                    <table className="pl-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: "36px", textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={payment_schedule.length > 0 && selectedPaymentRows.length === payment_schedule.length}
                                                                        onChange={(e) => setSelectedPaymentRows(e.target.checked ? payment_schedule.map((_, i) => i) : [])}
                                                                        disabled={isReadOnly}
                                                                    />
                                                                </th>
                                                                <th style={{ width: "40px" }}>No.</th>
                                                                <th style={{ minWidth: "160px" }}>Payment Term</th>
                                                                <th style={{ minWidth: "160px" }}>Description</th>
                                                                <th style={{ width: "130px" }}>Due Date</th>
                                                                <th style={{ width: "110px" }}>Invoice Portion (%)</th>
                                                                <th style={{ width: "130px" }}>Payment Amount ({currentCurrency})</th>
                                                                <th style={{ width: "40px", textAlign: "center" }}>
                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                    </svg>
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {payment_schedule.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan={8} className="pl-empty-table">
                                                                        No payment schedule rows. Click &quot;+ Add Row&quot; below.
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                payment_schedule.map((row, index) => (
                                                                    <tr key={row.id || index}>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedPaymentRows.includes(index)}
                                                                                onChange={(e) => {
                                                                                    if (e.target.checked) setSelectedPaymentRows(prev => [...prev, index]);
                                                                                    else setSelectedPaymentRows(prev => prev.filter(i => i !== index));
                                                                                }}
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td style={{ color: "var(--pl-text-muted)", fontSize: "11px" }}>{index + 1}</td>
                                                                        <td>
                                                                            <TableDropdownSelect
                                                                                value={row.payment_term}
                                                                                onChange={(val) => handlePaymentRowChange(index, "payment_term", val)}
                                                                                options={paymentTermsList.map(p => ({
                                                                                    value: p.term_name || p.name || p.id,
                                                                                    label: p.term_name || p.name
                                                                                }))}
                                                                                placeholder="Payment Term..."
                                                                                readOnly={isReadOnly}
                                                                                onCreateNew={() => {
                                                                                    savePrDetailDraftForSubpage();
                                                                                    sessionStorage.setItem('newlyCreatedPaymentTermRowIndex', String(index));
                                                                                    navigate("/create-payment-terms", {
                                                                                        state: {
                                                                                            returnUrl: location.pathname,
                                                                                            returnTo: location.pathname,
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
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="date"
                                                                                className="pl-table-input"
                                                                                value={row.due_date || ""}
                                                                                onChange={(e) => handlePaymentRowChange(index, "due_date", e.target.value)}
                                                                                disabled={isReadOnly}
                                                                                onClick={(e) => { if (!isReadOnly && e.target.showPicker) e.target.showPicker(); }}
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
                                                                                disabled={isReadOnly}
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
                                                                                disabled={isReadOnly}
                                                                            />
                                                                        </td>
                                                                        <td style={{ textAlign: "center" }}>
                                                                            {!isReadOnly && (
                                                                                <button
                                                                                    type="button"
                                                                                    className="pl-row-action-btn"
                                                                                    onClick={() => removePaymentRow(index)}
                                                                                    title="Delete row"
                                                                                >
                                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                                        <polyline points="3 6 5 6 21 6"></polyline>
                                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                                                    </svg>
                                                                                </button>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                {!isReadOnly && (
                                                    <div className="pl-table-footer">
                                                        <button
                                                            type="button"
                                                            className="pl-btn-secondary"
                                                            onClick={addPaymentRow}
                                                        >
                                                            + Add Row
                                                        </button>
                                                    </div>
                                                )}

                                                <div className="pl-section-divider" />

                                                {/* Terms & Conditions */}
                                                <div style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--pl-card-title-color)", marginBottom: "12px" }}>
                                                    Terms and Conditions
                                                </div>
                                                <TermsandCondition
                                                    tcName={form.tc_name}
                                                    onTcNameChange={(val) => handleChange('tc_name', val)}
                                                    tcDetails={tcDetails}
                                                    onTcDetailsChange={setTcDetails}
                                                    termsList={termsList}
                                                    isReadOnly={isReadOnly}
                                                    onCreateNew={() => {
                                                        savePrDetailDraftForSubpage();
                                                        navigate("/terms/new", {
                                                            state: {
                                                                returnUrl: location.pathname,
                                                                returnTo: location.pathname,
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
                                                                disabled={isReadOnly}
                                                            />
                                                        </CustomFormField>
                                                    </div>
                                                </div>

                                                <div className="pl-section-divider" />

                                                {/* VAT Details */}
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
                                                                disabled={isReadOnly}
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
                                                                disabled={isReadOnly}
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
                                                                disabled={isReadOnly}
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
                                                                disabled={isReadOnly}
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
                                                                disabled={isReadOnly}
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
                                                                disabled={isReadOnly}
                                                            />
                                                        </CustomFormField>
                                                    </div>
                                                </div>

                                                <div className="pl-section-divider" />

                                                {/* Transporter */}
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
                                                                disabled={isReadOnly}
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
                                                                disabled={isReadOnly}
                                                                onClick={(e) => { if (!isReadOnly && e.target.showPicker) e.target.showPicker(); }}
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
                                                                disabled={isReadOnly}
                                                            />
                                                        </CustomFormField>
                                                    </div>
                                                </div>

                                                <div className="pl-section-divider" />

                                                {/* Additional Info */}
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
                                                                disabled={isReadOnly}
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
                                                                disabled={isReadOnly}
                                                            />
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="is_internal_supplier" section="more_info" customization={purchaseReceiptCustom} label={"Is Internal Supplier"} required={false} showLabel={false} className="pl-field-group clp-form-group" style={{ justifyContent: "center" }}>
                                                            <label className="pl-checkbox-label">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={form.is_internal_supplier}
                                                                    onChange={(e) => handleChange("is_internal_supplier", e.target.checked)}
                                                                    disabled={isReadOnly}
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

                                    {activeTab === "More Info" && (
                                        <div className="clp-section-card" style={{ marginTop: "20px", order: 99 }}>
                                            <div className="clp-section-header" style={{ cursor: "default" }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
                                                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <div className="clp-section-title">Connections</div>
                                                        <div className="clp-section-desc">
                                                            Linked Purchase Invoice ({purchaseInvoiceCount}), Purchase Return ({purchaseReturnCount}) records
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="connections-body">
                                                <div className="connections-grid">
                                                    {/* Connection Card 1: Purchase Invoice */}
                                                    <div className="connection-card">
                                                        <div
                                                            className="connection-card-left"
                                                            onClick={() => navigate(`/purchase-invoices?purchase_receipt_id=${encodeURIComponent(form.series || id || '')}`, {
                                                                state: {
                                                                    purchaseReceiptId: id,
                                                                    purchaseReceiptSeries: form.series || '',
                                                                    linkedPurchaseInvoiceIds: linkedPurchaseInvoices.map(inv => inv.id)
                                                                }
                                                            })}
                                                            title="View linked Purchase Invoices"
                                                        >
                                                            <div
                                                                className="connection-icon-box"
                                                                style={{ color: "#2563eb", background: "rgba(37, 99, 235, 0.12)" }}
                                                            >
                                                                <FileText size={17} />
                                                            </div>
                                                            <div style={{ minWidth: 0 }}>
                                                                <div className="connection-title">Purchase Invoice</div>
                                                                <div className="connection-subtitle">
                                                                    {purchaseInvoiceCount} {purchaseInvoiceCount === 1 ? "record" : "records"}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="connection-actions">
                                                            <span
                                                                className="connection-count-badge"
                                                                style={{ background: purchaseInvoiceCount > 0 ? "#2563eb" : "#94a3b8" }}
                                                            >
                                                                {purchaseInvoiceCount}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className="connection-add-btn"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleCreatePurchaseInvoice();
                                                                }}
                                                                title="Create Purchase Invoice"
                                                            >
                                                                <Plus size={14} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Connection Card 2: Purchase Return */}
                                                    <div className="connection-card">
                                                        <div
                                                            className="connection-card-left"
                                                            onClick={() => navigate(`/purchase-receipts?return_against=${encodeURIComponent(form.series || id || '')}&is_return=1`, {
                                                                state: {
                                                                    returnAgainstId: id,
                                                                    returnAgainstSeries: form.series || '',
                                                                    linkedReturnIds: linkedPurchaseReturns.map(ret => ret.id)
                                                                }
                                                            })}
                                                            title="View linked Purchase Returns"
                                                        >
                                                            <div
                                                                className="connection-icon-box"
                                                                style={{ color: "#10b981", background: "rgba(16, 185, 129, 0.12)" }}
                                                            >
                                                                <Truck size={17} />
                                                            </div>
                                                            <div style={{ minWidth: 0 }}>
                                                                <div className="connection-title">Purchase Return</div>
                                                                <div className="connection-subtitle">
                                                                    {purchaseReturnCount} {purchaseReturnCount === 1 ? "record" : "records"}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="connection-actions">
                                                            <span
                                                                className="connection-count-badge"
                                                                style={{ background: purchaseReturnCount > 0 ? "#10b981" : "#94a3b8" }}
                                                            >
                                                                {purchaseReturnCount}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className="connection-add-btn"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleCreatePurchaseReturn();
                                                                }}
                                                                title="Create Purchase Return"
                                                            >
                                                                <Plus size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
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
                        </main>

                        {/* Right Sidebar: Live Summary Column (Sales Order style) */}
                        <aside className="pl-summary-column">
                            {(() => {
                                const matchedSupplier = (suppliers || []).find(
                                    (s) => (s.supplier_name || s.name) === form.supplier
                                );
                                const partyPhone = matchedSupplier?.mobile_no || matchedSupplier?.phone || "";
                                const partyEmail = matchedSupplier?.email_id || matchedSupplier?.email || "";
                                const displayCurrency = form.currency || currentCurrency || "INR";
                                const itemCount = (items || []).filter(i => i.item_code || i.item_name).length;
                                const addrCount = Array.isArray(addresses) ? addresses.length : 0;

                                return (
                                    <div className="clp-live-summary-sidebar">
                                        {/* Header */}
                                        <div className="clp-summary-header">
                                            <div className="clp-summary-header-left">
                                                <Sparkles size={16} className="clp-summary-sparkle-icon" style={{ color: "var(--clp-primary, #2563eb)" }} />
                                                <span>Live Summary</span>
                                            </div>
                                            <span className="clp-summary-doctype-badge" style={{ borderRadius: "6px" }}>Purchase Receipt</span>
                                        </div>

                                        {/* 4 Action Buttons: Call, Email, Edit, Delete */}
                                        <div className="clp-summary-actions-grid">
                                            <a
                                                href={partyPhone ? `tel:${partyPhone}` : undefined}
                                                className="clp-summary-action-btn"
                                                title={partyPhone ? `Call: ${partyPhone}` : "No phone number configured"}
                                                style={{ pointerEvents: partyPhone ? "auto" : "none", opacity: partyPhone ? 1 : 0.45 }}
                                                onClick={(e) => !partyPhone && e.preventDefault()}
                                            >
                                                <span className="clp-summary-action-icon call">
                                                    <Phone size={15} />
                                                </span>
                                                <span className="clp-summary-action-label">Call</span>
                                            </a>
                                            <button
                                                type="button"
                                                className="clp-summary-action-btn"
                                                title={partyEmail ? `Email: ${partyEmail}` : "No email address configured"}
                                                style={{ opacity: partyEmail ? 1 : 0.45 }}
                                                onClick={() => {
                                                    if (partyEmail) {
                                                        window.location.href = `mailto:${partyEmail}`;
                                                    } else {
                                                        alert("No email address configured for this supplier.");
                                                    }
                                                }}
                                            >
                                                <span className="clp-summary-action-icon email">
                                                    <Mail size={15} />
                                                </span>
                                                <span className="clp-summary-action-label">Email</span>
                                            </button>
                                            <PermissionGuard doctype="Purchase Receipt" action="write">
                                                <button
                                                    type="button"
                                                    className="clp-summary-action-btn"
                                                    title="Edit Purchase Receipt Details"
                                                    onClick={() => setActiveTab("Details")}
                                                >
                                                    <span className="clp-summary-action-icon edit">
                                                        <Edit3 size={15} />
                                                    </span>
                                                    <span className="clp-summary-action-label">Edit</span>
                                                </button>
                                            </PermissionGuard>
                                            <PermissionGuard doctype="Purchase Receipt" action="delete">
                                                <button
                                                    type="button"
                                                    className="clp-summary-action-btn"
                                                    title={form.status === "Draft" ? "Delete Purchase Receipt" : "Only draft purchase receipts can be deleted"}
                                                    style={{ pointerEvents: form.status === "Draft" ? "auto" : "none", opacity: form.status === "Draft" ? 1 : 0.45 }}
                                                    onClick={() => { }}
                                                >
                                                    <span className="clp-summary-action-icon delete">
                                                        <Trash2 size={15} />
                                                    </span>
                                                    <span className="clp-summary-action-label">Delete</span>
                                                </button>
                                            </PermissionGuard>
                                        </div>

                                        {/* Identity Header */}
                                        <div className="clp-summary-identity-header" style={{ padding: "12px 14px 10px", display: "flex", alignItems: "center", gap: "11px", borderBottom: "1px solid var(--clp-border-subtle)", background: "var(--clp-card-bg)" }}>
                                            <div style={{ position: "relative", flexShrink: 0 }}>
                                                <div className="clp-summary-avatar" style={{ width: "38px", height: "38px", borderRadius: "50%", background: "rgba(0, 168, 120, 0.15)", color: "#00A878", fontWeight: 700, fontSize: "13.5px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                    {((form.supplier || form.series || `PR-${id}`).trim().replace(/^[^a-zA-Z0-9]+/, "")[0] || "P").toUpperCase()}
                                                </div>
                                            </div>
                                            <div style={{ minWidth: 0, flex: 1 }}>
                                                <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: "13.5px", fontWeight: 700, color: "var(--clp-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                    {form.supplier || form.series || `PR-${id}`}
                                                </h3>
                                                <span className="clp-summary-identity-sub" style={{ fontSize: "11px", color: "var(--clp-text-secondary)", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                    {form.series || `PR-${id}`} • Supplier
                                                </span>
                                            </div>
                                        </div>

                                        {/* Accordion Sections List */}
                                        <div className="clp-summary-accordion-list">
                                            {/* 1. Financial & Totals */}
                                            <div className={`clp-summary-section-box ${openSummarySection === "financials" ? "is-active-step" : ""}`}>
                                                <div className="clp-summary-section-header" onClick={() => toggleSummarySection("financials")}>
                                                    <div className="clp-summary-section-title-wrap">
                                                        {openSummarySection === "financials" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                        <DollarSign size={13} style={{ color: "var(--clp-primary, #2563eb)" }} />
                                                        <span>Financial &amp; Totals</span>
                                                    </div>
                                                    <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "4px", fontSize: "10.5px" }}>
                                                        {displayCurrency}
                                                    </span>
                                                </div>
                                                {openSummarySection === "financials" && (
                                                    <div className="clp-summary-section-body">
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Net Total</span>
                                                            <span className="clp-summary-field-val">{displayCurrency} {(parseFloat(form.total) || 0).toFixed(2)}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Total Taxes</span>
                                                            <span className="clp-summary-field-val">{displayCurrency} {(parseFloat(form.total_taxes_and_charges) || 0).toFixed(2)}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Discount</span>
                                                            <span className="clp-summary-field-val">
                                                                {form.additional_discount_percentage
                                                                    ? `${form.additional_discount_percentage}%`
                                                                    : `${displayCurrency} ${(parseFloat(form.additional_discount_amount) || 0).toFixed(2)}`}
                                                            </span>
                                                        </div>
                                                        <div className="clp-summary-field-row" style={{ borderTop: "1px solid var(--clp-border-subtle)", paddingTop: "6px", marginTop: "2px" }}>
                                                            <span className="clp-summary-field-label" style={{ fontWeight: 700, color: "var(--clp-text-primary)" }}>Grand Total</span>
                                                            <span className="clp-summary-field-val" style={{ color: "var(--clp-primary, #2563eb)", fontWeight: 800, fontSize: "13px" }}>{displayCurrency} {(parseFloat(form.grand_total) || 0).toFixed(2)}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* 2. Supplier & Receipt */}
                                            <div className={`clp-summary-section-box ${openSummarySection === "supplier" ? "is-active-step" : ""}`}>
                                                <div className="clp-summary-section-header" onClick={() => toggleSummarySection("supplier")}>
                                                    <div className="clp-summary-section-title-wrap">
                                                        {openSummarySection === "supplier" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                        <User size={13} style={{ color: "var(--clp-primary, #2563eb)" }} />
                                                        <span>Supplier &amp; Receipt</span>
                                                    </div>
                                                    <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "4px", fontSize: "10px" }}>
                                                        {String(form.status || "Draft")}
                                                    </span>
                                                </div>
                                                {openSummarySection === "supplier" && (
                                                    <div className="clp-summary-section-body">
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Supplier</span>
                                                            <span className="clp-summary-field-val">{form.supplier || "—"}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Status</span>
                                                            <span className="clp-summary-field-val">{String(form.status || "Draft")}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Posting Date</span>
                                                            <span className="clp-summary-field-val">{form.date || "—"}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Required By</span>
                                                            <span className="clp-summary-field-val">{form.required_by || "—"}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* 3. Items & Pricing */}
                                            <div className={`clp-summary-section-box ${openSummarySection === "items" ? "is-active-step" : ""}`}>
                                                <div className="clp-summary-section-header" onClick={() => toggleSummarySection("items")}>
                                                    <div className="clp-summary-section-title-wrap">
                                                        {openSummarySection === "items" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                        <Boxes size={13} style={{ color: "var(--clp-primary, #2563eb)" }} />
                                                        <span>Items &amp; Pricing</span>
                                                    </div>
                                                    <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "4px", fontSize: "10px" }}>
                                                        {itemCount} item{itemCount !== 1 ? "s" : ""}
                                                    </span>
                                                </div>
                                                {openSummarySection === "items" && (
                                                    <div className="clp-summary-section-body">
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Item Count</span>
                                                            <span className="clp-summary-field-val">{itemCount}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Total Qty</span>
                                                            <span className="clp-summary-field-val">{form.total_quantity || 0}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Accepted Whse</span>
                                                            <span className="clp-summary-field-val">{form.accepted_warehouse || "—"}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Rejected Whse</span>
                                                            <span className="clp-summary-field-val">{form.rejected_warehouse || "—"}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* 4. Addresses & Logistics */}
                                            <div className={`clp-summary-section-box ${openSummarySection === "addresses" ? "is-active-step" : ""}`}>
                                                <div className="clp-summary-section-header" onClick={() => toggleSummarySection("addresses")}>
                                                    <div className="clp-summary-section-title-wrap">
                                                        {openSummarySection === "addresses" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                        <Truck size={13} style={{ color: "var(--clp-primary, #2563eb)" }} />
                                                        <span>Addresses &amp; Logistics</span>
                                                    </div>
                                                    <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "4px", fontSize: "10px" }}>
                                                        {addrCount} addr
                                                    </span>
                                                </div>
                                                {openSummarySection === "addresses" && (
                                                    <div className="clp-summary-section-body">
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Address Count</span>
                                                            <span className="clp-summary-field-val">{addrCount}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Shipping Rule</span>
                                                            <span className="clp-summary-field-val">{form.shipping_rule || "—"}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Incoterm</span>
                                                            <span className="clp-summary-field-val">{form.incoterm || "—"}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Transporter</span>
                                                            <span className="clp-summary-field-val">{form.transporter_name || "—"}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* 5. More Information */}
                                            <div className={`clp-summary-section-box ${openSummarySection === "more" ? "is-active-step" : ""}`}>
                                                <div className="clp-summary-section-header" onClick={() => toggleSummarySection("more")}>
                                                    <div className="clp-summary-section-title-wrap">
                                                        {openSummarySection === "more" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                        <Info size={13} style={{ color: "var(--clp-primary, #2563eb)" }} />
                                                        <span>More Information</span>
                                                    </div>
                                                    <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "4px", fontSize: "10px" }}>
                                                        {displayCurrency}
                                                    </span>
                                                </div>
                                                {openSummarySection === "more" && (
                                                    <div className="clp-summary-section-body">
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Currency</span>
                                                            <span className="clp-summary-field-val">{displayCurrency}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Project</span>
                                                            <span className="clp-summary-field-val">{form.project || "—"}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Cost Center</span>
                                                            <span className="clp-summary-field-val">{form.cost_center || "—"}</span>
                                                        </div>
                                                        <div className="clp-summary-field-row">
                                                            <span className="clp-summary-field-label">Exchange Rate</span>
                                                            <span className="clp-summary-field-val">{form.exchange_rate || 1}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Record Sidebar utilities (Assigned To, Attachments, Tags, Shared With) */}
                                            <div style={{ marginTop: "6px" }}>
                                                <RecordSidebar
                                                    doctype="purchaseReceipts"
                                                    docId={id || "new"}
                                                    assignedTo={assignedTo}
                                                    onAssignedTo={setAssignedTo}
                                                    ownerOptions={[]}
                                                    tags={Array.isArray(tags) ? tags.join(", ") : tags || ""}
                                                    onTagsChange={(newTags) => setTags(typeof newTags === "string" ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags)}
                                                    pendingAttachments={pendingAttachments}
                                                    onAddPendingAttachment={(file) => setPendingAttachments(prev => [...prev, file])}
                                                    onRemovePendingAttachment={() => { }}
                                                    refreshTrigger={sidebarRefresh}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}
                        </aside>
                    </div>
                </div>

                {/* Sub Modals */}
                {showSupplierModal && (
                    <div
                        className="modal-overlay"
                        onClick={(e) => { if (e.target === e.currentTarget) setShowSupplierModal(false); }}
                        style={{
                            position: "fixed",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: "rgba(0,0,0,0.5)",
                            zIndex: 9999,
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center"
                        }}
                    >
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
            </div>
        </>
    );
};

export default DetailsPurchaseReceipt;
