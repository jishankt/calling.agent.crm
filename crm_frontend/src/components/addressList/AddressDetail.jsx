import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Plus,
  Trash2,
  Link as LinkIcon,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { SearchableSelect } from "./AddressFormFields";
import TaxCategoryModal from "../tax/TaxCategoryModal";

const ADDRESS_TYPES = [
  "Billing",
  "Shipping",
  "Office",
  "Personal",
  "Plant",
  "Postal",
  "Shop",
  "Subsidiary",
  "Warehouse",
  "Current",
  "Permanent",
  "Other",
];

const EMIRATES = [
  "Abu Dhabi",
  "Ajman",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
];

const LINK_DOCTYPES = ["Customer", "Supplier", "Lead", "Contact", "Company"];

const normalizeForm = (data) => ({
  address_title: data?.address_title || "",
  address_type: data?.address_type || "Billing",
  address_line1: data?.address_line1 || "",
  address_line2: data?.address_line2 || "",
  city: data?.city || "",
  county: data?.county || "",
  state: data?.state || "",
  emirate: data?.emirate || "",
  country: data?.country || "India",
  postal_code: data?.postal_code || "",
  email_id: data?.email_id || "",
  phone: data?.phone || "",
  fax: data?.fax || "",
  tax_category: data?.tax_category || "",
  is_primary_address: Boolean(data?.is_primary_address),
  is_shipping_address: Boolean(data?.is_shipping_address),
  is_company_address: Boolean(data?.is_company_address),
  disabled: Boolean(data?.disabled),
  links: Array.isArray(data?.links)
    ? data.links.map((l) => ({
      link_doctype: l?.link_doctype || "",
      link_name: l?.link_name || "",
      link_title: l?.link_title || "",
    }))
    : [],
  custom_fields: data?.custom_fields ? { ...data.custom_fields } : {},
});

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');

  :root {
    --pl-shell-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02);
    --pl-card-title-color: #0f172a;
    --pl-field-label: #475569;
    --pl-field-desc: #64748b;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-scrollbar-thumb: #cbd5e1;
  }

  html[data-theme="dark"],
  [data-theme="dark"],
  :root:not([data-theme="light"]) {
    --pl-shell-bg: #0b131e;
    --pl-header-bg: #111A24;
    --pl-header-border: #263445;
    --pl-card-bg: #111A24;
    --pl-card-border: #263445;
    --pl-card-shadow: 0 4px 20px rgba(0,0,0,0.4);
    --pl-card-title-color: #ffffff;
    --pl-field-label: #CBD5E1;
    --pl-field-desc: #94A3B8;
    --pl-input-bg: #1B2430;
    --pl-input-border: #263445;
    --pl-input-text: #ffffff;
    --pl-scrollbar-thumb: #263445;
  }

  .pl-form-shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    background: var(--pl-shell-bg);
    font-family: 'DM Sans', sans-serif;
  }

  /* Sticky Top Header */
  .clp-header, .pl-header {
    height: 52px;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    flex-shrink: 0;
    z-index: 10;
    box-sizing: border-box;
    width: 100%;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Back Button */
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
  .uiverse-back-btn:hover .btn-label { color: #ffffff; }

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
  .clp-status-pill.status-submitted {
    background: #ecfdf5;
    color: #065f46;
    border-color: #a7f3d0;
  }
  .clp-status-dot.status-submitted { background: #10b981; }
  .clp-status-pill.status-cancelled {
    background: #fef2f2;
    color: #991b1b;
    border-color: #fecaca;
  }
  .clp-status-dot.status-cancelled { background: #ef4444; }

  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.3);
  }
  html[data-theme="dark"] .clp-status-pill.status-cancelled {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.3);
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
  .primary-btn-3d:disabled {
    opacity: 0.65;
    cursor: not-allowed;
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
    box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0.01em 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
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
  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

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

  /* Body & 2-Column Workspace Layout */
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

  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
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
  @media (max-width: 1080px) {
    .pl-layout { flex-direction: column; gap: 20px; }
    .pl-summary-column { flex: 1 1 auto; width: 100%; min-width: 0; position: static; }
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

  .clp-section-desc {
    font-size: 11.5px;
    color: var(--pl-field-desc);
    margin: 0;
  }

  .clp-section-body {
    padding: 20px 24px;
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

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
  }

  @media (max-width: 768px) {
    .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; }
    .pl-body { padding: 14px; }
    .clp-header, .pl-header { padding: 0 16px; }
    .clp-section-header { padding: 10px 14px; }
    .clp-section-body { padding: 14px; }
  }

  .pl-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .pl-field-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .pl-field-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
    display: flex;
    align-items: center;
    gap: 3px;
  }
  .pl-field-label .req {
    color: #ef4444;
    font-weight: 700;
  }

  .pl-input, .pl-select {
    height: 32px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 6px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12px !important;
    outline: none !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: 'Inter', sans-serif !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
  }
  .pl-input:focus, .pl-select:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.18) !important;
  }

  /* Toggle Switch Grid (Matching AddressModal Section 02) */
  .addr-checkbox-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 28px;
    padding: 4px 0;
  }
  @media (max-width: 640px) {
    .addr-checkbox-grid { grid-template-columns: 1fr; }
  }

  /* Links Table (Matching AddressModal Section 03) */
  .addr-links-container {
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    overflow: hidden;
    background: var(--pl-card-bg);
  }
  .addr-links-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12.5px;
  }
  .addr-links-table th {
    padding: 9px 14px;
    background: rgba(148, 163, 184, 0.08);
    border-bottom: 1px solid var(--pl-card-border);
    font-weight: 600;
    color: var(--pl-field-label);
    font-size: 11.5px;
    text-align: left;
  }
  .addr-links-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-card-border);
    vertical-align: middle;
    color: var(--pl-input-text);
  }
  .addr-links-table tr:last-child td { border-bottom: none; }
  .addr-empty-links {
    padding: 28px 16px !important;
    text-align: center;
    color: var(--pl-field-desc);
  }
  .addr-empty-icon {
    margin: 0 auto 6px;
    display: block;
    opacity: 0.45;
  }
  .addr-remove-btn {
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--pl-card-border);
    background: var(--pl-card-bg);
    border-radius: 6px;
    cursor: pointer;
    color: #94A3B8;
    transition: all 0.15s ease;
  }
  .addr-remove-btn:hover {
    background: #fee2e2;
    border-color: #fca5a5;
    color: #ef4444;
  }
  .addr-add-row-btn {
    font-size: 12px !important;
    height: 30px !important;
    padding: 0 12px !important;
  }
  .addr-link-input {
    height: 30px !important;
    font-size: 12px !important;
  }
  .addr-links-hint {
    font-size: 11.5px;
    color: var(--clp-text-muted, #94A3B8);
  }

  /* Live Summary Sidebar */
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
  .ls-panel-title-wrap { display: flex; align-items: center; gap: 7px; }
  .ls-panel-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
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

  .ls-section { border-bottom: 1px solid #f1f5f9; }
  .ls-section:last-child { border-bottom: none; }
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
  .ls-row:hover { background: #f8fafc; }
  .ls-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eff6ff;
    color: #2563eb;
  }
  .ls-row-label {
    font-size: 12.5px;
    font-weight: 600;
    color: #334155;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }
  .ls-row-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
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
  .ls-chevron.open { transform: rotate(90deg); }

  .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-body.open { max-height: 600px; }
  .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: 1px solid #f1f5f9;
  }
  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 6px 0;
    border-bottom: 1px solid #f8fafc;
    gap: 8px;
  }
  .ls-kv:last-child { border-bottom: none; }
  .ls-k { font-size: 11px; color: #94a3b8; font-weight: 500; white-space: nowrap; }
  .ls-v { font-size: 12px; font-weight: 600; color: #1e293b; text-align: right; word-break: break-word; max-width: 170px; }

  /* Record Actions in sidebar */
  .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: none;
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
    padding: 4px 0 6px;
  }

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
  html[data-theme="dark"] .ls-section:last-of-type, [data-theme="dark"] .ls-section:last-of-type { border-bottom: none; }
  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { border: none; border-top: none; }
  html[data-theme="dark"] .ls-record-head, [data-theme="dark"] .ls-record-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon, [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #00A878 !important;
  }

  /* Overrides for RecordSidebar inline styles */
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
  html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
  html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

export default function AddressDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [address, setAddress] = useState(null);
  const [formData, setFormData] = useState(() => normalizeForm(null));
  const [originalForm, setOriginalForm] = useState(() => normalizeForm(null));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [taxCategories, setTaxCategories] = useState([]);
  const [showCreateTaxCategoryModal, setShowCreateTaxCategoryModal] = useState(false);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  const [openSections, setOpenSections] = useState({
    overview: true,
    contact: false,
    flags: false,
  });

  const toggleSidebarSection = (sectionKey) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const addressCustom = useDocTypeCustomization("Address", {
    entityType: "Address",
    entityId: id,
    form: formData,
  });

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchAddress = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAddress(data);
        const normalized = normalizeForm(data);
        const savedDetailStr = sessionStorage.getItem("addressDetailFormData");
        let savedDetail = null;
        if (savedDetailStr) {
          try { savedDetail = JSON.parse(savedDetailStr); } catch (_) { savedDetail = null; }
          sessionStorage.removeItem("addressDetailFormData");
        }
        const newlyCreatedState = sessionStorage.getItem("newlyCreatedState");
        if (newlyCreatedState) sessionStorage.removeItem("newlyCreatedState");
        setFormData({
          ...normalized,
          ...(savedDetail || {}),
          ...(newlyCreatedState ? { state: newlyCreatedState } : {}),
        });
        setOriginalForm(normalized);
        if (data.assigned_to) setAssignedTo(data.assigned_to);
        if (data.tags) {
          setTags(Array.isArray(data.tags) ? data.tags : String(data.tags).split(",").map(t => t.trim()).filter(Boolean));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const authToken = localStorage.getItem('access_token');
      if (!authToken) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(authToken.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "Address");
        setCanWrite(perm?.can_write || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };

    const fetchDropdowns = async () => {
      try {
        const [taxRes, countryRes, usersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/tax-categories/`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/countries/`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/users`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        if (taxRes.ok) {
          const data = await taxRes.json();
          setTaxCategories(Array.isArray(data) ? data.map((t) => t.title || t.name).filter(Boolean) : []);
        }
        if (countryRes.ok) {
          const data = await countryRes.json();
          setCountries(Array.isArray(data) ? data.map((c) => c.country_name || c.name).filter(Boolean) : []);
        }
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          const list = Array.isArray(usersData) ? usersData : (usersData.data || []);
          setOwnerOptions(list.map(u => ({ email: u.email, name: u.full_name || u.name || u.email })));
        }
      } catch (err) {
        console.error("Failed to fetch dropdown data:", err);
      }
    };

    checkPermissions();
    fetchDropdowns();
    fetchAddress();
  }, [id]);

  const refreshTaxCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/tax-categories?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTaxCategories(Array.isArray(data) ? data.map((t) => t.title || t.name || t.tax_category_name).filter(Boolean) : []);
      }
    } catch (err) {
      console.error("Failed to refresh tax categories:", err);
    }
  };

  const fetchStates = async (countryName) => {
    try {
      const url = countryName
        ? `${API_BASE_URL}/states?country=${encodeURIComponent(countryName)}&t=${Date.now()}`
        : `${API_BASE_URL}/states?t=${Date.now()}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data)
          ? data.map((s) => (typeof s === "string" ? s : s.state_name || s.name)).filter(Boolean)
          : [];
        setStates(list);
      }
    } catch (err) {
      console.error("Failed to fetch states:", err);
    }
  };

  useEffect(() => {
    fetchStates(formData.country);
  }, [formData.country]);

  const hasChanges = useMemo(() => {
    return JSON.stringify(normalizeForm(formData)) !== JSON.stringify(normalizeForm(originalForm));
  }, [formData, originalForm]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData((prev) => ({
      ...prev,
      custom_fields: { ...(prev.custom_fields || {}), [fieldname]: value },
    }));
  };

  const handleLinkChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...(prev.links || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, links: updated };
    });
  };

  const addLinkRow = () => {
    setFormData((prev) => ({
      ...prev,
      links: [...(prev.links || []), { link_doctype: "", link_name: "", link_title: "" }],
    }));
  };

  const removeLinkRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      links: (prev.links || []).filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    if (!hasChanges) {
      alert("No changes to save");
      return;
    }

    if (!formData.address_line1.trim()) {
      alert("Address Line 1 is required");
      return;
    }
    if (!formData.city.trim()) {
      alert("City is required");
      return;
    }

    const filteredLinks = (formData.links || []).filter(
      (link) => (link.link_doctype || "").trim() || (link.link_name || "").trim()
    );

    const payload = {
      ...formData,
      links: filteredLinks,
      custom_fields: formData.custom_fields || {},
    };

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const updated = await response.json();
        setAddress(updated);
        const normalized = normalizeForm(updated);
        setFormData(normalized);
        setOriginalForm(normalized);
        alert("Changes saved successfully!");
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.detail || "Failed to save changes");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--pl-field-label)' }}>
            <div style={{ width: '20px', height: '20px', border: '2px solid rgba(37,99,235,0.2)', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Loading Address...</span>
          </div>
        </div>
      </>
    );
  }

  if (!address) return null;

  const isReadOnly = permissionsLoaded && !canWrite;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Sticky Header */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => {
                  if (window.history.state && window.history.state.idx > 0) {
                    navigate(-1);
                  } else {
                    navigate('/addresses');
                  }
                }}
              >
                <div className="back-arrow-box green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24">
                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {formData.address_title || getDoctypeAlias('Address')}
              </h1>

              <div className={`clp-status-pill pl-status-pill ${formData.disabled ? 'status-cancelled' : 'status-submitted'}`}>
                <div className={`clp-status-dot ${formData.disabled ? 'status-cancelled' : 'status-submitted'}`} />
                {formData.disabled ? 'Disabled' : 'Active'}
              </div>

              {formData.address_type && (
                <div className="clp-status-pill pl-status-pill">
                  {formData.address_type}
                </div>
              )}
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {(!permissionsLoaded || canWrite) && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSave}
                disabled={saving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <CheckCircle2 size={12} strokeWidth={2.5} />
                      {saving ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* 2-Column Workspace Body */}
        <div className="pl-body">
          <div className="pl-layout">
            {/* Left Column: Editable Section Cards matching AddressModal */}
            <div className="pl-main-column">
              <div className="clp-section-stack">
                {/* SECTION 01: BASIC INFORMATION */}
                {!addressCustom?.isSectionHidden("basic_information") && (
                  <div className="clp-section-card" data-section="basic_information">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {addressCustom?.getSectionLabel("basic_information", "Basic Information")}
                          </h3>
                          <p className="clp-section-desc">
                            Primary address details, physical location, and contact information
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="pl-grid-2">
                        {/* Left Column: Address Details */}
                        <div className="pl-col">
                          {!addressCustom?.isFieldHidden("address_title") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("address_title", "Address Title")}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.address_title}
                                onChange={(e) => handleChange("address_title", e.target.value)}
                                placeholder="e.g., Head Office"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("address_type") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">
                                {addressCustom?.getFieldLabel("address_type", "Address Type")} <span className="req">*</span>
                              </label>
                              <select
                                className="pl-select"
                                value={formData.address_type}
                                onChange={(e) => handleChange("address_type", e.target.value)}
                                disabled={isReadOnly}
                              >
                                {ADDRESS_TYPES.map((type) => (
                                  <option key={type} value={type}>{type}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("address_line1") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">
                                {addressCustom?.getFieldLabel("address_line1", "Address Line 1")} <span className="req">*</span>
                              </label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.address_line1}
                                onChange={(e) => handleChange("address_line1", e.target.value)}
                                placeholder="Street address"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("address_line2") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("address_line2", "Address Line 2")}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.address_line2}
                                onChange={(e) => handleChange("address_line2", e.target.value)}
                                placeholder="Apartment, suite, unit, etc."
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("city") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">
                                {addressCustom?.getFieldLabel("city", "City/Town")} <span className="req">*</span>
                              </label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.city}
                                onChange={(e) => handleChange("city", e.target.value)}
                                placeholder="City / Town"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("county") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("county", "County")}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.county}
                                onChange={(e) => handleChange("county", e.target.value)}
                                placeholder="County"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("state") && (
                            <div className="pl-field-group">
                              <SearchableSelect
                                disabled={isReadOnly}
                                options={states}
                                value={formData.state}
                                onChange={(val) => handleChange("state", val)}
                                placeholder="State / Province"
                                entityName="State"
                                showCreateNew={true}
                                onCreateNew={() => {
                                  sessionStorage.setItem("addressDetailFormData", JSON.stringify(formData));
                                  const returnPath = window.location.pathname + window.location.search;
                                  navigate("/states/new", {
                                    state: { returnUrl: returnPath, returnTo: returnPath, defaultCountry: formData.country },
                                  });
                                }}
                                label={addressCustom?.getFieldLabel("state", "State/Province")}
                              />
                            </div>
                          )}
                        </div>

                        {/* Right Column: Contact & Location */}
                        <div className="pl-col">
                          {!addressCustom?.isFieldHidden("email_id") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("email_id", "Email Address")}</label>
                              <input
                                type="email"
                                className="pl-input"
                                value={formData.email_id}
                                onChange={(e) => handleChange("email_id", e.target.value)}
                                placeholder="email@example.com"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("phone") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("phone", "Phone")}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.phone}
                                onChange={(e) => handleChange("phone", e.target.value)}
                                placeholder="Phone number"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("fax") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("fax", "Fax")}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.fax}
                                onChange={(e) => handleChange("fax", e.target.value)}
                                placeholder="Fax number"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("tax_category") && (
                            <div className="pl-field-group">
                              <SearchableSelect
                                disabled={isReadOnly}
                                options={taxCategories}
                                value={formData.tax_category}
                                onChange={(val) => handleChange("tax_category", val)}
                                placeholder="Search Tax Category..."
                                entityName="Tax Category"
                                showCreateNew={true}
                                onCreateNew={() => setShowCreateTaxCategoryModal(true)}
                                label={addressCustom?.getFieldLabel("tax_category", "Tax Category")}
                              />
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("emirate") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("emirate", "Emirate")}</label>
                              <select
                                className="pl-select"
                                value={formData.emirate}
                                onChange={(e) => handleChange("emirate", e.target.value)}
                                disabled={isReadOnly}
                              >
                                <option value="">Select Emirate</option>
                                {EMIRATES.map((emirate) => (
                                  <option key={emirate} value={emirate}>{emirate}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("country") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">
                                {addressCustom?.getFieldLabel("country", "Country")} <span className="req">*</span>
                              </label>
                              {countries.length > 0 ? (
                                <select
                                  className="pl-select"
                                  value={formData.country}
                                  onChange={(e) => handleChange("country", e.target.value)}
                                  disabled={isReadOnly}
                                >
                                  <option value="">Select Country</option>
                                  {countries.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  className="pl-input"
                                  value={formData.country}
                                  onChange={(e) => handleChange("country", e.target.value)}
                                  placeholder="Country"
                                  disabled={isReadOnly}
                                />
                              )}
                            </div>
                          )}
                          {!addressCustom?.isFieldHidden("postal_code") && (
                            <div className="pl-field-group">
                              <label className="pl-field-label">{addressCustom?.getFieldLabel("postal_code", "Postal Code")}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={formData.postal_code}
                                onChange={(e) => handleChange("postal_code", e.target.value)}
                                placeholder="Postal / Zip code"
                                disabled={isReadOnly}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      {addressCustom?.getSectionCustomFields?.("basic_information")?.length > 0 && (
                        <div className="pl-grid-2" style={{ marginTop: '14px' }}>
                          {addressCustom.getSectionCustomFields("basic_information").map(cf => (
                            <div key={cf.fieldname} className="pl-field-group">
                              <label className="pl-field-label">{cf.label || cf.fieldname}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={String(formData?.custom_fields?.[cf.fieldname] ?? "")}
                                onChange={(e) => handleCustomFieldChange(cf.fieldname, e.target.value)}
                                disabled={isReadOnly}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* SECTION 02: FLAGS & STATUS */}
                {!addressCustom?.isSectionHidden("flags_status") && (
                  <div className="clp-section-card" data-section="flags_status">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {addressCustom?.getSectionLabel("flags_status", "Flags & Status")}
                          </h3>
                          <p className="clp-section-desc">
                            Address usage roles, company ownership and active state
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="addr-checkbox-grid">
                        {!addressCustom?.isFieldHidden("is_primary_address") && (
                          <ToggleSwitch
                            checked={Boolean(formData.is_primary_address)}
                            onChange={(e) => handleChange("is_primary_address", e.target.checked)}
                            disabled={isReadOnly}
                            label={addressCustom?.getFieldLabel("is_primary_address", "Preferred Billing Address")}
                          />
                        )}
                        {!addressCustom?.isFieldHidden("is_shipping_address") && (
                          <ToggleSwitch
                            checked={Boolean(formData.is_shipping_address)}
                            onChange={(e) => handleChange("is_shipping_address", e.target.checked)}
                            disabled={isReadOnly}
                            label={addressCustom?.getFieldLabel("is_shipping_address", "Preferred Shipping Address")}
                          />
                        )}
                        {!addressCustom?.isFieldHidden("is_company_address") && (
                          <ToggleSwitch
                            checked={Boolean(formData.is_company_address)}
                            onChange={(e) => handleChange("is_company_address", e.target.checked)}
                            disabled={isReadOnly}
                            label={addressCustom?.getFieldLabel("is_company_address", "Is Your Company Address")}
                          />
                        )}
                        {!addressCustom?.isFieldHidden("disabled") && (
                          <ToggleSwitch
                            checked={Boolean(formData.disabled)}
                            onChange={(e) => handleChange("disabled", e.target.checked)}
                            disabled={isReadOnly}
                            label={addressCustom?.getFieldLabel("disabled", "Disabled")}
                            labelStyle={{ color: "#dc2626" }}
                          />
                        )}
                      </div>
                      {addressCustom?.getSectionCustomFields?.("flags_status")?.length > 0 && (
                        <div className="pl-grid-2" style={{ marginTop: '14px' }}>
                          {addressCustom.getSectionCustomFields("flags_status").map(cf => (
                            <div key={cf.fieldname} className="pl-field-group">
                              <label className="pl-field-label">{cf.label || cf.fieldname}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={String(formData?.custom_fields?.[cf.fieldname] ?? "")}
                                onChange={(e) => handleCustomFieldChange(cf.fieldname, e.target.value)}
                                disabled={isReadOnly}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* SECTION 03: LINKS */}
                {!addressCustom?.isSectionHidden("links") && (
                  <div className="clp-section-card" data-section="links">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">03</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {addressCustom?.getSectionLabel("links", "Links")}
                          </h3>
                          <p className="clp-section-desc">
                            Entities linked to this address (Customers, Leads, Contacts)
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="addr-links-container">
                        <table className="addr-links-table">
                          <thead>
                            <tr>
                              <th style={{ width: "48px", textAlign: "center" }}>No.</th>
                              <th>Link Document Type</th>
                              <th>Link Name</th>
                              {!isReadOnly && (
                                <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {formData.links?.length > 0 ? (
                              formData.links.map((link, idx) => (
                                <tr key={idx}>
                                  <td style={{ textAlign: "center", color: "var(--clp-text-muted)" }}>{idx + 1}</td>
                                  <td>
                                    <input
                                      type="text"
                                      className="clp-input addr-link-input"
                                      placeholder="Customer/Lead/Contact"
                                      value={link.link_doctype || ""}
                                      onChange={(e) => handleLinkChange(idx, "link_doctype", e.target.value)}
                                      disabled={isReadOnly}
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="text"
                                      className="clp-input addr-link-input"
                                      placeholder="Entity ID/Name"
                                      value={link.link_name || ""}
                                      onChange={(e) => handleLinkChange(idx, "link_name", e.target.value)}
                                      disabled={isReadOnly}
                                    />
                                  </td>
                                  {!isReadOnly && (
                                    <td style={{ textAlign: "right" }}>
                                      <button
                                        type="button"
                                        className="addr-remove-btn"
                                        onClick={() => removeLinkRow(idx)}
                                        title="Remove link"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </td>
                                  )}
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan={isReadOnly ? 3 : 4} className="addr-empty-links">
                                  <LinkIcon size={28} className="addr-empty-icon" />
                                  <div>No links added</div>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                      {!isReadOnly && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginTop: "12px",
                          }}
                        >
                          <button
                            type="button"
                            className="clp-btn clp-btn-ghost addr-add-row-btn"
                            onClick={addLinkRow}
                          >
                            <Plus size={14} />
                            Add Row
                          </button>
                          <span className="addr-links-hint">
                            Link this address to Customers, Leads, or Contacts
                          </span>
                        </div>
                      )}
                      {addressCustom?.getSectionCustomFields?.("links")?.length > 0 && (
                        <div className="pl-grid-2" style={{ marginTop: '14px' }}>
                          {addressCustom.getSectionCustomFields("links").map(cf => (
                            <div key={cf.fieldname} className="pl-field-group">
                              <label className="pl-field-label">{cf.label || cf.fieldname}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={String(formData?.custom_fields?.[cf.fieldname] ?? "")}
                                onChange={(e) => handleCustomFieldChange(cf.fieldname, e.target.value)}
                                disabled={isReadOnly}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Custom Sections */}
                {addressCustom?.getCustomSections?.()?.map((sec, idx) => {
                  if (sec.hidden) return null;
                  const cfs = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
                  if (!cfs.length) return null;
                  return (
                    <div key={sec.key || sec._uid} className="clp-section-card">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">{String(4 + idx).padStart(2, '0')}</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{sec.label || "Custom Section"}</h3>
                          </div>
                        </div>
                      </div>
                      <div className="clp-section-body">
                        <div className="pl-grid-2">
                          {cfs.map(cf => (
                            <div key={cf.fieldname} className="pl-field-group">
                              <label className="pl-field-label">{cf.label || cf.fieldname}</label>
                              <input
                                type="text"
                                className="pl-input"
                                value={String(formData?.custom_fields?.[cf.fieldname] ?? "")}
                                onChange={(e) => handleCustomFieldChange(cf.fieldname, e.target.value)}
                                disabled={isReadOnly}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Live Summary Sidebar */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="M9 9h6M9 12h6M9 15h4" />
                      </svg>
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span
                    className="ls-panel-id"
                    title={formData.address_title || getDoctypeAlias('Address')}
                    style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}
                  >
                    {formData.address_title || getDoctypeAlias('Address')}
                  </span>
                </div>

                {/* Accordion 1: Address Overview */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('overview')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Address Overview</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.disabled ? 'Disabled' : 'Active'}</span>
                      <svg className={`ls-chevron${openSections.overview ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.overview ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Type</span>
                        <span className="ls-v">{formData.address_type || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">City</span>
                        <span className="ls-v">{formData.city || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">State</span>
                        <span className="ls-v">{formData.state || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Country</span>
                        <span className="ls-v">{formData.country || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Postal Code</span>
                        <span className="ls-v">{formData.postal_code || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Contact & Tax */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('contact')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Contact & Tax</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.phone || formData.email_id || '—'}</span>
                      <svg className={`ls-chevron${openSections.contact ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.contact ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Email</span>
                        <span className="ls-v">{formData.email_id || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Phone</span>
                        <span className="ls-v">{formData.phone || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Fax</span>
                        <span className="ls-v">{formData.fax || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Tax Category</span>
                        <span className="ls-v">{formData.tax_category || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 3: Flags & Links */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection('flags')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Flags & Links</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.links?.length || 0} Links</span>
                      <svg className={`ls-chevron${openSections.flags ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.flags ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Preferred Billing</span>
                        <span className="ls-v">{formData.is_primary_address ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Preferred Shipping</span>
                        <span className="ls-v">{formData.is_shipping_address ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company Address</span>
                        <span className="ls-v">{formData.is_company_address ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Linked Entities</span>
                        <span className="ls-v">{formData.links?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Record Actions Section in Live Summary */}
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
                      doctype="addresses"
                      docId={id}
                      assignedTo={assignedTo}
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
      </div>

      {showCreateTaxCategoryModal && (
        <TaxCategoryModal
          isOpen={showCreateTaxCategoryModal}
          onClose={() => setShowCreateTaxCategoryModal(false)}
          onSubmit={async (newTaxCategory) => {
            await refreshTaxCategories();
            const catName =
              typeof newTaxCategory === "string"
                ? newTaxCategory
                : newTaxCategory?.title ||
                newTaxCategory?.tax_category_name ||
                newTaxCategory?.name ||
                sessionStorage.getItem("newlyCreatedTaxCategory");
            if (catName) {
              handleChange("tax_category", catName);
              sessionStorage.removeItem("newlyCreatedTaxCategory");
            }
            setShowCreateTaxCategoryModal(false);
          }}
        />
      )}
    </>
  );
}