import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import {
  X,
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
  Settings,
  MoreVertical
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { getTaxRuleForCountry } from "../../utils/taxRules";
import ToggleSwitch from "../common/ToggleSwitch";

// Import the modal components
import CountryCreateForm from "../country/CountryCreateForm";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";

const INITIAL_FORM = {
  company_name: "", abbr: "", default_currency: "", country: "",
  is_group: false, default_holiday_list: "", default_letter_head: "",
  tax_id: "", domain: "", date_of_establishment: "", parent_company_id: "",
  registration_details: "", allow_lead_distribution: false, lead_distribution_type: "",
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
    --pl-scrollbar-thumb: #334155;
  }

  /* Header (Matching CountryCreateForm & CreatePickList) */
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
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  #company-form > div[data-section] {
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
    display: none;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
    align-items: start;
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

  /* Modal Overlay when rendered as modal */
  .company-modal-overlay {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.7);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: stretch;
    justify-content: stretch;
    z-index: 900;
    padding: 0;
    animation: fadeIn 0.18s ease-out;
  }
  .company-modal-container {
    width: 100%;
    max-width: 100%;
    height: calc(100vh - 64px);
    max-height: calc(100vh - 64px);
    border-radius: 0;
    overflow: hidden;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    animation: slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .company-modal-container .pl-form-shell {
    min-height: 100%;
    height: 100%;
    max-height: calc(100vh - 64px);
    overflow-y: auto;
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

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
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
              placeholder='e.g., %tech%, %corp, or term'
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
export default function CompanyCreateModal({ isOpen, onClose, onSubmit, onSuccess, initialData, isEditing }) {
  const navigate = useNavigate();
  const location = useLocation();
  const restoredFromNavRef = useRef(false);
  const [formData, setFormData] = useState(() => {
    const navigatingBack = sessionStorage.getItem('navigatingFromCompanyModal') === 'true';
    const savedFormData = sessionStorage.getItem('companyModalFormData');
    if (navigatingBack && savedFormData) {
      try {
        return JSON.parse(savedFormData);
      } catch (err) {
        console.error("Error restoring form data:", err);
      }
    }
    return initialData || INITIAL_FORM;
  });
  const [loading, setLoading] = useState(false);
  const [coaNote, setCoaNote] = useState(null);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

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
    setShowMoreMenu(false);
    const formEl = document.getElementById('company-form');
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const companyCustom = useDocTypeCustomization("Company", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields
  });

  const {
    getFieldProperty = (fn, def = {}) => ({ ...def }),
    isFieldHidden = () => false,
    isFieldRequired = () => false,
    isFieldReadOnly = () => false,
    getFieldOrder = (fn, def = 0) => def,
    isSectionHidden = () => false,
    getSectionProperty = (sec, def = {}) => ({ ...def }),
    getSectionCustomFields = () => [],
    getCustomSectionsAfter = () => [],
    getSectionOrder = (k, def) => def,
    validateForm: validateCompanyForm,
    prepareCustomFieldsForSave
  } = companyCustom || {};

  const renderedCustomSectionsSet = useRef(new Set());
  if (renderedCustomSectionsSet.current) renderedCustomSectionsSet.current.clear();

  const renderCustomFieldsForSection = (secKeyOrLabel, alreadyRenderedFields = []) => {
    let fields = [];
    if (companyCustom && typeof companyCustom.getSectionCustomFields === 'function') {
      fields = companyCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && companyCustom?.customFields && companyCustom.customFields.length > 0) {
      const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      fields = companyCustom.customFields.filter(cf => {
        const cfSecNorm = String(cf.section || cf.section_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return cfSecNorm === targetNorm || cf.section === secKeyOrLabel;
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
            disabled={Boolean(f.read_only || isFieldReadOnly(f.fieldname))}
          />
        </div>
      </CustomFormField>
    ));
  };

  // Dynamic consecutive section numbering
  const sectionNumbers = useMemo(() => {
    const map = {};
    const seq = [
      ...(getCustomSectionsAfter('__start__') || []),
      { key: 'identity_location', hidden: isSectionHidden('identity_location') },
      ...(getCustomSectionsAfter('identity_location') || []),
      { key: 'structure_tax', hidden: isSectionHidden('structure_tax') },
      ...(getCustomSectionsAfter('structure_tax') || []),
      { key: 'registration_defaults', hidden: isSectionHidden('registration_defaults') },
      ...(getCustomSectionsAfter('registration_defaults') || []),
      { key: 'settings', hidden: isSectionHidden('settings') },
      ...(getCustomSectionsAfter('settings') || []),
      ...(getCustomSectionsAfter('__end__') || [])
    ];
    let counter = 1;
    seq.forEach(s => {
      if (!s || s.hidden || isSectionHidden(s.key)) return;
      if (s.key && !map[s.key]) {
        map[s.key] = String(counter++).padStart(2, '0');
      }
    });
    return map;
  }, [companyCustom?.savedLayout, companyCustom?.sections, isSectionHidden, getCustomSectionsAfter]);

  const renderCustomSection = (sec, secNumber) => {
    if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;
    const badgeNum = sectionNumbers[sec.key] || String(secNumber !== undefined && secNumber !== null ? secNumber : 1).padStart(2, '0');

    return (
      <div
        key={sec.key}
        data-section={sec.key}
        data-section-key={sec.key}
        data-section-label={sec.label || 'Custom Section'}
        data-custom-section="true"
      >
        <div className="pl-section-divider" />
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
          {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>}
          {sec.fields && sec.fields.length > 0
            ? sec.fields.map((f, fi) => (
              <CustomFormField
                key={f.fieldname || fi}
                fieldname={f.fieldname}
                section={sec.key}
                customization={companyCustom}
                label={f.label}
                required={f.reqd || f.required}
                readOnly={f.read_only}
                showLabel={false}
              >
                <div className="pl-field-group" style={{ order: getFieldOrder(f.fieldname, fi + 1) }}>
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
                    disabled={Boolean(f.read_only || isFieldReadOnly(f.fieldname))}
                  />
                </div>
              </CustomFormField>
            ))
            : (
              <div style={{ padding: '12px', color: '#94a3b8', fontStyle: 'italic', fontSize: '13px' }}>
                No fields in this custom section yet.
              </div>
            )}
          {renderCustomFieldsForSection(sec.key, sec.fields)}
        </div>
      </div>
    );
  };

  const renderCustomSectionTracked = (sec, idx) => {
    if (!sec || renderedCustomSectionsSet.current.has(sec.key)) return null;
    renderedCustomSectionsSet.current.add(sec.key);
    return renderCustomSection(sec, idx);
  };

  // Standalone page vs modal overlay detection
  const isPageMode = location.pathname === '/companies/new' || isOpen === undefined;
  const isModalMode = !isPageMode && isOpen !== undefined;

  // Advanced search state
  const [activeAdvSearch, setActiveAdvSearch] = useState(null);
  const [advSearchOptions, setAdvSearchOptions] = useState([]);
  const [advSearchField, setAdvSearchField] = useState("");

  // Modal states for create new child entities
  const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
  const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);

  // Data arrays from backend
  const [companiesRaw, setCompaniesRaw] = useState([]);
  const [countriesRaw, setCountriesRaw] = useState([]);
  const [currenciesRaw, setCurrenciesRaw] = useState([]);

  // Save form state before navigating away
  const saveModalState = () => {
    sessionStorage.setItem('companyModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('companyModalIsOpen', 'true');
    sessionStorage.setItem('navigatingFromCompanyModal', 'true');
  };

  useEffect(() => {
    const navigatingBack = sessionStorage.getItem('navigatingFromCompanyModal') === 'true';
    const savedFormData = sessionStorage.getItem('companyModalFormData');
    let clearTimer = null;

    if (navigatingBack && savedFormData) {
      restoredFromNavRef.current = true;
      try {
        const parsedData = JSON.parse(savedFormData);
        setFormData(parsedData);
      } catch (err) {
        console.error("Error restoring form data:", err);
      }
      clearTimer = setTimeout(() => {
        sessionStorage.removeItem('navigatingFromCompanyModal');
        sessionStorage.removeItem('companyModalFormData');
        sessionStorage.removeItem('companyModalIsOpen');
      }, 500);
    } else if (!restoredFromNavRef.current) {
      setFormData(initialData || INITIAL_FORM);
    }
    fetchParentCompanies();
    fetchCountries();
    fetchCurrencies();

    return () => {
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, [isOpen, initialData]);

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
    } catch (e) { console.error(e); }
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
    } catch (e) { console.error("Error fetching countries", e); }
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
    } catch (e) { console.error("Error fetching currencies", e); }
  };

  const refreshCountries = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/countries?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCountriesRaw(data);
        return data;
      }
    } catch (e) { console.error("Error refreshing countries", e); }
    return [];
  };

  const refreshCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/currencies?limit=500`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrenciesRaw(data.filter(c => c.enabled));
        return data;
      }
    } catch (e) { console.error("Error refreshing currencies", e); }
    return [];
  };

  // Helper Lookups
  const getParentCompanyName = (id) => {
    if (!id) return "";
    const found = companiesRaw.find(c => c.id === id);
    return found ? found.company_name : id;
  };

  const getParentCompanyId = (name) => {
    if (!name) return "";
    const found = companiesRaw.find(c => c.company_name === name);
    return found ? found.id : "";
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleAdvancedSearch = (field, optionsList) => {
    setAdvSearchField(field);
    setAdvSearchOptions(optionsList);
    setActiveAdvSearch(true);
  };

  const handleBack = () => {
    if (onClose) {
      onClose();
    } else if (isPageMode) {
      navigate('/companies');
    } else {
      navigate(-1);
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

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

    if (typeof validateCompanyForm === 'function') {
      const validation = validateCompanyForm(formData, formData.custom_fields);
      if (validation && (validation.valid === false || validation.isValid === false)) {
        alert(validation.errors?.[0] || validation.error || "Please fill in all mandatory fields.");
        return;
      }
    }

    setLoading(true);

    const payload = { ...formData };
    if (!payload.date_of_establishment) payload.date_of_establishment = null;
    if (!payload.parent_company_id) payload.parent_company_id = null;
    if (typeof prepareCustomFieldsForSave === 'function') {
      payload.custom_fields = prepareCustomFieldsForSave(formData);
    }

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const url = isEditing ? `${API_BASE_URL}/companies/${initialData.id}` : `${API_BASE_URL}/companies`;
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
        const savedData = await response.json();
        if (onSubmit) onSubmit(savedData);
        if (onSuccess) onSuccess(savedData);
        if (!isEditing) setFormData(INITIAL_FORM);

        if (savedData.coa_note) {
          setCoaNote(savedData.coa_note);
          setTimeout(() => {
            setCoaNote(null);
            handleBack();
          }, 3500);
        } else {
          handleBack();
        }
      } else {
        const err = await response.json().catch(() => ({}));
        alert(err.detail || "Error saving company");
      }
    } catch (error) {
      console.error("Save company error:", error);
      alert("Error saving company");
    } finally {
      setLoading(false);
    }
  };

  if (!isPageMode && !isOpen) return null;

  const formContent = (
    <div className="pl-form-shell">
      {/* Header matching CountryCreateForm & CreatePickList */}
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
              {isEditing ? `Edit ${getDoctypeAlias('Company')}` : `New ${getDoctypeAlias('Company')}`}
            </h1>
            <div className="clp-status-pill pl-status-pill">
              <div className={`clp-status-dot ${isEditing ? "" : "not-saved"}`} />
              {isEditing ? "Saved" : "Not Saved"}
            </div>
          </div>
        </div>

        <div className="clp-header-actions pl-header-actions">
          <div style={{ position: 'relative' }} ref={moreMenuRef}>
            <button
              type="button"
              className="clp-more-menu-btn"
              onClick={() => setShowMoreMenu((prev) => !prev)}
              aria-label="More options"
              title="More Options"
            >
              <MoreVertical size={14} />
            </button>
            {showMoreMenu && (
              <div className="clp-more-dropdown-menu">
                <div
                  role="button"
                  tabIndex={0}
                  className="clp-more-dropdown-item"
                  onClick={handleOpenCustomize}
                >
                  <Settings size={14} />
                  <span>Customize Form</span>
                </div>
              </div>
            )}
          </div>
          <PermissionGuard doctype="Company" action={isEditing ? "write" : "create"}>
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
          </PermissionGuard>
        </div>
      </div>

      {/* CoA Generic Template Notification Banner */}
      {coaNote && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(37, 99, 235, 0.08))',
          borderBottom: '1px solid rgba(59, 130, 246, 0.3)',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: '#38bdf8',
          fontSize: '12.5px'
        }}>
          <Info size={16} style={{ flexShrink: 0 }} />
          <span>{coaNote}</span>
        </div>
      )}

      {/* Form Body matching CountryCreateForm */}
      <div className="pl-body">
        <div className="pl-form-container" id="company-form">
          {getCustomSectionsAfter('__start__').map((s) => renderCustomSectionTracked(s))}

          {/* SECTION 1: IDENTITY & LOCATION */}
          {!isSectionHidden('identity_location') && (
            <div data-section="identity_location" data-section-label="Company Identity & Location" style={{ order: getSectionOrder('identity_location', 1) }}>
              <div className="card-header">
                <div className="card-header-left">
                  <div className="clp-section-number-badge">{sectionNumbers['identity_location'] || '01'}</div>
                  <h3 className="pl-section-title">{getSectionProperty('identity_location', { label: 'Company Identity & Location' }).label}</h3>
                </div>
              </div>
              <div className="pl-grid-2">
                {/* Row 1: Company Name & Country */}
                <CustomFormField fieldname="company_name" section="identity_location" customization={companyCustom} label="Company Name" required={true} showLabel={false}>
                  <div className="pl-field-group">
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                      <label className="pl-field-label">
                        {getFieldProperty('company_name', { label: 'Company Name' }).label} <span className="req">*</span>
                      </label>
                      <span className="pl-field-hint" style={{ marginTop: 0 }}>
                        (Official registered entity name.)
                      </span>
                    </div>
                    <input
                      type="text"
                      name="company_name"
                      className="pl-input"
                      placeholder="e.g. Acme Corporation"
                      value={formData.company_name}
                      onChange={(e) => handleChange("company_name", e.target.value)}
                      autoFocus
                      disabled={loading || isFieldReadOnly('company_name')}
                      required
                    />
                  </div>
                </CustomFormField>

                <CustomFormField fieldname="country" section="identity_location" customization={companyCustom} label="Country" required={true} showLabel={false}>
                  <SearchableSelect
                    options={countriesRaw.map(c => c.country_name)}
                    value={formData.country}
                    onChange={(val) => handleChange("country", val)}
                    placeholder="Search or choose a country..."
                    entityName="Country"
                    loading={loading}
                    disabled={isFieldReadOnly('country')}
                    label={getFieldProperty('country', { label: 'Country' }).label}
                    required={true}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (formData.country) {
                        const val = formData.country.trim();
                        const found = countriesRaw.find(
                          c => c.country_name === val || c.country_name?.toLowerCase() === val.toLowerCase()
                        );
                        const targetId = found?.id || found?._id;
                        if (targetId) {
                          saveModalState();
                          navigate(`/countries/${targetId}`);
                        }
                      }
                    }}
                  />
                </CustomFormField>

                {/* Row 2: Abbreviation & Default Currency */}
                <CustomFormField fieldname="abbr" section="identity_location" customization={companyCustom} label="Abbreviation" required={true} showLabel={false}>
                  <div className="pl-field-group">
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                      <label className="pl-field-label">
                        {getFieldProperty('abbr', { label: 'Abbreviation' }).label} <span className="req">*</span>
                      </label>
                      <span className="pl-field-hint" style={{ marginTop: 0 }}>
                        (Short code identifier used across transactions.)
                      </span>
                    </div>
                    <input
                      type="text"
                      name="abbr"
                      className="pl-input"
                      placeholder="e.g. ACME"
                      value={formData.abbr}
                      onChange={(e) => handleChange("abbr", e.target.value)}
                      disabled={loading || isFieldReadOnly('abbr')}
                      required
                    />
                  </div>
                </CustomFormField>

                <CustomFormField fieldname="default_currency" section="identity_location" customization={companyCustom} label="Default Currency" required={true} showLabel={false}>
                  <SearchableSelect
                    options={currenciesRaw.map(c => `${c.currency_name} (${c.symbol})`)}
                    value={formData.default_currency}
                    onChange={(val) => handleChange("default_currency", val)}
                    placeholder="Search or choose a currency..."
                    entityName="Currency"
                    loading={loading}
                    disabled={isFieldReadOnly('default_currency')}
                    label={getFieldProperty('default_currency', { label: 'Default Currency' }).label}
                    required={true}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (formData.default_currency) {
                        const val = formData.default_currency.trim();
                        const withoutSymbol = val.replace(/\s*\([^)]*\)\s*$/, '').trim();
                        const found = currenciesRaw.find(
                          c =>
                            `${c.currency_name} (${c.symbol})` === val ||
                            c.currency_name === val ||
                            c.currency_name === withoutSymbol ||
                            c.currency_name?.toLowerCase() === withoutSymbol.toLowerCase()
                        );
                        const targetId = found?.id || found?._id;
                        if (targetId) {
                          saveModalState();
                          navigate(`/currencies/${targetId}`);
                        }
                      }
                    }}
                  />
                </CustomFormField>
                {renderCustomFieldsForSection('identity_location')}
              </div>
            </div>
          )}
          {getCustomSectionsAfter('identity_location').map((s) => renderCustomSectionTracked(s))}

          <div className="pl-section-divider" />

          {/* SECTION 2: STRUCTURE & TAX */}
          {!isSectionHidden('structure_tax') && (
            <div data-section="structure_tax" data-section-label="Structure & Tax" style={{ order: getSectionOrder('structure_tax', 2) }}>
              <div className="card-header">
                <div className="card-header-left">
                  <div className="clp-section-number-badge">{sectionNumbers['structure_tax'] || '02'}</div>
                  <h3 className="pl-section-title">{getSectionProperty('structure_tax', { label: 'Structure & Tax' }).label}</h3>
                </div>
              </div>
              <div className="pl-grid-2">
                {/* Row 1: Parent Company & Tax ID / GSTIN */}
                <CustomFormField fieldname="parent_company_id" section="structure_tax" customization={companyCustom} label="Parent Company" showLabel={false}>
                  <SearchableSelect
                    options={companiesRaw
                      .filter(c => c.id !== initialData?.id && (c.is_group || c.id === formData.parent_company_id))
                      .map(c => c.company_name)
                    }
                    value={getParentCompanyName(formData.parent_company_id)}
                    onChange={(val) => handleChange("parent_company_id", getParentCompanyId(val))}
                    placeholder="Search or select parent company..."
                    entityName="Parent Company"
                    loading={loading}
                    disabled={isFieldReadOnly('parent_company_id')}
                    label={getFieldProperty('parent_company_id', { label: 'Parent Company' }).label}
                    required={isFieldRequired('parent_company_id')}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (formData.parent_company_id) {
                        saveModalState();
                        navigate(`/company/${formData.parent_company_id}`);
                      }
                    }}
                  />
                </CustomFormField>

                {(() => {
                  const taxRule = getTaxRuleForCountry(formData.country);
                  const taxLabel = taxRule ? `Tax ID / ${taxRule.label}` : getFieldProperty('tax_id', { label: 'Tax ID / GSTIN' }).label;
                  const taxPlaceholder = taxRule?.placeholder || "e.g. 22AAAAA0000A1Z";
                  return (
                    <CustomFormField fieldname="tax_id" section="structure_tax" customization={companyCustom} label={taxLabel} showLabel={false}>
                      <div className="pl-field-group">
                        <label className="pl-field-label">{taxLabel}</label>
                        <input
                          type="text"
                          name="tax_id"
                          className="pl-input"
                          placeholder={taxPlaceholder}
                          value={formData.tax_id}
                          onChange={(e) => handleChange("tax_id", e.target.value)}
                          disabled={isFieldReadOnly('tax_id')}
                        />
                      </div>
                    </CustomFormField>
                  );
                })()}

                {/* Row 2: Is Group Company & Establishment Date */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '24px' }}>
                  <CustomFormField fieldname="is_group" section="structure_tax" customization={companyCustom} label="Is Group Company" showLabel={false}>
                    <div className="pl-checkbox-row" style={{ cursor: 'default' }}>
                      <ToggleSwitch
                        id="company_is_group"
                        checked={formData.is_group}
                        onChange={(e) => handleChange("is_group", e.target.checked)}
                        disabled={isFieldReadOnly('is_group')}
                        label={getFieldProperty('is_group', { label: 'Is Group Company' }).label}
                        labelClassName="pl-checkbox-text"
                      />
                    </div>
                  </CustomFormField>

                  {formData.is_group && isEditing && (
                    <div style={{
                      background: 'var(--pl-input-bg)',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--pl-card-border)',
                      marginTop: '4px'
                    }}>
                      <label className="pl-field-label" style={{ marginBottom: '8px', display: 'block' }}>Child Companies</label>
                      {(() => {
                        const childCompanies = companiesRaw.filter(c => c.parent_company_id === initialData?.id);
                        if (childCompanies.length === 0) {
                          return <div style={{ fontSize: '11.5px', color: 'var(--pl-text-muted)', fontStyle: 'italic' }}>No child companies found.</div>;
                        }
                        return (
                          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--pl-text)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {childCompanies.map(child => (
                              <li key={child.id}>
                                <span
                                  className="pl-accent-link"
                                  onClick={() => {
                                    saveModalState();
                                    navigate(`/company/${child.id}`);
                                  }}
                                >
                                  {child.company_name}
                                </span>
                                <span style={{ color: 'var(--pl-text-muted)', marginLeft: '6px' }}>{child.abbr ? `(${child.abbr})` : ''}</span>
                              </li>
                            ))}
                          </ul>
                        );
                      })()}
                    </div>
                  )}
                </div>

                <CustomFormField fieldname="date_of_establishment" section="structure_tax" customization={companyCustom} label="Establishment Date" showLabel={false}>
                  <div className="pl-field-group">
                    <label className="pl-field-label">{getFieldProperty('date_of_establishment', { label: 'Establishment Date' }).label}</label>
                    <input
                      type="date"
                      name="date_of_establishment"
                      className="pl-input"
                      value={formData.date_of_establishment || ""}
                      onChange={(e) => handleChange("date_of_establishment", e.target.value)}
                      onClick={(e) => e.target.showPicker && e.target.showPicker()}
                      disabled={isFieldReadOnly('date_of_establishment')}
                    />
                  </div>
                </CustomFormField>
                {renderCustomFieldsForSection('structure_tax')}
              </div>
            </div>
          )}
          {getCustomSectionsAfter('structure_tax').map((s) => renderCustomSectionTracked(s))}

          <div className="pl-section-divider" />

          {/* SECTION 3: DEFAULTS & REGISTRATION */}
          {!isSectionHidden('registration_defaults') && (
            <div data-section="registration_defaults" data-section-label="Defaults & Registration Details" style={{ order: getSectionOrder('registration_defaults', 3) }}>
              <div className="card-header">
                <div className="card-header-left">
                  <div className="clp-section-number-badge">{sectionNumbers['registration_defaults'] || '03'}</div>
                  <h3 className="pl-section-title">{getSectionProperty('registration_defaults', { label: 'Defaults & Registration Details' }).label}</h3>
                </div>
              </div>
              <div className="pl-grid-2">
                {/* Left Column: Domain & Holiday List & Letter Head */}
                <div className="pl-col">
                  <CustomFormField fieldname="domain" section="registration_defaults" customization={companyCustom} label="Domain" showLabel={false}>
                    <div className="pl-field-group">
                      <label className="pl-field-label">{getFieldProperty('domain', { label: 'Domain' }).label}</label>
                      <input
                        type="text"
                        name="domain"
                        className="pl-input"
                        placeholder="e.g. acme.com"
                        value={formData.domain}
                        onChange={(e) => handleChange("domain", e.target.value)}
                        disabled={isFieldReadOnly('domain')}
                      />
                    </div>
                  </CustomFormField>

                  <CustomFormField fieldname="default_letter_head" section="registration_defaults" customization={companyCustom} label="Default Letter Head" showLabel={false}>
                    <div className="pl-field-group">
                      <label className="pl-field-label">{getFieldProperty('default_letter_head', { label: 'Default Letter Head' }).label}</label>
                      <input
                        type="text"
                        name="default_letter_head"
                        className="pl-input"
                        placeholder="Standard letterhead"
                        value={formData.default_letter_head}
                        onChange={(e) => handleChange("default_letter_head", e.target.value)}
                        disabled={isFieldReadOnly('default_letter_head')}
                      />
                    </div>
                  </CustomFormField>

                  <CustomFormField fieldname="default_holiday_list" section="registration_defaults" customization={companyCustom} label="Holiday List" showLabel={false}>
                    <div className="pl-field-group">
                      <label className="pl-field-label">{getFieldProperty('default_holiday_list', { label: 'Holiday List' }).label}</label>
                      <input
                        type="text"
                        name="default_holiday_list"
                        className="pl-input"
                        placeholder="Default holiday calendar"
                        value={formData.default_holiday_list}
                        onChange={(e) => handleChange("default_holiday_list", e.target.value)}
                        disabled={isFieldReadOnly('default_holiday_list')}
                      />
                    </div>
                  </CustomFormField>
                </div>

                {/* Right Column: Registration Details */}
                <div className="pl-col">
                  <CustomFormField fieldname="registration_details" section="registration_defaults" customization={companyCustom} label="Registration Details" showLabel={false}>
                    <div className="pl-field-group">
                      <label className="pl-field-label">{getFieldProperty('registration_details', { label: 'Registration Details' }).label}</label>
                      <textarea
                        name="registration_details"
                        className="pl-textarea"
                        rows={5}
                        placeholder="Tax numbers, registration IDs, statutory notes, etc."
                        value={formData.registration_details}
                        onChange={(e) => handleChange("registration_details", e.target.value)}
                        disabled={isFieldReadOnly('registration_details')}
                      />
                    </div>
                  </CustomFormField>
                </div>
                {renderCustomFieldsForSection('registration_defaults')}
              </div>
            </div>
          )}
          {getCustomSectionsAfter('registration_defaults').map((s) => renderCustomSectionTracked(s))}

          <div className="pl-section-divider" />

          {/* SECTION 4: LEAD DISTRIBUTION & SETTINGS */}
          {!isSectionHidden('settings') && (
            <div data-section="settings" data-section-label="Lead Distribution & Settings" style={{ order: getSectionOrder('settings', 4) }}>
              <div className="card-header">
                <div className="card-header-left">
                  <div className="clp-section-number-badge">{sectionNumbers['settings'] || '04'}</div>
                  <h3 className="pl-section-title">{getSectionProperty('settings', { label: 'Lead Distribution & Settings' }).label}</h3>
                </div>
              </div>
              <div className="pl-grid-2">
                <div className="pl-col">
                  <CustomFormField fieldname="lead_distribution_type" section="settings" customization={companyCustom} label="Lead Distribution Type" showLabel={false}>
                    <SearchableSelect
                      label={getFieldProperty('lead_distribution_type', { label: 'Lead Distribution Type' }).label}
                      options={["Geographical", "Roles", "Person", "Product"]}
                      value={formData.lead_distribution_type || ""}
                      onChange={(val) => handleChange("lead_distribution_type", val)}
                      placeholder="Type or select distribution type..."
                      entityName="Distribution Type"
                      disabled={isFieldReadOnly('lead_distribution_type')}
                    />
                  </CustomFormField>
                </div>

                <div className="pl-col" style={{ alignSelf: 'end' }}>
                  <CustomFormField fieldname="allow_lead_distribution" section="settings" customization={companyCustom} label="Allow lead distribution" showLabel={false}>
                    <div className="pl-checkbox-row" style={{ cursor: 'default', minHeight: '38px' }}>
                      <ToggleSwitch
                        id="company_allow_lead_distribution"
                        checked={formData.allow_lead_distribution || false}
                        disabled={isFieldReadOnly('allow_lead_distribution')}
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
                  </CustomFormField>
                </div>
                {renderCustomFieldsForSection('settings')}
              </div>
            </div>
          )}
          {getCustomSectionsAfter('settings').map((s) => renderCustomSectionTracked(s))}
          {getCustomSectionsAfter('__end__').map((s) => renderCustomSectionTracked(s))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {isModalMode ? (
        <div className="company-modal-overlay" onClick={handleBack}>
          <div className="company-modal-container" onClick={(e) => e.stopPropagation()}>
            {formContent}
          </div>
        </div>
      ) : (
        formContent
      )}

      {/* Advanced Search Modal */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={advSearchField.replace(/_/g, " ")}
          options={advSearchOptions}
          onSelect={(val) => {
            handleChange(advSearchField, val);
            setActiveAdvSearch(false);
          }}
          onClose={() => setActiveAdvSearch(false)}
        />
      )}

      {/* Country Create Modal - Opens as overlay */}
      {showCreateCountryModal && (
        <CountryCreateForm
          isOpen={showCreateCountryModal}
          onClose={() => setShowCreateCountryModal(false)}
          onSuccess={async (newCountryName) => {
            await refreshCountries();
            if (newCountryName) {
              handleChange("country", newCountryName);
            }
            setShowCreateCountryModal(false);
          }}
        />
      )}

      {/* Currency Create Modal - Opens as overlay */}
      {showCreateCurrencyModal && (
        <CurrencyCreateForm
          isOpen={showCreateCurrencyModal}
          onClose={() => setShowCreateCurrencyModal(false)}
          onSuccess={async (newCurrencyName) => {
            await refreshCurrencies();
            if (newCurrencyName) {
              handleChange("default_currency", newCurrencyName);
            }
            setShowCreateCurrencyModal(false);
          }}
        />
      )}

      {/* Customize Form Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Company"
          defaultSections={discoveredSections}
          onSave={() => {
            if (companyCustom && typeof companyCustom.fetchMetadata === 'function') {
              companyCustom.fetchMetadata();
            }
          }}
        />
      )}
    </>
  );
}