import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    X,
    Users,
    Folder,
    CreditCard,
    Building2,
    ShieldCheck,
    Plus,
    Trash2,
    Search,
    ChevronDown,
    ExternalLink
} from "lucide-react";
import { API_BASE_URL } from "../../config";

import PriceListModal from "../priceList/PriceListModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import PaymentTermsTemplateModal from "../modeOfPayment/PaymentTermsTemplateModal";

const INITIAL_FORM = {
    group_name: "",
    parent_group_id: null,
    is_group: false,
    default_price_list: "",
    default_payment_terms: "",
    credit_limits: [{ company_id: "", credit_limit: 0, bypass_credit_limit_check: false }]
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@500;600;700&display=swap');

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
    min-height: calc(100vh - 64px);
    width: 100%;
    box-sizing: border-box;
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

  /* Sticky Header matching Country/ShippingRule patterns */
  .pl-form-shell .clp-header,
  .pl-form-shell .pl-header {
    height: 48px !important;
    min-height: 48px !important;
    position: sticky;
    top: 0;
    z-index: 100;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 24px;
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
    background: #0D141D;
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
    border-radius: 6px;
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
    border-radius: 4px;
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

  .pl-form-shell .clp-header-actions,
  .pl-form-shell .pl-header-actions {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    flex-shrink: 0 !important;
    width: auto !important;
    margin-left: auto !important;
  }

  /* 3D Primary Button (Exact from CustomerModal / clp-theme.css) */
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

  /* Vibrant 3D Blue Theme in Light Mode (Matching CustomerModal) */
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


  /* Form Body & Cards */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .pl-body::-webkit-scrollbar { width: 6px; }
  .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-form-container {
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
  }
  .clp-section-stack { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .clp-section-card { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 12px; box-shadow: var(--pl-card-shadow); overflow: visible; }
  .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--pl-card-border); }
  .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
  .clp-section-body { padding: 18px 24px; }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 22px 0;
  }

  .card-header,
  .pl-section-header {
    margin-bottom: 6px;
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
    margin: 0;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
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
  }

  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge,
  html:not([data-theme="light"]) .clp-section-number-badge,
  :root:not([data-theme="light"]) .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34d399 !important;
    border: 1px solid rgba(0, 168, 120, 0.3) !important;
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

  /* Checkbox Card */
  .pl-checkbox-card {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    cursor: pointer;
    background: var(--pl-input-bg);
    padding: 12px 14px;
    border-radius: 8px;
    border: 1px solid var(--pl-input-border);
    transition: all 0.15s;
  }
  .pl-checkbox-card:hover {
    border-color: #3b82f6;
  }
  html[data-theme="dark"] .pl-checkbox-card:hover,
  [data-theme="dark"] .pl-checkbox-card:hover,
  html:not([data-theme="light"]) .pl-checkbox-card:hover,
  :root:not([data-theme="light"]) .pl-checkbox-card:hover {
    border-color: #00A878;
  }
  .pl-checkbox-card input[type="checkbox"],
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
  .pl-checkbox-card input[type="checkbox"] {
    margin-top: 2px !important;
  }
  .pl-checkbox-card input[type="checkbox"]::before,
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
  .pl-checkbox-card input[type="checkbox"]::after,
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
  .pl-checkbox-card input[type="checkbox"]:checked,
  .pl-table-checkbox:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }
  .pl-checkbox-card input[type="checkbox"]:checked::before,
  .pl-table-checkbox:checked::before {
    transform: translateX(14.5px) !important;
  }
  .pl-checkbox-card input[type="checkbox"]:checked::after,
  .pl-table-checkbox:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }
  .pl-checkbox-card input[type="checkbox"]:disabled,
  .pl-table-checkbox:disabled {
    opacity: 0.6 !important;
    cursor: not-allowed !important;
  }
  html[data-theme="dark"] .pl-checkbox-card input[type="checkbox"]:not(:checked),
  [data-theme="dark"] .pl-checkbox-card input[type="checkbox"]:not(:checked),
  html[data-theme="dark"] .pl-table-checkbox:not(:checked),
  [data-theme="dark"] .pl-table-checkbox:not(:checked),
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"]:not(:checked),
  [data-theme="dark"] .pl-form-shell input[type="checkbox"]:not(:checked),
  html:not([data-theme="light"]) .pl-checkbox-card input[type="checkbox"]:not(:checked),
  html:not([data-theme="light"]) .pl-table-checkbox:not(:checked),
  :root:not([data-theme="light"]) .pl-checkbox-card input[type="checkbox"]:not(:checked),
  :root:not([data-theme="light"]) .pl-table-checkbox:not(:checked) {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3) !important;
  }
  html[data-theme="dark"] .pl-checkbox-card input[type="checkbox"]:checked,
  [data-theme="dark"] .pl-checkbox-card input[type="checkbox"]:checked,
  html[data-theme="dark"] .pl-table-checkbox:checked,
  [data-theme="dark"] .pl-table-checkbox:checked,
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"]:checked,
  [data-theme="dark"] .pl-form-shell input[type="checkbox"]:checked,
  html:not([data-theme="light"]) .pl-checkbox-card input[type="checkbox"]:checked,
  html:not([data-theme="light"]) .pl-table-checkbox:checked,
  :root:not([data-theme="light"]) .pl-checkbox-card input[type="checkbox"]:checked,
  :root:not([data-theme="light"]) .pl-table-checkbox:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4) !important;
  }
  .pl-checkbox-content {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .pl-checkbox-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--pl-text);
  }
  .pl-checkbox-hint {
    font-size: 11.5px;
    color: var(--pl-text-muted);
  }

  /* Table Styling */
  .pl-table-wrapper {
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    overflow: visible;
    background: var(--pl-card-bg);
    position: relative;
    z-index: 20;
  }
  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    text-align: left;
  }
  .pl-table th {
    background: rgba(0, 0, 0, 0.02);
    padding: 9px 12px;
    font-size: 11px;
    font-weight: 700;
    color: var(--pl-field-label);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--pl-card-border);
  }
  html[data-theme="dark"] .pl-table th,
  [data-theme="dark"] .pl-table th {
    background: #0b0e17;
  }
  .pl-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-card-border);
    vertical-align: middle;
  }
  .pl-table tr:last-child td {
    border-bottom: none;
  }

  .pl-add-row-btn {
    margin-top: 10px;
    height: 30px;
    padding: 0 12px;
    border: 1px dashed var(--pl-card-border);
    border-radius: 6px;
    background: transparent;
    color: var(--pl-text-muted);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.2s;
  }
  .pl-add-row-btn:hover {
    border-color: #3b82f6;
    color: #3b82f6;
    background: rgba(59, 130, 246, 0.05);
  }
  html[data-theme="dark"] .pl-add-row-btn:hover,
  [data-theme="dark"] .pl-add-row-btn:hover,
  html:not([data-theme="light"]) .pl-add-row-btn:hover,
  :root:not([data-theme="light"]) .pl-add-row-btn:hover {
    border-color: #00A878 !important;
    color: #00A878 !important;
    background: rgba(0, 168, 120, 0.08) !important;
  }

  .pl-delete-row-btn {
    background: transparent;
    border: none;
    color: #ef4444;
    cursor: pointer;
    padding: 5px;
    border-radius: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s;
  }
  .pl-delete-row-btn:hover {
    background: rgba(239, 68, 68, 0.1);
  }

  .pl-view-detail-btn {
    height: 32px;
    width: 32px;
    min-width: 32px;
    padding: 0;
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    background: var(--pl-input-bg);
    color: var(--pl-text-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }
  .pl-view-detail-btn:hover {
    border-color: #3b82f6;
    color: #3b82f6;
    background: rgba(59, 130, 246, 0.05);
  }

  /* Dropdown Menu */
  .pl-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
    z-index: 99999;
    overflow: hidden;
  }
  .pl-dropdown-item {
    padding: 8px 12px;
    font-size: 12px;
    color: var(--pl-text);
    cursor: pointer;
    border-bottom: 1px solid var(--pl-card-border);
    transition: background 0.15s;
  }
  .pl-dropdown-item:last-child {
    border-bottom: none;
  }
  .pl-dropdown-item:hover {
    background: rgba(59, 130, 246, 0.08);
    color: #3b82f6;
  }
  .pl-dropdown-item.is-selected {
    background: rgba(59, 130, 246, 0.12);
    font-weight: 600;
    color: #3b82f6;
  }
  .pl-dropdown-create-btn {
    padding: 8px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: #2563eb;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: background 0.15s;
  }
  .pl-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }
  html[data-theme="light"] .pl-dropdown-create-btn,
  [data-theme="light"] .pl-dropdown-create-btn {
    color: #2563eb !important;
  }
  html[data-theme="light"] .pl-dropdown-create-btn:hover,
  [data-theme="light"] .pl-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.08) !important;
  }
  html[data-theme="dark"] .pl-dropdown-create-btn,
  [data-theme="dark"] .pl-dropdown-create-btn,
  html:not([data-theme="light"]) .pl-dropdown-create-btn,
  :root:not([data-theme="light"]) .pl-dropdown-create-btn {
    color: #00A878 !important;
  }
  html[data-theme="dark"] .pl-dropdown-create-btn:hover,
  [data-theme="dark"] .pl-dropdown-create-btn:hover,
  html:not([data-theme="light"]) .pl-dropdown-create-btn:hover,
  :root:not([data-theme="light"]) .pl-dropdown-create-btn:hover {
    background: rgba(0, 168, 120, 0.1) !important;
  }
  .pl-dropdown-adv-btn {
    padding: 8px 12px;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--pl-text-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    border-top: 1px solid var(--pl-card-border);
    transition: background 0.15s;
  }
  .pl-dropdown-adv-btn:hover {
    background: rgba(59, 130, 246, 0.08);
    color: #3b82f6;
  }

  /* Form Footer */
  .pl-form-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
    padding-top: 12px;
  }
  .pl-btn-secondary {
    height: 30px;
    padding: 0 16px;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .pl-btn-secondary:hover {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }

  /* Sub-modals */
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    backdrop-filter: blur(4px);
    padding: 20px;
  }
  .sub-modal-container {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    width: 540px;
    max-width: 95vw;
    max-height: 85vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
  }
  .sub-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid var(--pl-card-border);
  }
  .sub-modal-title {
    margin: 0;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: var(--pl-card-title-color);
  }
  .sub-modal-close {
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--pl-text-muted);
    padding: 4px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .sub-modal-close:hover {
    color: var(--pl-text);
    background: rgba(0, 0, 0, 0.05);
  }
  .sub-modal-body {
    padding: 20px;
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  .sub-modal-results {
    flex: 1;
    overflow-y: auto;
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    margin-bottom: 16px;
    max-height: 240px;
  }
  .sub-modal-result-item {
    padding: 10px 14px;
    cursor: pointer;
    border-bottom: 1px solid var(--pl-card-border);
    font-size: 12.5px;
    color: var(--pl-text);
    transition: background 0.15s;
  }
  .sub-modal-result-item:last-child {
    border-bottom: none;
  }
  .sub-modal-result-item:hover {
    background: rgba(59, 130, 246, 0.08);
    color: #3b82f6;
  }

  /* Full Page presentation even when rendered as a modal */
  .country-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100vw;
    height: 100vh;
    background: var(--pl-bg, #f8fafc);
    display: flex;
    flex-direction: column;
    z-index: 99999;
    padding: 0;
    margin: 0;
    overflow: hidden;
  }
  html[data-theme="dark"] .country-modal-overlay,
  [data-theme="dark"] .country-modal-overlay {
    background: #0b0f19;
  }
  .country-modal-container {
    width: 100vw;
    max-width: 100vw;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    border: none;
    overflow: hidden;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    background: transparent;
  }
  .country-modal-container .pl-form-shell {
    min-height: 100vh;
    height: 100vh;
    max-height: 100vh;
    width: 100vw;
    border-radius: 0;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Responsive Media Queries */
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
    .pl-form-shell .clp-title-row,
    .pl-form-shell .pl-title-row {
      width: auto !important;
      flex: 1 1 auto !important;
      min-width: 0 !important;
      gap: 6px !important;
      align-items: center !important;
      display: flex !important;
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
    .pl-form-shell .clp-title-row,
    .pl-form-shell .pl-title-row {
      gap: 5px !important;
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
      max-width: 105px !important;
    }
    .pl-form-shell .clp-status-pill,
    .pl-form-shell .pl-status-pill {
      padding: 2px 4px !important;
      font-size: 7.5px !important;
      gap: 3px !important;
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


// Reusable SearchableSelect component with Theme Tokens
function SearchableSelect({
    options = [],
    value,
    onChange,
    placeholder,
    entityName,
    onCreateNew,
    onAdvancedSearch,
    canNavigate = false,
    onNavigateToDetail,
    loading = false,
    label = "",
    required = false,
    valueKey = "id",
    displayKey = "name",
    showCreateNew = true,
    disabled = false
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);

    const getDisplayValue = () => {
        if (!value && value !== 0) return "";
        if (options.length > 0 && typeof options[0] === 'object') {
            const found = options.find(opt => opt[valueKey] === value || opt[displayKey] === value);
            return found ? (found[displayKey] || found.label || found.name || "") : String(value);
        }
        return String(value);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                inputRef.current &&
                !inputRef.current.contains(event.target)
            ) {
                setIsOpen(false);
                setSearchTerm("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const safeOptions = Array.isArray(options) ? options : [];
    const filteredOptions = safeOptions.filter(opt => {
        if (!searchTerm.trim()) return true;
        const text = typeof opt === 'object' ? (opt[displayKey] || opt.label || opt.name || "") : String(opt);
        return text.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const handleSelect = (selected) => {
        if (typeof selected === 'object') {
            onChange(selected[valueKey] !== undefined ? selected[valueKey] : selected[displayKey], selected);
        } else {
            onChange(selected);
        }
        setIsOpen(false);
        setSearchTerm("");
    };

    const handleClear = (e) => {
        e.stopPropagation();
        onChange(null);
        setSearchTerm("");
    };

    const displayVal = isOpen ? searchTerm : getDisplayValue();

    return (
        <div className="pl-field-group">
            {label && (
                <label className="pl-field-label">
                    {label} {required && <span className="req">*</span>}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div style={{ position: "relative", flex: 1, zIndex: isOpen ? 99999 : "auto" }} ref={dropdownRef}>
                    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                        <input
                            ref={inputRef}
                            type="text"
                            className="pl-input"
                            value={displayVal}
                            onFocus={() => {
                                if (!disabled && !loading) {
                                    setSearchTerm("");
                                    setIsOpen(true);
                                }
                            }}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                if (!isOpen) setIsOpen(true);
                            }}
                            placeholder={loading ? `Loading ${entityName}...` : placeholder}
                            disabled={disabled || loading}
                            style={{
                                paddingRight: (value && !disabled) ? "48px" : "28px",
                                cursor: disabled ? "not-allowed" : "text"
                            }}
                            autoComplete="off"
                        />
                        <div style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", display: "flex", alignItems: "center", gap: 2 }}>
                            {value && !disabled && (
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    style={{
                                        background: "transparent",
                                        border: "none",
                                        padding: "2px",
                                        cursor: "pointer",
                                        color: "var(--pl-text-muted)",
                                        display: "flex",
                                        alignItems: "center"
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

export default function CustomerGroupModal({
    isOpen,
    onClose,
    onSubmit,
    onSuccess,
    initialData,
    isEditing: isEditingProp
}) {
    const { id: paramId } = useParams();
    const isEditing = isEditingProp !== undefined ? isEditingProp : Boolean(paramId);

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [groups, setGroups] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [paymentTermsTemplates, setPaymentTermsTemplates] = useState([]);
    const navigate = useNavigate();
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);
    const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);
    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreatePaymentTermsModal, setShowCreatePaymentTermsModal] = useState(false);
    const [editingCompanyIndex, setEditingCompanyIndex] = useState(null);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    const currentPathRef = useRef(window.location.pathname + window.location.search);

    const isModalMode = isOpen !== undefined;

    // Save modal state before navigation
    const saveModalState = () => {
        sessionStorage.setItem('customerGroupModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('customerGroupModalIsOpen', 'true');
        sessionStorage.setItem('navigatingFromCustomerGroupModal', 'true');
        sessionStorage.setItem('customerGroupModalPath', window.location.pathname);
    };

    // Restore modal state on return
    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('customerGroupModalFormData');
        const navigatingBack = sessionStorage.getItem('navigatingFromCustomerGroupModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                const parsedData = JSON.parse(savedFormData);
                if (!parsedData.credit_limits || parsedData.credit_limits.length === 0) {
                    parsedData.credit_limits = [{
                        company_id: "",
                        credit_limit: 0,
                        bypass_credit_limit_check: false
                    }];
                }
                setFormData(parsedData);
                sessionStorage.removeItem('navigatingFromCustomerGroupModal');
                sessionStorage.removeItem('customerGroupModalFormData');
                sessionStorage.removeItem('customerGroupModalIsOpen');
                sessionStorage.removeItem('customerGroupModalPath');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    // Fetch all reference data
    const fetchGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setGroups(data);
            }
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
            if (res.ok) {
                const data = await res.json();
                setPaymentTermsTemplates(data);
            }
        } catch (e) { console.error(e); }
    };

    // Handle browser back button - close sub-modals first
    useEffect(() => {
        const handlePopState = (event) => {
            if (showCreatePriceListModal || showCreateCompanyModal || showCreatePaymentTermsModal || activeAdvSearch) {
                setShowCreatePriceListModal(false);
                setShowCreateCompanyModal(false);
                setShowCreatePaymentTermsModal(false);
                setActiveAdvSearch(null);
                window.history.replaceState(null, '', currentPathRef.current);
                event.preventDefault();
            } else if (isModalMode && isOpen && onClose) {
                onClose();
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [showCreatePriceListModal, showCreateCompanyModal, showCreatePaymentTermsModal, activeAdvSearch, isOpen, onClose, isModalMode]);

    // Push/pop state tracking for modal
    useEffect(() => {
        if (isModalMode && isOpen) {
            const modalState = { modal: 'customerGroup' };
            window.history.pushState(modalState, '', window.location.href);
            currentPathRef.current = window.location.pathname + window.location.search;
        }
    }, [isModalMode, isOpen]);

    // Initial data loading & state restoration
    useEffect(() => {
        if (!isModalMode || isOpen) {
            const restored = restoreModalState();

            if (!restored) {
                if (initialData) {
                    setFormData({
                        ...initialData,
                        credit_limits: initialData.credit_limits?.length > 0
                            ? initialData.credit_limits
                            : [{ company_id: "", credit_limit: 0, bypass_credit_limit_check: false }]
                    });
                } else if (paramId) {
                    const fetchSingle = async () => {
                        try {
                            const res = await fetch(`${API_BASE_URL}/customer-groups/${paramId}`, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            if (res.ok) {
                                const data = await res.json();
                                setFormData({
                                    ...data,
                                    credit_limits: data.credit_limits?.length > 0
                                        ? data.credit_limits
                                        : [{ company_id: "", credit_limit: 0, bypass_credit_limit_check: false }]
                                });
                            }
                        } catch (e) {
                            console.error("Failed to load customer group:", e);
                        }
                    };
                    fetchSingle();
                } else {
                    setFormData(INITIAL_FORM);
                }
            }

            fetchGroups();
            fetchCompanies();
            fetchPriceLists();
            fetchPaymentTermsTemplates();
        }
    }, [isOpen, initialData, paramId, isModalMode]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAdvancedSearch = (field) => {
        window.history.pushState({ modal: 'advSearch' }, '');
        let options = [];
        switch (field) {
            case 'default_price_list':
                options = priceLists.map(pl => pl.price_list_name);
                break;
            case 'default_payment_terms':
                options = paymentTermsTemplates.map(pt => pt.template_name);
                break;
            case 'parent_group_id':
                options = groups.filter(g => g.group_name !== "All Customer Groups").map(g => g.group_name);
                break;
            case 'company':
                options = companies.map(c => c.company_name);
                break;
            default:
                options = [];
        }
        setActiveAdvSearch(field);
        setAdvSearchOptions(options);
    };

    const handleParentGroupChange = (value, selectedGroup) => {
        if (typeof value === 'number') {
            setFormData(prev => ({ ...prev, parent_group_id: value }));
        } else if (selectedGroup) {
            setFormData(prev => ({ ...prev, parent_group_id: selectedGroup.id }));
        } else if (!value) {
            setFormData(prev => ({ ...prev, parent_group_id: null }));
        } else {
            const found = groups.find(g => g.group_name === value);
            setFormData(prev => ({ ...prev, parent_group_id: found?.id || null }));
        }
    };

    const handleCreditLimitChange = (index, field, value) => {
        const updated = [...formData.credit_limits];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, credit_limits: updated }));
    };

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
        if (formData.credit_limits.length <= 1) return;
        const updated = formData.credit_limits.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, credit_limits: updated }));
    };

    const handleBack = () => {
        if (onClose) {
            onClose();
        } else {
            navigate('/customer-groups');
        }
    };

    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!formData.group_name || !formData.group_name.trim()) {
            alert("Customer Group Name is required.");
            return;
        }

        setLoading(true);

        const payload = {
            ...formData,
            group_name: formData.group_name.trim(),
            credit_limits: formData.credit_limits.filter(cl => cl.company_id !== "" && cl.company_id !== null && cl.company_id !== undefined)
        };

        try {
            const editId = initialData?.id || paramId;
            const url = isEditing
                ? `${API_BASE_URL}/customer-groups/${editId}`
                : `${API_BASE_URL}/customer-groups`;
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                const savedData = await response.json().catch(() => ({}));
                if (onSubmit) onSubmit(savedData);
                if (onSuccess) onSuccess(savedData);
                if (!isEditing) setFormData(INITIAL_FORM);
                if (onClose) {
                    onClose();
                } else {
                    navigate('/customer-groups');
                }
            } else {
                const err = await response.json().catch(() => ({}));
                alert(err.detail || "Error saving customer group");
            }
        } catch (error) {
            console.error("Save error:", error);
            alert("Error connecting to server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Prepare group options for parent group dropdown
    const groupOptions = useMemo(() => {
        return groups
            .filter(g => g.group_name !== "All Customer Groups" && (!initialData?.id || g.id !== initialData.id))
            .map(g => ({ id: g.id, name: g.group_name }));
    }, [groups, initialData]);

    if (isModalMode && !isOpen) return null;

    const formContent = (
        <div className="pl-form-shell">
            <style dangerouslySetInnerHTML={{ __html: css }} />

            {/* Header (Matching CountryCreateForm & CreatePickList patterns) */}
            <div className="clp-header pl-header">
                <div className="clp-header-left pl-header-left">
                    <div className="clp-title-row pl-title-row">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={handleBack}
                        >
                            <div className="green-box">
                                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M19 12H5M12 19l-7-7 7-7" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <h1 className="clp-title pl-title">
                            {isEditing ? `Edit ${getDoctypeAlias('Customer Group')}` : `New ${getDoctypeAlias('Customer Group')}`}
                        </h1>

                        <div className="clp-status-pill pl-status-pill">
                            <div className={`clp-status-dot ${isEditing ? "" : "not-saved"}`} />
                            {isEditing ? "Editing" : "Not Saved"}
                        </div>
                    </div>
                </div>

                <div className="clp-header-actions pl-header-actions">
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
                                    {loading ? "Saving..." : (isEditing ? "Update" : "Save")}
                                </span>
                            </div>
                        </div>
                    </button>
                </div>
            </div>

            {/* Form Body */}
            <div className="pl-body">
                <div className="clp-section-stack">
                    {/* Section 1: Customer Group Details */}
                    <div className="clp-section-card">
                        <div className="clp-section-header">
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">01</div>
                                <h3 className="pl-section-title">Basic Information</h3>
                            </div>
                        </div>
                        <div className="clp-section-body">
                    <div style={{ fontSize: "12px", color: "var(--pl-text-muted)", marginBottom: "16px" }}>
                        Configure group identity, hierarchical structure, and default pricing/terms.
                    </div>

                    <div className="pl-grid-2">
                        {/* Left Column */}
                        <div className="pl-col">
                            <div className="pl-field-group">
                                <label className="pl-field-label">
                                    Customer Group Name <span className="req">*</span>
                                </label>
                                <input
                                    type="text"
                                    className="pl-input"
                                    required
                                    autoFocus
                                    value={formData.group_name}
                                    onChange={e => handleChange("group_name", e.target.value)}
                                    placeholder="e.g., Commercial, Retail, Government..."
                                />
                            </div>

                            <SearchableSelect
                                options={groupOptions}
                                value={formData.parent_group_id}
                                onChange={handleParentGroupChange}
                                placeholder="Select parent group..."
                                entityName="Customer Group"
                                onAdvancedSearch={() => handleAdvancedSearch('parent_group_id')}
                                canNavigate={true}
                                onNavigateToDetail={() => {
                                    if (formData.parent_group_id && groups.length > 0) {
                                        const found = groups.find(g => g.id === formData.parent_group_id);
                                        if (found?.id) {
                                            saveModalState();
                                            navigate(`/customer-groups/${found.id}`);
                                        }
                                    }
                                }}
                                label="Parent Customer Group"
                                valueKey="id"
                                displayKey="name"
                                showCreateNew={false}
                            />
                        </div>

                        {/* Right Column */}
                        <div className="pl-col">
                            <SearchableSelect
                                options={priceLists.map(pl => pl.price_list_name)}
                                value={formData.default_price_list}
                                onChange={(val) => handleChange("default_price_list", val || "")}
                                placeholder="Select price list..."
                                entityName="Price List"
                                onCreateNew={() => {
                                    window.history.pushState({ modal: 'priceList' }, '');
                                    saveModalState();
                                    setShowCreatePriceListModal(true);
                                }}
                                onAdvancedSearch={() => handleAdvancedSearch('default_price_list')}
                                canNavigate={true}
                                onNavigateToDetail={() => {
                                    if (formData.default_price_list && priceLists.length > 0) {
                                        const found = priceLists.find(pl => pl.price_list_name === formData.default_price_list);
                                        if (found?.id) {
                                            saveModalState();
                                            navigate(`/price-lists/${found.id}`);
                                        }
                                    }
                                }}
                                label="Default Price List"
                            />

                            <SearchableSelect
                                options={paymentTermsTemplates.map(pt => pt.template_name)}
                                value={formData.default_payment_terms}
                                onChange={(val) => handleChange("default_payment_terms", val || "")}
                                placeholder="Select payment terms template..."
                                entityName="Payment Terms Template"
                                onCreateNew={() => {
                                    window.history.pushState({ modal: 'paymentTerms' }, '');
                                    saveModalState();
                                    setShowCreatePaymentTermsModal(true);
                                }}
                                onAdvancedSearch={() => handleAdvancedSearch('default_payment_terms')}
                                canNavigate={true}
                                onNavigateToDetail={async () => {
                                    if (!formData.default_payment_terms) return;
                                    try {
                                        let found = paymentTermsTemplates.find(pt => pt.template_name === formData.default_payment_terms);
                                        if (!found?.id) {
                                            const res = await fetch(`${API_BASE_URL}/payment-terms-templates?template_name=${encodeURIComponent(formData.default_payment_terms)}`, {
                                                headers: { Authorization: `Bearer ${token}` }
                                            });
                                            if (res.ok) {
                                                const data = await res.json();
                                                if (Array.isArray(data) && data.length > 0) found = data[0];
                                            }
                                        }
                                        if (found?.id) {
                                            saveModalState();
                                            navigate(`/payment-terms-templates/${found.id}`);
                                        } else {
                                            alert(`Payment terms template "${formData.default_payment_terms}" not found.`);
                                        }
                                    } catch (err) {
                                        console.error("Error loading template details:", err);
                                    }
                                }}
                                label="Default Payment Terms"
                            />
                        </div>
                    </div>

                    {/* Is Group Checkbox */}
                    <div style={{ marginTop: "16px" }}>
                        <label className="pl-checkbox-card">
                            <input
                                type="checkbox"
                                checked={formData.is_group}
                                onChange={e => handleChange("is_group", e.target.checked)}
                            />
                            <div className="pl-checkbox-content">
                                <span className="pl-checkbox-title">Is Group (Folder)</span>
                                <span className="pl-checkbox-hint">
                                    Check this if this group will contain other customer sub-groups. Only leaf nodes (non-group) can be assigned directly to customer records.
                                </span>
                            </div>
                        </label>
                    </div>

                    {/* Section 2: Credit Limits */}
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
                    <div style={{ fontSize: "12px", color: "var(--pl-text-muted)", marginBottom: "14px" }}>
                        Define company-wise credit limits and bypass rules for customers categorized under this group.
                    </div>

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
                                                onCreateNew={() => {
                                                    window.history.pushState({ modal: 'company' }, '');
                                                    saveModalState();
                                                    setEditingCompanyIndex(index);
                                                    setShowCreateCompanyModal(true);
                                                }}
                                                onAdvancedSearch={() => handleAdvancedSearch('company')}
                                                canNavigate={true}
                                                onNavigateToDetail={() => {
                                                    if (limit.company_id) {
                                                        saveModalState();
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

            {/* Sub-modals with clean state & history handlers */}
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
                        } else {
                            handleChange(activeAdvSearch, val);
                        }
                        setActiveAdvSearch(null);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    onClose={() => {
                        setActiveAdvSearch(null);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                />
            )}

            {showCreatePriceListModal && (
                <PriceListModal
                    isOpen={showCreatePriceListModal}
                    onClose={() => {
                        setShowCreatePriceListModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    onSubmit={async (newPriceList) => {
                        await fetchPriceLists();
                        if (newPriceList?.price_list_name) {
                            handleChange("default_price_list", newPriceList.price_list_name);
                        }
                        setShowCreatePriceListModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                />
            )}

            {showCreatePaymentTermsModal && (
                <PaymentTermsTemplateModal
                    isOpen={showCreatePaymentTermsModal}
                    onClose={() => {
                        setShowCreatePaymentTermsModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    initialData={null}
                    isEditing={false}
                    onSubmit={async (newTemplate) => {
                        await fetchPaymentTermsTemplates();
                        if (newTemplate?.template_name) {
                            handleChange("default_payment_terms", newTemplate.template_name);
                        }
                        setShowCreatePaymentTermsModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                />
            )}

            {showCreateCompanyModal && (
                <CompanyCreateModal
                    isOpen={showCreateCompanyModal}
                    onClose={() => {
                        setShowCreateCompanyModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    onSuccess={async (newCompany) => {
                        await fetchCompanies();
                        if (newCompany?.company_name && editingCompanyIndex !== null) {
                            const found = companies.find(c => c.company_name === newCompany.company_name);
                            if (found) {
                                handleCreditLimitChange(editingCompanyIndex, "company_id", found.id);
                                setEditingCompanyIndex(null);
                            }
                        }
                        setShowCreateCompanyModal(false);
                        window.history.replaceState(null, '', currentPathRef.current);
                    }}
                    isEditing={false}
                />
            )}
        </div>
    );

    if (isModalMode) {
        return (
            <div className="country-modal-overlay" onClick={handleBack}>
                <div className="country-modal-container" onClick={e => e.stopPropagation()}>
                    {formContent}
                </div>
            </div>
        );
    }

    return formContent;
}
