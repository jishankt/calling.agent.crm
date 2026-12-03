import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
    Boxes,
    Building2,
    Globe,
    Calendar,
    ShieldCheck,
    FileText,
    Info,
    Plus,
    Search,
    Trash2,
    Printer,
    X,
    ChevronLeft,
    Clock,
    Layers,
    Folder,
    Users,
    CreditCard,
    CheckCircle2,
    XCircle,
    ChevronDown,
    ExternalLink,
    RefreshCw,
    MoreVertical
} from "lucide-react";
import { API_BASE_URL } from "../../config";

// Submodals
import PriceListModal from "../priceList/PriceListModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import PaymentTermsTemplateModal from "../modeOfPayment/PaymentTermsTemplateModal";
import RecordSidebar from "../common/RecordSidebar";

const INITIAL_FORM = {
    group_name: "",
    parent_group_id: null,
    is_group: false,
    default_price_list: "",
    default_payment_terms: "",
    credit_limits: []
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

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
    width: 100%;
    box-sizing: border-box;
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

  /* Header (Matching CompanyCreationDetails) */
  .pl-form-shell .clp-header,
  .pl-form-shell .pl-header {
    height: 48px !important;
    min-height: 48px !important;
    position: sticky;
    top: 0;
    z-index: 100;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 18px;
    display: flex !important;
    flex-direction: row !important;
    flex-wrap: nowrap !important;
    align-items: center !important;
    justify-content: space-between !important;
    flex-shrink: 0;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }
  html[data-theme="dark"] .pl-form-shell .clp-header,
  [data-theme="dark"] .pl-form-shell .clp-header,
  html[data-theme="dark"] .pl-form-shell .pl-header,
  [data-theme="dark"] .pl-form-shell .pl-header {
    background: #111726;
    border-color: #263445;
  }

  .pl-form-shell .clp-header-left,
  .pl-form-shell .pl-header-left {
    display: flex !important;
    align-items: center !important;
    gap: 12px !important;
    min-width: 0 !important;
    flex: 1 1 auto !important;
    width: auto !important;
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
  [data-theme="dark"] .uiverse-back-btn,
  html:not([data-theme="light"]) .uiverse-back-btn,
  :root:not([data-theme="light"]) .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover,
  html:not([data-theme="light"]) .uiverse-back-btn:hover,
  :root:not([data-theme="light"]) .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  html:not([data-theme="light"]) .uiverse-back-btn .green-box,
  :root:not([data-theme="light"]) .uiverse-back-btn .green-box {
    background: #00A878 !important;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box,
  html[data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  html:not([data-theme="light"]) .uiverse-back-btn:hover .green-box,
  :root:not([data-theme="light"]) .uiverse-back-btn:hover .green-box {
    background: #00A878 !important;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label,
  html:not([data-theme="light"]) .uiverse-back-btn .btn-label,
  :root:not([data-theme="light"]) .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  [data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  html:not([data-theme="light"]) .uiverse-back-btn:hover .btn-label,
  :root:not([data-theme="light"]) .uiverse-back-btn:hover .btn-label {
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
    background: #162032;
    border-color: #263445;
    color: #94a3b8;
  }

  .clp-header-actions, .pl-header-actions {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    flex-shrink: 0 !important;
  }

  /* Add Child Button */
  .pl-btn-add-child {
    height: 28px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    color: #334155;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .pl-btn-add-child:hover {
    background: #e2e8f0;
    border-color: #94a3b8;
    color: #0f172a;
  }
  html[data-theme="dark"] .pl-btn-add-child,
  [data-theme="dark"] .pl-btn-add-child {
    background: #162032;
    border-color: #263445;
    color: #cbd5e1;
  }
  html[data-theme="dark"] .pl-btn-add-child:hover,
  [data-theme="dark"] .pl-btn-add-child:hover {
    background: #1e293b;
    border-color: #3b4d6e;
    color: #ffffff;
  }

  /* 3D Save Button Styling (Matching Create Page Exactly) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
    display: inline-block;
    flex-shrink: 0 !important;
  }
  .primary-btn-3d::after {
    content: "";
    position: absolute;
    inset: 0.05em;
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
    will-change: box-shadow;
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 14px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
    box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5);
  }
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    display: flex !important;
    align-items: center !important;
    gap: 6px !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    color: #ffffff;
    letter-spacing: -0.01em;
    font-family: 'Inter', sans-serif;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35);
  }
  .primary-btn-3d:hover .button-inner span,
  .primary-btn-3d:active .button-inner span {
    transform: scale(0.975);
  }
  .primary-btn-3d:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  /* Vibrant 3D Blue Theme in Light Mode (Matching CustomerGroupModal) */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d,
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer,
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }
  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer,
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner,
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 14px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span,
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 6px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 700 !important;
  }

  /* Dark mode Header button */
  html[data-theme="dark"] .clp-header .primary-btn-3d,
  [data-theme="dark"] .clp-header .primary-btn-3d {
    background-color: rgba(0, 0, 0, 0.5) !important;
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08) !important;
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d .button-outer,
  [data-theme="dark"] .clp-header .primary-btn-3d .button-outer {
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18) !important;
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .clp-header .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important;
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d .button-inner,
  [data-theme="dark"] .clp-header .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5) !important;
  }
  html[data-theme="dark"] .clp-header .primary-btn-3d .button-inner span,
  [data-theme="dark"] .clp-header .primary-btn-3d .button-inner span {
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    font-weight: 700 !important;
  }

  /* Body & 2-Column Workspace */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 14px 18px 36px;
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
    gap: 18px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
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

  .pl-form-container {
    width: 100%;
    max-width: 100%;
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    box-sizing: border-box;
  }
  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .clp-section-card { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 12px; box-shadow: var(--pl-card-shadow); overflow: visible; }
  .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--pl-card-border); }
  .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
  .clp-section-body { padding: 18px 24px; }

  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column !important;
      gap: 20px !important;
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

  /* ===== ACCORDION LIVE SUMMARY & RECORD ACTIONS ===== */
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

  /* Record Actions in sidebar */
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
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-action-btn, [data-theme="dark"] .ls-action-btn { background: #151d30; border-color: #263445; color: #cbd5e1; }
  html[data-theme="dark"] .ls-action-btn:hover, [data-theme="dark"] .ls-action-btn:hover { background: #1c2744; border-color: #3b4d6e; color: #ffffff; }
  html[data-theme="dark"] .ls-action-btn.danger:hover, [data-theme="dark"] .ls-action-btn.danger:hover { background: rgba(239, 68, 68, 0.15); }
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

  /* Section Header and Number Badge */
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

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0 0 16px 0;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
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
  }

  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge,
  html:not([data-theme="light"]) .clp-section-number-badge,
  :root:not([data-theme="light"]) .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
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
    position: relative;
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
    font-family: inherit;
  }
  .pl-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  html[data-theme="dark"] .pl-form-shell .pl-input:focus,
  [data-theme="dark"] .pl-form-shell .pl-input:focus,
  html[data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-input:focus,
  html:not([data-theme="light"]) .pl-form-shell .pl-input:focus,
  html:not([data-theme="light"]) .pl-input:focus,
  :root:not([data-theme="light"]) .pl-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }

  .pl-field-hint {
    font-size: 11px;
    color: var(--pl-text-muted);
    margin-top: 2px;
    line-height: 1.4;
  }

  .pl-accent-link {
    font-weight: 600;
    color: #2563eb;
    cursor: pointer;
    text-decoration: none;
  }
  .pl-accent-link:hover {
    text-decoration: underline;
  }
  html[data-theme="dark"] .pl-accent-link,
  [data-theme="dark"] .pl-accent-link,
  html:not([data-theme="light"]) .pl-accent-link,
  :root:not([data-theme="light"]) .pl-accent-link {
    color: #00A878 !important;
  }

  .pl-checkbox-row {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    user-select: none;
  }
  .pl-checkbox-input,
  .pl-table-checkbox {
    -webkit-appearance: none !important;
    appearance: none !important;
    position: relative !important;
    width: 32px !important;
    height: 17px !important;
    min-width: 32px !important;
    min-height: 17px !important;
    max-width: 32px !important;
    max-height: 17px !important;
    border-radius: 5px !important;
    background: #e2e8f0 !important;
    border: 1.2px solid #cbd5e1 !important;
    cursor: pointer !important;
    margin: 0 !important;
    padding: 0 !important;
    flex-shrink: 0 !important;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
    box-sizing: border-box !important;
    display: inline-block !important;
    vertical-align: middle !important;
  }
  .pl-checkbox-input::before,
  .pl-table-checkbox::before {
    content: "" !important;
    position: absolute !important;
    top: 1px !important;
    left: 1px !important;
    transform: translateX(0) !important;
    width: 13px !important;
    height: 13px !important;
    border-radius: 3.5px !important;
    background-color: #ffffff !important;
    background-image: linear-gradient(
      90deg,
      transparent 3px,
      #cbd5e1 3px,
      #cbd5e1 4px,
      transparent 4px,
      transparent 5.5px,
      #cbd5e1 5.5px,
      #cbd5e1 6.5px,
      transparent 6.5px,
      transparent 8px,
      #cbd5e1 8px,
      #cbd5e1 9px,
      transparent 9px
    ) !important;
    background-size: 100% 6px !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08) !important;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }
  .pl-checkbox-input::after,
  .pl-table-checkbox::after {
    content: "×" !important;
    position: absolute !important;
    right: 3.5px !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    color: #94a3b8 !important;
    font-size: 9.5px !important;
    font-weight: 700 !important;
    line-height: 1 !important;
    pointer-events: none !important;
  }
  .pl-checkbox-input:checked,
  .pl-table-checkbox:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }
  .pl-checkbox-input:checked::before,
  .pl-table-checkbox:checked::before {
    transform: translateX(14.5px) !important;
  }
  .pl-checkbox-input:checked::after,
  .pl-table-checkbox:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }
  .pl-checkbox-input:disabled,
  .pl-table-checkbox:disabled {
    opacity: 0.6 !important;
    cursor: not-allowed !important;
  }
  html[data-theme="dark"] .pl-checkbox-input:not(:checked),
  [data-theme="dark"] .pl-checkbox-input:not(:checked),
  html[data-theme="dark"] .pl-table-checkbox:not(:checked),
  [data-theme="dark"] .pl-table-checkbox:not(:checked),
  html:not([data-theme="light"]) .pl-checkbox-input:not(:checked),
  html:not([data-theme="light"]) .pl-table-checkbox:not(:checked),
  :root:not([data-theme="light"]) .pl-checkbox-input:not(:checked),
  :root:not([data-theme="light"]) .pl-table-checkbox:not(:checked) {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3) !important;
  }
  html[data-theme="dark"] .pl-checkbox-input:checked,
  [data-theme="dark"] .pl-checkbox-input:checked,
  html[data-theme="dark"] .pl-table-checkbox:checked,
  [data-theme="dark"] .pl-table-checkbox:checked,
  html:not([data-theme="light"]) .pl-checkbox-input:checked,
  html:not([data-theme="light"]) .pl-table-checkbox:checked,
  :root:not([data-theme="light"]) .pl-checkbox-input:checked,
  :root:not([data-theme="light"]) .pl-table-checkbox:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4) !important;
  }
  .pl-checkbox-text {
    font-size: 12px;
    font-weight: 600;
    color: var(--pl-text);
  }

  /* SearchableSelect */
  .pl-searchable-select {
    position: relative;
    width: 100%;
  }
  .pl-select-input-container {
    display: flex;
    gap: 4px;
    align-items: center;
    width: 100%;
  }
  .pl-select-wrapper {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
  }
  .pl-select-input {
    width: 100%;
    height: 32px;
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 0 54px 0 10px;
    font-size: 12px;
    color: var(--pl-input-text);
    outline: none;
    transition: all 0.2s;
    font-family: inherit;
    box-sizing: border-box;
  }
  .pl-select-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  html[data-theme="dark"] .pl-select-input:focus,
  [data-theme="dark"] .pl-select-input:focus,
  html:not([data-theme="light"]) .pl-select-input:focus,
  :root:not([data-theme="light"]) .pl-select-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }

  .pl-select-actions {
    position: absolute;
    right: 8px;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .pl-clear-btn {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    color: var(--pl-text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .pl-clear-btn:hover {
    color: var(--pl-text);
  }

  .pl-view-detail-btn {
    width: 32px;
    height: 32px;
    border-radius: 7px;
    border: 1px solid var(--pl-input-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.15s;
  }
  .pl-view-detail-btn:hover {
    border-color: #3b82f6;
    color: #2563eb;
    background: var(--pl-btn-secondary-hover-bg);
  }
  html[data-theme="dark"] .pl-view-detail-btn:hover,
  [data-theme="dark"] .pl-view-detail-btn:hover {
    border-color: #00A878;
    color: #00A878;
  }

  .pl-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
    z-index: 99999;
    overflow: hidden;
  }
  .pl-dropdown-item {
    padding: 8px 12px;
    font-size: 12px;
    color: var(--pl-text);
    cursor: pointer;
    transition: background 0.12s;
  }
  .pl-dropdown-item:hover {
    background: rgba(0, 0, 0, 0.04);
  }
  html[data-theme="dark"] .pl-dropdown-item:hover,
  [data-theme="dark"] .pl-dropdown-item:hover {
    background: rgba(255, 255, 255, 0.05);
  }
  .pl-dropdown-item.is-selected {
    background: rgba(37, 99, 235, 0.08);
    color: #2563eb;
    font-weight: 600;
  }
  html[data-theme="dark"] .pl-dropdown-item.is-selected,
  [data-theme="dark"] .pl-dropdown-item.is-selected {
    background: rgba(0, 168, 120, 0.1);
    color: #00A878;
  }

  .pl-dropdown-create-btn,
  .pl-dropdown-adv-btn {
    padding: 8px 12px;
    font-size: 11.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    transition: background 0.12s;
  }
  .pl-dropdown-create-btn {
    color: #2563eb;
  }
  .pl-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }
  html[data-theme="dark"] .pl-dropdown-create-btn,
  [data-theme="dark"] .pl-dropdown-create-btn {
    color: #00A878 !important;
  }
  html[data-theme="dark"] .pl-dropdown-create-btn:hover,
  [data-theme="dark"] .pl-dropdown-create-btn:hover {
    background: rgba(0, 168, 120, 0.12) !important;
  }
  .pl-dropdown-adv-btn {
    color: var(--pl-text-muted);
  }
  .pl-dropdown-adv-btn:hover {
    background: rgba(0, 0, 0, 0.04);
    color: var(--pl-text);
  }
  html[data-theme="dark"] .pl-dropdown-adv-btn:hover,
  [data-theme="dark"] .pl-dropdown-adv-btn:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  /* Table styling */
  .pl-table-wrapper {
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    overflow: visible;
    margin-bottom: 12px;
    position: relative;
    z-index: 20;
  }
  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  .pl-table thead tr {
    background: var(--pl-bg);
    border-bottom: 1px solid var(--pl-card-border);
  }
  .pl-table th {
    padding: 9px 12px;
    font-size: 11px;
    font-weight: 700;
    color: var(--pl-field-label);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    text-align: left;
  }
  .pl-table td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--pl-card-border);
    vertical-align: middle;
  }
  .pl-table tbody tr:last-child td {
    border-bottom: none;
  }
  .pl-table tbody tr:hover {
    background: rgba(0, 0, 0, 0.015);
  }
  html[data-theme="dark"] .pl-table tbody tr:hover {
    background: rgba(255, 255, 255, 0.02);
  }


  .pl-delete-row-btn {
    background: none;
    border: none;
    color: var(--pl-text-muted);
    cursor: pointer;
    padding: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    transition: all 0.15s;
  }
  .pl-delete-row-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.08);
  }

  .pl-add-row-btn {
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
  }
  .pl-add-row-btn:hover {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #3b82f6;
    color: #2563eb;
  }
  html[data-theme="dark"] .pl-add-row-btn:hover,
  [data-theme="dark"] .pl-add-row-btn:hover,
  html:not([data-theme="light"]) .pl-add-row-btn:hover,
  :root:not([data-theme="light"]) .pl-add-row-btn:hover {
    border-color: #00A878 !important;
    color: #00A878 !important;
    background: rgba(0, 168, 120, 0.08) !important;
  }

  /* Submodal overlay */
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    padding: 16px;
  }
  .sub-modal-container {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    width: 100%;
    max-width: 520px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }
  .sub-modal-header {
    padding: 14px 18px;
    border-bottom: 1px solid var(--pl-card-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .sub-modal-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
  }
  .sub-modal-close {
    background: none;
    border: none;
    color: var(--pl-text-muted);
    cursor: pointer;
    padding: 4px;
  }
  .sub-modal-close:hover { color: var(--pl-text); }
  .sub-modal-body {
    padding: 18px;
  }
  .sub-modal-results {
    max-height: 240px;
    overflow-y: auto;
    border: 1px solid var(--pl-card-border);
    border-radius: 6px;
    margin-bottom: 14px;
  }
  .sub-modal-result-item {
    padding: 8px 12px;
    font-size: 12px;
    color: var(--pl-text);
    cursor: pointer;
    border-bottom: 1px solid var(--pl-card-border);
  }
  .sub-modal-result-item:last-child { border-bottom: none; }
  .sub-modal-result-item:hover {
    background: rgba(37, 99, 235, 0.08);
    color: #2563eb;
  }
  html[data-theme="dark"] .sub-modal-result-item:hover {
    background: rgba(0, 168, 120, 0.12);
    color: #00A878;
  }

  /* Responsive Media Queries */
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column !important;
      gap: 16px !important;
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
    .pl-form-shell .clp-header,
    .pl-form-shell .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 12px !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
    }
    .pl-form-shell .clp-header-left,
    .pl-form-shell .pl-header-left {
      width: auto !important;
      flex: 1 1 auto !important;
      min-width: 0 !important;
      gap: 8px !important;
      justify-content: flex-start !important;
    }
    .pl-form-shell .uiverse-back-btn {
      width: 82px !important;
      min-width: 82px !important;
      height: 28px !important;
      padding-right: 8px !important;
    }
    .pl-form-shell .uiverse-back-btn .btn-label {
      font-size: 10px !important;
    }
    .pl-form-shell .clp-title,
    .pl-form-shell .pl-title {
      font-size: 13px !important;
      max-width: 160px !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
    .pl-form-shell .clp-status-pill,
    .pl-form-shell .pl-status-pill {
      padding: 2px 5px !important;
      font-size: 8.5px !important;
      gap: 4px !important;
    }
    .pl-form-shell .clp-header-actions,
    .pl-form-shell .pl-header-actions {
      width: auto !important;
      justify-content: flex-end !important;
      flex-shrink: 0 !important;
      margin-left: auto !important;
      gap: 6px !important;
    }
    .pl-btn-add-child {
      height: 27px !important;
      padding: 0 8px !important;
      font-size: 10.5px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner {
      height: 27px !important;
      min-height: 27px !important;
      padding: 0 10px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 11px !important;
      gap: 4px !important;
    }
    .pl-body {
      padding: 12px 10px 32px !important;
      gap: 14px !important;
    }
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px !important;
    }
    .card-header {
      margin-bottom: 12px !important;
    }
    .pl-section-title {
      font-size: 12.5px !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
    .pl-table-wrapper {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      width: 100% !important;
      border-radius: 8px !important;
    }
    .pl-table {
      min-width: 500px !important;
    }
    .pl-table th, .pl-table td {
      padding: 6px 8px !important;
      font-size: 11.5px !important;
    }
    .sub-modal-container {
      width: calc(100vw - 24px) !important;
      max-width: 100% !important;
    }
    .sub-modal-body {
      padding: 14px !important;
    }
  }

  @media (max-width: 440px) {
    .pl-form-shell .clp-header,
    .pl-form-shell .pl-header {
      padding: 0 8px !important;
      gap: 6px !important;
    }
    .pl-form-shell .clp-header-left,
    .pl-form-shell .pl-header-left {
      gap: 6px !important;
    }
    .pl-form-shell .uiverse-back-btn {
      width: 74px !important;
      min-width: 74px !important;
      height: 26px !important;
      padding-right: 6px !important;
    }
    .pl-form-shell .uiverse-back-btn .btn-label {
      font-size: 9.5px !important;
    }
    .pl-form-shell .uiverse-back-btn .green-box,
    .pl-form-shell .uiverse-back-btn .back-arrow-box {
      width: 19px !important;
      height: 19px !important;
      top: 2px !important;
      left: 2px !important;
    }
    .pl-form-shell .clp-title,
    .pl-form-shell .pl-title {
      font-size: 12px !important;
      max-width: 100px !important;
    }
    .pl-form-shell .clp-status-pill,
    .pl-form-shell .pl-status-pill {
      padding: 2px 4px !important;
      font-size: 7.5px !important;
      gap: 3px !important;
    }
    .pl-btn-add-child {
      height: 26px !important;
      padding: 0 6px !important;
      font-size: 9.5px !important;
      gap: 3px !important;
    }
    .pl-btn-add-child svg {
      width: 11px !important;
      height: 11px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner {
      padding: 0 8px !important;
      height: 26px !important;
      min-height: 26px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 10px !important;
      gap: 3px !important;
    }
    .pl-body {
      padding: 8px 6px 24px !important;
      gap: 10px !important;
    }
    .pl-form-container {
      padding: 12px 10px !important;
      border-radius: 8px !important;
    }
    .ls-panel {
      border-radius: 8px !important;
    }
    .ls-panel-head {
      padding: 10px 12px !important;
    }
    .ls-row {
      padding: 8px 12px !important;
    }
    .ls-body-inner {
      padding: 4px 12px 10px !important;
    }
    .pl-table {
      min-width: 460px !important;
    }
    .pl-table th {
      font-size: 10px !important;
      padding: 5px 6px !important;
    }
    .pl-table td {
      font-size: 11px !important;
      padding: 5px 6px !important;
    }
    .pl-add-row-btn {
      height: 26px !important;
      font-size: 10.5px !important;
      padding: 0 8px !important;
    }
    .sub-modal-container {
      width: calc(100vw - 16px) !important;
    }
    .sub-modal-header {
      padding: 10px 12px !important;
    }
    .sub-modal-body {
      padding: 12px 10px !important;
    }
  }
`;


// Searchable Select Component
function SearchableSelect({
    options,
    value,
    onChange,
    placeholder,
    disabled = false,
    loading = false,
    onCreateNew,
    onAdvancedSearch,
    canNavigate = false,
    onNavigateToDetail,
    valueKey = "name",
    displayKey = "name",
    showCreateNew = true,
    entityName = ""
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const containerRef = useRef(null);

    const getDisplayValue = () => {
        if (!value) return "";
        if (typeof value === 'object') return value[displayKey] || "";
        const match = options.find(opt => {
            if (typeof opt === 'object') {
                return String(opt[valueKey]) === String(value);
            }
            return String(opt) === String(value);
        });
        if (match) {
            return typeof match === 'object' ? match[displayKey] : match;
        }
        return String(value);
    };

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredOptions = (options || []).filter(opt => {
        const text = typeof opt === 'object' ? (opt[displayKey] || opt.label || opt.name || "") : String(opt);
        return text.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const handleSelect = (opt) => {
        if (typeof opt === 'object') {
            onChange(opt[valueKey] !== undefined ? opt[valueKey] : opt);
        } else {
            onChange(opt);
        }
        setIsOpen(false);
        setSearchTerm("");
    };

    return (
        <div
            className={`pl-searchable-select ${isOpen ? 'is-open' : ''}`}
            ref={containerRef}
            style={{ position: 'relative', zIndex: isOpen ? 99999 : 'auto' }}
        >
            <div className="pl-select-input-container">
                <div className="pl-select-wrapper">
                    <input
                        type="text"
                        className="pl-select-input"
                        placeholder={placeholder}
                        value={isOpen ? searchTerm : getDisplayValue()}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            if (!isOpen) setIsOpen(true);
                        }}
                        onFocus={() => {
                            if (!disabled && !loading) {
                                setIsOpen(true);
                                setSearchTerm("");
                            }
                        }}
                        disabled={disabled || loading}
                    />
                    <div className="pl-select-actions">
                        {value && !disabled && (
                            <button
                                type="button"
                                className="pl-clear-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onChange("");
                                    setSearchTerm("");
                                }}
                                title="Clear"
                            >
                                <X size={12} />
                            </button>
                        )}
                        <div
                            onClick={() => {
                                if (!disabled && !loading) {
                                    setIsOpen(!isOpen);
                                    if (!isOpen) setSearchTerm("");
                                }
                            }}
                            style={{
                                cursor: disabled ? "not-allowed" : "pointer",
                                padding: "2px",
                                color: "var(--pl-text-muted)",
                                display: "flex",
                                alignItems: "center"
                            }}
                        >
                            <ChevronDown size={13} style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
                        </div>
                    </div>
                </div>

                {canNavigate && onNavigateToDetail && value && (
                    <button
                        type="button"
                        onClick={onNavigateToDetail}
                        className="pl-view-detail-btn"
                        title={`View ${entityName} details`}
                    >
                        <ExternalLink size={13} />
                    </button>
                )}
            </div>

            {isOpen && !disabled && (
                <div className="pl-dropdown-menu">
                    <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt, idx) => {
                                const optText = typeof opt === 'object' ? (opt[displayKey] || opt.label || opt.name || "") : String(opt);
                                const isSelected = getDisplayValue() === optText;
                                return (
                                    <div
                                        key={idx}
                                        className={`pl-dropdown-item ${isSelected ? "is-selected" : ""}`}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            handleSelect(opt);
                                        }}
                                    >
                                        {optText}
                                    </div>
                                );
                            })
                        ) : (
                            <div style={{ padding: "10px 12px", textAlign: "center", fontSize: "11.5px", color: "var(--pl-text-muted)" }}>
                                No matching {entityName || "options"}
                            </div>
                        )}
                    </div>

                    {(showCreateNew && onCreateNew || onAdvancedSearch) && (
                        <div style={{ borderTop: "1px solid var(--pl-card-border)", background: "rgba(0, 0, 0, 0.02)" }}>
                            {showCreateNew && onCreateNew && (
                                <div
                                    className="pl-dropdown-create-btn"
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onCreateNew();
                                        setIsOpen(false);
                                    }}
                                >
                                    <Plus size={13} />
                                    Create New {entityName}
                                </div>
                            )}
                            {onAdvancedSearch && (
                                <div
                                    className="pl-dropdown-adv-btn"
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        onAdvancedSearch();
                                        setIsOpen(false);
                                    }}
                                >
                                    <Search size={13} />
                                    Advanced Search
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Reusable AdvancedSearchModal component
function AdvancedSearchModal({ title, options, onSelect, onClose }) {
    const [pattern, setPattern] = useState("");

    const filtered = (options || []).filter(opt => {
        if (!pattern.trim()) return true;
        const p = pattern.toLowerCase();
        const clean = p.replace(/%/g, "");
        const isStart = p.startsWith("%");
        const isEnd = p.endsWith("%");
        const s = opt.toString().toLowerCase();
        if (isStart && isEnd) return s.includes(clean);
        if (isStart) return s.endsWith(clean);
        if (isEnd) return s.startsWith(clean);
        return s.includes(clean);
    });

    return (
        <div className="sub-modal-overlay" onClick={onClose}>
            <div className="sub-modal-container" onClick={e => e.stopPropagation()}>
                <div className="sub-modal-header">
                    <h4 className="sub-modal-title">
                        Advanced Search — {title}
                    </h4>
                    <button type="button" className="sub-modal-close" onClick={onClose}>
                        <X size={16} />
                    </button>
                </div>
                <div className="sub-modal-body">
                    <div style={{ marginBottom: 14 }}>
                        <label className="pl-field-label" style={{ marginBottom: 6, display: "block" }}>
                            Search Pattern (use % for wildcard)
                        </label>
                        <input
                            autoFocus
                            type="text"
                            className="pl-input"
                            value={pattern}
                            onChange={e => setPattern(e.target.value)}
                            placeholder="Examples: Retail%, %West, %Special%"
                        />
                        <div className="pl-field-hint">
                            Tip: % = wildcard. Retail% = starts with, %West = ends with, %Special% = contains
                        </div>
                    </div>
                    <div className="sub-modal-results">
                        {filtered.length > 0 ? filtered.map((opt, i) => (
                            <div
                                key={i}
                                className="sub-modal-result-item"
                                onClick={() => { onSelect(opt); onClose(); }}
                            >
                                {opt}
                            </div>
                        )) : (
                            <div style={{ padding: 32, textAlign: "center", color: "var(--pl-text-muted)", fontSize: "12px" }}>
                                No results found
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                        <button
                            type="button"
                            className="pl-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CustomerGroupDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [group, setGroup] = useState(null);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [originalData, setOriginalData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Reference collections
    const [groups, setGroups] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [paymentTermsTemplates, setPaymentTermsTemplates] = useState([]);
    const [childGroups, setChildGroups] = useState([]);

    // Permissions
    const [canWrite, setCanWrite] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    // Submodals
    const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreatePaymentTermsModal, setShowCreatePaymentTermsModal] = useState(false);
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);

    // Live summary accordion state
    const [openSections, setOpenSections] = useState({
        overview: true,
        structure: false,
        distribution: false,
        audit: false
    });

    const toggleSidebarSection = (section) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    // Record Actions State
    const [assignedTo, setAssignedTo] = useState("");
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [tags, setTags] = useState([]);

    useEffect(() => {
        const t = localStorage.getItem("access_token") || localStorage.getItem("token");
        fetch(`${API_BASE_URL}/users`, {
            headers: t ? { Authorization: `Bearer ${t}` } : {}
        })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setOwnerOptions(data);
                else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
            })
            .catch(() => { });
    }, []);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    // Fetch reference data
    const fetchGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setGroups(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setCompanies(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setPriceLists(await res.json());
        } catch (e) { console.error(e); }
    };

    const fetchPaymentTermsTemplates = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/payment-terms-templates?is_active=true`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setPaymentTermsTemplates(await res.json());
        } catch (e) { console.error(e); }
    };

    // Fetch current customer group details
    const fetchGroupDetails = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setGroup(data);

                const normalized = {
                    group_name: data.group_name || "",
                    parent_group_id: data.parent_group_id || null,
                    is_group: !!data.is_group,
                    default_price_list: data.default_price_list || "",
                    default_payment_terms: data.default_payment_terms || "",
                    credit_limits: (data.credit_limits || []).map(cl => ({
                        id: cl.id,
                        company_id: cl.company_id || "",
                        credit_limit: cl.credit_limit !== undefined ? cl.credit_limit : 0,
                        bypass_credit_limit_check: !!cl.bypass_credit_limit_check
                    }))
                };

                setFormData(normalized);
                setOriginalData(normalized);
                if (data?.assigned_to) setAssignedTo(data.assigned_to);
                if (data?.tags) {
                    setTags(Array.isArray(data.tags) ? data.tags : typeof data.tags === 'string' ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : []);
                }
            }
        } catch (error) {
            console.error("Error fetching group details:", error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch permissions
    useEffect(() => {
        const checkPermissions = async () => {
            if (!token) return;
            try {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                const perm = data.permissions?.find(p => p.doctype === "CustomerGroup");
                setCanWrite(perm?.can_write ?? true);
                setCanDelete(perm?.can_delete ?? true);
                setPermissionsLoaded(true);
            } catch (err) {
                console.error("Permission check failed:", err);
                setPermissionsLoaded(true);
            }
        };
        checkPermissions();
    }, []);

    useEffect(() => {
        fetchGroupDetails();
        fetchGroups();
        fetchCompanies();
        fetchPriceLists();
        fetchPaymentTermsTemplates();
    }, [id]);

    // Compute child groups when groups list or id changes
    useEffect(() => {
        if (groups.length > 0 && id) {
            setChildGroups(groups.filter(g => String(g.parent_group_id) === String(id)));
        }
    }, [groups, id]);

    // Is Dirty comparison
    const isDirty = useMemo(() => {
        if (!formData || !originalData) return false;
        return JSON.stringify(formData) !== JSON.stringify(originalData);
    }, [formData, originalData]);

    // Stable 2-digit ID display
    const displayId = useMemo(() => {
        if (location.state?.displayId) return location.state.displayId;
        if (!groups || groups.length === 0 || !id) return "";
        const sorted = [...groups].sort((a, b) => {
            const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
            if (timeA !== timeB) return timeA - timeB;
            return String(a.id || "").localeCompare(String(b.id || ""));
        });
        const idx = sorted.findIndex(g => String(g.id) === String(id));
        return idx !== -1 ? String(idx + 1).padStart(2, "0") : "";
    }, [groups, id, location.state]);

    // Parent group name helper
    const parentName = useMemo(() => {
        if (!formData.parent_group_id) return "— (Root Level)";
        const found = groups.find(g => String(g.id) === String(formData.parent_group_id));
        return found ? found.group_name : "—";
    }, [groups, formData.parent_group_id]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Credit limits table handlers
    const addCreditLimitRow = () => {
        setFormData(prev => ({
            ...prev,
            credit_limits: [
                ...prev.credit_limits,
                { company_id: "", credit_limit: 0, bypass_credit_limit_check: false }
            ]
        }));
    };

    const removeCreditLimitRow = (index) => {
        setFormData(prev => ({
            ...prev,
            credit_limits: prev.credit_limits.filter((_, i) => i !== index)
        }));
    };

    const handleCreditLimitChange = (index, field, value) => {
        setFormData(prev => {
            const updated = [...prev.credit_limits];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, credit_limits: updated };
        });
    };

    // Advanced search handler
    const handleAdvancedSearch = (field) => {
        setActiveAdvSearch(field);
        if (field === 'parent_group_id') {
            setAdvSearchOptions(groups.filter(g => String(g.id) !== String(id)).map(g => g.group_name));
        } else if (field === 'default_price_list') {
            setAdvSearchOptions(priceLists.map(p => p.price_list_name));
        } else if (field === 'default_payment_terms') {
            setAdvSearchOptions(paymentTermsTemplates.map(t => t.template_name));
        } else if (field === 'company') {
            setAdvSearchOptions(companies.map(c => c.company_name));
        }
    };

    // Save changes handler (matching CompanyCreationDetails.jsx)
    const handleUpdate = async (e) => {
        if (e && e.preventDefault) e.preventDefault();

        // If no changes, prompt "No changes to save." with OK button only, then navigate to list page
        if (!isDirty) {
            alert("No changes to save.");
            navigate("/customer-groups");
            return;
        }

        // If there are changes, ask confirmation
        const confirmSave = window.confirm("Are you sure want to save your changes?");
        if (!confirmSave) {
            // If Cancel is clicked, also navigate to list page as requested
            navigate("/customer-groups");
            return;
        }

        if (permissionsLoaded && !canWrite) {
            alert("You do not have write permission for Customer Groups.");
            return;
        }

        if (!formData.group_name.trim()) {
            alert("Customer Group Name is required.");
            return;
        }

        setSaving(true);
        try {
            // Filter out empty rows
            const cleanCreditLimits = formData.credit_limits
                .filter(cl => cl.company_id)
                .map(cl => ({
                    company_id: cl.company_id,
                    credit_limit: parseFloat(cl.credit_limit) || 0,
                    bypass_credit_limit_check: Boolean(cl.bypass_credit_limit_check)
                }));

            const payload = {
                group_name: formData.group_name.trim(),
                parent_group_id: formData.parent_group_id ? parseInt(formData.parent_group_id) : null,
                is_group: Boolean(formData.is_group),
                default_price_list: formData.default_price_list || null,
                default_payment_terms: formData.default_payment_terms || null,
                credit_limits: cleanCreditLimits
            };

            const response = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                // Saved successfully -> navigate to customer groups list page
                navigate("/customer-groups");
            } else {
                const err = await response.json().catch(() => ({}));
                alert(err.detail || "Failed to save customer group");
            }
        } catch (error) {
            console.error("Error saving customer group:", error);
            alert("Failed to save customer group");
        } finally {
            setSaving(false);
        }
    };

    // Delete handler
    const handleDelete = async () => {
        if (permissionsLoaded && !canDelete) {
            alert("You do not have permission to delete this customer group.");
            return;
        }
        if (!window.confirm(`Are you sure you want to delete "${formData.group_name || "this customer group"}"?`)) {
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                navigate('/customer-groups');
            } else {
                const err = await response.json().catch(() => ({}));
                alert(err.detail || "Failed to delete customer group");
            }
        } catch (err) {
            console.error("Delete customer group error:", err);
            alert("Failed to delete customer group");
        }
    };

    if (loading) {
        return (
            <div className="pl-form-shell" style={{ alignItems: "center", justifyContent: "center" }}>
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div style={{ color: "var(--pl-text-muted)", fontSize: 13, fontWeight: 600 }}>
                    Loading Customer Group Details...
                </div>
            </div>
        );
    }

    if (!group) {
        return (
            <div className="pl-form-shell">
                <style dangerouslySetInnerHTML={{ __html: css }} />
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate('/customer-groups')}
                        >
                            <div className="green-box">
                                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M19 12H5M12 19l-7-7 7-7" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>
                        <h1 className="clp-title pl-title">Customer Group Not Found</h1>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="pl-form-shell">
            <style dangerouslySetInnerHTML={{ __html: css }} />

            {/* Header (Matching CompanyCreationDetails.jsx) */}
            <div className="clp-header pl-header">
                <div className="clp-header-left pl-header-left">
                    <button
                        type="button"
                        className="uiverse-back-btn"
                        onClick={() => navigate('/customer-groups')}
                        title="Back to Customer Groups"
                    >
                        <div className="green-box">
                            <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                        </div>
                        <span className="btn-label">Go Back</span>
                    </button>

                    <h1 className="clp-title pl-title">
                        {formData.group_name || `Customer Group #${id}`}
                    </h1>

                    <div className="clp-status-pill pl-status-pill">
                        <div className={`clp-status-dot ${isDirty ? "not-saved" : ""}`} />
                        {isDirty ? "Not Saved" : "Saved"}
                    </div>
                </div>

                <div className="clp-header-actions pl-header-actions">
                    {/* Add Child Customer Group Button */}
                    {formData.is_group && permissionsLoaded && canWrite && (
                        <button
                            type="button"
                            className="pl-btn-add-child"
                            onClick={() => navigate("/customer-groups/new", { state: { parent_group_id: id, parent_group_name: formData.group_name } })}
                            title="Add Child Group"
                        >
                            <Plus size={13} />
                            <span>Add Child</span>
                        </button>
                    )}

                    {/* 3D Save Button */}
                    {permissionsLoaded && canWrite && (
                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleUpdate}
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
                    )}
                </div>
            </div>

            {/* Main Body */}
            <div className="pl-body">
                <div className="pl-layout">
                    {/* Main Form Column */}
                    <div className="pl-main-column">
                        <div className="clp-section-stack">
                            {/* SECTION 1: IDENTITY & STRUCTURE */}
                            <div className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">01</div>
                                        <h3 className="pl-section-title">Customer Group Details</h3>
                                    </div>
                                </div>
                                <div className="clp-section-body">

                            <div className="pl-grid-2">
                                {/* Left Column: Group Name, Parent Group & Is Group */}
                                <div className="pl-col">
                                    <div className="pl-field-group">
                                        <label className="pl-field-label">
                                            Customer Group Name <span className="req">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="pl-input"
                                            placeholder="e.g. Commercial Enterprise, Retail, Wholesale"
                                            value={formData.group_name}
                                            onChange={(e) => handleChange("group_name", e.target.value)}
                                            disabled={saving || !canWrite}
                                            required
                                        />
                                    </div>

                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Parent Customer Group</label>
                                        <SearchableSelect
                                            options={groups
                                                .filter(g => String(g.id) !== String(id))
                                                .map(g => ({ id: g.id, name: g.group_name }))
                                            }
                                            value={formData.parent_group_id}
                                            onChange={(val) => handleChange("parent_group_id", val)}
                                            placeholder="Select parent customer group..."
                                            entityName="Customer Group"
                                            valueKey="id"
                                            displayKey="name"
                                            showCreateNew={false}
                                            onAdvancedSearch={() => handleAdvancedSearch('parent_group_id')}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.parent_group_id) {
                                                    navigate(`/customer-groups/${formData.parent_group_id}`);
                                                }
                                            }}
                                        />
                                    </div>

                                    {/* Is Group Checkbox */}
                                    <div style={{ marginTop: "4px" }}>
                                        <label className="pl-checkbox-row">
                                            <input
                                                type="checkbox"
                                                className="pl-checkbox-input"
                                                checked={formData.is_group}
                                                onChange={(e) => handleChange("is_group", e.target.checked)}
                                                disabled={!canWrite}
                                            />
                                            <span className="pl-checkbox-text">Is Group (Folder)</span>
                                        </label>

                                        {formData.is_group && (
                                            <div style={{
                                                background: 'var(--pl-input-bg)',
                                                padding: '12px 14px',
                                                borderRadius: '8px',
                                                border: '1px solid var(--pl-card-border)',
                                                marginTop: '10px'
                                            }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                    <label className="pl-field-label" style={{ margin: 0 }}>Child Customer Groups</label>
                                                    {permissionsLoaded && canWrite && (
                                                        <span
                                                            className="pl-accent-link"
                                                            style={{ fontSize: '11px' }}
                                                            onClick={() => navigate("/customer-groups/new", { state: { parent_group_id: id, parent_group_name: formData.group_name } })}
                                                        >
                                                            + Add Child
                                                        </span>
                                                    )}
                                                </div>
                                                {childGroups.length === 0 ? (
                                                    <div style={{ fontSize: '11.5px', color: 'var(--pl-text-muted)', fontStyle: 'italic' }}>
                                                        No child customer groups found.
                                                    </div>
                                                ) : (
                                                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--pl-text)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                        {childGroups.map(child => (
                                                            <li key={child.id}>
                                                                <span
                                                                    className="pl-accent-link"
                                                                    onClick={() => navigate(`/customer-groups/${child.id}`)}
                                                                >
                                                                    {child.group_name}
                                                                </span>
                                                                <span style={{ color: 'var(--pl-text-muted)', marginLeft: '6px', fontSize: '11px' }}>
                                                                    ({child.is_group ? "Folder" : "Leaf"})
                                                                </span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Column: Defaults & Commercial Policies */}
                                <div className="pl-col">
                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Default Price List</label>
                                        <SearchableSelect
                                            options={priceLists.map(p => ({ name: p.price_list_name, label: p.price_list_name }))}
                                            value={formData.default_price_list}
                                            onChange={(val) => handleChange("default_price_list", val)}
                                            placeholder="Select default price list..."
                                            entityName="Price List"
                                            valueKey="name"
                                            displayKey="name"
                                            onCreateNew={() => setShowCreatePriceListModal(true)}
                                            onAdvancedSearch={() => handleAdvancedSearch('default_price_list')}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                const match = priceLists.find(p => p.price_list_name === formData.default_price_list);
                                                if (match?.id) navigate(`/price-lists/${match.id}`);
                                            }}
                                        />
                                    </div>

                                    <div className="pl-field-group">
                                        <label className="pl-field-label">Default Payment Terms</label>
                                        <SearchableSelect
                                            options={paymentTermsTemplates.map(t => ({ name: t.template_name, label: t.template_name }))}
                                            value={formData.default_payment_terms}
                                            onChange={(val) => handleChange("default_payment_terms", val)}
                                            placeholder="Select payment terms..."
                                            entityName="Payment Terms Template"
                                            valueKey="name"
                                            displayKey="name"
                                            onCreateNew={() => setShowCreatePaymentTermsModal(true)}
                                            onAdvancedSearch={() => handleAdvancedSearch('default_payment_terms')}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                const match = paymentTermsTemplates.find(t => t.template_name === formData.default_payment_terms);
                                                if (match?.id) navigate(`/payment-terms-templates/${match.id}`);
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 2: CREDIT LIMITS */}
                                </div>
                            </div>
                            <div className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">02</div>
                                        <h3 className="pl-section-title">Credit Limits</h3>
                                    </div>
                                </div>
                                <div className="clp-section-body">

                            <div className="pl-table-wrapper">
                                <table className="pl-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "40px", textAlign: "center" }}>#</th>
                                            <th style={{ minWidth: "220px" }}>Company</th>
                                            <th style={{ width: "200px" }}>Credit Limit (₹)</th>
                                            <th style={{ width: "150px", textAlign: "center" }}>Bypass Check</th>
                                            <th style={{ width: "48px", textAlign: "center" }}></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formData.credit_limits.map((limit, index) => (
                                            <tr key={index} style={{ position: 'relative', zIndex: formData.credit_limits.length - index + 20 }}>
                                                <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontSize: "12px" }}>
                                                    {index + 1}
                                                </td>
                                                <td style={{ position: 'relative' }}>
                                                    <SearchableSelect
                                                        options={companies.map(c => ({ id: c.id, name: c.company_name }))}
                                                        value={limit.company_id}
                                                        onChange={(val) => handleCreditLimitChange(index, "company_id", val)}
                                                        placeholder="Select company..."
                                                        entityName="Company"
                                                        onCreateNew={() => setShowCreateCompanyModal(true)}
                                                        onAdvancedSearch={() => handleAdvancedSearch('company')}
                                                        canNavigate={true}
                                                        onNavigateToDetail={() => {
                                                            if (limit.company_id) {
                                                                navigate(`/company/${limit.company_id}`);
                                                            }
                                                        }}
                                                        valueKey="id"
                                                        displayKey="name"
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className="pl-input"
                                                        value={limit.credit_limit === 0 ? "" : limit.credit_limit}
                                                        onChange={e => handleCreditLimitChange(index, "credit_limit", parseFloat(e.target.value) || 0)}
                                                        onFocus={e => e.target.select()}
                                                        placeholder="0.00"
                                                        min="0"
                                                        step="0.01"
                                                    />
                                                </td>
                                                <td style={{ textAlign: "center" }}>
                                                    <input
                                                        type="checkbox"
                                                        className="pl-table-checkbox"
                                                        checked={limit.bypass_credit_limit_check}
                                                        onChange={e => handleCreditLimitChange(index, "bypass_credit_limit_check", e.target.checked)}
                                                    />
                                                </td>
                                                <td style={{ textAlign: "center" }}>
                                                    <button
                                                        type="button"
                                                        className="pl-delete-row-btn"
                                                        onClick={() => removeCreditLimitRow(index)}
                                                        title="Remove row"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <button
                                type="button"
                                className="pl-add-row-btn"
                                onClick={addCreditLimitRow}
                            >
                                <Plus size={13} />
                                Add Row
                            </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Live Summary Sidebar (Accordion Style matching CompanyCreationDetails.jsx) */}
                    <aside className="pl-summary-column">
                        <div className="ls-panel">
                            <div className="ls-panel-head">
                                <div className="ls-panel-title-wrap">
                                    <div className="ls-panel-icon">
                                        <Boxes size={13} />
                                    </div>
                                    <span className="ls-panel-heading">Live Summary</span>
                                </div>
                                <span className="ls-panel-id">{displayId || "01"}</span>
                            </div>

                            {/* Accordion 1: Quick Overview */}
                            <div className="ls-section">
                                <div
                                    className="ls-row"
                                    onClick={() => toggleSidebarSection("overview")}
                                >
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon">
                                            <Boxes size={12} />
                                        </div>
                                        <span className="ls-row-label">Quick Overview</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview" style={{ color: "var(--pl-text, #0f172a)", fontWeight: 700 }}>
                                            {isDirty ? "Not Saved" : "Saved"}
                                        </span>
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
                                            <span className="ls-v" style={{ color: "var(--pl-text, #0f172a)", fontWeight: 700 }}>
                                                {isDirty ? "Not Saved" : "Saved"}
                                            </span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Customer Group</span>
                                            <span className="ls-v">{formData.group_name || "—"}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Node Type</span>
                                            <span className="ls-v">{formData.is_group ? "Folder (Group)" : "Leaf Node"}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Parent Group</span>
                                            <span className="ls-v">{parentName}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Sub-Groups</span>
                                            <span className="ls-v">{childGroups.length} groups</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion 2: Structure & Hierarchy */}
                            <div className="ls-section">
                                <div
                                    className="ls-row"
                                    onClick={() => toggleSidebarSection("structure")}
                                >
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon">
                                            <Globe size={12} />
                                        </div>
                                        <span className="ls-row-label">Structure &amp; Hierarchy</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">{formData.is_group ? "Folder" : "Leaf"}</span>
                                        <svg
                                            className={`ls-chevron ${openSections.structure ? "open" : ""}`}
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                        >
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>

                                <div className={`ls-body ${openSections.structure ? "open" : ""}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Is Group</span>
                                            <span className="ls-v">{formData.is_group ? "Yes (Folder)" : "No (Leaf)"}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Parent Group</span>
                                            <span className="ls-v">{parentName}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Child Groups</span>
                                            <span className="ls-v">{childGroups.length} sub-groups</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Direct Assign</span>
                                            <span className="ls-v">{formData.is_group ? "No (Sub-groups only)" : "Yes (Customers)"}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion 3: Defaults & Commercial */}
                            <div className="ls-section">
                                <div
                                    className="ls-row"
                                    onClick={() => toggleSidebarSection("distribution")}
                                >
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon">
                                            <Layers size={12} />
                                        </div>
                                        <span className="ls-row-label">Defaults &amp; Settings</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">{formData.default_price_list || "Standard"}</span>
                                        <svg
                                            className={`ls-chevron ${openSections.distribution ? "open" : ""}`}
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                        >
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>

                                <div className={`ls-body ${openSections.distribution ? "open" : ""}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Price List</span>
                                            <span className="ls-v">{formData.default_price_list || "—"}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Payment Terms</span>
                                            <span className="ls-v">{formData.default_payment_terms || "—"}</span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Credit Rules</span>
                                            <span className="ls-v">{formData.credit_limits.length} rules</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion 4: Audit & Lifecycle */}
                            <div className="ls-section">
                                <div
                                    className="ls-row"
                                    onClick={() => toggleSidebarSection("audit")}
                                >
                                    <div className="ls-row-left">
                                        <div className="ls-row-icon">
                                            <Clock size={12} />
                                        </div>
                                        <span className="ls-row-label">Audit &amp; Lifecycle</span>
                                    </div>
                                    <div className="ls-row-right">
                                        <span className="ls-row-preview">Active</span>
                                        <svg
                                            className={`ls-chevron ${openSections.audit ? "open" : ""}`}
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                        >
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </div>
                                </div>

                                <div className={`ls-body ${openSections.audit ? "open" : ""}`}>
                                    <div className="ls-body-inner">
                                        <div className="ls-kv">
                                            <span className="ls-k">Created At</span>
                                            <span className="ls-v">
                                                {group.created_at ? new Date(group.created_at).toLocaleDateString() : "—"}
                                            </span>
                                        </div>
                                        <div className="ls-kv">
                                            <span className="ls-k">Last Updated</span>
                                            <span className="ls-v">
                                                {group.updated_at ? new Date(group.updated_at).toLocaleDateString() : (group.created_at ? new Date(group.created_at).toLocaleDateString() : "—")}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Record Actions (Matching CompanyCreationDetails.jsx) */}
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
                                        doctype="customer-groups"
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

            {/* Sub-modals */}
            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch.replace(/_/g, " ")}
                    options={advSearchOptions}
                    onSelect={(val) => {
                        if (activeAdvSearch === 'parent_group_id') {
                            const found = groups.find(g => g.group_name === val);
                            handleChange("parent_group_id", found?.id || null);
                        } else if (activeAdvSearch === 'default_payment_terms') {
                            handleChange("default_payment_terms", val);
                        } else if (activeAdvSearch === 'default_price_list') {
                            handleChange("default_price_list", val);
                        }
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}

            {showCreatePriceListModal && (
                <PriceListModal
                    isOpen={showCreatePriceListModal}
                    onClose={() => setShowCreatePriceListModal(false)}
                    onSubmit={async (newPriceList) => {
                        await fetchPriceLists();
                        if (newPriceList?.price_list_name) {
                            handleChange("default_price_list", newPriceList.price_list_name);
                        }
                        setShowCreatePriceListModal(false);
                    }}
                />
            )}

            {showCreatePaymentTermsModal && (
                <PaymentTermsTemplateModal
                    isOpen={showCreatePaymentTermsModal}
                    onClose={() => setShowCreatePaymentTermsModal(false)}
                    onSubmit={async (newTemplate) => {
                        await fetchPaymentTermsTemplates();
                        if (newTemplate?.template_name) {
                            handleChange("default_payment_terms", newTemplate.template_name);
                        }
                        setShowCreatePaymentTermsModal(false);
                    }}
                />
            )}

            {showCreateCompanyModal && (
                <CompanyCreateModal
                    isOpen={showCreateCompanyModal}
                    onClose={() => setShowCreateCompanyModal(false)}
                    onSubmit={async (newCompany) => {
                        await fetchCompanies();
                        setShowCreateCompanyModal(false);
                    }}
                />
            )}
        </div>
    );
}
