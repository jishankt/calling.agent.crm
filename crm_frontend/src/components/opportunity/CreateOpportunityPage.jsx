import { getDoctypeAlias } from '../../utils/doctypeAliases';
import { API_BASE_URL } from '../../config';
import { listTransactionTerritories } from '../../services/territoryService';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import CustomizeFormModal from '../CustomizeFormModal';
import OpportunityFormBody from './OpportunityFormBody';
import ItemModal from '../item/ItemModal';
import OpportunityTypeModal from '../opportunity/OpportunityTypeModal';
import SalesStageModal from '../salesStage/SalesStageModal';
import AddressModal from '../addressList/AddressModal';
import CreateUserModal from '../user/CreateUserModal';
import AddToDoModal from '../lead/AddToDoModal';
import ShareModal from '../lead/ShareModal';
import NewSourcePage from '../subModals/NewSourcePage';
import RecordSidebar from '../common/RecordSidebar';
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import {
  Check,
  ChevronDown,
  Info,
  X,
  Settings,
  MoreVertical
} from 'lucide-react';

export const OPPORTUNITY_DEFAULT_SECTIONS = [
  {
    key: "main_info",
    label: "Opportunity & Party",
    tab: "Opportunity & Party",
    tab_key: "main_info",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select" },
      { fieldname: "opportunity_date", label: "Opportunity Date", fieldtype: "Date" },
      { fieldname: "opportunity_from", label: "Opportunity From", fieldtype: "Select", required: true },
      { fieldname: "lead_name", label: "Lead Name", fieldtype: "Link", required: true },
      { fieldname: "title", label: "Opportunity Title", fieldtype: "Data", required: true },
      { fieldname: "company", label: "Company / Organization", fieldtype: "Data", required: true },
      { fieldname: "status", label: "Status", fieldtype: "Select" },
      { fieldname: "contact_person", label: "Contact Person", fieldtype: "Data" },
      { fieldname: "job_title", label: "Job Title", fieldtype: "Data" },
      { fieldname: "contact_email", label: "Contact Email", fieldtype: "Email" },
      { fieldname: "contact_phone", label: "Mobile No", fieldtype: "Phone" },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Phone" },
    ],
  },
  {
    key: "deal_info",
    label: "Deal & Financials",
    tab: "Deal & Financials",
    tab_key: "deal_info",
    columns: 2,
    fields: [
      { fieldname: "territory", label: "Territory", fieldtype: "Link" },
      { fieldname: "currency", label: "Currency", fieldtype: "Link" },
      { fieldname: "stage", label: "Sales Stage", fieldtype: "Link", required: true },
      { fieldname: "probability", label: "Probability (%)", fieldtype: "Select" },
      { fieldname: "deal_value", label: "Deal Value / Amount", fieldtype: "Currency" },
      { fieldname: "closing_date", label: "Expected Closing Date", fieldtype: "Date", required: true },
    ],
  },
  {
    key: "org_info",
    label: "Organization & Source",
    tab: "Organization & Source",
    tab_key: "org_info",
    columns: 2,
    fields: [
      { fieldname: "source", label: "Lead Source", fieldtype: "Link" },
      { fieldname: "opportunity_type", label: "Opportunity Type", fieldtype: "Link" },
      { fieldname: "opportunity_owner", label: "Opportunity Owner", fieldtype: "Link" },
      { fieldname: "assigned_to", label: "Assigned To", fieldtype: "Link" },
      { fieldname: "industry", label: "Industry", fieldtype: "Link" },
      { fieldname: "market_segment", label: "Market Segment", fieldtype: "Link" },
      { fieldname: "no_of_employees", label: "No. of Employees", fieldtype: "Select" },
      { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Currency" },
      { fieldname: "website", label: "Website", fieldtype: "Data" },
      { fieldname: "country", label: "Country", fieldtype: "Link" },
      { fieldname: "state_province", label: "State / Province", fieldtype: "Link" },
      { fieldname: "city", label: "City", fieldtype: "Data" },
    ],
  },
  {
    key: "addresses_section",
    label: "Office & Shipping Addresses",
    tab: "Locations & Items",
    tab_key: "items_locations",
    columns: 1,
    fields: [
      { fieldname: "addresses", label: "Office & Shipping Addresses", fieldtype: "Widget", virtual: true },
    ],
  },
  {
    key: "items_section",
    label: "Items & Products Specification",
    tab: "Locations & Items",
    tab_key: "items_locations",
    columns: 1,
    fields: [
      { fieldname: "items", label: "Items", fieldtype: "Table", options: "OpportunityItem" },
    ],
  },
];

/* ─────────────────────────────────────────────────────────────
   PREMIUM ENTERPRISE DESIGN TOKENS (Lead Module Reference)
───────────────────────────────────────────────────────────── */
const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── ROOT SCOPE DESIGN TOKENS ── */
  .clp-page {
    /* Default: Light Theme (Modern Blue SaaS Aesthetic) */
    --clp-bg: #F8FAFC;
    --clp-header-bg: #FFFFFF;
    --clp-card-bg: #FFFFFF;
    --clp-card-header-bg: #FFFFFF;
    --clp-card-hover: #FFFFFF;
    --clp-card-subtle: #F8FAFC;
    --clp-border: #E2E8F0;
    --clp-border-subtle: #F1F5F9;
    --clp-border-focus: #2563EB;
    --clp-input-bg: #FFFFFF;
    --clp-input-border: #CBD5E1;
    --clp-input-hover: #94A3B8;
    --clp-input-focus-ring: rgba(37, 99, 235, 0.18);
    --clp-text-primary: #0F172A;
    --clp-text-secondary: #475569;
    --clp-text-muted: #94A3B8;
    --clp-primary: #2563EB;
    --clp-primary-hover: #1D4ED8;
    --clp-primary-tint: #EFF6FF;
    --clp-primary-tint-hover: #DBEAFE;
    --clp-primary-glow: rgba(37, 99, 235, 0.25);
    --clp-accent-blue: #3B82F6;
    --clp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
    --clp-card-elevated-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.06), 0 8px 10px -6px rgba(15, 23, 42, 0.04);
    --clp-stepper-bg: #FFFFFF;
    --clp-stepper-border: #E2E8F0;
    --clp-stepper-item-bg: #F8FAFC;
    --clp-stepper-item-active-bg: #EFF6FF;
    --clp-stepper-item-complete-bg: #EFF6FF;
    --clp-btn-ghost-bg: #F1F5F9;
    --clp-btn-ghost-text: #334155;
    --clp-btn-ghost-hover: #E2E8F0;
    --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }

  /* ── DARK THEME OVERRIDES (Preserves emerald green strictly) ── */
  html[data-theme="dark"] .clp-page,
  [data-theme="dark"] .clp-page {
    --clp-bg: #0B1118;
    --clp-header-bg: #0D141D;
    --clp-card-bg: #111A24;
    --clp-card-header-bg: #111A24;
    --clp-card-hover: #151F2B;
    --clp-card-subtle: #151F2B;
    --clp-border: #263445;
    --clp-border-subtle: #1E293B;
    --clp-border-focus: #00A878;
    --clp-input-bg: #0D151F;
    --clp-input-border: #2A3B4E;
    --clp-input-hover: #3E546E;
    --clp-input-focus-ring: rgba(0, 168, 120, 0.22);
    --clp-text-primary: #F1F5F9;
    --clp-text-secondary: #94A3B8;
    --clp-text-muted: #64748B;
    --clp-primary: #00A878;
    --clp-primary-hover: #008F66;
    --clp-primary-tint: rgba(0, 168, 120, 0.12);
    --clp-primary-tint-hover: rgba(0, 168, 120, 0.20);
    --clp-primary-glow: rgba(0, 168, 120, 0.30);
    --clp-accent-blue: #00A878;
    --clp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    --clp-card-elevated-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.35), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
    --clp-stepper-bg: #0D141D;
    --clp-stepper-border: #263445;
    --clp-stepper-item-bg: #111A24;
    --clp-stepper-item-active-bg: rgba(0, 168, 120, 0.14);
    --clp-stepper-item-complete-bg: rgba(0, 168, 120, 0.10);
    --clp-btn-ghost-bg: #182330;
    --clp-btn-ghost-text: #CBD5E1;
    --clp-btn-ghost-hover: #223042;
  }

  /* ── STICKY PAGE TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--clp-header-bg);
    border-bottom: 1px solid var(--clp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
    transition: height 0.2s ease, padding 0.2s ease;
  }

  @media (max-width: 1439px) and (min-width: 1024px) {
    .clp-header { padding: 0 20px; }
  }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header { padding: 0 16px; gap: 12px; }
  }
  @media (max-width: 767px) {
    .clp-header {
      height: auto;
      min-height: 52px;
      padding: 10px 14px;
      flex-wrap: wrap;
      gap: 10px;
    }
  }
  @media (max-width: 429px) {
    .clp-header { padding: 8px 12px; gap: 8px; }
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }
  @media (max-width: 767px) {
    .clp-header-left { gap: 10px; width: 100%; justify-content: space-between; }
  }
  @media (max-width: 429px) {
    .clp-header-left { gap: 8px; }
  }

  /* Proportional Uiverse Go Back Button */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 12px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
  }
  .uiverse-back-btn:hover {
    border-color: var(--clp-primary);
    box-shadow: 0 3px 10px var(--clp-primary-glow);
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: var(--clp-primary);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 5px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
  }
  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
    background: var(--clp-primary);
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    fill: #ffffff;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-breadcrumb-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: var(--clp-text-muted);
  }
  .clp-breadcrumb-link {
    color: var(--clp-text-muted);
    text-decoration: none;
    cursor: pointer;
    transition: color 0.15s ease;
  }
  .clp-breadcrumb-link:hover {
    color: var(--clp-primary);
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  @media (max-width: 429px) {
    .clp-title-row { gap: 6px; }
    .clp-status-pill { font-size: 10px; padding: 1px 7px; }
  }

  .clp-title {
    font-family: var(--clp-font-family);
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary);
    letter-spacing: -0.02em;
    margin: 0;
    white-space: nowrap;
  }

  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 6px;
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-text-secondary);
    border: 1px solid var(--clp-border);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #F59E0B;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }
  @media (max-width: 767px) {
    .clp-header-actions { width: 100%; justify-content: flex-end; gap: 8px; }
  }
  @media (max-width: 429px) {
    .clp-header-actions { justify-content: space-between; gap: 8px; }
    .clp-header-actions .clp-btn-ghost { flex: 1 1 auto; }
    .clp-header-actions .primary-btn-3d { flex: 1 1 auto; text-align: center; }
  }

  .clp-btn {
    height: 30px;
    min-height: 30px;
    padding: 0 14px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
    border: 1px solid transparent;
    outline: none;
    white-space: nowrap;
    font-family: inherit;
    user-select: none;
    box-sizing: border-box;
  }
  @media (max-width: 429px) {
    .clp-btn { min-height: 40px; height: 40px; }
    .clp-save-btn-compact .button-inner { height: 40px !important; }
  }

  .clp-btn-ghost {
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-btn-ghost-text);
    border: 1px solid var(--clp-border);
  }
  .clp-btn-ghost:hover:not(:disabled) {
    background: var(--clp-btn-ghost-hover);
    color: var(--clp-text-primary);
    border-color: var(--clp-input-hover);
  }
  .clp-btn-ghost:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .clp-btn-primary {
    background: var(--clp-primary);
    color: #FFFFFF;
    border: 1px solid transparent;
    box-shadow: 0 2px 6px var(--clp-primary-glow);
  }
  .clp-btn-primary:hover:not(:disabled) {
    background: var(--clp-primary-hover);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px var(--clp-primary-glow);
  }
  .clp-btn-primary:active:not(:disabled) { transform: translateY(0); }
  .clp-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 100em;
    background-color: rgba(0, 0, 0, 0.75);
    box-shadow:
      -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
      0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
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
    will-change: box-shadow;
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
      0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 16px !important;
    height: 34px !important;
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
    clip-path: inset(0 0 0 0 round 100em);
    box-shadow:
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
      0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
      0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
      -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5);
  }
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: 'Inter', sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 13.5px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap !important;
    word-break: keep-all !important;
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    user-select: none;
  }
  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

  /* Compact header Save button variant */
  .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 13px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
  }

  /* Vibrant 3D Blue Theme ONLY in Light Mode */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.45) !important;
    box-shadow:
      -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35),
      0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer {
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4),
      0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 14px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 2px 8px rgba(37, 99, 235, 0.35),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 6px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 700 !important;
  }

  /* ── MAIN SCROLLABLE WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 20px 24px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }
  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-main-content-layout {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
  }

  /* ── LIVE SUMMARY SIDEBAR STYLES ── */
  .clp-live-summary-sidebar {
    position: sticky;
    top: 16px;
    margin-top: 0;
    height: fit-content;
    max-height: calc(100vh - 110px);
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 14px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.2s ease;
    box-sizing: border-box;
  }
  @media (max-width: 1100px) {
    .clp-live-summary-sidebar {
      margin-top: 0;
      max-height: none;
      height: auto;
    }
  }

  .clp-summary-header {
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    flex-shrink: 0;
  }
  .clp-summary-header-left {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }
  .clp-summary-sparkle-icon { color: #2563eb; }
  [data-theme="dark"] .clp-summary-sparkle-icon,
  html[data-theme="dark"] .clp-summary-sparkle-icon { color: #00A878; }

  .clp-summary-doctype-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    border: 1px solid #bfdbfe;
    letter-spacing: 0.01em;
  }
  [data-theme="dark"] .clp-summary-doctype-badge,
  html[data-theme="dark"] .clp-summary-doctype-badge {
    background: rgba(0, 168, 120, 0.12);
    color: #34d399;
    border-color: rgba(0, 168, 120, 0.3);
  }

  .clp-summary-accordion-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 14px;
    flex: 1 1 auto;
    min-height: 0;
    max-height: calc(100vh - 225px);
    overflow-y: auto !important;
    overflow-x: hidden;
    overscroll-behavior: contain;
  }

  .clp-summary-section-box {
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
    overflow: hidden;
    transition: border-color 0.18s ease;
  }
  .clp-summary-section-box.is-active-step {
    border-color: #93c5fd;
    box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.15);
  }
  [data-theme="dark"] .clp-summary-section-box.is-active-step,
  html[data-theme="dark"] .clp-summary-section-box.is-active-step {
    border-color: #00A878;
    box-shadow: 0 0 0 1px rgba(0, 168, 120, 0.2);
  }

  .clp-summary-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 12px;
    cursor: pointer;
    user-select: none;
    background: var(--clp-card-subtle);
    transition: background 0.15s ease;
  }
  .clp-summary-section-header:hover { background: var(--clp-card-hover); }

  .clp-summary-section-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }

  .clp-summary-count-badge {
    width: 19px;
    height: 19px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .clp-summary-count-badge.has-filled { background: #dbeafe; color: #1d4ed8; }
  [data-theme="dark"] .clp-summary-count-badge,
  html[data-theme="dark"] .clp-summary-count-badge { background: #1e293b; color: #94a3b8; }
  [data-theme="dark"] .clp-summary-count-badge.has-filled,
  html[data-theme="dark"] .clp-summary-count-badge.has-filled {
    background: rgba(0, 168, 120, 0.18);
    color: #34d399;
  }

  .clp-summary-section-body {
    padding: 8px 12px 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    border-top: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-bg);
  }

  .clp-summary-field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    gap: 8px;
  }
  .clp-summary-field-label {
    color: var(--clp-text-muted);
    font-weight: 500;
    white-space: nowrap;
  }
  .clp-summary-field-val {
    font-weight: 600;
    color: var(--clp-text-primary);
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 140px;
  }
  .clp-summary-field-val.empty-val {
    color: var(--clp-text-muted);
    font-weight: 400;
  }

  /* ── RESPONSIVE HORIZONTAL STEPPER ── */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 0 0 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    position: relative;
    box-sizing: border-box;
    overflow-x: visible;
  }
  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-stepper-bar { gap: 8px; }
    .clp-step-item { padding: 7px 10px; }
  }
  @media (max-width: 1279px) {
    .clp-stepper-bar {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      gap: 8px;
      padding-bottom: 8px;
    }
    .clp-stepper-bar::-webkit-scrollbar { display: none; }
    .clp-step-item { flex: 0 0 auto; min-width: 135px; }
  }
  @media (max-width: 767px) {
    .clp-stepper-bar { gap: 8px; padding-bottom: 6px; }
    .clp-step-item { flex: 0 0 auto; min-width: 130px; padding: 8px 12px; min-height: 40px; }
  }
  @media (max-width: 429px) {
    .clp-step-item { min-width: 125px; padding: 8px 10px; min-height: 44px; }
  }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 10px;
    background: #FFFFFF;
    border: 1px solid var(--clp-border);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    z-index: 1;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-step-item,
  html[data-theme="dark"] .clp-step-item { background: var(--clp-card-bg); }

  .clp-step-item:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  }
  .clp-step-item.active {
    background: #eff6ff;
    border-color: #93c5fd;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15);
  }
  [data-theme="dark"] .clp-step-item.active,
  html[data-theme="dark"] .clp-step-item.active {
    background: linear-gradient(rgba(0, 168, 120, 0.18), rgba(0, 168, 120, 0.18)), var(--clp-card-bg);
    border-color: #00A878;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.2);
  }
  .clp-step-item.completed { background: #ffffff; border-color: #e2e8f0; }
  .clp-step-item.completed.active { background: #eff6ff; border-color: #93c5fd; }
  [data-theme="dark"] .clp-step-item.completed,
  html[data-theme="dark"] .clp-step-item.completed { background: var(--clp-card-bg); border-color: #263445; }

  .clp-step-badge {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.2s ease;
  }
  [data-theme="dark"] .clp-step-badge,
  html[data-theme="dark"] .clp-step-badge { background: #1e293b; color: #94a3b8; }
  .clp-step-item.active .clp-step-badge { background: #2563eb; color: #FFFFFF; }
  [data-theme="dark"] .clp-step-item.active .clp-step-badge { background: #00A878; color: #FFFFFF; }
  .clp-step-item.completed .clp-step-badge { background: #2563eb; color: #FFFFFF; }
  [data-theme="dark"] .clp-step-item.completed .clp-step-badge { background: #00A878; color: #FFFFFF; }

  .clp-step-info { min-width: 0; overflow: hidden; display: flex; flex-direction: column; }
  .clp-step-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-step-item.active .clp-step-title { color: #1d4ed8; font-weight: 700; }
  [data-theme="dark"] .clp-step-item.active .clp-step-title { color: #34d399; }
  .clp-step-desc { display: none; }

  /* ── SECTION CARD CONTAINER ── */
  .clp-section-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    transition: all 0.2s ease;
    overflow: visible;
  }
  .clp-section-card.is-collapsed { overflow: hidden; border-radius: 10px; }
  .clp-section-card:hover { border-color: var(--clp-input-hover); }

  .clp-section-header {
    padding: 12px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    border-radius: 9px 9px 0 0;
  }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-section-header { padding: 10px 16px; } }
  @media (max-width: 1023px) and (min-width: 768px) { .clp-section-header { padding: 10px 16px; } }
  @media (max-width: 767px) { .clp-section-header { padding: 10px 14px; } }
  @media (max-width: 429px) {
    .clp-section-header { padding: 8px 12px; }
    .clp-section-title { font-size: 12.5px; }
    .clp-section-desc { font-size: 11px; }
  }

  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
    border-radius: 9px !important;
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
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: var(--clp-primary-tint) !important;
    color: var(--clp-primary) !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    letter-spacing: -0.01em;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    word-break: break-word;
  }
  .clp-section-desc {
    font-size: 11.5px;
    color: var(--clp-text-secondary);
    margin: 0;
    word-break: break-word;
  }
  .clp-section-toggle-btn {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    background: var(--clp-btn-ghost-bg);
    color: var(--clp-text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--clp-border);
    transition: all 0.15s ease;
    flex-shrink: 0;
  }
  .clp-section-toggle-btn:hover {
    color: var(--clp-text-primary);
    background: var(--clp-btn-ghost-hover);
  }

  .clp-section-body {
    padding: 20px 22px 22px;
    box-sizing: border-box;
    width: 100%;
  }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-section-body { padding: 18px 18px 20px; } }
  @media (max-width: 1023px) and (min-width: 768px) { .clp-section-body { padding: 16px 18px 18px; } }
  @media (max-width: 767px) { .clp-section-body { padding: 16px; } }
  @media (max-width: 429px) { .clp-section-body { padding: 12px; } }

  .clp-section-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 14px;
    margin-top: 16px;
    border-top: 1px solid var(--clp-border-subtle);
    background: transparent;
    box-sizing: border-box;
    gap: 12px;
    width: 100%;
  }
  @media (max-width: 429px) {
    .clp-section-footer { flex-wrap: wrap; gap: 10px; }
    .clp-section-footer .clp-btn { flex: 1 1 120px; min-height: 44px; font-size: 13px; }
  }

  /* ── RESPONSIVE 2-COLUMN FIELD GRID ── */
  .clp-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  @media (max-width: 767px) {
    .clp-grid-2 { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  }

  /* ── RESPONSIVE 3-COLUMN FIELD GRID ── */
  .clp-grid-3 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  @media (max-width: 767px) {
    .clp-grid-3 { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  }

  /* ── FORM GROUPS & CONTROLS ── */
  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .clp-form-group.col-span-2 { grid-column: span 2; }
  .clp-form-group.col-span-3 { grid-column: span 3; }
  @media (max-width: 1279px) { .clp-form-group.col-span-3 { grid-column: span 2; } }
  @media (max-width: 767px) {
    .clp-form-group.col-span-2, .clp-form-group.col-span-3 { grid-column: span 1; }
  }

  .clp-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 3px;
    margin-bottom: 0;
  }
  .clp-required-star { color: #EF4444; font-weight: 700; margin-left: 1px; }

  .clp-input,
  .clp-select,
  .searchable-input {
    height: 38px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 13px;
    font-family: inherit;
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-input:hover, .clp-select:hover, .searchable-input:hover { border-color: var(--clp-input-hover); }
  .clp-input:focus, .clp-select:focus, .searchable-input:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
  }
  .clp-input::placeholder, .searchable-input::placeholder { color: var(--clp-text-muted); }

  /* ── REVIEW & SAVE SUMMARY CARDS ── */
  .clp-review-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  @media (max-width: 767px) {
    .clp-review-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  }
  .clp-review-card {
    background: var(--clp-card-subtle);
    border: 1px solid var(--clp-border);
    border-radius: 9px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .clp-review-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--clp-border);
    padding-bottom: 6px;
  }
  .clp-review-card-title {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .clp-review-edit-btn {
    background: none;
    border: none;
    color: var(--clp-primary);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    border-radius: 4px;
  }
  .clp-review-edit-btn:hover { background: var(--clp-primary-tint); }

  .clp-review-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
  }
  .clp-review-label { color: var(--clp-text-muted); }
  .clp-review-value {
    color: var(--clp-text-primary);
    font-weight: 600;
    max-width: 60%;
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── DROPDOWNS & PORTALS ── */
  .searchable-wrapper {
    position: relative;
    width: 100%;
    z-index: 20;
  }
  .dropdown-list {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 7px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    max-height: 250px;
    overflow-y: auto;
    padding: 4px 0;
  }
  .dropdown-item {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 12.5px;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
    transition: background 0.12s ease;
    min-height: 36px;
    display: flex;
    align-items: center;
    box-sizing: border-box;
  }
  .dropdown-item:last-child { border-bottom: none; }
  .dropdown-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* Submodal overlay */
  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.5);
    backdrop-filter: blur(4px);
    z-index: 99999;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* ── COUNTRY CODE SELECTOR ── */
  .country-code-trigger {
    width: 80px;
    height: 38px;
    border: 1px solid var(--clp-input-border);
    border-right: none;
    border-radius: 7px 0 0 7px;
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    user-select: none;
    transition: all 0.15s ease;
  }
  .country-code-trigger:hover {
    background: var(--clp-card-hover, var(--clp-card-subtle));
  }

  .country-code-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 140px;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: var(--clp-card-elevated-shadow, 0 10px 25px -5px rgba(0,0,0,0.2));
  }

  .country-code-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 12px;
    outline: none;
  }

  .country-code-item {
    padding: 7px 10px;
    font-size: 12px;
    color: var(--clp-text-primary);
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .country-code-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ── CURRENCY DROPDOWN (MATCHES COUNTRY CODE DROPDOWN DESIGN) ── */
  .currency-dropdown-trigger {
    width: 100%;
    height: 38px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    background: var(--clp-card-subtle);
    color: var(--clp-text-primary);
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;
  }
  .currency-dropdown-trigger:hover {
    background: var(--clp-card-hover, var(--clp-card-subtle));
    border-color: var(--clp-primary, #00A878);
  }
  .currency-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    min-width: 140px;
    width: 100%;
    background: var(--clp-header-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: var(--clp-card-elevated-shadow, 0 10px 25px -5px rgba(0,0,0,0.2));
  }
  .currency-dropdown-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 12px;
    outline: none;
  }
  .currency-dropdown-item {
    padding: 7px 12px;
    font-size: 12px;
    color: var(--clp-text-primary);
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .currency-dropdown-item:hover, .currency-dropdown-item.is-selected {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ── SEARCHABLE SELECT DROPDOWN (Dark & Light theme aware via Portal) ── */
  .searchable-wrapper {
    position: relative;
    width: 100%;
  }
  .searchable-dropdown-portal-menu {
    background: var(--clp-header-bg, #FFFFFF);
    border: 1px solid var(--clp-border, #CBD5E1);
    border-radius: 8px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    max-height: 280px;
    animation: clpFadeIn 0.12s ease-out;
  }
  @keyframes clpFadeIn {
    from { opacity: 0; transform: translateY(-3px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .searchable-dropdown-list-inner {
    overflow-y: auto;
    max-height: 190px;
    flex: 1;
  }
  .searchable-dropdown-item {
    padding: 9px 12px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .searchable-dropdown-item:last-child {
    border-bottom: none;
  }
  .searchable-dropdown-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }
  .searchable-dropdown-empty {
    padding: 10px 12px;
    font-size: 12.5px;
    font-style: italic;
    color: var(--clp-text-muted);
  }
  .searchable-dropdown-create {
    padding: 9px 12px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-primary);
    border-top: 1px solid var(--clp-border);
    cursor: pointer;
    background: var(--clp-card-header-bg, var(--clp-header-bg));
    transition: background 0.15s ease;
    flex-shrink: 0;
  }
  .searchable-dropdown-create:hover {
    background: var(--clp-primary-tint);
  }
  .searchable-dropdown-adv {
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    cursor: pointer;
    background: var(--clp-card-header-bg, var(--clp-header-bg));
    border-top: 1px solid var(--clp-border-subtle);
    transition: background 0.15s ease;
    flex-shrink: 0;
  }
  .searchable-dropdown-adv:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }

  /* ── DARK MODE OVERRIDES: Items & Products (ItemTable) ── */
  [data-theme="dark"] .so-card,
  html[data-theme="dark"] .so-card {
    background: var(--clp-card-bg, #111A24) !important;
    border-color: var(--clp-border, #263445) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25) !important;
  }
  [data-theme="dark"] .so-card-header,
  html[data-theme="dark"] .so-card-header {
    border-bottom-color: var(--clp-border-subtle, #1E293B) !important;
  }
  [data-theme="dark"] .so-card-title,
  html[data-theme="dark"] .so-card-title {
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-table-wrap,
  html[data-theme="dark"] .so-table-wrap {
    border-color: var(--clp-border, #263445) !important;
    background: var(--clp-card-bg, #111A24) !important;
  }
  [data-theme="dark"] .so-table th,
  html[data-theme="dark"] .so-table th {
    background: var(--clp-bg, #0D151F) !important;
    color: var(--clp-text-secondary, #94A3B8) !important;
    border-bottom-color: var(--clp-border, #263445) !important;
  }
  [data-theme="dark"] .so-table td,
  html[data-theme="dark"] .so-table td {
    border-bottom-color: var(--clp-border-subtle, #1E293B) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-ti,
  html[data-theme="dark"] .so-ti {
    color: var(--clp-text-primary, #F1F5F9) !important;
    background: transparent !important;
    border-color: transparent !important;
  }
  [data-theme="dark"] .so-ti:hover,
  [data-theme="dark"] .so-ti:focus,
  html[data-theme="dark"] .so-ti:hover,
  html[data-theme="dark"] .so-ti:focus {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-input-border, #2A3B4E) !important;
  }
  [data-theme="dark"] .so-ti.num,
  html[data-theme="dark"] .so-ti.num {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-input-border, #2A3B4E) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-ti.num:focus,
  html[data-theme="dark"] .so-ti.num:focus {
    border-color: var(--clp-primary, #00A878) !important;
  }
  [data-theme="dark"] .ro-cell,
  html[data-theme="dark"] .ro-cell {
    background: var(--clp-input-bg, #0D151F) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
    border: 1px solid var(--clp-border, #263445) !important;
  }
  [data-theme="dark"] .so-btn-ghost,
  html[data-theme="dark"] .so-btn-ghost {
    background: var(--clp-btn-ghost-bg, #182330) !important;
    border-color: var(--clp-border, #263445) !important;
    color: var(--clp-btn-ghost-text, #CBD5E1) !important;
  }
  [data-theme="dark"] .so-btn-ghost:hover,
  html[data-theme="dark"] .so-btn-ghost:hover {
    background: var(--clp-btn-ghost-hover, #223042) !important;
    border-color: var(--clp-primary, #00A878) !important;
  }
  [data-theme="dark"] .so-label,
  html[data-theme="dark"] .so-label {
    color: var(--clp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .so-input,
  html[data-theme="dark"] .so-input {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-input-border, #2A3B4E) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-input input,
  html[data-theme="dark"] .so-input input {
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-sum-input,
  html[data-theme="dark"] .so-sum-input {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-input-border, #2A3B4E) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-sum-input.editable,
  html[data-theme="dark"] .so-sum-input.editable {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-input-border, #2A3B4E) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-divider,
  html[data-theme="dark"] .so-divider {
    border-top-color: var(--clp-border, #263445) !important;
  }
  [data-theme="dark"] .del-btn,
  html[data-theme="dark"] .del-btn {
    color: var(--clp-text-muted, #64748B) !important;
  }
  [data-theme="dark"] .del-btn:hover,
  html[data-theme="dark"] .del-btn:hover {
    color: #EF4444 !important;
    background: rgba(239, 68, 68, 0.15) !important;
  }

  /* ── DARK MODE OVERRIDES: Global Addresses (GlobalAddressSection) ── */
  [data-theme="dark"] .search-as-you-type-input-box,
  html[data-theme="dark"] .search-as-you-type-input-box {
    background: var(--clp-input-bg, #0D151F) !important;
    border-color: var(--clp-input-border, #2A3B4E) !important;
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .dropdown-options-floating-matrix-box,
  html[data-theme="dark"] .dropdown-options-floating-matrix-box {
    background: var(--clp-header-bg, #111A24) !important;
    border-color: var(--clp-border, #263445) !important;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item,
  html[data-theme="dark"] .dropdown-option-row-item {
    border-bottom-color: var(--clp-border-subtle, #1E293B) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item:hover,
  html[data-theme="dark"] .dropdown-option-row-item:hover {
    background: var(--clp-card-hover, #151F2B) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item .title-bold,
  html[data-theme="dark"] .dropdown-option-row-item .title-bold {
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item .sub-details,
  html[data-theme="dark"] .dropdown-option-row-item .sub-details {
    color: var(--clp-text-muted, #64748B) !important;
  }
  [data-theme="dark"] .dropdown-action-option-footer-row,
  html[data-theme="dark"] .dropdown-action-option-footer-row {
    background: var(--clp-bg, #0B1118) !important;
    border-top-color: var(--clp-border, #263445) !important;
    color: var(--clp-primary, #00A878) !important;
  }
  [data-theme="dark"] .workspace-empty-grid-notice,
  html[data-theme="dark"] .workspace-empty-grid-notice {
    background: var(--clp-card-subtle, #151F2B) !important;
    border-color: var(--clp-border, #263445) !important;
    color: var(--clp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .customer-label,
  html[data-theme="dark"] .customer-label {
    color: var(--clp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .gas-item-card,
  html[data-theme="dark"] .gas-item-card {
    border-color: var(--clp-border, #263445) !important;
    background: var(--clp-card-bg, #111A24) !important;
  }
  [data-theme="dark"] .gas-item-header,
  html[data-theme="dark"] .gas-item-header {
    background: var(--clp-card-subtle, #151F2B) !important;
  }
  [data-theme="dark"] .gas-item-title,
  html[data-theme="dark"] .gas-item-title {
    color: var(--clp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .gas-item-badge,
  html[data-theme="dark"] .gas-item-badge {
    background: var(--clp-border, #263445) !important;
    color: var(--clp-text-secondary, #94A3B8) !important;
  }
`;

const DEFAULT_COUNTRY_CODES = [
  "+971", "+91", "+1", "+44", "+966", "+974", "+968", "+965", "+973",
  "+61", "+1", "+65", "+60", "+49", "+33", "+39", "+34", "+31",
  "+64", "+27", "+94", "+92", "+880", "+977", "+960"
];

const defaultFormState = {
  series: 'CRM-OPP-.YYYY.-',
  title: '',
  opportunityFrom: '',
  leadName: '',
  lead_id: '',
  status: 'Open',
  visitId: '',
  company: '',
  contactPerson: '',
  contactEmail: '',
  opportunityDate: new Date().toISOString().split('T')[0],
  dealValue: '',
  currency: localStorage.getItem('company_currency') || 'INR',
  stage: '',
  probability: '',
  closingDate: '',
  lossReason: '',
  pipeline: 'Sales',
  opportunityType: '',
  leadSource: '',
  opportunityOwner: localStorage.getItem('user_email') || '',
  assignedTo: '',
  priority: 'Medium',
  noOfEmployees: '',
  industry: '',
  city: '',
  annualRevenue: '',
  marketSegment: '',
  stateProvince: '',
  website: '',
  country: '',
  territory: '',
  printLanguage: 'English',
  products: '',
  tags: '',
  notes: '',
  address: '',
  jobTitle: '',
  contactPhoneCode: '',
  primaryContactCode: '',
  phoneExt: '',
  whatsappCode: '',
  contactPhone: '',
  primaryContactNumber: '',
  alternativeNumber: '',
  whatsapp: '',
};

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT: CreateOpportunityPage
───────────────────────────────────────────────────────────── */
export default function CreateOpportunityPage({ initialData, onSubmit, onClose }) {
  const companyCurrency = useCompanyCurrency();
  const navigate = useNavigate();
  const location = useLocation();
  const pageInitialData = initialData || location.state?.initialData;
  const isEditMode = !!pageInitialData?.id;

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeStep, setActiveStep] = useState(() => {
    return sessionStorage.getItem('oppActiveStep') || 'main_info';
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Central Global DocType Customisation Hook
  const oppCustom = useDocTypeCustomization('Opportunity', {
    docstatus: pageInitialData?.docstatus,
    custom_fields: pageInitialData?.custom_fields
  });
  const {
    savedLayout,
    refresh: refreshCustomLayout,
    validateForm,
  } = oppCustom;
  const [customValues, setCustomValues] = useState(() => {
    if (pageInitialData?.custom_fields) {
      sessionStorage.removeItem('oppCustomValues');
      return pageInitialData.custom_fields;
    }
    const savedCustom = sessionStorage.getItem('oppCustomValues');
    if (savedCustom) {
      try { return JSON.parse(savedCustom); } catch (e) { }
    }
    return {};
  });

  // Submodals
  const [showSalesStageModal, setShowSalesStageModal] = useState(false);
  const [showNewSourceModal, setShowNewSourceModal] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [createUserTargetField, setCreateUserTargetField] = useState('opportunityOwner');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleOpenCustomize = () => {
    setShowCustomizeModal(true);
  };
  const [isCreateItemModalOpen, setIsCreateItemModalOpen] = useState(() => {
    return sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('opportunit') || sessionStorage.getItem('itemReturnUrl')?.includes('opportunit'));
  });

  useEffect(() => {
    if (sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('opportunit') || sessionStorage.getItem('itemReturnUrl')?.includes('opportunit'))) {
      setIsCreateItemModalOpen(true);
    }
  }, [location]);
  const [isAdvSearchOpen, setIsAdvSearchOpen] = useState(false);
  const [advSearchTerm, setAdvSearchTerm] = useState('');
  const [isOppTypeAdvSearchOpen, setIsOppTypeAdvSearchOpen] = useState(false);
  const [oppTypeAdvSearchTerm, setOppTypeAdvSearchTerm] = useState('');

  // Form Data
  const [formData, setFormData] = useState(() => {
    // If pageInitialData is provided (like in Duplication), prioritize it over old sessionStorage
    if (pageInitialData) {
      sessionStorage.removeItem('oppFormData'); // clear old session data
      const {
        assigned_to: initAssignedTo,
        market_segment: initMarketSegment,
        opportunity_owner: initOpportunityOwner,
        opportunity_from: initOpportunityFrom,
        closing_date: initClosingDate,
        deal_value: initDealValue,
        ...cleanInitialData
      } = pageInitialData;
      return {
        ...defaultFormState,
        ...cleanInitialData,
        series: pageInitialData.series || 'CRM-OPP-.YYYY.-',
        title: pageInitialData.title || pageInitialData.leadName || pageInitialData.lead_name || pageInitialData.party || '',
        leadName: (
          (pageInitialData.opportunityFrom || initOpportunityFrom) !== 'Customer' &&
            (pageInitialData.first_name || pageInitialData.last_name || pageInitialData.firstName || pageInitialData.lastName)
            ? `${pageInitialData.first_name || pageInitialData.firstName || ''} ${pageInitialData.last_name || pageInitialData.lastName || ''}`.trim()
            : (pageInitialData.leadName || pageInitialData.lead_name || pageInitialData.party || '')
        ),
        opportunityOwner: pageInitialData.opportunityOwner || initOpportunityOwner || localStorage.getItem('user_email') || '',
        assignedTo: pageInitialData.assignedTo || initAssignedTo || '',
        marketSegment: pageInitialData.marketSegment || initMarketSegment || '',
        stage: pageInitialData.stage || 'Qualification',
        opportunityType: pageInitialData.opportunityType || 'Sales',
        opportunityDate: pageInitialData.id ? (pageInitialData.opportunityDate || new Date().toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
        closingDate: pageInitialData.closingDate || initClosingDate || '',
        currency: pageInitialData.currency || pageInitialData.default_currency || localStorage.getItem('company_currency') || 'INR',
        dealValue: pageInitialData.dealValue || initDealValue || pageInitialData.opportunityAmount || pageInitialData.estimated_value || pageInitialData.estimatedValue || '',
        status: pageInitialData.status || 'Open',
        probability: pageInitialData.probability !== undefined ? pageInitialData.probability : '',
        company: pageInitialData.company || localStorage.getItem('setup_company_name') || '',
        opportunityFrom: pageInitialData.opportunityFrom || initOpportunityFrom || '',
      };
    }
    const savedFormStr = sessionStorage.getItem('oppFormData');
    if (savedFormStr) {
      try {
        const parsed = JSON.parse(savedFormStr);
        return {
          ...defaultFormState,
          ...parsed
        };
      } catch (e) { }
    }
    return {
      ...defaultFormState,
      currency: localStorage.getItem('company_currency') || 'INR',
      company: localStorage.getItem('setup_company_name') || ''
    };
  });

  useEffect(() => {
    if (companyCurrency && (!formData.currency || formData.currency === 'USD') && !pageInitialData?.currency) {
      setFormData(prev => ({ ...prev, currency: companyCurrency }));
    }
  }, [companyCurrency, pageInitialData]);

  // Items State
  const [items, setItems] = useState(() => {
    if (pageInitialData && Array.isArray(pageInitialData.items)) {
      sessionStorage.removeItem('oppItemsData');
      return pageInitialData.items;
    }
    const savedItemsStr = sessionStorage.getItem('oppItemsData');
    if (savedItemsStr) {
      try {
        const parsed = JSON.parse(savedItemsStr);
        if (Array.isArray(parsed)) return parsed;
      } catch { }
    }
    return [{ item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }];
  });

  // Dynamic Addresses State
  const [addresses, setAddresses] = useState(() => {
    if (pageInitialData?.addresses && Array.isArray(pageInitialData.addresses) && pageInitialData.addresses.length > 0) {
      sessionStorage.removeItem('oppAddressesData');
      return pageInitialData.addresses;
    }
    const savedAddrs = sessionStorage.getItem('oppAddressesData');
    if (savedAddrs) {
      try {
        const parsed = JSON.parse(savedAddrs);
        if (Array.isArray(parsed)) return parsed;
      } catch { }
    }
    return [];
  });

  // Options & Masters
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [leadOptions, setLeadOptions] = useState([]);
  const [leadFullData, setLeadFullData] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [customerFullData, setCustomerFullData] = useState([]);
  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [stageOptions, setStageOptions] = useState([]);
  const [leadSourceOptions, setLeadSourceOptions] = useState([]);
  const [oppTypeOptions, setOppTypeOptions] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [industryOptions, setIndustryOptions] = useState([]);
  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesRawData, setCountriesRawData] = useState([]);
  const [countryCodes, setCountryCodes] = useState(DEFAULT_COUNTRY_CODES);
  const [stateProvinceOptions, setStateProvinceOptions] = useState([]);

  // Sync to sessionStorage
  useEffect(() => {
    sessionStorage.setItem('oppFormData', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    sessionStorage.setItem('oppItemsData', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    sessionStorage.setItem('oppAddressesData', JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    sessionStorage.setItem('oppCustomValues', JSON.stringify(customValues));
  }, [customValues]);

  useEffect(() => {
    sessionStorage.setItem('oppActiveStep', activeStep);
  }, [activeStep]);

  // Launch Item Creation hook
  const launchItemCreationForm = (rowIndex) => {
    sessionStorage.setItem('itemTableRowIndex', rowIndex);
    sessionStorage.setItem('oppFormData', JSON.stringify(formData));
    sessionStorage.setItem('oppItemsData', JSON.stringify(items));
    sessionStorage.setItem('oppAddressesData', JSON.stringify(addresses));
    sessionStorage.setItem('oppCustomValues', JSON.stringify(customValues));
    sessionStorage.setItem('oppActiveStep', activeStep);
    sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
    navigate('/create-item');
  };

  // Check if returning from Item creation
  useEffect(() => {
    const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
    const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
    if (createdItemStr && rowIndexStr !== null) {
      try {
        const createdItem = JSON.parse(createdItemStr);
        const rowIndex = parseInt(rowIndexStr, 10);
        setItems(prev => {
          const next = [...prev];
          if (next[rowIndex]) {
            next[rowIndex] = {
              ...next[rowIndex],
              item_code: createdItem.item_code || createdItem.name || createdItem.id,
              item_name: createdItem.item_name || createdItem.name || '',
              description: createdItem.description || createdItem.item_name || createdItem.name || '',
              uom: createdItem.stock_uom_id || createdItem.uom || 'Nos',
              rate: createdItem.selling_price || 0,
              amount: (parseFloat(next[rowIndex].qty) || 0) * (parseFloat(createdItem.selling_price) || 0)
            };
          }
          return next;
        });
      } catch (e) { }
      sessionStorage.removeItem('itemTableCreatedItem');
      sessionStorage.removeItem('itemTableRowIndex');
    }
  }, []);

  // Fetch Master Data
  const fetchNamingSeries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/naming-series-setup/Opportunity?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.series_list) {
          const list = data.series_list.split('\n').map(s => s.trim()).filter(Boolean);
          if (list.length > 0) {
            setSeriesOptions(list);
            setFormData(prev => ({
              ...prev,
              series: (!prev.series || prev.series === 'CRM-OPP-.YYYY.-' || !list.includes(prev.series))
                ? list[0]
                : prev.series
            }));
          }
        }
      }
    } catch (e) { console.error('Failed to fetch series:', e); }
  };

  const fetchParties = async () => {
    const token = localStorage.getItem('access_token');
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [leadRes, custRes] = await Promise.all([
        fetch(`${API_BASE_URL}/leads`, { headers }),
        fetch(`${API_BASE_URL}/customers`, { headers })
      ]);
      if (leadRes.ok) {
        const leadData = await leadRes.json();
        const rawLeads = Array.isArray(leadData) ? leadData : (leadData?.data || []);
        setLeadFullData(rawLeads);
        setLeadOptions(rawLeads.map(l => `${l.first_name || ''} ${l.last_name || ''}`.trim() || l.lead_name || l.name || l.id || l));
      }
      if (custRes.ok) {
        const custData = await custRes.json();
        const rawCusts = Array.isArray(custData) ? custData : (custData?.data || []);
        setCustomerFullData(rawCusts);
        setCustomerOptions(rawCusts.map(c => c.customer_name || c.name || c.id || c));
      }
    } catch (e) { console.error('Failed to fetch parties:', e); }
  };

  const fetchTerritories = async () => {
    try {
      const raw = await listTransactionTerritories();
      setTerritoryOptions(raw.map(t => t.name || t.territory_name || t).filter(Boolean));
    } catch (e) { console.error('Failed to fetch territories:', e); }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/currencies`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = data.currencies || data.data || (Array.isArray(data) ? data : []);
        setCurrencyOptions(raw.map(c => c.name || c.currency_name || c));
      }
    } catch (e) { console.error('Failed to fetch currencies:', e); }
  };

  const fetchSalesStages = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/sales-stages`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data) ? data : (data.data || []);
        setStageOptions(raw.map(s => (typeof s === 'object' ? s.name || s.id : s)));
      }
    } catch (e) { console.error('Failed to fetch sales stages:', e); }
  };

  const fetchLeadSources = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/sources?t=${Date.now()}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data) ? data : (data.data || []);
        setLeadSourceOptions(raw.map(s => (typeof s === 'object' ? s.name || s.source_name || s.id : s)));
      }
    } catch (e) { console.error('Failed to fetch sources:', e); }
  };

  const fetchOppTypes = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/opportunity-types`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = Array.isArray(data) ? data : (data.data || []);
        setOppTypeOptions(raw.map(t => (typeof t === 'object' ? t.name || t.id : t)));
      }
    } catch (e) { console.error('Failed to fetch opportunity types:', e); }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/users`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = data.users || [];
        setOwnerOptions(raw.map(u => u.email || u.name || u.id));
        return raw;
      }
    } catch (e) { console.error('Failed to fetch users:', e); }
    return [];
  };

  const fetchIndustries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/industries`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = data.data || (Array.isArray(data) ? data : []);
        setIndustryOptions(raw.map(i => i.name || i.industry_name || i));
      }
    } catch (e) { console.error('Failed to fetch industries:', e); }
  };

  const fetchMarketSegments = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/market-segments`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = data.data || (Array.isArray(data) ? data : []);
        setMarketSegmentOptions(raw.map(m => m.name || m.market_segment || m));
      }
    } catch (e) { console.error('Failed to fetch market segments:', e); }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/countries?t=${Date.now()}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const raw = data.countries || data.data || (Array.isArray(data) ? data : []);
        setCountriesRawData(raw);
        setCountryOptions(raw.map(c => c.name || c.country_name || c));
        const dynamicCodes = Array.from(new Set(raw.map(c => c.phone_code).filter(Boolean)));
        if (dynamicCodes.length > 0) {
          // Keep +971 at front or preserve union with defaults
          const mergedCodes = Array.from(new Set(['+971', ...dynamicCodes, ...DEFAULT_COUNTRY_CODES]));
          setCountryCodes(mergedCodes);
        }
      }
    } catch (e) { console.error('Failed to fetch countries:', e); }
  };

  const fetchStates = async (country) => {
    if (!country) {
      setStateProvinceOptions([]);
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(country)}&t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data.states || data.data || (Array.isArray(data) ? data : []);
        setStateProvinceOptions(raw.map(s => s.name || s.state_name || s));
      }
    } catch (e) { console.error('Failed to fetch states:', e); }
  };

  useEffect(() => {
    fetchNamingSeries();
    fetchParties();
    fetchTerritories();
    fetchCurrencies();
    fetchSalesStages();
    fetchLeadSources();
    fetchOppTypes();
    fetchUsers();
    fetchIndustries();
    fetchMarketSegments();
    fetchCountries();
  }, []);

  useEffect(() => {
    if (formData.country) {
      fetchStates(formData.country);
    }
  }, [formData.country]);

  // Handle Input Changes
  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle Party Selection
  const handlePartySelect = (partyName) => {
    let mappedCompany = '';
    let additionalData = {};

    let partyAddresses = [];

    if (formData.opportunityFrom === 'Customer') {
      const custObj = customerFullData.find(c => (c.customer_name || c.name || c.id || c) === partyName);
      mappedCompany = custObj?.company || custObj?.customer_name || '';
      if (custObj) {
        additionalData = {
          lead_id: '',
          contactEmail: custObj.email_id || custObj.email || '',
          contactPhone: custObj.mobile_no || custObj.phone || '',
          territory: custObj.territory || formData.territory,
          industry: custObj.industry || formData.industry,
          marketSegment: custObj.market_segment || custObj.marketSegment || formData.marketSegment,
          country: custObj.country || formData.country,
          stateProvince: custObj.state_province || custObj.state || formData.stateProvince,
          leadSource: custObj.source || custObj.lead_source || formData.leadSource,
          website: custObj.website || '',
          city: custObj.city || '',
          ...(custObj.currency || custObj.default_currency ? { currency: custObj.currency || custObj.default_currency } : {})
        };
        // Construct Address array from Customer
        if (custObj.address_line1 || custObj.addressLine1 || custObj.city || custObj.state_province || custObj.stateProvince || custObj.country || custObj.address_line2 || custObj.addressLine2) {
          partyAddresses = [{
            id: Date.now(),
            address_title: custObj.customer_name || custObj.name || 'Customer Address',
            address_type: custObj.address_type || custObj.addressType || 'Billing',
            address_line1: custObj.address_line1 || custObj.addressLine1 || '',
            address_line2: custObj.address_line2 || custObj.addressLine2 || '',
            city: custObj.city || '',
            state: custObj.state_province || custObj.stateProvince || custObj.state || '',
            country: custObj.country || '',
            pincode: custObj.postal_code || custObj.postalCode || custObj.pincode || '',
            is_primary_address: 1,
            is_shipping_address: 1
          }];
        }
      }
    } else {
      const leadObj = leadFullData.find(l => (`${l.first_name || ''} ${l.last_name || ''}`.trim() || l.lead_name || l.name || l.id || l) === partyName);
      mappedCompany = leadObj?.organization_name || leadObj?.organizationName || leadObj?.company || '';
      if (leadObj) {
        additionalData = {
          lead_id: leadObj.id || leadObj.name || '',
          contactPerson: `${leadObj.first_name || ''} ${leadObj.last_name || ''}`.trim() || leadObj.lead_name || '',
          contactEmail: leadObj.email_id || leadObj.email || '',
          contactPhone: leadObj.mobile_no || leadObj.phone || '',
          jobTitle: leadObj.job_title || leadObj.designation || formData.jobTitle,
          whatsapp: leadObj.whatsapp || formData.whatsapp,
          opportunityOwner: leadObj.lead_owner || formData.opportunityOwner,
          territory: leadObj.territory || formData.territory,
          industry: leadObj.industry || formData.industry,
          marketSegment: leadObj.market_segment || leadObj.marketSegment || formData.marketSegment,
          country: leadObj.country || formData.country,
          stateProvince: leadObj.state_province || leadObj.state || formData.stateProvince,
          leadSource: leadObj.source || leadObj.lead_source || formData.leadSource,
          noOfEmployees: leadObj.no_of_employees || leadObj.employee_count || formData.noOfEmployees,
          annualRevenue: leadObj.annual_revenue || formData.annualRevenue,
          website: leadObj.website || '',
          city: leadObj.city || '',
          ...(leadObj.estimated_value !== undefined && leadObj.estimated_value !== null ? { dealValue: leadObj.estimated_value } : (leadObj.estimatedValue !== undefined && leadObj.estimatedValue !== null ? { dealValue: leadObj.estimatedValue } : {})),
          ...(leadObj.currency ? { currency: leadObj.currency } : {})
        };
        // Construct Address array from Lead
        if (leadObj.address_line1 || leadObj.addressLine1 || leadObj.city || leadObj.state_province || leadObj.stateProvince || leadObj.country || leadObj.address_line2 || leadObj.addressLine2) {
          partyAddresses = [{
            id: Date.now(),
            address_title: leadObj.organization_name || leadObj.organizationName || leadObj.company || 'Lead Address',
            address_type: leadObj.address_type || leadObj.addressType || 'Billing',
            address_line1: leadObj.address_line1 || leadObj.addressLine1 || '',
            address_line2: leadObj.address_line2 || leadObj.addressLine2 || '',
            city: leadObj.city || '',
            state: leadObj.state_province || leadObj.stateProvince || leadObj.state || '',
            country: leadObj.country || '',
            pincode: leadObj.postal_code || leadObj.postalCode || leadObj.pincode || '',
            is_primary_address: 1,
            is_shipping_address: 1
          }];
        }
      }
    }

    setFormData(prev => ({
      ...prev,
      leadName: partyName,
      title: formData.opportunityFrom === 'Lead' ? `${partyName} - Opportunity` : (prev.title || partyName),
      company: mappedCompany || prev.company,
      ...additionalData
    }));

    if (partyAddresses.length > 0) {
      setAddresses(partyAddresses);
    } else {
      setAddresses([]);
    }
  };

  // Form Submission
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.opportunityFrom) {
      setActiveStep('main_info');
      alert("Please select 'Opportunity From' (Lead or Customer)");
      return;
    }
    if (!formData.leadName) {
      setActiveStep('main_info');
      alert("Please select party / company name");
      return;
    }
    if (!formData.title) {
      setActiveStep('main_info');
      alert("Please enter 'Opportunity Title'");
      return;
    }
    if (!formData.company) {
      setActiveStep('main_info');
      alert("Please enter 'Company / Organization'");
      return;
    }
    if (!formData.closingDate) {
      setActiveStep('deal_info');
      alert("Please select 'Closing Date'");
      return;
    }

    const formValidation = validateForm(formData, customValues);
    if (!formValidation.valid) {
      alert(formValidation.error);
      return;
    }

    const payload = {
      series: formData.series,
      opportunity_from: formData.opportunityFrom,
      lead_name: formData.leadName,
      title: formData.title,
      company: formData.company,
      status: formData.status,
      contact_person: formData.contactPerson,
      job_title: formData.jobTitle,
      contact_email: formData.contactEmail,
      contact_phone: formData.contactPhone
        ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}`.trim()
        : '',
      primary_contact_number: formData.primaryContactNumber
        ? `${formData.primaryContactCode || ''} ${formData.primaryContactNumber}`.trim()
        : '',
      alternative_number: formData.alternativeNumber
        ? `${formData.phoneExt ? formData.phoneExt + ' ' : ''}${formData.alternativeNumber}`.trim()
        : '',
      whatsapp: formData.whatsapp
        ? `${formData.whatsappCode || ''} ${formData.whatsapp}`.trim()
        : '',
      territory: formData.territory,
      currency: formData.currency,
      probability: formData.probability ? parseFloat(formData.probability) : 0,
      deal_value: formData.dealValue ? parseFloat(formData.dealValue) : 0,
      closing_date: formData.closingDate || null,
      source: formData.leadSource,
      opportunity_type: formData.opportunityType,
      opportunity_owner: formData.opportunityOwner,
      assigned_to: formData.assignedTo,
      tags: formData.tags,
      no_of_employees: formData.noOfEmployees,
      industry: formData.industry,
      annual_revenue: formData.annualRevenue ? parseFloat(formData.annualRevenue) : 0,
      market_segment: formData.marketSegment,
      website: formData.website,
      city: formData.city,
      state_province: formData.stateProvince,
      country: formData.country,
      stage: formData.stage,
      print_language: formData.printLanguage,
      opportunity_date: formData.opportunityDate || null,
      addresses: addresses.length > 0 ? addresses : [],
      items: items.length > 0 ? items : [],
      lead_id: formData.lead_id || null,
      custom_fields: {
        ...oppCustom.prepareCustomFieldsForSave(customValues).custom_fields,
        ...(savedLayout && Array.isArray(savedLayout) ? { _form_layout: savedLayout } : {})
      }
    };

    setLoading(true);
    setError('');

    try {
      if (onSubmit) {
        await onSubmit(payload);
      } else {
        const token = localStorage.getItem('access_token');
        const isEdit = isEditMode && pageInitialData?.id;
        const url = isEdit ? `${API_BASE_URL}/opportunities/${pageInitialData.id}` : `${API_BASE_URL}/opportunities`;

        const res = await fetch(url, {
          method: isEdit ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : ''
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || (isEdit ? 'Failed to update opportunity' : 'Failed to create opportunity'));
        }

        const data = await res.json();
        sessionStorage.removeItem('oppFormData');
        sessionStorage.removeItem('oppItemsData');
        sessionStorage.removeItem('oppAddressesData');
        sessionStorage.removeItem('oppCustomValues');
        sessionStorage.removeItem('oppActiveStep');

        alert(`Opportunity successfully ${isEdit ? 'updated' : 'created'}!`);
        const newOppId = data?.id || data?.opportunity_id || data?.data?.id || (data?.opportunity && data.opportunity.id);
        const returnPath = location.state?.returnTo || location.state?.returnUrl || (location.pathname.startsWith('/lead') ? location.pathname + (location.search || '') : null);
        if (newOppId) {
          navigate(`/opportunity/${newOppId}`, { replace: true, state: returnPath ? { returnUrl: returnPath } : undefined });
        } else if (returnPath) {
          navigate(returnPath, { replace: true });
        } else {
          navigate('/opportunity', { replace: true });
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Submission failed');
      alert(err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const newTerritory = sessionStorage.getItem('newlyCreatedTerritoryName') || sessionStorage.getItem('newlyCreatedTerritory');
    const newOppType = sessionStorage.getItem('newlyCreatedOppType');
    const newIndustry = sessionStorage.getItem('newlyCreatedIndustry');
    const newMarketSegment = sessionStorage.getItem('newlyCreatedMarketSegment');
    const newState = sessionStorage.getItem('newlyCreatedState');
    const newLead = location.state?.newLead || sessionStorage.getItem('newlyCreatedLead');
    const newCustomer = location.state?.newCustomer || sessionStorage.getItem('newlyCreatedCustomer') || sessionStorage.getItem('newCustomer');
    let newSalesStage = location.state?.newlyCreatedSalesStage;
    if (!newSalesStage) {
      const storedStage = sessionStorage.getItem('newlyCreatedSalesStage');
      if (storedStage) {
        try {
          newSalesStage = JSON.parse(storedStage);
        } catch {
          newSalesStage = { name: storedStage };
        }
      }
    }

    if (newSalesStage) {
      const stageName = typeof newSalesStage === 'string' ? newSalesStage : newSalesStage.name;
      const stagePoints = typeof newSalesStage === 'object' ? newSalesStage.points : undefined;
      if (stageName) {
        setStageOptions(prev => prev.includes(stageName) ? prev : [...prev, stageName]);
        setFormData(prev => ({
          ...prev,
          stage: stageName,
          ...(stagePoints !== undefined && stagePoints !== null ? { probability: stagePoints } : {}),
        }));
      }
      setTimeout(() => sessionStorage.removeItem('newlyCreatedSalesStage'), 400);
    }

    if (newTerritory) {
      const isTerritoryEligible = sessionStorage.getItem('newlyCreatedTerritoryEligible') !== '0';
      if (isTerritoryEligible) {
        setTerritoryOptions(prev => prev.includes(newTerritory) ? prev : [...prev, newTerritory]);
        setFormData(prev => ({ ...prev, territory: newTerritory }));
      }
      setTimeout(() => {
        sessionStorage.removeItem('newlyCreatedTerritory');
        sessionStorage.removeItem('newlyCreatedTerritoryName');
        sessionStorage.removeItem('newlyCreatedTerritoryId');
        sessionStorage.removeItem('newlyCreatedTerritoryEligible');
      }, 400);
    }
    if (newOppType) {
      setOppTypeOptions(prev => prev.includes(newOppType) ? prev : [...prev, newOppType]);
      setFormData(prev => ({ ...prev, opportunityType: newOppType }));
      setTimeout(() => sessionStorage.removeItem('newlyCreatedOppType'), 400);
    }
    if (newIndustry) {
      setIndustryOptions(prev => prev.includes(newIndustry) ? prev : [...prev, newIndustry]);
      setFormData(prev => ({ ...prev, industry: newIndustry }));
      setTimeout(() => sessionStorage.removeItem('newlyCreatedIndustry'), 400);
    }
    if (newMarketSegment) {
      setMarketSegmentOptions(prev => prev.includes(newMarketSegment) ? prev : [...prev, newMarketSegment]);
      setFormData(prev => ({ ...prev, marketSegment: newMarketSegment }));
      setTimeout(() => sessionStorage.removeItem('newlyCreatedMarketSegment'), 400);
    }
    if (newState) {
      setStateProvinceOptions(prev => prev.includes(newState) ? prev : [...prev, newState]);
      setFormData(prev => ({ ...prev, stateProvince: newState }));
      setTimeout(() => sessionStorage.removeItem('newlyCreatedState'), 400);
    }
    if (newLead) {
      setFormData(prev => ({ ...prev, opportunityFrom: 'Lead', leadName: newLead }));
      setTimeout(() => sessionStorage.removeItem('newlyCreatedLead'), 400);
    }
    if (newCustomer) {
      setFormData(prev => ({ ...prev, opportunityFrom: 'Customer', leadName: newCustomer }));
      setTimeout(() => {
        sessionStorage.removeItem('newlyCreatedCustomer');
        sessionStorage.removeItem('newCustomer');
      }, 400);
    }
  }, [location.state]);

  const handleDiscard = () => {
    sessionStorage.removeItem('oppFormData');
    sessionStorage.removeItem('oppItemsData');
    sessionStorage.removeItem('oppAddressesData');
    sessionStorage.removeItem('oppCustomValues');
    sessionStorage.removeItem('oppActiveStep');
    if (onClose) {
      onClose();
    } else {
      navigate('/opportunity');
    }
  };

  const SNAKE_TO_CAMEL = {
    source: 'leadSource',
    lead_source: 'leadSource',
    opportunity_from: 'opportunityFrom',
    lead_name: 'leadName',
    contact_person: 'contactPerson',
    job_title: 'jobTitle',
    contact_email: 'contactEmail',
    contact_phone: 'contactPhone',
    contact_phone_code: 'contactPhoneCode',
    whatsapp_code: 'whatsappCode',
    primary_contact_number: 'primaryContactNumber',
    primary_contact_code: 'primaryContactCode',
    alternative_number: 'alternativeNumber',
    alternative_number_code: 'phoneExt',
    phone_ext: 'phoneExt',
    deal_value: 'dealValue',
    closing_date: 'closingDate',
    opportunity_date: 'opportunityDate',
    opportunity_type: 'opportunityType',
    opportunity_owner: 'opportunityOwner',
    assigned_to: 'assignedTo',
    no_of_employees: 'noOfEmployees',
    annual_revenue: 'annualRevenue',
    market_segment: 'marketSegment',
    state_province: 'stateProvince',
    print_language: 'printLanguage',
  };

  const handleSchemaFieldChange = (fieldname, val) => {
    const camelKey = SNAKE_TO_CAMEL[fieldname] || fieldname;
    setFormData((prev) => {
      const next = { ...prev, [camelKey]: val };
      if (SNAKE_TO_CAMEL[fieldname] && fieldname in next) {
        next[fieldname] = val;
      }
      if (fieldname === 'country') {
        next.stateProvince = '';
        const found = countriesRawData.find((c) => (c.name || c.country_name) === val);
        if (found?.phone_code) {
          if (!prev.contactPhoneCode || prev.contactPhoneCode === '+971') {
            next.contactPhoneCode = found.phone_code;
          }
          if (!prev.whatsappCode || prev.whatsappCode === '+971') {
            next.whatsappCode = found.phone_code;
          }
        }
      }
      if (fieldname === 'opportunity_from') {
        next.leadName = '';
      }
      return next;
    });
  };

  const isSectionComplete = (stepId) => {
    const hasText = (val) => typeof val === 'string' && val.trim() !== '';

    if (stepId === 'main_info') {
      return Boolean(
        hasText(formData.opportunityFrom) &&
        hasText(formData.leadName) &&
        hasText(formData.title) &&
        hasText(formData.company)
      );
    }

    if (stepId === 'deal_info') {
      return Boolean(hasText(formData.closingDate));
    }

    if (stepId === 'org_info') {
      return Boolean(
        hasText(formData.leadSource) ||
        hasText(formData.opportunityType) ||
        hasText(formData.assignedTo) ||
        hasText(formData.industry) ||
        hasText(formData.marketSegment) ||
        hasText(formData.country) ||
        hasText(formData.city) ||
        hasText(formData.stateProvince) ||
        hasText(formData.website) ||
        (formData.annualRevenue && parseFloat(formData.annualRevenue) > 0) ||
        hasText(formData.noOfEmployees)
      );
    }

    if (stepId === 'items_locations' || stepId === 'addresses_section' || stepId === 'items_section') {
      const hasValidItem = items && items.some(i => hasText(i.item_code) && (parseFloat(i.qty) > 0 || Number(i.qty) > 0));
      const hasAddress = addresses && addresses.length > 0;
      return Boolean(hasAddress || hasValidItem);
    }

    if (stepId === 'review_save') {
      return Boolean(
        isSectionComplete('main_info') &&
        isSectionComplete('deal_info') &&
        isSectionComplete('items_locations')
      );
    }

    const activeCustomSec = (oppCustom?.sections || []).find((s) => s.key === stepId && s.is_custom);
    if (activeCustomSec) {
      const activeFields = (activeCustomSec.fields || []).filter((f) => !f.hidden);
      if (activeFields.length === 0) return false;
      const requiredFields = activeFields.filter((f) => f.required);
      const fieldsToCheck = (activeCustomSec.mandatory || requiredFields.length > 0)
        ? (requiredFields.length > 0 ? requiredFields : activeFields)
        : null;
      if (fieldsToCheck) {
        return fieldsToCheck.every((f) => {
          const v = customValues[f.fieldname];
          return v !== undefined && v !== null && String(v).trim() !== '';
        });
      }
      return activeFields.some((f) => {
        const v = customValues[f.fieldname];
        return v !== undefined && v !== null && String(v).trim() !== '';
      });
    }

    return true;
  };

  const opportunityWidgetContext = useMemo(() => ({
    seriesOptions,
    leadOptions,
    customerOptions,
    territoryOptions,
    currencyOptions,
    stageOptions,
    leadSourceOptions,
    oppTypeOptions,
    ownerOptions,
    industryOptions,
    marketSegmentOptions,
    countryOptions,
    stateProvinceOptions,
    countryCodes,
    companyCurrency,
    addresses,
    setAddresses,
    items,
    setItems,
    onPartySelect: handlePartySelect,
    onNavigatePartyCreate: (partyType) =>
      navigate(partyType === 'Customer' ? '/customers/new' : '/leads/new', {
        state: { returnUrl: window.location.pathname, returnTo: window.location.pathname }
      }),
    onLaunchCreateItem: launchItemCreationForm,
    onCreateTerritory: () => navigate('/territories/new', {
      state: { returnUrl: window.location.pathname, returnTo: window.location.pathname }
    }),
    onCreateStage: () => navigate('/sales-stages/new', {
      state: { returnTo: window.location.pathname }
    }),
    onCreateSource: () => setShowNewSourceModal(true),
    onCreateOppType: () => navigate('/opportunity-types/new', {
      state: { returnUrl: window.location.pathname, returnTo: window.location.pathname }
    }),
    onCreateUser: (fieldname) => {
      setCreateUserTargetField(fieldname === 'assigned_to' ? 'assignedTo' : 'opportunityOwner');
      setShowCreateUserModal(true);
    },
    onCreateIndustry: () => navigate('/industries/new', {
      state: { returnUrl: window.location.pathname, returnTo: window.location.pathname }
    }),
    onCreateMarketSegment: () => navigate('/market-segments/new', {
      state: { returnUrl: window.location.pathname, returnTo: window.location.pathname }
    }),
    onCreateState: () => navigate('/states/new', {
      state: { returnUrl: window.location.pathname, returnTo: window.location.pathname, country: formData.country }
    }),
    fieldConfig: {
      opportunity_date: { placeholder: 'Opportunity Date' },
      closing_date: { placeholder: 'Expected Closing Date' },
      deal_value: { placeholder: 'e.g. 50000' },
      title: { placeholder: 'e.g. Enterprise CRM License' },
      company: { placeholder: 'Company name' },
      contact_person: { placeholder: 'Primary contact name' },
      job_title: { placeholder: 'e.g. Sales Director' },
      contact_email: { placeholder: 'email@domain.com' },
      website: { placeholder: 'https://example.com' },
      city: { placeholder: 'City name' },
      annual_revenue: { placeholder: 'Annual revenue' },
    },
    fieldRenderers: {
      closing_date: ({ label, required, readOnly, value, onChange }) => (
        <div key="closing_date" className="clp-form-group">
          <label className="clp-label">
            <span>
              {label || 'Expected Closing Date'}
              {required && <span className="clp-required-star">*</span>}
            </span>
          </label>
          <input
            type="date"
            className="clp-input"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            onClick={(e) => e.target.showPicker && e.target.showPicker()}
            disabled={readOnly}
          />
        </div>
      ),
    },
  }), [
    seriesOptions, leadOptions, customerOptions, territoryOptions, currencyOptions,
    stageOptions, leadSourceOptions, oppTypeOptions, ownerOptions, industryOptions,
    marketSegmentOptions, countryOptions, stateProvinceOptions, countryCodes,
    companyCurrency, addresses, items, countriesRawData,
  ]);


  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page">

        {/* ── STICKY PAGE TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleDiscard}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div className="clp-title-row">
                <h1 className="clp-title">{isEditMode ? 'Edit Opportunity' : 'Create Opportunity'}</h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  {formData.status || 'Draft / Not Saved'}
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div ref={moreMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '32px', padding: 0 }}
                title="More Actions"
                aria-label="More Actions - Customize Form"
              >
                <MoreVertical size={14} />
              </button>
              {isMoreMenuOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  right: 0,
                  background: 'var(--lp-dropdown-bg, #ffffff)',
                  border: '1px solid var(--lp-dropdown-border, #e2e8f0)',
                  borderRadius: '8px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  zIndex: 1000,
                  minWidth: '170px',
                  padding: '6px'
                }}>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); handleOpenCustomize(); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text, #1e293b)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Settings size={14} /> Customize Form
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={handleDiscard}
            >
              Discard
            </button>
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={loading}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    {loading ? (
                      <>Saving...</>
                    ) : (
                      <>
                        <Check size={13} strokeWidth={2.5} />
                        {isEditMode ? 'Update Opportunity' : 'Save Opportunity'}
                      </>
                    )}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* ── MAIN SCROLLABLE WORKSPACE ── */}
        <main className="clp-workspace">
          <div className="clp-container">

            {/* Error Alert */}
            {error && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.10)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#EF4444',
                borderRadius: '10px',
                padding: '12px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '13.5px',
                fontWeight: '500'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Info size={18} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError('')}
                  style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '16px' }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* ── SCHEMA-DRIVEN OPPORTUNITY FORM BODY (DB CUSTOMIZATION + WIDGET REGISTRY) ── */}
            <OpportunityFormBody
              oppCustom={oppCustom}
              fallbackSections={OPPORTUNITY_DEFAULT_SECTIONS}
              formData={formData}
              onFieldChange={handleSchemaFieldChange}
              customFieldValues={customValues}
              onCustomFieldChange={(fn, val) => setCustomValues(prev => ({ ...prev, [fn]: val }))}
              widgetContext={opportunityWidgetContext}
              activeStep={activeStep}
              onStepChange={setActiveStep}
              isStepComplete={isSectionComplete}
              onSubmit={handleSubmit}
              isSubmitting={loading}
              submitLabel={isEditMode ? 'Update Opportunity' : 'Save Opportunity'}
              formColumnId="opportunity-form"
            />

          </div>
        </main>

      </div>

      {/* Submodals */}
      {showSalesStageModal && (
        <div className="sub-modal-overlay" onClick={() => setShowSalesStageModal(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <SalesStageModal
              isOpen={showSalesStageModal}
              onClose={() => setShowSalesStageModal(false)}
              isEditing={false}
              onSuccess={(newStageName) => {
                fetchSalesStages();
                setFormData(prev => ({ ...prev, stage: newStageName }));
                setShowSalesStageModal(false);
              }}
            />
          </div>
        </div>
      )}

      {showNewSourceModal && (
        <NewSourcePage
          isOpen={showNewSourceModal}
          onClose={() => setShowNewSourceModal(false)}
          onSuccess={(newSource) => {
            if (newSource) {
              setLeadSourceOptions(prev => (prev.includes(newSource) ? prev : [...prev, newSource]));
              setFormData(prev => ({ ...prev, leadSource: newSource, source: newSource }));
            }
            fetchLeadSources();
            setShowNewSourceModal(false);
          }}
        />
      )}

      {showCreateUserModal && (
        <div className="sub-modal-overlay" onClick={() => setShowCreateUserModal(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <CreateUserModal
              isOpen={showCreateUserModal}
              onClose={() => setShowCreateUserModal(false)}
              onSubmit={async (newUser) => {
                const usersList = await fetchUsers();
                const targetId = newUser?.id ?? newUser?.user_id ?? newUser?.user?.id ?? newUser?.data?.id;
                const matched = targetId != null
                  ? (usersList || []).find(u => String(u.id) === String(targetId))
                  : null;
                const createdEmail =
                  newUser?.email ||
                  newUser?.user?.email ||
                  newUser?.data?.email ||
                  matched?.email;
                if (createdEmail) {
                  setOwnerOptions(prev => prev.includes(createdEmail) ? prev : [...prev, createdEmail]);
                  setFormData(prev => ({
                    ...prev,
                    [createUserTargetField]: createdEmail,
                    ...(createUserTargetField === 'assignedTo' ? { assigned_to: createdEmail } : { opportunity_owner: createdEmail }),
                  }));
                }
                setShowCreateUserModal(false);
              }}
            />
          </div>
        </div>
      )}

      {isCreateItemModalOpen && (
        <div className="sub-modal-overlay" onClick={() => setIsCreateItemModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <ItemModal
              isOpen={isCreateItemModalOpen}
              onClose={() => {
                setIsCreateItemModalOpen(false);
                sessionStorage.removeItem('navigatingFromItemModal');
                sessionStorage.removeItem('itemModalOpen');
                sessionStorage.removeItem('itemModalFormData');
                sessionStorage.removeItem('itemModalActiveTab');
                sessionStorage.removeItem('itemModalReturnPath');
                sessionStorage.removeItem('itemReturnUrl');
              }}
              onSubmit={async (itemData) => {
                try {
                  const token = localStorage.getItem('access_token');
                  const res = await fetch(`${API_BASE_URL}/items`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify(itemData)
                  });
                  if (res.ok) {
                    alert('Item created successfully!');
                    setIsCreateItemModalOpen(false);
                    sessionStorage.removeItem('navigatingFromItemModal');
                    sessionStorage.removeItem('itemModalOpen');
                    sessionStorage.removeItem('itemModalFormData');
                    sessionStorage.removeItem('itemModalActiveTab');
                    sessionStorage.removeItem('itemModalReturnPath');
                    sessionStorage.removeItem('itemReturnUrl');
                  } else {
                    const err = await res.json();
                    alert('Error: ' + (err.detail || 'Failed to create item.'));
                  }
                } catch (e) { console.error('Error creating item:', e); }
              }}
            />
          </div>
        </div>
      )}

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Opportunity"
          onSave={() => {
            refreshCustomLayout();
          }}
        />
      )}

      {/* Advanced Search: Lead Source */}
      {isAdvSearchOpen && (
        <div className="sub-modal-overlay" onClick={() => setIsAdvSearchOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '520px',
              maxHeight: '80vh',
              background: 'var(--clp-card-bg)',
              border: '1px solid var(--clp-border)',
              borderRadius: '14px',
              padding: '20px',
              boxShadow: 'var(--clp-card-elevated-shadow)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--clp-text-primary)' }}>Advanced Search: Lead Source</h3>
              <button type="button" onClick={() => setIsAdvSearchOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clp-text-muted)' }}><X size={18} /></button>
            </div>
            <input
              type="text"
              className="clp-input"
              placeholder="Filter sources..."
              value={advSearchTerm}
              onChange={(e) => setAdvSearchTerm(e.target.value)}
            />
            <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--clp-border)', borderRadius: '8px' }}>
              {leadSourceOptions
                .filter(s => s?.toLowerCase().includes(advSearchTerm.toLowerCase()))
                .map((s, idx) => (
                  <div
                    key={idx}
                    style={{ padding: '10px 14px', borderBottom: '1px solid var(--clp-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--clp-text-primary)' }}>{s}</span>
                    <button
                      type="button"
                      className="clp-btn clp-btn-primary"
                      style={{ height: '26px', padding: '0 10px', fontSize: '11.5px' }}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, leadSource: s }));
                        setIsAdvSearchOpen(false);
                      }}
                    >
                      Select
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search: Opportunity Type */}
      {isOppTypeAdvSearchOpen && (
        <div className="sub-modal-overlay" onClick={() => setIsOppTypeAdvSearchOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '520px',
              maxHeight: '80vh',
              background: 'var(--clp-card-bg)',
              border: '1px solid var(--clp-border)',
              borderRadius: '14px',
              padding: '20px',
              boxShadow: 'var(--clp-card-elevated-shadow)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--clp-text-primary)' }}>Advanced Search: Opportunity Type</h3>
              <button type="button" onClick={() => setIsOppTypeAdvSearchOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clp-text-muted)' }}><X size={18} /></button>
            </div>
            <input
              type="text"
              className="clp-input"
              placeholder="Filter opportunity types..."
              value={oppTypeAdvSearchTerm}
              onChange={(e) => setOppTypeAdvSearchTerm(e.target.value)}
            />
            <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--clp-border)', borderRadius: '8px' }}>
              {oppTypeOptions
                .filter(t => t?.toLowerCase().includes(oppTypeAdvSearchTerm.toLowerCase()))
                .map((t, idx) => (
                  <div
                    key={idx}
                    style={{ padding: '10px 14px', borderBottom: '1px solid var(--clp-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--clp-text-primary)' }}>{t}</span>
                    <button
                      type="button"
                      className="clp-btn clp-btn-primary"
                      style={{ height: '26px', padding: '0 10px', fontSize: '11.5px' }}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, opportunityType: t }));
                        setIsOppTypeAdvSearchOpen(false);
                      }}
                    >
                      Select
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

    </>
  );
}