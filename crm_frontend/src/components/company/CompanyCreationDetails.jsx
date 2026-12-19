import { getDoctypeAlias } from "../../utils/doctypeAliases";
import PermissionGuard from "../PermissionGuard";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Boxes,
  Building2,
  Globe,
  MapPin,
  Briefcase,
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
  Save,
  Clock,
  Layers,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getTaxRuleForCountry } from "../../utils/taxRules";
import RecordSidebar from "../common/RecordSidebar";
import ToggleSwitch from "../common/ToggleSwitch";

// Submodals
import CompanyCreateModal from "./CompanyCreateModal";
import CountryCreateForm from "../country/CountryCreateForm";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const INITIAL_FORM = {
  company_name: "",
  abbr: "",
  default_currency: "",
  country: "",
  is_group: false,
  default_holiday_list: "",
  default_letter_head: "",
  tax_id: "",
  domain: "",
  date_of_establishment: "",
  parent_company_id: "",
  registration_details: "",
  allow_lead_distribution: false,
  lead_distribution_type: "",
  custom_fields: {}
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

  /* Header (Matching CountryDetailsPage & SupplierDeatails) */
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
    opacity: 1 !important;
    transform: none !important;
  }

  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn {
    background: #111726;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box,
  html[data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #cbd5e1;
  }

  .pl-form-shell .clp-title-row,
  .pl-form-shell .pl-title-row {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
    min-width: 0 !important;
    flex: 1 1 auto !important;
    width: auto !important;
  }

  .clp-title, .pl-title {
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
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
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
    background: #1e293b;
    color: #cbd5e1;
    border-color: #334155;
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

  /* Secondary Buttons */
  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 10px;
    border-radius: 7px;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
    text-decoration: none;
  }
  .pl-btn-secondary:hover {
    background: var(--pl-btn-secondary-hover-bg);
  }

  .pl-btn-danger {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    padding: 0 10px;
    border-radius: 7px;
    border: 1px solid rgba(239, 68, 68, 0.3);
    background: rgba(239, 68, 68, 0.08);
    color: #ef4444;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
  }
  .pl-btn-danger:hover {
    background: rgba(239, 68, 68, 0.16);
    border-color: rgba(239, 68, 68, 0.5);
  }

  /* Add Child Pill Button (Soft Blue in Light, Soft Green in Dark) */
  .pl-btn-add-child {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 12px;
    border-radius: 7px;
    border: 1px solid rgba(37, 99, 235, 0.28);
    background: rgba(37, 99, 235, 0.08);
    color: #2563eb;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
    outline: none;
    font-family: inherit;
  }
  .pl-btn-add-child:hover {
    background: rgba(37, 99, 235, 0.18);
    border-color: rgba(37, 99, 235, 0.5);
    color: #1d4ed8;
  }
  html[data-theme="dark"] .pl-btn-add-child,
  [data-theme="dark"] .pl-btn-add-child,
  html:not([data-theme="light"]) .pl-btn-add-child,
  :root:not([data-theme="light"]) .pl-btn-add-child {
    background: rgba(0, 168, 120, 0.12) !important;
    border-color: rgba(0, 168, 120, 0.35) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .pl-btn-add-child:hover,
  [data-theme="dark"] .pl-btn-add-child:hover,
  html:not([data-theme="light"]) .pl-btn-add-child:hover,
  :root:not([data-theme="light"]) .pl-btn-add-child:hover {
    background: rgba(0, 168, 120, 0.22) !important;
    border-color: rgba(0, 168, 120, 0.55) !important;
    color: #00bf8a !important;
  }
  html[data-theme="light"] .pl-btn-add-child,
  [data-theme="light"] .pl-btn-add-child {
    background: rgba(37, 99, 235, 0.08) !important;
    border-color: rgba(37, 99, 235, 0.28) !important;
    color: #2563eb !important;
  }
  html[data-theme="light"] .pl-btn-add-child:hover,
  [data-theme="light"] .pl-btn-add-child:hover {
    background: rgba(37, 99, 235, 0.18) !important;
    border-color: rgba(37, 99, 235, 0.5) !important;
    color: #1d4ed8 !important;
  }

  /* 3D Primary Button (Exact from CompanyCreateModal) */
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
  .primary-btn-3d:disabled {
    cursor: not-allowed;
    opacity: 0.6;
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

  /* Blue 3D in Light Mode (Exact from CompanyCreateModal) */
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

  /* Three dots More options button and dropdown */
  .clp-more-menu-btn {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    color: var(--pl-text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .clp-more-menu-btn:hover {
    background: var(--pl-btn-secondary-hover-bg);
    color: var(--pl-text);
    border-color: var(--pl-input-border);
  }
  .clp-more-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.15);
    z-index: 1000;
    min-width: 160px;
    padding: 4px 0;
  }
  .clp-more-dropdown-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--pl-text);
    cursor: pointer;
    transition: background 0.12s;
  }
  .clp-more-dropdown-item:hover {
    background: var(--pl-btn-secondary-hover-bg);
    color: #10b981;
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
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 20px 24px;
    box-shadow: var(--pl-card-shadow);
    box-sizing: border-box;
  }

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
  .ls-record-body .record-sidebar-row {
    padding: 9px 0 !important;
    border-bottom: 1px solid #f1f5f9 !important;
  }
  .ls-record-body .record-sidebar-row:last-child {
    border-bottom: none !important;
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
  html[data-theme="dark"] .ls-record-body .record-sidebar-root, [data-theme="dark"] .ls-record-body .record-sidebar-root { background: transparent !important; border: none !important; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row, [data-theme="dark"] .ls-record-body .record-sidebar-row { border-color: #1E293B !important; }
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

  /* Supplier Section Header and Number Badge */
  #company-detail-form.pl-form-container {
    background: transparent !important;
    border: none !important;
    padding: 0 !important;
    box-shadow: none !important;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .pl-section-item {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 20px 24px;
    box-shadow: var(--pl-card-shadow);
    overflow: visible;
  }

  .card-header,
  .pl-section-header {
    margin-bottom: 18px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--pl-card-border);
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
  html[data-theme="dark"] .clp-section-number-badge {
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

  .pl-input, .pl-select, .pl-textarea {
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
    font-family: 'Inter', sans-serif;
  }
  .pl-input, .pl-select {
    height: 32px;
  }
  .pl-textarea {
    padding: 8px 10px;
    resize: vertical;
    min-height: 84px;
    line-height: 1.5;
  }

  /* Focus Glow: Green in Dark Theme, Blue in Light Theme */
  .pl-input:focus,
  .pl-select:focus,
  .pl-textarea:focus,
  html[data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-select:focus,
  html[data-theme="dark"] .pl-textarea:focus,
  [data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .pl-textarea:focus,
  html:not([data-theme="light"]) .pl-input:focus,
  html:not([data-theme="light"]) .pl-select:focus,
  html:not([data-theme="light"]) .pl-textarea:focus,
  :root:not([data-theme="light"]) .pl-input:focus,
  :root:not([data-theme="light"]) .pl-select:focus,
  :root:not([data-theme="light"]) .pl-textarea:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
    outline: none !important;
  }

  html[data-theme="light"] .pl-input:focus,
  html[data-theme="light"] .pl-select:focus,
  html[data-theme="light"] .pl-textarea:focus,
  [data-theme="light"] .pl-input:focus,
  [data-theme="light"] .pl-select:focus,
  [data-theme="light"] .pl-textarea:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
    outline: none !important;
  }
  .pl-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

  .pl-field-hint {
    font-size: 11px;
    color: var(--pl-text-muted);
    margin-top: 2px;
    line-height: 1.4;
  }

  /* Checkbox styling */
  .pl-checkbox-row {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    user-select: none;
    margin-top: 4px;
  }
  .pl-checkbox-input {
    width: 16px;
    height: 16px;
    accent-color: #2563eb;
    cursor: pointer;
    margin: 0;
  }
  html[data-theme="dark"] .pl-checkbox-input,
  [data-theme="dark"] .pl-checkbox-input,
  html:not([data-theme="light"]) .pl-checkbox-input,
  :root:not([data-theme="light"]) .pl-checkbox-input {
    accent-color: #00A878 !important;
  }
  html[data-theme="light"] .pl-checkbox-input,
  [data-theme="light"] .pl-checkbox-input {
    accent-color: #2563eb !important;
  }
  .pl-checkbox-text {
    font-size: 12px;
    font-weight: 500;
    color: var(--pl-text);
  }

  /* Dropdown sub-actions and item styling */
  .pl-dropdown-create-btn {
    padding: 8px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: #2563eb;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: background-color 0.15s, color 0.15s;
  }
  .pl-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.06);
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
    background: rgba(0, 168, 120, 0.08) !important;
  }
  html[data-theme="light"] .pl-dropdown-create-btn,
  [data-theme="light"] .pl-dropdown-create-btn {
    color: #2563eb !important;
  }
  html[data-theme="light"] .pl-dropdown-create-btn:hover,
  [data-theme="light"] .pl-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.06) !important;
  }

  .pl-dropdown-item {
    padding: 8px 12px;
    font-size: 12px;
    cursor: pointer;
    color: var(--pl-text);
    transition: background-color 0.12s;
  }
  .pl-dropdown-item:hover {
    background: rgba(0, 0, 0, 0.04);
  }
  html[data-theme="dark"] .pl-dropdown-item:hover,
  [data-theme="dark"] .pl-dropdown-item:hover {
    background: rgba(255, 255, 255, 0.04);
  }
  .pl-dropdown-item.is-selected {
    color: #2563eb;
    font-weight: 600;
    background: rgba(37, 99, 235, 0.08);
  }
  html[data-theme="dark"] .pl-dropdown-item.is-selected,
  [data-theme="dark"] .pl-dropdown-item.is-selected,
  html:not([data-theme="light"]) .pl-dropdown-item.is-selected,
  :root:not([data-theme="light"]) .pl-dropdown-item.is-selected {
    color: #00A878 !important;
    background: rgba(0, 168, 120, 0.08) !important;
  }
  html[data-theme="light"] .pl-dropdown-item.is-selected,
  [data-theme="light"] .pl-dropdown-item.is-selected {
    color: #2563eb !important;
    background: rgba(37, 99, 235, 0.08) !important;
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
  html[data-theme="light"] .pl-accent-link,
  [data-theme="light"] .pl-accent-link {
    color: #2563eb !important;
  }

  /* Modal Overlays for sub-creations */
  .company-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.7);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }
  .company-modal-container {
    width: 100%;
    max-width: 1040px;
    max-height: 92vh;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
    display: flex;
    flex-direction: column;
  }

  .company-sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
  }

  /* Responsive Header Single Line */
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
      max-width: 140px !important;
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
    .pl-form-shell .primary-btn-3d {
      flex: none !important;
      width: auto !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner {
      height: 27px !important;
      min-height: 27px !important;
      padding: 0 9px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 10.5px !important;
      gap: 4px !important;
    }
    .pl-btn-secondary,
    .pl-btn-danger {
      height: 27px !important;
      padding: 0 8px !important;
      font-size: 10px !important;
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
      width: 78px !important;
      min-width: 78px !important;
      height: 27px !important;
      padding-right: 6px !important;
    }
    .pl-form-shell .clp-title,
    .pl-form-shell .pl-title {
      font-size: 12.5px !important;
      max-width: 105px !important;
    }
    .pl-form-shell .clp-status-pill,
    .pl-form-shell .pl-status-pill {
      padding: 2px 4px !important;
      font-size: 8px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner {
      padding: 0 8px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 10px !important;
    }
  }
`;

// --- ADVANCED SEARCH MODAL ---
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
    <div className="company-sub-modal-overlay" onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--pl-card-bg)",
          color: "var(--pl-text)",
          border: "1px solid var(--pl-card-border)",
          borderRadius: 14,
          width: 580,
          maxWidth: "92vw",
          maxHeight: "80vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 50px rgba(0,0,0,0.35)"
        }}
      >
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 20px",
          borderBottom: "1px solid var(--pl-card-border)"
        }}>
          <h4 style={{ margin: 0, fontFamily: "DM Sans, sans-serif", fontSize: 16, fontWeight: 700 }}>
            Advanced Search — {title}
          </h4>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--pl-text-muted)",
              cursor: "pointer",
              padding: "4px"
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: "16px 20px", flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ marginBottom: 12 }}>
            <input
              type="text"
              className="pl-input"
              placeholder="e.g., %tech%, %corp, or term"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              autoFocus
            />
            <div style={{ fontSize: 11, color: "var(--pl-text-muted)", marginTop: 6 }}>
              Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
            </div>
          </div>

          <div style={{
            flex: 1,
            overflowY: "auto",
            border: "1px solid var(--pl-card-border)",
            borderRadius: 8,
            marginBottom: 16
          }}>
            {filtered.length > 0 ? filtered.map(opt => (
              <div
                key={opt}
                onClick={() => { onSelect(opt); onClose(); }}
                style={{
                  padding: "10px 14px",
                  cursor: "pointer",
                  borderBottom: "1px solid var(--pl-card-border)",
                  fontSize: 13,
                  transition: "background 0.15s"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(0, 168, 120, 0.08)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                {opt}
              </div>
            )) : (
              <div style={{ padding: 30, textAlign: "center", color: "var(--pl-text-muted)", fontSize: 12 }}>
                No results found
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              onClick={onClose}
              style={{
                padding: "6px 16px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: 600,
                background: "var(--pl-input-bg)",
                border: "1px solid var(--pl-input-border)",
                color: "var(--pl-text)",
                cursor: "pointer"
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- TYPEABLE SEARCHABLE SELECT SUB-COMPONENT ---
function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  onAdvancedSearch,
  onNavigateToDetail,
  canNavigate = false,
  loading = false,
  label = "",
  required = false,
  disabled = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value != null ? String(value) : "");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setInputValue(value != null ? String(value) : "");
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const safeOptions = Array.isArray(options) ? options : [];
  const filteredOptions = safeOptions.filter(opt => {
    if (!opt) return false;
    const str = typeof opt === "string" ? opt : (opt.label || opt.value || "");
    return str.toLowerCase().includes(String(inputValue || "").toLowerCase());
  });

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);
    if (!isOpen) setIsOpen(true);
  };

  const handleSelectOption = (opt) => {
    const optValue = typeof opt === "string" ? opt : (opt.value ?? opt.label ?? "");
    setInputValue(optValue);
    onChange(optValue);
    setIsOpen(false);
  };

  return (
    <div className="pl-field-group">
      {label && (
        <label className="pl-field-label">
          {label} {required && <span className="req">*</span>}
        </label>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1 }} ref={dropdownRef}>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              ref={inputRef}
              type="text"
              className="pl-input"
              value={inputValue}
              onChange={handleInputChange}
              onFocus={() => !disabled && !loading && setIsOpen(true)}
              onClick={() => !disabled && !loading && setIsOpen(true)}
              placeholder={loading ? "Loading..." : (placeholder || "Type or select...")}
              disabled={disabled || loading}
              style={{
                paddingRight: "28px",
                cursor: disabled ? "not-allowed" : "text"
              }}
              autoComplete="off"
            />
            <div
              onClick={() => {
                if (!disabled && !loading) {
                  setIsOpen(!isOpen);
                  inputRef.current?.focus();
                }
              }}
              style={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                cursor: disabled ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "2px",
                color: "var(--pl-text-muted)",
                pointerEvents: "auto"
              }}
              title="Toggle list"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                style={{
                  transform: isOpen ? "rotate(180deg)" : "none",
                  transition: "transform 0.15s"
                }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>

          {isOpen && !disabled && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                left: 0,
                right: 0,
                background: "var(--pl-card-bg)",
                border: "1px solid var(--pl-card-border)",
                borderRadius: "8px",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
                zIndex: 9999,
                overflow: "hidden"
              }}
            >
              <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((option, idx) => {
                    const optLabel = typeof option === "string" ? option : (option.label || option.value || "");
                    const isSelected = optLabel === inputValue;
                    return (
                      <div
                        key={idx}
                        className={`pl-dropdown-item ${isSelected ? "is-selected" : ""}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectOption(option);
                        }}
                      >
                        {optLabel}
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: "10px 12px", textAlign: "center", fontSize: "11.5px", color: "var(--pl-text-muted)" }}>
                    No matching options
                  </div>
                )}
              </div>

              {(onCreateNew || onAdvancedSearch) && (
                <div style={{ borderTop: "1px solid var(--pl-card-border)", background: "rgba(0, 0, 0, 0.02)" }}>
                  {onCreateNew && (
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
                      style={{
                        padding: "8px 12px",
                        fontSize: "11.5px",
                        fontWeight: 500,
                        color: "var(--pl-text-muted)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        borderTop: onCreateNew ? "1px solid var(--pl-card-border)" : "none"
                      }}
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
            style={{
              height: "32px",
              width: "32px",
              padding: 0,
              border: "1px solid var(--pl-input-border)",
              borderRadius: "7px",
              background: "var(--pl-input-bg)",
              color: "var(--pl-text-muted)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0
            }}
            title={`View ${value} details`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

// --- MAIN COMPONENT ---
export default function CompanyCreationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [company, setCompany] = useState(null);
  const [formData, setFormData] = useState(null);
  const [originalData, setOriginalData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  // Raw Lookup data
  const [companiesRaw, setCompaniesRaw] = useState([]);
  const [countriesRaw, setCountriesRaw] = useState([]);
  const [currenciesRaw, setCurrenciesRaw] = useState([]);

  // Submodals
  const [isAddChildModalOpen, setIsAddChildModalOpen] = useState(false);
  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
  const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);

  // Advanced search modal
  const [activeAdvSearch, setActiveAdvSearch] = useState(false);
  const [advSearchField, setAdvSearchField] = useState(null);
  const [advSearchOptions, setAdvSearchOptions] = useState([]);

  // Live Summary Accordion State (Multiple sections can be open simultaneously)
  const [openSections, setOpenSections] = useState({
    overview: true,
    structure: false,
    distribution: false,
    audit: false
  });
  const toggleSidebarSection = (sectionKey) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  // Customization
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('company-detail-form');
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const companyCustom = useDocTypeCustomization("Company", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData?.custom_fields
  });

  const {
    getFieldProperty = (fn, def = {}) => ({ ...def }),
    isFieldHidden = () => false,
    isFieldRequired = () => false,
    isFieldReadOnly = () => false,
    getFieldOrder = (fn, def = 0) => def,
    isSectionHidden = () => false,
    getSectionProperty = (sec, def = {}) => ({ ...def }),
    getCustomSections = () => [],
    getSectionCustomFields = () => [],
    sections: customSectionsList = []
  } = companyCustom || {};

  // Record Actions State
  const [assignedTo, setAssignedTo] = useState("");
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/users`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setOwnerOptions(data);
        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
      })
      .catch(() => { });
  }, []);

  // Fetch Company Details
  const fetchCompanyDetails = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCompany(data);
        if (data?.assigned_to) setAssignedTo(data.assigned_to);
        if (data?.tags) {
          setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
        }
        const normalized = {
          company_name: data.company_name || "",
          abbr: data.abbr || "",
          default_currency: data.default_currency || "",
          country: data.country || "",
          is_group: !!data.is_group,
          default_holiday_list: data.default_holiday_list || "",
          default_letter_head: data.default_letter_head || "",
          tax_id: data.tax_id || "",
          domain: data.domain || "",
          date_of_establishment: data.date_of_establishment || "",
          parent_company_id: data.parent_company_id || "",
          registration_details: data.registration_details || "",
          allow_lead_distribution: !!data.allow_lead_distribution,
          lead_distribution_type: data.lead_distribution_type || "",
          custom_fields: data.custom_fields || {}
        };
        setFormData(normalized);
        setOriginalData(normalized);
      } else {
        navigate('/companies');
      }
    } catch (error) {
      console.error("Fetch company error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Check Permissions
  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find(p => p.doctype === "Company");
          setCanWrite(perm?.can_write ?? true);
          setCanDelete(perm?.can_delete ?? true);
        }
      } catch (err) {
        console.error("Permission check failed:", err);
      } finally {
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  // Fetch Reference Data
  const fetchParentCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompaniesRaw(data);
      }
    } catch (e) { console.error("Error fetching companies:", e); }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/countries?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCountriesRaw(data);
      }
    } catch (e) { console.error("Error fetching countries:", e); }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/currencies?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrenciesRaw(data.filter(c => c.enabled));
      }
    } catch (e) { console.error("Error fetching currencies:", e); }
  };

  useEffect(() => {
    fetchCompanyDetails();
    fetchParentCompanies();
    fetchCountries();
    fetchCurrencies();
  }, [id]);

  // Is Dirty Tracker
  const isDirty = useMemo(() => {
    if (!formData || !originalData) return false;
    return JSON.stringify(formData) !== JSON.stringify(originalData);
  }, [formData, originalData]);

  // Helper Lookups
  const displayId = useMemo(() => {
    if (location.state?.displayId) return location.state.displayId;
    if (!companiesRaw || companiesRaw.length === 0 || !id) return "";
    const sorted = [...companiesRaw].sort((a, b) => {
      const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
      if (timeA !== timeB) return timeA - timeB;
      return String(a.id || "").localeCompare(String(b.id || ""));
    });
    const idx = sorted.findIndex(c => String(c.id) === String(id) || String(c.id) === String(company?.id));
    return idx !== -1 ? String(idx + 1).padStart(2, "0") : "";
  }, [companiesRaw, id, company, location.state]);

  const getParentCompanyName = (parentId) => {
    if (!parentId) return "";
    const found = companiesRaw.find(c => c.id === parentId);
    return found ? found.company_name : parentId;
  };

  const getParentCompanyId = (name) => {
    if (!name) return "";
    const found = companiesRaw.find(c => c.company_name === name);
    return found ? found.id : "";
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAdvancedSearch = (field, optionsList) => {
    setAdvSearchField(field);
    setAdvSearchOptions(optionsList);
    setActiveAdvSearch(true);
  };

  const handleBack = () => {
    if (
      location.state?.fromInfo ||
      sessionStorage.getItem('navigatingFromCompanyModal') === 'true' ||
      sessionStorage.getItem('navigatingFromCustomerGroupModal') === 'true'
    ) {
      navigate(-1);
    } else {
      navigate('/companies');
    }
  };

  // Save / Update Handler
  const handleUpdate = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!isDirty) {
      alert("No changes to save.");
      navigate('/companies');
      return;
    }

    if (!formData.company_name?.trim()) {
      alert("Company Name is required");
      return;
    }
    if (!formData.abbr?.trim()) {
      alert("Abbreviation is required");
      return;
    }
    if (!formData.country?.trim()) {
      alert("Country is required");
      return;
    }
    if (!formData.default_currency?.trim()) {
      alert("Default Currency is required");
      return;
    }

    const confirmed = window.confirm("Are you sure you want to save changes?");
    if (!confirmed) {
      return;
    }

    setSaving(true);
    const customFieldsToSave = {
      ...(company?.custom_fields || {}),
      ...(formData.custom_fields || {}),
      ...(typeof companyCustom?.prepareCustomFieldsForSave === 'function' ? companyCustom.prepareCustomFieldsForSave() : {})
    };
    const payload = {
      ...formData,
      custom_fields: customFieldsToSave
    };
    if (!payload.date_of_establishment) payload.date_of_establishment = null;
    if (!payload.parent_company_id) payload.parent_company_id = null;

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const savedData = await response.json();
        setCompany(savedData);
        const normalized = {
          company_name: savedData.company_name || "",
          abbr: savedData.abbr || "",
          default_currency: savedData.default_currency || "",
          country: savedData.country || "",
          is_group: !!savedData.is_group,
          default_holiday_list: savedData.default_holiday_list || "",
          default_letter_head: savedData.default_letter_head || "",
          tax_id: savedData.tax_id || "",
          domain: savedData.domain || "",
          date_of_establishment: savedData.date_of_establishment || "",
          parent_company_id: savedData.parent_company_id || "",
          registration_details: savedData.registration_details || "",
          allow_lead_distribution: !!savedData.allow_lead_distribution,
          lead_distribution_type: savedData.lead_distribution_type || "",
          custom_fields: savedData.custom_fields || {}
        };
        setFormData(normalized);
        setOriginalData(normalized);
        alert("Company updated successfully!");
        navigate('/companies');
      } else {
        const err = await response.json().catch(() => ({}));
        alert(err.detail || "Failed to update company");
      }
    } catch (error) {
      console.error("Update company error:", error);
      alert("Failed to update company");
    } finally {
      setSaving(false);
    }
  };

  // Delete Handler
  const handleDelete = async () => {
    if (permissionsLoaded && !canDelete) {
      alert("You do not have permission to delete this company.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete ${formData.company_name || "this company"}?`)) {
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        navigate('/companies');
      } else {
        const err = await response.json().catch(() => ({}));
        alert(err.detail || "Failed to delete company");
      }
    } catch (err) {
      console.error("Delete company error:", err);
      alert("Failed to delete company");
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="pl-form-shell" style={{ alignItems: "center", justifyContent: "center" }}>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div style={{ color: "var(--pl-text-muted)", fontSize: 13, fontWeight: 600 }}>
          Loading Company Details...
        </div>
      </div>
    );
  }

  // Not Found Screen
  if (!company || !formData) {
    return (
      <div className="pl-form-shell">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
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
            <h1 className="clp-title pl-title">Company Not Found</h1>
          </div>
        </div>
        <div className="pl-body">
          <div className="pl-form-container" style={{ textAlign: "center", padding: "40px" }}>
            <div style={{ color: "var(--pl-text-muted)", marginBottom: "16px" }}>
              Company with ID #{id} was not found or has been removed.
            </div>
            <button
              type="button"
              className="uiverse-back-btn"
              style={{ margin: "0 auto", width: "110px", paddingRight: "14px" }}
              onClick={handleBack}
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
    );
  }

  const childCompanies = companiesRaw.filter(c => c.parent_company_id === company.id);

  const renderCustomFieldsForSection = (secKeyOrLabel, alreadyRenderedFields = []) => {
    let fields = [];
    if (companyCustom && typeof companyCustom.getSectionCustomFields === 'function') {
      fields = companyCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && companyCustom?.customFields?.length > 0) {
      fields = companyCustom.customFields.filter(f => {
        const fSec = toSnake(f.section || '');
        const targetSec = toSnake(secKeyOrLabel || '');
        return fSec === targetSec;
      });
    }
    if (!fields || fields.length === 0) return null;

    const renderedSet = new Set((alreadyRenderedFields || []).map(f => toSnake(f.fieldname)));
    const unrendered = fields.filter(f => !renderedSet.has(toSnake(f.fieldname)));
    if (unrendered.length === 0) return null;

    return unrendered.map((f, i) => (
      <CustomFormField
        key={f.fieldname || i}
        fieldname={f.fieldname}
        section={secKeyOrLabel}
        customization={companyCustom}
        label={f.label}
        required={f.reqd || f.required}
        readOnly={f.read_only}
        defaultOrder={100 + i}
        showLabel={false}
      >
        <div className="pl-field-group" style={{ order: getFieldOrder(f.fieldname, 100 + i) }}>
          <label className="pl-field-label">
            {getFieldProperty(f.fieldname, { label: f.label || f.fieldname }).label}
            {(f.reqd || f.required || isFieldRequired(f.fieldname)) && <span className="req">*</span>}
          </label>
          <DynamicCustomField
            field={f}
            hideLabel={true}
            inputClassName="pl-input"
            value={formData.custom_fields?.[f.fieldname] !== undefined ? formData.custom_fields[f.fieldname] : ""}
            onChange={(val) => setFormData(prev => ({
              ...prev,
              custom_fields: { ...(prev.custom_fields || {}), [f.fieldname]: val }
            }))}
            disabled={Boolean(f.read_only || isFieldReadOnly(f.fieldname) || !canWrite)}
          />
        </div>
      </CustomFormField>
    ));
  };

  const renderCustomSection = (sec, secNumber) => {
    if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;
    const badgeNum = secNumber !== undefined && secNumber !== null ? secNumber : "05";

    return (
      <div
        key={sec.key}
        data-section={sec.key}
        data-section-key={sec.key}
        data-section-label={sec.label || 'Custom Section'}
        data-custom-section="true"
      >
        <div className="card-header">
          <div className="card-header-left">
            <div className="clp-section-number-badge">{badgeNum}</div>
            <h3 className="pl-section-title">
              {sec.label || 'Custom Section'}
              {sec.mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
            </h3>
          </div>
        </div>
        <div className="pl-grid-2">
          <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          {renderCustomFieldsForSection(sec.key, [])}
        </div>
      </div>
    );
  };

  const renderIdentityAndLocationCard = (secNum) => (
    <div
      key="identity_location"
      data-section="identity_location"
      data-section-key="identity_location"
      data-section-label="Company Identity & Location"
    >
      <div className="card-header">
        <div className="card-header-left">
          <div className="clp-section-number-badge">{secNum}</div>
          <h3 className="pl-section-title">
            {getSectionProperty('identity_location', getSectionProperty('identity_and_location', { label: 'Company Identity & Location' })).label}
            {(getSectionProperty('identity_location', {}).mandatory || getSectionProperty('identity_and_location', {}).mandatory) && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
          </h3>
        </div>
      </div>
      <div className="pl-grid-2">
        <div id="slot-section-identity_location" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id="slot-section-identity_and_location" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id={`slot-section-${toSnake('identity_location')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>

        {/* Left Column: Company Name & Abbreviation */}
        <div className="pl-col">
          <CustomFormField fieldname="company_name" label="Company Name" section="identity_location" customization={companyCustom} required={true} defaultOrder={1} showLabel={false}>
            {!isFieldHidden('company_name') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('company_name', 1) }}>
                <label className="pl-field-label">
                  {getFieldProperty('company_name', { label: 'Company Name' }).label} <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="pl-input"
                  placeholder="e.g. Acme Corporation"
                  value={formData.company_name}
                  onChange={(e) => handleChange("company_name", e.target.value)}
                  disabled={saving || !canWrite || isFieldReadOnly('company_name')}
                  required
                />
                <span className="pl-field-hint">
                  Official registered entity name.
                </span>
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="abbr" label="Abbreviation" section="identity_location" customization={companyCustom} required={true} defaultOrder={2} showLabel={false}>
            {!isFieldHidden('abbr') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('abbr', 2) }}>
                <label className="pl-field-label">
                  {getFieldProperty('abbr', { label: 'Abbreviation' }).label} <span className="req">*</span>
                </label>
                <input
                  type="text"
                  className="pl-input"
                  placeholder="e.g. ACME"
                  value={formData.abbr}
                  onChange={(e) => handleChange("abbr", e.target.value)}
                  disabled={saving || !canWrite || isFieldReadOnly('abbr')}
                  required
                />
                <span className="pl-field-hint">
                  Short code identifier used across transactions.
                </span>
              </div>
            )}
          </CustomFormField>
        </div>

        {/* Right Column: Country & Default Currency */}
        <div className="pl-col">
          <CustomFormField fieldname="country" label="Country" section="identity_location" customization={companyCustom} required={true} defaultOrder={3} showLabel={false}>
            {!isFieldHidden('country') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('country', 3) }}>
                <SearchableSelect
                  options={countriesRaw.map(c => c.country_name)}
                  value={formData.country}
                  onChange={(val) => handleChange("country", val)}
                  placeholder="Search or choose a country..."
                  entityName="Country"
                  loading={loading}
                  label={getFieldProperty('country', { label: 'Country' }).label}
                  required={isFieldRequired('country') || true}
                  isReadOnly={isFieldReadOnly('country') || !canWrite}
                  onCreateNew={() => setShowCreateCountryModal(true)}
                  onAdvancedSearch={() => handleAdvancedSearch('country', countriesRaw.map(c => c.country_name))}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.country) {
                      const found = countriesRaw.find(c => c.country_name === formData.country);
                      if (found?.id) {
                        navigate(`/countries/${found.id}`);
                      }
                    }
                  }}
                />
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="default_currency" label="Default Currency" section="identity_location" customization={companyCustom} required={true} defaultOrder={4} showLabel={false}>
            {!isFieldHidden('default_currency') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('default_currency', 4) }}>
                <SearchableSelect
                  options={currenciesRaw.map(c => `${c.currency_name} (${c.symbol})`)}
                  value={formData.default_currency}
                  onChange={(val) => handleChange("default_currency", val)}
                  placeholder="Search or choose a currency..."
                  entityName="Currency"
                  loading={loading}
                  label={getFieldProperty('default_currency', { label: 'Default Currency' }).label}
                  required={isFieldRequired('default_currency') || true}
                  isReadOnly={isFieldReadOnly('default_currency') || !canWrite}
                  onCreateNew={() => setShowCreateCurrencyModal(true)}
                  onAdvancedSearch={() => handleAdvancedSearch('currency', currenciesRaw.map(c => `${c.currency_name} (${c.symbol})`))}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.default_currency) {
                      const cleanName = formData.default_currency.split(' ')[0];
                      const found = currenciesRaw.find(c => c.currency_name === cleanName);
                      if (found?.id) {
                        navigate(`/currencies/${found.id}`);
                      }
                    }
                  }}
                />
              </div>
            )}
          </CustomFormField>
        </div>

        {renderCustomFieldsForSection('identity_and_location', [
          { fieldname: 'company_name' },
          { fieldname: 'abbr' },
          { fieldname: 'country' },
          { fieldname: 'default_currency' }
        ])}
      </div>
    </div>
  );

  const renderStructureAndTaxCard = (secNum) => (
    <div
      key="structure_tax"
      data-section="structure_tax"
      data-section-key="structure_tax"
      data-section-label="Structure & Tax"
    >
      <div className="card-header">
        <div className="card-header-left">
          <div className="clp-section-number-badge">{secNum}</div>
          <h3 className="pl-section-title">
            {getSectionProperty('structure_tax', getSectionProperty('structure_and_tax', { label: 'Structure & Tax' })).label}
            {(getSectionProperty('structure_tax', {}).mandatory || getSectionProperty('structure_and_tax', {}).mandatory) && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
          </h3>
        </div>
      </div>
      <div className="pl-grid-2">
        <div id="slot-section-structure_tax" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id="slot-section-structure_and_tax" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id={`slot-section-${toSnake('structure_tax')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>

        {/* Left Column: Parent Company & Is Group */}
        <div className="pl-col">
          <CustomFormField fieldname="parent_company_id" label="Parent Company" section="structure_tax" customization={companyCustom} defaultOrder={9} showLabel={false}>
            {!isFieldHidden('parent_company_id') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('parent_company_id', 9) }}>
                <SearchableSelect
                  options={companiesRaw
                    .filter(c => c.id !== company.id && (c.is_group || c.id === formData.parent_company_id))
                    .map(c => c.company_name)
                  }
                  value={getParentCompanyName(formData.parent_company_id)}
                  onChange={(val) => handleChange("parent_company_id", getParentCompanyId(val))}
                  placeholder="Search or select parent company..."
                  entityName="Parent Company"
                  loading={loading}
                  label={getFieldProperty('parent_company_id', { label: 'Parent Company' }).label}
                  required={isFieldRequired('parent_company_id')}
                  isReadOnly={isFieldReadOnly('parent_company_id') || !canWrite}
                  onAdvancedSearch={() => handleAdvancedSearch('parent_company', companiesRaw
                    .filter(c => c.id !== company.id && (c.is_group || c.id === formData.parent_company_id))
                    .map(c => c.company_name)
                  )}
                  canNavigate={true}
                  onNavigateToDetail={() => {
                    if (formData.parent_company_id) {
                      navigate(`/company/${formData.parent_company_id}`);
                    }
                  }}
                />
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="is_group" label="Is Group Company" section="structure_tax" customization={companyCustom} defaultOrder={10} showLabel={false}>
            {!isFieldHidden('is_group') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('is_group', 10), paddingTop: '24px' }}>
                <div className="pl-checkbox-row" style={{ cursor: 'default' }}>
                  <ToggleSwitch
                    id="company_detail_is_group"
                    checked={formData.is_group}
                    onChange={(e) => handleChange("is_group", e.target.checked)}
                    disabled={!canWrite || isFieldReadOnly('is_group')}
                    label={getFieldProperty('is_group', { label: 'Is Group Company' }).label}
                    labelClassName="pl-checkbox-text"
                  />
                </div>

                {formData.is_group && (
                  <div style={{
                    background: 'var(--pl-input-bg)',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--pl-card-border)',
                    marginTop: '4px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <label className="pl-field-label" style={{ margin: 0 }}>Child Companies</label>
                      {permissionsLoaded && canWrite && (
                        <span
                          className="pl-accent-link"
                          style={{ fontSize: '11px' }}
                          onClick={() => setIsAddChildModalOpen(true)}
                        >
                          + Add Child
                        </span>
                      )}
                    </div>
                    {childCompanies.length === 0 ? (
                      <div style={{ fontSize: '11.5px', color: 'var(--pl-text-muted)', fontStyle: 'italic' }}>
                        No child companies found.
                      </div>
                    ) : (
                      <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--pl-text)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {childCompanies.map(child => (
                          <li key={child.id}>
                            <span
                              className="pl-accent-link"
                              onClick={() => navigate(`/company/${child.id}`)}
                            >
                              {child.company_name}
                            </span>
                            <span style={{ color: 'var(--pl-text-muted)', marginLeft: '6px' }}>
                              {child.abbr ? `(${child.abbr})` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </CustomFormField>
        </div>

        {/* Right Column: Tax ID & Establishment Date */}
        <div className="pl-col">
          {(() => {
            const taxRule = getTaxRuleForCountry(formData.country);
            const taxLabel = taxRule ? `Tax ID / ${taxRule.label}` : getFieldProperty('tax_id', { label: 'Tax ID / GSTIN' }).label;
            const taxPlaceholder = taxRule?.placeholder || "e.g. 22AAAAA0000A1Z";
            return (
              <CustomFormField fieldname="tax_id" label={taxLabel} section="structure_tax" customization={companyCustom} defaultOrder={11} showLabel={false}>
                {!isFieldHidden('tax_id') && (
                  <div className="pl-field-group" style={{ order: getFieldOrder('tax_id', 11) }}>
                    <label className="pl-field-label">
                      {taxLabel}
                      {isFieldRequired('tax_id') && <span className="req">*</span>}
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder={taxPlaceholder}
                      value={formData.tax_id}
                      onChange={(e) => handleChange("tax_id", e.target.value)}
                      disabled={!canWrite || isFieldReadOnly('tax_id')}
                      required={isFieldRequired('tax_id')}
                    />
                  </div>
                )}
              </CustomFormField>
            );
          })()}

          <CustomFormField fieldname="date_of_establishment" label="Establishment Date" section="structure_tax" customization={companyCustom} defaultOrder={12} showLabel={false}>
            {!isFieldHidden('date_of_establishment') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('date_of_establishment', 12) }}>
                <label className="pl-field-label">
                  {getFieldProperty('date_of_establishment', { label: 'Establishment Date' }).label}
                  {isFieldRequired('date_of_establishment') && <span className="req">*</span>}
                </label>
                <input
                  type="date"
                  className="pl-input"
                  value={formData.date_of_establishment || ""}
                  onChange={(e) => handleChange("date_of_establishment", e.target.value)}
                  onClick={(e) => e.target.showPicker && e.target.showPicker()}
                  disabled={!canWrite || isFieldReadOnly('date_of_establishment')}
                  required={isFieldRequired('date_of_establishment')}
                />
              </div>
            )}
          </CustomFormField>
        </div>

        {renderCustomFieldsForSection('structure_and_tax', [
          { fieldname: 'is_group' },
          { fieldname: 'parent_company_id' },
          { fieldname: 'tax_id' },
          { fieldname: 'date_of_establishment' }
        ])}
      </div>
    </div>
  );

  const renderRegistrationDefaultsCard = (secNum) => (
    <div
      key="registration_defaults"
      data-section="registration_defaults"
      data-section-key="registration_defaults"
      data-section-label="Defaults & Registration Details"
    >
      <div className="card-header">
        <div className="card-header-left">
          <div className="clp-section-number-badge">{secNum}</div>
          <h3 className="pl-section-title">
            {getSectionProperty('registration_defaults', getSectionProperty('defaults_and_registration', getSectionProperty('registration_and_defaults', { label: 'Defaults & Registration Details' }))).label}
            {(getSectionProperty('registration_defaults', {}).mandatory || getSectionProperty('defaults_and_registration', {}).mandatory || getSectionProperty('registration_and_defaults', {}).mandatory) && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
          </h3>
        </div>
      </div>
      <div className="pl-grid-2">
        <div id="slot-section-registration_defaults" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id="slot-section-defaults_and_registration" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id={`slot-section-${toSnake('registration_defaults')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>

        {/* Left Column: Domain & Holiday List & Letter Head */}
        <div className="pl-col">
          <CustomFormField fieldname="domain" label="Domain" section="registration_defaults" customization={companyCustom} defaultOrder={5} showLabel={false}>
            {!isFieldHidden('domain') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('domain', 5) }}>
                <label className="pl-field-label">
                  {getFieldProperty('domain', { label: 'Domain' }).label}
                  {isFieldRequired('domain') && <span className="req">*</span>}
                </label>
                <input
                  type="text"
                  className="pl-input"
                  placeholder="e.g. acme.com"
                  value={formData.domain}
                  onChange={(e) => handleChange("domain", e.target.value)}
                  disabled={!canWrite || isFieldReadOnly('domain')}
                  required={isFieldRequired('domain')}
                />
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="default_letter_head" label="Default Letter Head" section="registration_defaults" customization={companyCustom} defaultOrder={6} showLabel={false}>
            {!isFieldHidden('default_letter_head') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('default_letter_head', 6) }}>
                <label className="pl-field-label">
                  {getFieldProperty('default_letter_head', { label: 'Default Letter Head' }).label}
                  {isFieldRequired('default_letter_head') && <span className="req">*</span>}
                </label>
                <input
                  type="text"
                  className="pl-input"
                  placeholder="Standard letterhead"
                  value={formData.default_letter_head}
                  onChange={(e) => handleChange("default_letter_head", e.target.value)}
                  disabled={!canWrite || isFieldReadOnly('default_letter_head')}
                  required={isFieldRequired('default_letter_head')}
                />
              </div>
            )}
          </CustomFormField>

          <CustomFormField fieldname="default_holiday_list" label="Holiday List" section="registration_defaults" customization={companyCustom} defaultOrder={7} showLabel={false}>
            {!isFieldHidden('default_holiday_list') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('default_holiday_list', 7) }}>
                <label className="pl-field-label">
                  {getFieldProperty('default_holiday_list', { label: 'Holiday List' }).label}
                  {isFieldRequired('default_holiday_list') && <span className="req">*</span>}
                </label>
                <input
                  type="text"
                  className="pl-input"
                  placeholder="Default holiday calendar"
                  value={formData.default_holiday_list}
                  onChange={(e) => handleChange("default_holiday_list", e.target.value)}
                  disabled={!canWrite || isFieldReadOnly('default_holiday_list')}
                  required={isFieldRequired('default_holiday_list')}
                />
              </div>
            )}
          </CustomFormField>
        </div>

        {/* Right Column: Registration Details */}
        <div className="pl-col">
          <CustomFormField fieldname="registration_details" label="Registration Details" section="registration_defaults" customization={companyCustom} defaultOrder={8} showLabel={false}>
            {!isFieldHidden('registration_details') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('registration_details', 8), height: '100%' }}>
                <label className="pl-field-label">
                  {getFieldProperty('registration_details', { label: 'Registration Details' }).label}
                  {isFieldRequired('registration_details') && <span className="req">*</span>}
                </label>
                <textarea
                  className="pl-textarea"
                  rows={5}
                  style={{ height: 'calc(100% - 24px)', minHeight: '120px' }}
                  placeholder="Tax numbers, registration IDs, statutory notes, etc."
                  value={formData.registration_details}
                  onChange={(e) => handleChange("registration_details", e.target.value)}
                  disabled={!canWrite || isFieldReadOnly('registration_details')}
                  required={isFieldRequired('registration_details')}
                />
              </div>
            )}
          </CustomFormField>
        </div>

        {renderCustomFieldsForSection('defaults_and_registration', [
          { fieldname: 'domain' },
          { fieldname: 'default_letter_head' },
          { fieldname: 'default_holiday_list' },
          { fieldname: 'registration_details' }
        ])}
      </div>
    </div>
  );

  const renderSettingsCard = (secNum) => (
    <div
      key="settings"
      data-section="settings"
      data-section-key="settings"
      data-section-label="Lead Distribution & Settings"
    >
      <div className="card-header">
        <div className="card-header-left">
          <div className="clp-section-number-badge">{secNum}</div>
          <h3 className="pl-section-title">
            {getSectionProperty('settings', { label: 'Lead Distribution & Settings' }).label}
            {getSectionProperty('settings', {}).mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
          </h3>
        </div>
      </div>
      <div className="pl-grid-2">
        <div id="slot-section-settings" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
        <div id={`slot-section-${toSnake('settings')}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>

        <div className="pl-col">
          <CustomFormField fieldname="lead_distribution_type" label="Lead Distribution Type" section="settings" customization={companyCustom} defaultOrder={13} showLabel={false}>
            {!isFieldHidden('lead_distribution_type') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('lead_distribution_type', 13) }}>
                <SearchableSelect
                  label={getFieldProperty('lead_distribution_type', { label: 'Lead Distribution Type' }).label}
                  options={["Geographical", "Roles", "Person", "Product"]}
                  value={formData.lead_distribution_type || ""}
                  onChange={(val) => handleChange("lead_distribution_type", val)}
                  placeholder="Type or select distribution type..."
                  entityName="Distribution Type"
                  required={isFieldRequired('lead_distribution_type')}
                  isReadOnly={isFieldReadOnly('lead_distribution_type') || !canWrite}
                  disabled={!canWrite}
                />
              </div>
            )}
          </CustomFormField>
        </div>

        <div className="pl-col" style={{ alignSelf: 'end' }}>
          <CustomFormField fieldname="allow_lead_distribution" label="Allow lead distribution" section="settings" customization={companyCustom} defaultOrder={14} showLabel={false}>
            {!isFieldHidden('allow_lead_distribution') && (
              <div className="pl-field-group" style={{ order: getFieldOrder('allow_lead_distribution', 14) }}>
                <div className="pl-checkbox-row" style={{ cursor: 'default', minHeight: '38px' }}>
                  <ToggleSwitch
                    id="company_detail_allow_lead_distribution"
                    checked={formData.allow_lead_distribution || false}
                    disabled={!canWrite || isFieldReadOnly('allow_lead_distribution')}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      handleChange("allow_lead_distribution", checked);
                      if (checked) {
                        const type = formData.lead_distribution_type || "Geographical";
                        if (!formData.lead_distribution_type) {
                          handleChange("lead_distribution_type", "Geographical");
                        }
                        setTimeout(() => {
                          window.alert(`Would you like to enable lead distribution as ${type}`);
                        }, 10);
                      }
                    }}
                    label={getFieldProperty('allow_lead_distribution', { label: 'Allow lead distribution' }).label}
                    labelClassName="pl-checkbox-text"
                  />
                </div>
              </div>
            )}
          </CustomFormField>
        </div>

        {renderCustomFieldsForSection('settings', [
          { fieldname: 'lead_distribution_type' },
          { fieldname: 'allow_lead_distribution' }
        ])}
      </div>
    </div>
  );

  const SECTION_MAP = {
    identity_and_location: { id: 'identity_and_location', label: 'Company Identity & Location', render: renderIdentityAndLocationCard },
    identity_location: { id: 'identity_and_location', label: 'Company Identity & Location', render: renderIdentityAndLocationCard },
    structure_and_tax: { id: 'structure_and_tax', label: 'Structure & Tax', render: renderStructureAndTaxCard },
    structure_tax: { id: 'structure_and_tax', label: 'Structure & Tax', render: renderStructureAndTaxCard },
    defaults_and_registration: { id: 'defaults_and_registration', label: 'Defaults & Registration Details', render: renderRegistrationDefaultsCard },
    registration_and_defaults: { id: 'defaults_and_registration', label: 'Defaults & Registration Details', render: renderRegistrationDefaultsCard },
    registration_defaults: { id: 'defaults_and_registration', label: 'Defaults & Registration Details', render: renderRegistrationDefaultsCard },
    settings: { id: 'settings', label: 'Lead Distribution & Settings', render: renderSettingsCard }
  };

  const DEFAULT_SECTIONS = [
    { key: 'identity_and_location', label: 'Company Identity & Location' },
    { key: 'structure_and_tax', label: 'Structure & Tax' },
    { key: 'defaults_and_registration', label: 'Defaults & Registration Details' },
    { key: 'settings', label: 'Lead Distribution & Settings' }
  ];

  const normalizeSecKey = (k) => {
    const raw = String(k || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (raw.includes('identity') || raw.includes('location')) return 'identity_and_location';
    if (raw.includes('structure') || raw.includes('tax')) return 'structure_and_tax';
    if (raw.includes('default') || raw.includes('registration')) return 'defaults_and_registration';
    if (raw.includes('setting')) return 'settings';
    return toSnake(k);
  };

  const allSections = [];
  const renderedKeys = new Set();

  if (companyCustom?.sections && companyCustom.sections.length > 0) {
    companyCustom.sections.forEach(s => {
      const k = toSnake(s.key || s.id || s.label);
      const canonicalKey = normalizeSecKey(s.key || s.id || s.label);

      if (SECTION_MAP[k] || SECTION_MAP[canonicalKey]) {
        const secDef = SECTION_MAP[canonicalKey] || SECTION_MAP[k];
        if (!renderedKeys.has(canonicalKey)) {
          allSections.push({ ...secDef, label: s.label || secDef.label, custom: false, key: canonicalKey });
          renderedKeys.add(canonicalKey);
          renderedKeys.add(secDef.id);
          renderedKeys.add(k);
        }
      } else {
        allSections.push({ ...s, custom: true, key: k });
      }
    });
  }

  DEFAULT_SECTIONS.forEach(s => {
    const canonicalKey = normalizeSecKey(s.key);
    if (!renderedKeys.has(canonicalKey) && !renderedKeys.has(s.key)) {
      allSections.push({ ...SECTION_MAP[s.key], custom: false, key: canonicalKey });
      renderedKeys.add(canonicalKey);
      renderedKeys.add(s.key);
    }
  });

  const visibleSections = allSections.filter(sec => !sec.hidden && !isSectionHidden(sec.key));

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Responsive Single-Line Header */}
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
                {formData.company_name || `Company #${id}`}
              </h1>

              <div className="clp-status-pill pl-status-pill">
                <div className={`clp-status-dot ${isDirty ? "not-saved" : ""}`} />
                {isDirty ? "Not Saved" : "Saved"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {/* Add Child Company Button */}
            {permissionsLoaded && canWrite && (
              <button
                type="button"
                className="pl-btn-add-child"
                onClick={() => setIsAddChildModalOpen(true)}
                title="Add Child Company"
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

            {/* 3-Dots Action Menu */}
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <button
                    type="button"
                    className="clp-more-dropdown-item"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setShowCustomizeModal(true);
                    }}
                  >
                    Customize Form
                  </button>
                  <PermissionGuard doctype="Company" action="delete">
                    <button
                      type="button"
                      className="clp-more-dropdown-item danger"
                      onClick={() => {
                        setShowMoreMenu(false);
                        handleDelete();
                      }}
                    >
                      Delete
                    </button>
                  </PermissionGuard>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Body */}
        <div className="pl-body">
          <div className="pl-layout">
            <div className="pl-main-column">
              <div className="pl-form-container" id="company-detail-form">
                {visibleSections.map((sec, idx) => {
                  const badgeNum = String(idx + 1).padStart(2, '0');
                  return (
                    <div
                      key={sec.key || sec.id || idx}
                      className="pl-section-item"
                    >
                      {sec.custom ? renderCustomSection(sec, badgeNum) : sec.render(badgeNum)}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Live Summary Sidebar (Accordion Style matching BOMDetail) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon">
                      <Boxes size={13} />
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id">{displayId}</span>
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
                      <span className="ls-row-preview">{isDirty ? "Not Saved" : "Saved"}</span>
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
                        <span className="ls-v" style={{ color: isDirty ? "#f59e0b" : "#10b981", fontWeight: 700 }}>
                          {isDirty ? "Not Saved" : "Saved"}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company</span>
                        <span className="ls-v">{formData.company_name || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Abbreviation</span>
                        <span className="ls-v">{formData.abbr || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Country</span>
                        <span className="ls-v">{formData.country || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Currency</span>
                        <span className="ls-v">{formData.default_currency || "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Structure & Tax */}
                <div className="ls-section">
                  <div
                    className="ls-row"
                    onClick={() => toggleSidebarSection("structure")}
                  >
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <Globe size={12} />
                      </div>
                      <span className="ls-row-label">Structure &amp; Tax</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.is_group ? "Group" : "Single"}</span>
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
                        <span className="ls-v">{formData.is_group ? "Yes" : "No"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Parent Company</span>
                        <span className="ls-v">{getParentCompanyName(formData.parent_company_id) || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Child Companies</span>
                        <span className="ls-v">{childCompanies.length} companies</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Tax ID</span>
                        <span className="ls-v">{formData.tax_id || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Established</span>
                        <span className="ls-v">{formData.date_of_establishment ? new Date(formData.date_of_establishment).toLocaleDateString() : "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 3: Defaults & Distribution */}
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
                      <span className="ls-row-preview">{formData.allow_lead_distribution ? "Distributed" : "Standard"}</span>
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
                        <span className="ls-k">Domain</span>
                        <span className="ls-v">{formData.domain || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Holiday List</span>
                        <span className="ls-v">{formData.default_holiday_list || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Letter Head</span>
                        <span className="ls-v">{formData.default_letter_head || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Lead Distribution</span>
                        <span className="ls-v">{formData.allow_lead_distribution ? "Enabled" : "Disabled"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Distribution Type</span>
                        <span className="ls-v">{formData.lead_distribution_type || "—"}</span>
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
                        <span className="ls-v">{company.created_at ? new Date(company.created_at).toLocaleDateString() : "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Last Updated</span>
                        <span className="ls-v">{company.updated_at ? new Date(company.updated_at).toLocaleDateString() : (company.created_at ? new Date(company.created_at).toLocaleDateString() : "—")}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Record Actions (Matching BOMDetail Exactly) */}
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
                      doctype="companies"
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

        {/* Submodal: Add Child Company */}
        {isAddChildModalOpen && (
          <CompanyCreateModal
            isOpen={isAddChildModalOpen}
            onClose={() => setIsAddChildModalOpen(false)}
            onSubmit={() => {
              setIsAddChildModalOpen(false);
              fetchCompanyDetails();
              fetchParentCompanies();
            }}
            onSuccess={() => {
              setIsAddChildModalOpen(false);
              fetchCompanyDetails();
              fetchParentCompanies();
            }}
            initialData={{
              company_name: "",
              abbr: "",
              default_currency: formData?.default_currency || "",
              country: formData?.country || "",
              is_group: false,
              default_holiday_list: "",
              default_letter_head: "",
              tax_id: "",
              domain: "",
              date_of_establishment: "",
              parent_company_id: company?.id,
              registration_details: "",
              allow_lead_distribution: false,
              lead_distribution_type: ""
            }}
            isEditing={false}
          />
        )}

        {/* Submodal: Create Country */}
        {showCreateCountryModal && (
          <div className="company-modal-overlay" onClick={() => setShowCreateCountryModal(false)}>
            <div className="company-modal-container" onClick={e => e.stopPropagation()}>
              <CountryCreateForm
                isModal={true}
                onClose={() => setShowCreateCountryModal(false)}
                onSuccess={async (newCountry) => {
                  setShowCreateCountryModal(false);
                  await fetchCountries();
                  if (newCountry?.country_name) {
                    handleChange("country", newCountry.country_name);
                  }
                }}
              />
            </div>
          </div>
        )}

        {/* Submodal: Create Currency */}
        {showCreateCurrencyModal && (
          <div className="company-modal-overlay" onClick={() => setShowCreateCurrencyModal(false)}>
            <div className="company-modal-container" onClick={e => e.stopPropagation()}>
              <CurrencyCreateForm
                isModal={true}
                onClose={() => setShowCreateCurrencyModal(false)}
                onSuccess={async (newCur) => {
                  setShowCreateCurrencyModal(false);
                  await fetchCurrencies();
                  if (newCur?.currency_name) {
                    handleChange("default_currency", `${newCur.currency_name} (${newCur.symbol || ''})`);
                  }
                }}
              />
            </div>
          </div>
        )}

        {/* Advanced Search Modal */}
        {activeAdvSearch && (
          <AdvancedSearchModal
            title={advSearchField === 'country' ? 'Country' : advSearchField === 'currency' ? 'Currency' : 'Parent Company'}
            options={advSearchOptions}
            onSelect={(selectedVal) => {
              if (advSearchField === 'country') {
                handleChange('country', selectedVal);
              } else if (advSearchField === 'currency') {
                handleChange('default_currency', selectedVal);
              } else if (advSearchField === 'parent_company') {
                handleChange('parent_company_id', getParentCompanyId(selectedVal));
              }
            }}
            onClose={() => setActiveAdvSearch(false)}
          />
        )}
      </div>
    </>
  );
}