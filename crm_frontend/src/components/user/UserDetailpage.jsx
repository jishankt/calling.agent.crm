import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import RolePermissionModal from "../rolePermissions/RolePermissionModal";
import RecordSidebar from "../common/RecordSidebar";
import ToggleSwitch from "../common/ToggleSwitch";
import "../../styles/clp-theme.css";
import {
    Boxes,
    User,
    Shield,
    Key,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Eye,
    EyeOff,
    MessageSquare,
    Star,
    ArrowRight,
    Lock,
    Activity,
    Layers,
    UserCheck,
    Globe,
    Building2,
    Briefcase
} from "lucide-react";

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
);

const COUNTRIES = [
    { name: "India", code: "IN", dial_code: "+91" },
    { name: "United States", code: "US", dial_code: "+1" },
    { name: "United Kingdom", code: "GB", dial_code: "+44" },
    { name: "United Arab Emirates", code: "AE", dial_code: "+971" },
    { name: "Saudi Arabia", code: "SA", dial_code: "+966" },
    { name: "Qatar", code: "QA", dial_code: "+974" },
    { name: "Oman", code: "OM", dial_code: "+968" },
    { name: "Kuwait", code: "KW", dial_code: "+965" },
    { name: "Bahrain", code: "BH", dial_code: "+973" },
    { name: "Canada", code: "CA", dial_code: "+1" },
    { name: "Australia", code: "AU", dial_code: "+61" },
    { name: "Singapore", code: "SG", dial_code: "+65" },
    { name: "Malaysia", code: "MY", dial_code: "+60" },
    { name: "Germany", code: "DE", dial_code: "+49" },
    { name: "France", code: "FR", dial_code: "+33" },
    { name: "Italy", code: "IT", dial_code: "+39" },
    { name: "Spain", code: "ES", dial_code: "+34" },
    { name: "Netherlands", code: "NL", dial_code: "+31" },
    { name: "New Zealand", code: "NZ", dial_code: "+64" },
    { name: "South Africa", code: "ZA", dial_code: "+27" },
    { name: "Sri Lanka", code: "LK", dial_code: "+94" },
    { name: "Pakistan", code: "PK", dial_code: "+92" },
    { name: "Bangladesh", code: "BD", dial_code: "+880" },
    { name: "Nepal", code: "NP", dial_code: "+977" },
    { name: "Maldives", code: "MV", dial_code: "+960" },
];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  /* ================================================================
     THEME TOKENS: LIGHT THEME (DEFAULT) - MATCHING BOMDETAIL EXACTLY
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

    background: var(--pl-bg);
    min-height: calc(100vh - 64px);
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
  }

  /* Header - 48px height matching BOMDetail */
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

  /* Back Button (Matching BOMDetail with fixed symmetrical padding) */
  .uiverse-back-btn {
    position: relative;
    height: 30px;
    width: 96px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 11px;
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
    bottom: 2.5px;
    height: calc(100% - 5px);
    width: 21px;
    background: #2563eb;
    border-radius: 5px;
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    padding-left: 4.5px !important;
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
    transition: none !important;
    transform: none !important;
  }
  .uiverse-back-btn:hover .back-arrow-icon {
    transform: none !important;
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
    padding-left: 0 !important;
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
  .clp-status-dot, .pl-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  .clp-status-pill.status-active, .pl-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.1);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.2);
  }
  .clp-status-pill.status-active .clp-status-dot,
  .pl-status-pill.status-submitted .pl-status-dot {
    background: #10b981;
  }
  .clp-status-pill.status-inactive, .pl-status-pill.status-cancelled {
    background: rgba(239, 68, 68, 0.1);
    color: #dc2626;
    border-color: rgba(239, 68, 68, 0.2);
  }
  .clp-status-pill.status-inactive .clp-status-dot,
  .pl-status-pill.status-cancelled .pl-status-dot {
    background: #ef4444;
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

  /* Red Cancel / Danger Button */
  .cancel-btn {
    background-color: #e3242b;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 0 12px;
    height: 27px;
    font-weight: 600;
    font-size: 11px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 2px rgba(227, 36, 43, 0.2);
    user-select: none;
    outline: none;
    white-space: nowrap;
  }
  .cancel-btn:hover:not(:disabled) {
    background-color: #cf1d24;
    box-shadow: 0 2px 6px rgba(227, 36, 43, 0.35);
    transform: translateY(-0.5px);
  }
  .cancel-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* 3D Primary Button (Blue in Light Theme, Black in Dark Theme) */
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
    padding: 0 11px !important;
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

  /* Light theme: Vibrant 3D Blue Button */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d,
  :root:not([data-theme="dark"]) .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-outer {
    box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
  }
  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25) !important;
    font-weight: 600 !important;
  }

  /* Dark theme: 3D Black Button */
  html[data-theme="dark"] .primary-btn-3d,
  [data-theme="dark"] .primary-btn-3d {
    background-color: rgba(255, 255, 255, 0.06) !important;
    box-shadow: -0.15em -0.15em 0.15em -0.05em rgba(255, 255, 255, 0.08), 0.05em 0.05em 0.1em 0 rgba(0, 0, 0, 0.8) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-outer,
  [data-theme="dark"] .primary-btn-3d .button-outer {
    box-shadow: 0 0.05em 0.1em -0.01em rgba(0, 0, 0, 1), 0 0.02em 0.04em -0.02em rgba(0, 0, 0, 0.9), 0.15em 0.3em 0.15em -0.02em rgba(0, 0, 0, 0.7) !important;
  }
  html[data-theme="dark"] .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 1), 0 0 0 0 rgba(0, 0, 0, 0.9), 0 0 0 0 rgba(0, 0, 0, 0.7) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner,
  [data-theme="dark"] .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #182330 0%, #0d1520 50%, #080d14 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.15), inset 0 -1px 2px rgba(0, 0, 0, 0.8) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner span,
  [data-theme="dark"] .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    font-weight: 600 !important;
  }

  /* Horizontal Tabs / Stepper Bar */
  .clp-stepper-bar {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 8px !important;
    overflow-x: auto !important;
    flex-wrap: nowrap !important;
    -webkit-overflow-scrolling: touch !important;
    padding: 2px 2px 8px 2px;
    scrollbar-width: thin !important;
    width: 100%;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar {
    height: 4px;
  }
  .clp-stepper-bar::-webkit-scrollbar-thumb {
    background: rgba(148, 163, 184, 0.4);
    border-radius: 4px;
  }

  .clp-step-item {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    padding: 0 14px !important;
    height: 36px !important;
    min-height: 36px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    user-select: none;
    white-space: nowrap !important;
    flex: 1 1 0 !important;
    min-width: 0 !important;
    box-sizing: border-box;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  }
  .clp-step-item:not(.active):hover {
    background: #f8fafc;
    border-color: #cbd5e1;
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
    flex-shrink: 0 !important;
  }
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  .clp-step-info {
    min-width: max-content !important;
    flex-shrink: 0 !important;
    overflow: visible !important;
    display: flex !important;
    flex-direction: column;
  }
  .clp-step-title {
    display: inline-block !important;
    font-size: 13px;
    font-weight: 600;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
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
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    overflow: visible;
    width: 100%;
    box-sizing: border-box;
  }

  .clp-section-header {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    padding: 14px 22px;
    border-bottom: 1px solid var(--pl-card-border);
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    border: 1px solid #bfdbfe;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }

  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.14);
    color: #34d399;
    border-color: rgba(0, 168, 120, 0.35);
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-body {
    padding: 20px 24px 22px;
  }

  .pl-section-divider {
    display: none;
  }
  .pl-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
    margin-bottom: 12px;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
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
  .pl-field-help {
    font-size: 10.5px;
    color: var(--pl-checkbox-desc);
    margin-left: 22px;
    line-height: 1.35;
  }

  .pl-input, .pl-select {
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
  .pl-input:focus, .pl-select:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
  html[data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-select:focus {
    border-color: #00A878;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.15);
  }
  .pl-input:disabled, .pl-input[readonly],
  .pl-select:disabled {
    background: #f8fafc;
    color: #64748b;
    cursor: not-allowed;
    border-color: #e2e8f0;
  }
  html[data-theme="dark"] .pl-input:disabled,
  html[data-theme="dark"] .pl-input[readonly],
  html[data-theme="dark"] .pl-select:disabled,
  [data-theme="dark"] .pl-input:disabled,
  [data-theme="dark"] .pl-input[readonly],
  [data-theme="dark"] .pl-select:disabled {
    background: #0b0e17;
    color: #94a3b8;
    border-color: #1e293b;
  }

  .pl-checkbox-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    font-size: 12.5px;
    color: var(--pl-checkbox-title);
    font-weight: 500;
  }
  .pl-checkbox {
    width: 15px;
    height: 15px;
    border-radius: 4px;
    accent-color: #2563eb;
    cursor: pointer;
  }
  html[data-theme="dark"] .pl-checkbox,
  [data-theme="dark"] .pl-checkbox {
    accent-color: #10b981;
  }

  /* Tables */
  .pl-table-wrapper {
    background: var(--pl-table-wrapper-bg);
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    overflow-x: auto;
    width: 100%;
  }
  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    text-align: left;
    white-space: nowrap;
  }
  .pl-table th {
    background: var(--pl-th-bg);
    color: var(--pl-th-color);
    border-bottom: 1px solid var(--pl-th-border);
    padding: 8px 12px;
    font-weight: 600;
    font-size: 11px;
    letter-spacing: 0.01em;
  }
  .pl-table th .req { color: #ef4444; margin-left: 2px; }
  .pl-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-td-border);
    color: var(--pl-td-color);
    vertical-align: middle;
  }
  .pl-table tbody tr:hover {
    background: var(--pl-td-hover);
  }
  .pl-table tfoot td {
    padding: 9px 12px;
    font-weight: 700;
    background: var(--pl-th-bg);
    border-top: 1px solid var(--pl-th-border);
    color: var(--pl-text);
  }

  .pl-btn-secondary {
    padding: 5px 12px;
    font-size: 11.5px;
    border: 1px solid var(--pl-btn-secondary-border);
    border-radius: 6px;
    background: var(--pl-btn-secondary-bg);
    cursor: pointer;
    color: var(--pl-btn-secondary-text);
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.15s ease;
  }
  .pl-btn-secondary:hover {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #2563eb;
    color: #2563eb;
  }
  html[data-theme="dark"] .pl-btn-secondary:hover {
    border-color: #00A878;
    color: #34D399;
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
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: right;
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

  /* Comments & Activity */
  .comments-section {
    padding: 20px 0 10px;
    border-top: 1px solid var(--pl-card-border);
    margin-top: 20px;
  }
  .comments-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 12px;
    font-family: 'DM Sans', sans-serif;
  }
  .comment-input-row {
    display: flex;
    gap: 10px;
    align-items: center;
  }
  .comment-input {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    font-size: 12px;
    color: var(--pl-input-text);
    background: var(--pl-input-bg);
    outline: none;
  }
  .comment-input:focus {
    border-color: #2563eb;
  }
  .activity-item {
    display: flex;
    gap: 10px;
    padding: 8px 0;
    font-size: 12px;
    color: var(--pl-text-muted);
    border-bottom: 1px solid var(--pl-card-border);
  }
  .activity-item:last-child { border-bottom: none; }
  .activity-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #cbd5e1;
    margin-top: 5px;
    flex-shrink: 0;
  }
  html[data-theme="dark"] .activity-dot {
    background: #475569;
  }

  .error-banner {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #dc2626;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  html[data-theme="dark"] .error-banner {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }
  .warning-banner {
    background: #fffbeb;
    border: 1px solid #fde68a;
    color: #d97706;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  html[data-theme="dark"] .warning-banner {
    background: rgba(245, 158, 11, 0.15);
    border-color: rgba(245, 158, 11, 0.3);
    color: #fbbf24;
  }
  .success-toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #10b981;
    color: white;
    padding: 10px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    z-index: 1000;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
    animation: slideIn 0.3s ease;
  }
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  /* Responsive styles for Tablet and Mobile Only */
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column !important;
      gap: 16px !important;
      width: 100% !important;
    }
    .pl-main-column {
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-summary-column {
      flex: 1 1 auto !important;
      width: 100% !important;
      min-width: 0 !important;
      position: static !important;
    }
    .ls-panel {
      max-height: none !important;
      width: 100% !important;
    }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 14px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 0 1 auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      overflow: visible !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
    }
    .pl-status-pill, .pl-tag-pill {
      flex-shrink: 0 !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    .uiverse-back-btn {
      flex-shrink: 0 !important;
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 76px !important;
      height: 26px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10.5px !important;
      padding-left: 14px !important;
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .clp-stepper-bar {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px !important;
      gap: 8px !important;
      scrollbar-width: thin !important;
      width: 100% !important;
      justify-content: flex-start !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      height: 4px;
    }
    .clp-stepper-bar::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.4);
      border-radius: 4px;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      padding: 0 12px !important;
      height: 32px !important;
      gap: 7px !important;
    }
    .clp-step-info {
      min-width: max-content !important;
      flex-shrink: 0 !important;
      overflow: visible !important;
    }
    .clp-step-title {
      font-size: 11.5px !important;
      white-space: nowrap !important;
      overflow: visible !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
    .pl-body {
      padding: 12px 10px 32px !important;
      gap: 12px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    .pl-form-container {
      padding: 16px 14px !important;
      border-radius: 10px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 12px !important;
    }
    .pl-col {
      gap: 12px !important;
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-field-group {
      gap: 4px !important;
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-field-label {
      font-size: 11px !important;
    }
    .pl-field-help {
      font-size: 10px !important;
      margin-left: 0 !important;
    }
    .pl-input, .pl-select {
      height: 30px !important;
      font-size: 12px !important;
      padding: 0 8px !important;
      border-radius: 5px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .pl-section-divider {
      margin: 16px 0 12px 0 !important;
    }
    .pl-section-title {
      font-size: 12.5px !important;
      margin-bottom: 8px !important;
    }
    .pl-table-wrapper {
      margin: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      border-radius: 8px !important;
    }
    .pl-table {
      min-width: 580px !important;
      width: 100% !important;
    }
    .pl-table th, .pl-table td {
      padding: 7px 8px !important;
      font-size: 11px !important;
      white-space: nowrap !important;
    }
    .ls-panel {
      max-height: none !important;
      border-radius: 10px !important;
    }
    .ls-panel-head {
      padding: 10px 12px !important;
      font-size: 12px !important;
    }
    .ls-row {
      padding: 8px 10px !important;
    }
    .ls-row-label {
      font-size: 11px !important;
    }
    .ls-row-preview {
      font-size: 10.5px !important;
    }
    .ls-kv {
      font-size: 11px !important;
    }
    .ls-k {
      font-size: 10.5px !important;
    }
    .ls-v {
      font-size: 11px !important;
    }
  }

  @media (max-width: 480px) {
    .clp-header, .pl-header {
      padding: 0 10px !important;
      height: 44px !important;
      min-height: 44px !important;
      gap: 6px !important;
      flex-wrap: nowrap !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 0 1 auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      overflow: visible !important;
    }
    .uiverse-back-btn {
      width: 72px !important;
      height: 26px !important;
      padding-right: 6px !important;
      flex-shrink: 0 !important;
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10px !important;
      padding-left: 12px !important;
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 19px !important;
      height: 19px !important;
      padding-left: 4px !important;
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .clp-title, .pl-title {
      font-size: 12px !important;
      max-width: 120px !important;
    }
    .pl-tag-pill {
      display: none !important;
    }
    .pl-status-pill {
      font-size: 10px !important;
      padding: 2px 6px !important;
    }
    .primary-btn-3d .button-inner {
      height: 28px !important;
      min-height: 28px !important;
      padding: 0 10px !important;
    }
    .primary-btn-3d span {
      font-size: 11px !important;
    }
    .pl-body {
      padding: 10px 8px 24px !important;
      gap: 10px !important;
    }
    .pl-form-container {
      padding: 14px 10px !important;
      border-radius: 8px !important;
    }
    .comment-input-row {
      flex-direction: row !important;
      gap: 8px !important;
    }
  }
`;

const TABS = [
    { id: "User Details", badge: "01", label: "User Details" },
    { id: "Roles & Permissions", badge: "02", label: "Roles & Permissions" },
    { id: "More Information", badge: "03", label: "More Information" },
    { id: "Settings", badge: "04", label: "Settings & Security" },
    { id: "Activity", badge: "05", label: "Activity & Comments" },
];

export default function UserDetailPage({ currentModule }) {
    const { userId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [showPasswordPromptModal, setShowPasswordPromptModal] = useState(false);

    useEffect(() => {
        if (location.state?.showPasswordPrompt) {
            setShowPasswordPromptModal(true);
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state, navigate, location.pathname]);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [activeTab, setActiveTab] = useState("User Details");
    const [formData, setFormData] = useState({});
    const [comment, setComment] = useState("");
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordData, setPasswordData] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
    });
    const [logoutAllDevices, setLogoutAllDevices] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [selectedPermissionRole, setSelectedPermissionRole] = useState(null);

    // Permission states
    const [currentUser, setCurrentUser] = useState(null);
    const [canEdit, setCanEdit] = useState(false);
    const [canEditRoles, setCanEditRoles] = useState(false);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [initialData, setInitialData] = useState(null);
    const [initialRoles, setInitialRoles] = useState([]);

    // Live Summary Accordion State (Multiple sections can be open simultaneously)
    const [openSections, setOpenSections] = useState(["overview"]);
    const toggleSidebarSection = (sectionKey) => {
        setOpenSections((prev) =>
            prev.includes(sectionKey)
                ? prev.filter((k) => k !== sectionKey)
                : [...prev, sectionKey]
        );
    };

    const [availableRoles, setAvailableRoles] = useState([
        { value: "user", label: "User", description: "Basic system access for standard operations" },
        { value: "sales_manager", label: "Sales Manager", description: "Can manage leads, pipelines & opportunities" },
        { value: "support_agent", label: "Support Agent", description: "Can view and resolve tickets & inquiries" },
        { value: "admin", label: "Admin", description: "Full workspace access except root settings" },
        { value: "Administrator", label: "Administrator", description: "All system privileges & governance" },
    ]);

    useEffect(() => {
        const fetchAvailableRoles = async () => {
            try {
                const tokenStr = localStorage.getItem("token") || localStorage.getItem("access_token");
                const res = await fetch(`${API_BASE_URL}/roles/`, {
                    headers: tokenStr ? { Authorization: `Bearer ${tokenStr}` } : {},
                });
                if (!res.ok) return;
                const roleNames = await res.json();
                if (!Array.isArray(roleNames)) return;
                setAvailableRoles((prev) => {
                    const existingMap = new Map(prev.map((r) => [r.value.toLowerCase(), r]));
                    const existingLabelSet = new Set(prev.map((r) => r.label.toLowerCase()));
                    const merged = [...prev];
                    roleNames.forEach((name) => {
                        const clean = String(name || "").trim();
                        if (!clean) return;
                        const lower = clean.toLowerCase();
                        if (!existingMap.has(lower) && !existingLabelSet.has(lower)) {
                            existingMap.set(lower, true);
                            merged.push({
                                value: clean,
                                label: clean,
                                description: "Custom / workspace role permissions",
                            });
                        }
                    });
                    return merged;
                });
            } catch (err) {
                console.error("Failed to fetch roles:", err);
            }
        };
        fetchAvailableRoles();
    }, []);

    const token = () => localStorage.getItem("token") || localStorage.getItem("access_token");

    // Get current user info and check permissions
    useEffect(() => {
        const getCurrentUser = async () => {
            try {
                const tokenStr = localStorage.getItem("token");
                if (tokenStr) {
                    const decoded = JSON.parse(atob(tokenStr.split(".")[1]));
                    setCurrentUser({
                        id: decoded.user_id,
                        email: decoded.sub,
                        role: decoded.role,
                    });

                    const isAdminUser =
                        decoded.role === "super_admin" ||
                        decoded.role === "admin" ||
                        decoded.role === "Administrator" ||
                        decoded.role === "System Admin";
                    const isEditingAdmin = userId === "0";

                    if (isEditingAdmin && decoded.sub === "admin") {
                        setCanEdit(true);
                    } else if (isAdminUser && !isEditingAdmin) {
                        setCanEdit(true);
                    } else if (userId === "0") {
                        setCanEdit(false);
                    }

                    setCanEditRoles(isAdminUser);
                }
            } catch (err) {
                console.error("Error getting current user:", err);
            }
        };
        getCurrentUser();
    }, [userId]);

    useEffect(() => {
        fetchUser();
    }, [userId]);

    const fetchUser = async () => {
        setLoading(true);
        setError("");
        try {
            if (userId === "0") {
                const adminData = {
                    email: "admin@example.com",
                    first_name: "Admin",
                    middle_name: "",
                    last_name: "User",
                    full_name: "Admin User",
                    language: "English",
                    timezone: "Asia/Kolkata",
                    gender: "",
                    phone: "",
                    mobile: "9999999999",
                    birth_date: "",
                    location: "",
                    country: "",
                    region: "",
                    role: "super_admin",
                    roles: ["super_admin"],
                    designation: "System Administrator",
                    employee_type: "Full-time",
                    is_active: true,
                    assigned_to: "",
                    tags: "",
                };
                setUser({
                    id: 0,
                    email: "admin@example.com",
                    first_name: "Admin",
                    last_name: "User",
                    role: "super_admin",
                    roles: ["super_admin"],
                });
                setFormData(adminData);
                setInitialData(adminData);
                setSelectedRoles(["super_admin"]);
                setInitialRoles(["super_admin"]);
                setLoading(false);
                return;
            }

            const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (!res.ok) throw new Error(`Failed to load user: ${res.status}`);
            const data = await res.json();
            const u = data.user || data;

            const initialForm = {
                email: u.email || "",
                first_name: u.first_name || "",
                middle_name: u.middle_name || "",
                last_name: u.last_name || "",
                full_name:
                    u.full_name || `${u.first_name || ""} ${u.last_name || ""}`.trim(),
                language: u.language || "English",
                timezone: u.timezone || "Asia/Kolkata",
                gender: u.gender || "",
                phone: u.phone || "",
                mobile: u.mobile || "",
                birth_date: u.birth_date || "",
                location: u.location || "",
                country: u.country || "",
                region: u.region || "",
                role: u.role || "user",
                roles: u.roles || (u.role ? [u.role] : ["user"]),
                designation: u.designation || u.position || "",
                position: u.position || "",
                employee_type: u.employee_type || "Full-time",
                is_active: u.is_active !== false,
                assigned_to: u.assigned_to || "",
                tags: u.tags || "",
            };

            const userRoles = u.roles || (u.role ? [u.role] : ["user"]);
            setUser(u);
            setInitialData(initialForm);
            setInitialRoles(userRoles);

            const draftStr = sessionStorage.getItem(`userDetailDraft_${userId}`);
            const newlyCreatedRole = sessionStorage.getItem("newlyCreatedRole");
            let nextForm = initialForm;
            let nextRoles = userRoles;
            if (draftStr) {
                try {
                    const parsed = JSON.parse(draftStr);
                    if (parsed.formData) nextForm = { ...initialForm, ...parsed.formData };
                    if (Array.isArray(parsed.selectedRoles)) nextRoles = parsed.selectedRoles;
                } catch { /* ignore */ }
                sessionStorage.removeItem(`userDetailDraft_${userId}`);
            }
            if (newlyCreatedRole) {
                sessionStorage.removeItem("newlyCreatedRole");
                setAvailableRoles((prev) => {
                    const exists = prev.some((r) => r.value.toLowerCase() === newlyCreatedRole.toLowerCase() || r.label.toLowerCase() === newlyCreatedRole.toLowerCase());
                    return exists ? prev : [...prev, { value: newlyCreatedRole, label: newlyCreatedRole, description: "Custom / workspace role permissions" }];
                });
                nextForm = { ...nextForm, role: newlyCreatedRole };
                if (!nextRoles.includes(newlyCreatedRole)) {
                    nextRoles = [...nextRoles, newlyCreatedRole];
                }
            }
            setFormData(nextForm);
            setSelectedRoles(nextRoles);

            const tokenStr = localStorage.getItem("token");
            if (tokenStr) {
                const decoded = JSON.parse(atob(tokenStr.split(".")[1]));
                const isAdminUser =
                    decoded.role === "super_admin" ||
                    decoded.role === "admin" ||
                    decoded.role === "Administrator" ||
                    decoded.role === "System Admin";
                const isOwnProfile = decoded.sub === u.email;

                if (isOwnProfile || isAdminUser) {
                    setCanEdit(true);
                } else {
                    setCanEdit(false);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/users`, {
                    headers: { Authorization: `Bearer ${token()}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    setOwnerOptions(data.users || data || []);
                }
            } catch (err) {
                console.error("Error fetching users:", err);
            }
        };
        fetchUsers();
    }, []);

    const toggleRole = (roleValue) => {
        if (!canEditRoles) return;
        setSelectedRoles((prev) =>
            prev.includes(roleValue)
                ? prev.filter((r) => r !== roleValue)
                : [...prev, roleValue]
        );
    };

    useEffect(() => {
        if (formData.roles && formData.roles.length > 0) {
            setSelectedRoles(formData.roles);
        } else if (formData.role) {
            setSelectedRoles([formData.role]);
        }
    }, [formData.role, formData.roles]);

    const handleChange = (e) => {
        if (!canEdit) return;
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
            ...(name === "first_name" || name === "last_name"
                ? {
                    full_name:
                        name === "first_name"
                            ? `${value} ${prev.last_name || ""}`.trim()
                            : `${prev.first_name || ""} ${value}`.trim(),
                }
                : {}),
        }));
    };

    const handleCountryChange = (e) => {
        if (!canEdit) return;
        const selectedCountryName = e.target.value;
        const selectedCountryObj = COUNTRIES.find((c) => c.name === selectedCountryName);

        setFormData((prev) => {
            let updatedMobile = prev.mobile || "";
            if (selectedCountryObj) {
                const newDialCode = selectedCountryObj.dial_code;
                const oldCountryObj = COUNTRIES.find((c) => c.name === prev.country);
                if (oldCountryObj) {
                    const oldDialCode = oldCountryObj.dial_code;
                    if (updatedMobile.startsWith(oldDialCode)) {
                        updatedMobile = newDialCode + updatedMobile.slice(oldDialCode.length);
                    } else {
                        if (!updatedMobile || updatedMobile.trim() === "" || updatedMobile === oldDialCode) {
                            updatedMobile = newDialCode;
                        } else {
                            updatedMobile = newDialCode + " " + updatedMobile.replace(/^\+?\d+\s*/, "");
                        }
                    }
                } else {
                    if (!updatedMobile || updatedMobile.trim() === "") {
                        updatedMobile = newDialCode;
                    } else if (!updatedMobile.startsWith("+")) {
                        updatedMobile = newDialCode + " " + updatedMobile;
                    }
                }
            }

            return {
                ...prev,
                country: selectedCountryName,
                mobile: updatedMobile,
            };
        });
    };

    const hasChanges = () => {
        if (!initialData) return false;

        const fieldsToCompare = [
            "first_name",
            "middle_name",
            "last_name",
            "language",
            "timezone",
            "gender",
            "phone",
            "mobile",
            "birth_date",
            "location",
            "country",
            "region",
            "role",
            "designation",
            "employee_type",
            "is_active",
            "assigned_to",
            "tags",
        ];
        for (const key of fieldsToCompare) {
            const initialVal = initialData[key] ?? "";
            const currentVal = formData[key] ?? "";
            if (initialVal !== currentVal) {
                return true;
            }
        }

        if (canEditRoles) {
            const s1 = [...(selectedRoles || [])].sort().join(",");
            const s2 = [...(initialRoles || [])].sort().join(",");
            if (s1 !== s2) return true;
        }

        return false;
    };

    const askConfirmation = (message, title = "Save Changes") => {
        return new Promise((resolve) => {
            if (typeof window !== "undefined" && typeof window.crmConfirm === "function") {
                window.crmConfirm(message, {
                    title,
                    doctype: "User",
                    isDestructive: false,
                }).then(resolve).catch(() => resolve(false));
            } else if (typeof window !== "undefined") {
                const res = window.confirm(message);
                resolve(res);
            } else {
                resolve(false);
            }
        });
    };

    const handleSave = async () => {
        if (!canEdit) {
            if (typeof window !== "undefined" && typeof window.alert === "function") {
                window.alert("You don't have permission to edit this user");
            }
            return;
        }

        const changesExist = hasChanges();

        if (changesExist) {
            const confirmSave = await askConfirmation("Save changes?", "Save Changes");
            if (!confirmSave) {
                return;
            }

            setSaving(true);
            setError("");
            try {
                const payload = {
                    firstName: formData.first_name,
                    lastName: formData.last_name ? formData.last_name : null,
                    middleName: formData.middle_name,
                    email: formData.email,
                    mobile: formData.mobile,
                    phone: formData.phone,
                    gender: formData.gender,
                    birth_date: formData.birth_date,
                    location: formData.location,
                    country: formData.country,
                    region: formData.region,
                    designation: formData.designation,
                    employee_type: formData.employee_type,
                    language: formData.language,
                    timezone: formData.timezone,
                    app_password: formData.appPassword,
                    assigned_to: formData.assigned_to,
                    tags: formData.tags,
                    is_active: formData.is_active,
                };

                if (canEditRoles) {
                    payload.roles = selectedRoles;
                    payload.role = selectedRoles[0] || formData.role;
                }

                const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token()}`,
                    },
                    body: JSON.stringify(payload),
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.detail || "Failed to save user");
                }
                navigate("/users");
            } catch (err) {
                if (typeof window !== "undefined" && typeof window.alert === "function") {
                    window.alert(err.message || "Failed to save user");
                }
            } finally {
                setSaving(false);
            }
        } else {
            const confirmed = await askConfirmation("No changes to save", "Notice");
            if (confirmed) {
                navigate("/users");
            }
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData((prev) => ({
            ...prev,
            [name]: value,
        }));
        setPasswordError("");
        setPasswordSuccess("");
    };

    const validatePassword = () => {
        if (!passwordData.new_password) {
            setPasswordError("New password is required");
            return false;
        }
        if (passwordData.new_password.length < 6) {
            setPasswordError("New password must be at least 6 characters");
            return false;
        }
        if (passwordData.new_password !== passwordData.confirm_password) {
            setPasswordError("New passwords do not match");
            return false;
        }
        return true;
    };

    const handleUpdatePassword = async () => {
        if (!validatePassword()) return;

        setChangingPassword(true);
        setPasswordError("");
        setPasswordSuccess("");

        try {
            const res = await fetch(`${API_BASE_URL}/users/${userId}/change-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token()}`,
                },
                body: JSON.stringify({
                    current_password: passwordData.current_password,
                    new_password: passwordData.new_password,
                    logout_all_devices: logoutAllDevices,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Failed to change password");
            }

            setPasswordSuccess("Password changed successfully!");
            setPasswordData({
                current_password: "",
                new_password: "",
                confirm_password: "",
            });
            setShowChangePassword(false);
            setLogoutAllDevices(false);

            if (logoutAllDevices) {
                localStorage.clear();
                setTimeout(() => {
                    navigate("/");
                }, 2000);
            }

            setTimeout(() => setPasswordSuccess(""), 3000);
        } catch (err) {
            setPasswordError(err.message);
        } finally {
            setChangingPassword(false);
        }
    };

    const timeAgo = (dateStr) => {
        if (!dateStr) return "";
        const diff = Date.now() - new Date(dateStr).getTime();
        const days = Math.floor(diff / 86400000);
        const months = Math.floor(days / 30);
        if (months > 0) return `${months} month${months > 1 ? "s" : ""} ago`;
        if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
        return "today";
    };

    if (loading) {
        return (
            <>
                <style>{css}</style>
                <div className="pl-form-shell">
                    <div className="clp-header pl-header">
                        <div className="clp-header-left pl-header-left" style={{ display: "flex", alignItems: "center", gap: "8px", flex: "0 1 auto", minWidth: 0, overflow: "visible" }}>
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={() => navigate("/users")}
                                title="Go Back"
                                style={{ display: "inline-flex", alignItems: "center", visibility: "visible", opacity: 1, flexShrink: 0, cursor: "pointer" }}
                            >
                                <div className="green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 1024 1024" style={{ width: 11, height: 11, fill: "#ffffff" }}>
                                        <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                    </svg>
                                </div>
                                <span className="btn-label" style={{ display: "inline-block", visibility: "visible", opacity: 1 }}>Go Back</span>
                            </button>
                            <span className="clp-title pl-title">Loading User Details...</span>
                        </div>
                    </div>
                    <div className="pl-body" style={{ alignItems: "center", justifyContent: "center", minHeight: "350px" }}>
                        <div style={{ color: "var(--pl-text-muted)", fontSize: "14px" }}>Loading user information...</div>
                    </div>
                </div>
            </>
        );
    }

    if (error && !user) {
        return (
            <>
                <style>{css}</style>
                <div className="pl-form-shell">
                    <div className="clp-header pl-header">
                        <div className="clp-header-left pl-header-left" style={{ display: "flex", alignItems: "center", gap: "8px", flex: "0 1 auto", minWidth: 0, overflow: "visible" }}>
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={() => navigate("/users")}
                                title="Go Back"
                                style={{ display: "inline-flex", alignItems: "center", visibility: "visible", opacity: 1, flexShrink: 0, cursor: "pointer" }}
                            >
                                <div className="green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 1024 1024" style={{ width: 11, height: 11, fill: "#ffffff" }}>
                                        <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                    </svg>
                                </div>
                                <span className="btn-label" style={{ display: "inline-block", visibility: "visible", opacity: 1 }}>Go Back</span>
                            </button>
                            <span className="clp-title pl-title">User Not Found</span>
                        </div>
                    </div>
                    <div className="pl-body" style={{ alignItems: "center", justifyContent: "center", minHeight: "350px" }}>
                        <div style={{ color: "#ef4444", fontSize: "14px", fontWeight: 600 }}>
                            {error || "Could not find user record"}
                        </div>
                    </div>
                </div>
            </>
        );
    }

    const displayName = formData.full_name || `${formData.first_name || ""} ${formData.last_name || ""}`.trim() || formData.email;

    return (
        <>
            <style>{css}</style>
            <div className="pl-form-shell">
                {/* 48px Header matching BOMDetail */}
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left" style={{ display: "flex", alignItems: "center", gap: "8px", flex: "0 1 auto", minWidth: 0, overflow: "visible" }}>
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate("/users")}
                            title="Go Back"
                            style={{ display: "inline-flex", alignItems: "center", visibility: "visible", opacity: 1, flexShrink: 0, cursor: "pointer" }}
                        >
                            <div className="green-box">
                                <svg className="back-arrow-icon" viewBox="0 0 1024 1024" style={{ width: 11, height: 11, fill: "#ffffff" }}>
                                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                </svg>
                            </div>
                            <span className="btn-label" style={{ display: "inline-block", visibility: "visible", opacity: 1 }}>Go Back</span>
                        </button>

                        <div className="clp-title pl-title" style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 1, minWidth: 0 }}>
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {displayName}
                            </span>
                            <span
                                className={`pl-status-pill ${formData.is_active ? "status-submitted" : "status-cancelled"}`}
                                style={{ flexShrink: 0 }}
                            >
                                <span className="pl-status-dot" />
                                {formData.is_active ? "Active" : "Inactive"}
                            </span>
                            {formData.role && (
                                <span
                                    className="pl-tag-pill"
                                    style={{
                                        fontSize: "11px",
                                        padding: "2px 8px",
                                        borderRadius: "6px",
                                        background: "rgba(37, 99, 235, 0.1)",
                                        color: "#2563eb",
                                        fontWeight: 600,
                                    }}
                                >
                                    {formData.role}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="clp-header-actions pl-header-actions">
                        {canEdit && (
                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <CheckCircle2 size={12} />
                                            {saving ? "Saving..." : "Save"}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )}
                    </div>
                </div>

                {/* Form Body */}
                <div className="pl-body">
                    {/* Horizontal Stepper Tabs (Matching BOMDetail exactly) */}
                    <div className="clp-stepper-bar">
                        {TABS.map((tab) => (
                            <div
                                key={tab.id}
                                className={`clp-step-item ${activeTab === tab.id ? "active" : ""}`}
                                onClick={() => setActiveTab(tab.id)}
                                role="tab"
                                aria-selected={activeTab === tab.id}
                            >
                                <div className="clp-step-badge">{tab.badge}</div>
                                <div className="clp-step-info">
                                    <span className="clp-step-title">{tab.label}</span>
                                </div>
                            </div>
                        ))}
                    </div>



                    {/* 2-Column Workspace Layout */}
                    <div className="pl-layout">
                        {/* Main Form Column */}
                        <div className="pl-main-column">
                            {error && (
                                <div className="error-banner">
                                    <AlertCircle size={15} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {userId === "0" && !canEdit && (
                                <div className="warning-banner">
                                    <AlertCircle size={15} />
                                    <span><strong>System Admin</strong> — This virtual root account cannot be modified.</span>
                                </div>
                            )}

                            <div className="pl-form-container">
                                {/* TAB 1: USER DETAILS */}
                                {activeTab === "User Details" && (
                                    <>
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <span className="clp-section-number-badge">01</span>
                                                <h3 className="clp-section-title">Basic Information</h3>
                                            </div>
                                            <div className="clp-section-body">
                                                {/* Status Toggle */}
                                                <div style={{ marginBottom: "18px", paddingBottom: "14px", borderBottom: "1px solid var(--pl-card-border)" }}>
                                                    <ToggleSwitch
                                                        id="user-detail-is-active"
                                                        name="is_active"
                                                        checked={formData.is_active}
                                                        onChange={handleChange}
                                                        disabled={!canEditRoles}
                                                        label="Enabled"
                                                        labelClassName="pl-checkbox-label"
                                                        labelStyle={{ fontWeight: 600 }}
                                                    />
                                                    <div className="pl-field-help" style={{ marginLeft: "42px", marginTop: "2px" }}>
                                                        Enables or disables sign-in permissions for this user account
                                                    </div>
                                                </div>

                                                {/* Basic Information */}
                                                <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        Email Address <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="email"
                                                        className="pl-input"
                                                        name="email"
                                                        value={formData.email || ""}
                                                        readOnly
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        First Name <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="first_name"
                                                        value={formData.first_name || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="First Name"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Middle Name</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="middle_name"
                                                        value={formData.middle_name || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="Middle Name (Optional)"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">
                                                        Last Name <span className="req">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="last_name"
                                                        value={formData.last_name || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="Last Name"
                                                    />
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Full Name</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="full_name"
                                                        value={formData.full_name || ""}
                                                        readOnly
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Username</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={formData.email?.split("@")[0] || ""}
                                                        readOnly
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Language</label>
                                                    <select
                                                        className="pl-select"
                                                        name="language"
                                                        value={formData.language || "English"}
                                                        onChange={handleChange}
                                                        disabled={!canEdit}
                                                    >
                                                        <option value="English">English</option>
                                                        <option value="Hindi">Hindi</option>
                                                        <option value="Spanish">Spanish</option>
                                                        <option value="French">French</option>
                                                    </select>
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Time Zone</label>
                                                    <select
                                                        className="pl-select"
                                                        name="timezone"
                                                        value={formData.timezone || "Asia/Kolkata"}
                                                        onChange={handleChange}
                                                        disabled={!canEdit}
                                                    >
                                                        <option value="Asia/Kolkata">UTC+05:30 (Indian Standard Time)</option>
                                                        <option value="America/New_York">UTC-05:00 (Eastern Time)</option>
                                                        <option value="Europe/London">UTC+00:00 (Greenwich Mean Time)</option>
                                                        <option value="Asia/Dubai">UTC+04:00 (Gulf Standard Time)</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                            </div>
                                        </div>

                                        {/* Work Information */}
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <span className="clp-section-number-badge">02</span>
                                                <h3 className="clp-section-title">Work &amp; Role Details</h3>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Primary Role</label>
                                                    <select
                                                        className="pl-select"
                                                        name="role"
                                                        value={formData.role || "user"}
                                                        onChange={(e) => {
                                                            if (e.target.value === "__CREATE_NEW__") {
                                                                sessionStorage.setItem(`userDetailDraft_${userId}`, JSON.stringify({ formData, selectedRoles }));
                                                                navigate("/roles/new", { state: { returnTo: location.pathname } });
                                                                return;
                                                            }
                                                            handleChange(e);
                                                        }}
                                                        disabled={!canEditRoles}
                                                    >
                                                        {availableRoles.map((r) => (
                                                            <option key={r.value} value={r.value}>
                                                                {r.label}
                                                            </option>
                                                        ))}
                                                        {canEditRoles && <option value="__CREATE_NEW__">+ Create New Role</option>}
                                                    </select>
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Designation / Position</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="designation"
                                                        value={formData.designation || formData.position || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEditRoles}
                                                        placeholder="e.g., Senior Consultant"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Employee Type</label>
                                                    <select
                                                        className="pl-select"
                                                        name="employee_type"
                                                        value={formData.employee_type || "Full-time"}
                                                        onChange={handleChange}
                                                        disabled={!canEditRoles}
                                                    >
                                                        <option value="Full-time">Full-time</option>
                                                        <option value="Part-time">Part-time</option>
                                                        <option value="Contract">Contract</option>
                                                        <option value="Intern">Intern</option>
                                                    </select>
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Gender</label>
                                                    <select
                                                        className="pl-select"
                                                        name="gender"
                                                        value={formData.gender || ""}
                                                        onChange={handleChange}
                                                        disabled={!canEdit}
                                                    >
                                                        <option value="">Select Gender</option>
                                                        <option value="Male">Male</option>
                                                        <option value="Female">Female</option>
                                                        <option value="Other">Other</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Country</label>
                                                    <select
                                                        className="pl-select"
                                                        name="country"
                                                        value={formData.country || ""}
                                                        onChange={handleCountryChange}
                                                        disabled={!canEdit}
                                                    >
                                                        <option value="">Select Country</option>
                                                        {COUNTRIES.map((c) => (
                                                            <option key={c.name} value={c.name}>
                                                                {c.name} ({c.dial_code})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Region / Territory</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="region"
                                                        value={formData.region || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="e.g., North America, APAC"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Location / City</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="location"
                                                        value={formData.location || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="City, State"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Birth Date</label>
                                                    <input
                                                        type="date"
                                                        className="pl-input"
                                                        name="birth_date"
                                                        value={formData.birth_date || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                            </div>
                                        </div>

                                        {/* Contact Information */}
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <span className="clp-section-number-badge">03</span>
                                                <h3 className="clp-section-title">Contact Information</h3>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Mobile Number</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="mobile"
                                                        value={formData.mobile || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="+91 XXXXX XXXXX"
                                                    />
                                                </div>
                                            </div>
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Phone Number (Secondary)</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="phone"
                                                        value={formData.phone || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="Office or Landline Phone"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* TAB 2: ROLES & PERMISSIONS */}
                                {activeTab === "Roles & Permissions" && (
                                    <div className="clp-section-card">
                                        <div className="clp-section-header" style={{ justifyContent: "space-between" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                <span className="clp-section-number-badge">01</span>
                                                <div>
                                                    <h3 className="clp-section-title">Assigned Roles &amp; Security Profiles</h3>
                                                    <div style={{ fontSize: "12px", color: "var(--pl-text-muted)", marginTop: "2px" }}>
                                                        {canEditRoles
                                                            ? "Select roles to assign to this user. Click 'View Permissions' to inspect individual module access."
                                                            : "Role assignments are managed by System Administrators. Click 'View Permissions' to inspect."}
                                                    </div>
                                                </div>
                                            </div>
                                            {canEditRoles && (
                                                <button
                                                    type="button"
                                                    className="pl-btn-secondary"
                                                    onClick={() => {
                                                        if (selectedRoles.length === availableRoles.length) {
                                                            setSelectedRoles([]);
                                                        } else {
                                                            setSelectedRoles(availableRoles.map((r) => r.value));
                                                        }
                                                    }}
                                                >
                                                    {selectedRoles.length === availableRoles.length ? "Deselect All" : "Select All"}
                                                </button>
                                            )}
                                        </div>
                                        <div className="clp-section-body">

                                        {!canEditRoles && (
                                            <div className="warning-banner" style={{ marginTop: "12px" }}>
                                                <Eye size={15} />
                                                <span><strong>View Only Mode</strong> — You need Administrator privileges to modify role assignments.</span>
                                            </div>
                                        )}

                                        <div className="pl-table-wrapper" style={{ marginTop: "16px" }}>
                                            <table className="pl-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: "48px", textAlign: "center" }}>Select</th>
                                                        <th style={{ width: "25%" }}>Role Name</th>
                                                        <th style={{ width: "45%" }}>Access Scope &amp; Description</th>
                                                        <th style={{ width: "15%", textAlign: "center" }}>Assignment</th>
                                                        <th style={{ width: "15%", textAlign: "right" }}>Permissions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {availableRoles.map((role, idx) => {
                                                        const isAssigned = selectedRoles.includes(role.value);
                                                        return (
                                                            <tr key={role.value}>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="pl-checkbox"
                                                                        checked={isAssigned}
                                                                        onChange={() => toggleRole(role.value)}
                                                                        disabled={!canEditRoles}
                                                                    />
                                                                </td>
                                                                <td style={{ fontWeight: 600, color: "var(--pl-text)" }}>
                                                                    {role.label}
                                                                </td>
                                                                <td style={{ color: "var(--pl-text-muted)" }}>
                                                                    {role.description}
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    {isAssigned ? (
                                                                        <span
                                                                            style={{
                                                                                fontSize: "11px",
                                                                                padding: "2px 8px",
                                                                                borderRadius: "6px",
                                                                                background: "rgba(16, 185, 129, 0.1)",
                                                                                color: "#059669",
                                                                                fontWeight: 600,
                                                                            }}
                                                                        >
                                                                            Assigned
                                                                        </span>
                                                                    ) : (
                                                                        <span style={{ fontSize: "11px", color: "var(--pl-text-muted)" }}>
                                                                            —
                                                                        </span>
                                                                    )}
                                                                </td>
                                                                <td style={{ textAlign: "right" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="pl-btn-secondary"
                                                                        onClick={() => setSelectedPermissionRole(role.value)}
                                                                    >
                                                                        <Eye size={12} />
                                                                        View Access
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>

                                        {selectedPermissionRole && (
                                            <RolePermissionModal
                                                roleName={selectedPermissionRole}
                                                onClose={() => setSelectedPermissionRole(null)}
                                                readOnly={!canEditRoles}
                                            />
                                        )}
                                        </div>
                                    </div>
                                )}

                                {/* TAB 3: MORE INFORMATION */}
                                {activeTab === "More Information" && (
                                    <>
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <span className="clp-section-number-badge">01</span>
                                                <h3 className="clp-section-title">Additional Demographics</h3>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Gender</label>
                                                    <select
                                                        className="pl-select"
                                                        name="gender"
                                                        value={formData.gender || ""}
                                                        onChange={handleChange}
                                                        disabled={!canEdit}
                                                    >
                                                        <option value="">Select</option>
                                                        <option value="Male">Male</option>
                                                        <option value="Female">Female</option>
                                                        <option value="Other">Other</option>
                                                    </select>
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Birth Date</label>
                                                    <input
                                                        type="date"
                                                        className="pl-input"
                                                        name="birth_date"
                                                        value={formData.birth_date || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                    />
                                                </div>
                                            </div>

                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Location</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="location"
                                                        value={formData.location || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="City, State"
                                                    />
                                                </div>

                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Region</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        name="region"
                                                        value={formData.region || ""}
                                                        onChange={handleChange}
                                                        readOnly={!canEdit}
                                                        placeholder="Region"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                            </div>
                                        </div>

                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <span className="clp-section-number-badge">02</span>
                                                <h3 className="clp-section-title">Audit Metadata</h3>
                                            </div>
                                            <div className="clp-section-body">
                                        <div className="pl-grid-2">
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Created At</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={user?.created_at ? new Date(user.created_at).toLocaleString() : "—"}
                                                        readOnly
                                                    />
                                                </div>
                                            </div>
                                            <div className="pl-col">
                                                <div className="pl-field-group">
                                                    <label className="pl-field-label">Last Updated</label>
                                                    <input
                                                        type="text"
                                                        className="pl-input"
                                                        value={user?.updated_at ? new Date(user.updated_at).toLocaleString() : "—"}
                                                        readOnly
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* TAB 4: SETTINGS & SECURITY */}
                                {activeTab === "Settings" && (
                                    <>
                                        {canEdit ? (
                                            <>
                                                <div className="clp-section-card">
                                                    <div className="clp-section-header">
                                                        <span className="clp-section-number-badge">01</span>
                                                        <h3 className="clp-section-title">Security &amp; Credentials</h3>
                                                    </div>
                                                    <div className="clp-section-body">
                                                {!showChangePassword ? (
                                                    <div style={{ padding: "12px 0 20px" }}>
                                                        <button
                                                            type="button"
                                                            className="primary-btn-3d"
                                                            onClick={() => setShowChangePassword(true)}
                                                        >
                                                            <div className="button-outer">
                                                                <div className="button-inner">
                                                                    <span>
                                                                        <Key size={12} />
                                                                        Change Password
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </button>
                                                        <div style={{ fontSize: "12px", color: "var(--pl-text-muted)", marginTop: "8px" }}>
                                                            Set a strong, unique password for authentication and account protection
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div style={{ maxWidth: "520px", padding: "10px 0" }}>
                                                        {passwordError && (
                                                            <div className="error-banner">
                                                                <AlertCircle size={15} />
                                                                <span>{passwordError}</span>
                                                            </div>
                                                        )}
                                                        {passwordSuccess && (
                                                            <div style={{
                                                                background: "rgba(16, 185, 129, 0.1)",
                                                                color: "#059669",
                                                                padding: "10px 14px",
                                                                borderRadius: "8px",
                                                                marginBottom: "16px",
                                                                fontSize: "12.5px",
                                                                fontWeight: 500,
                                                            }}>
                                                                ✓ {passwordSuccess}
                                                            </div>
                                                        )}

                                                        <div className="pl-field-group" style={{ marginBottom: "14px" }}>
                                                            <label className="pl-field-label">
                                                                New Password <span className="req">*</span>
                                                            </label>
                                                            <div style={{ position: "relative" }}>
                                                                <input
                                                                    type={showNewPassword ? "text" : "password"}
                                                                    name="new_password"
                                                                    className="pl-input"
                                                                    value={passwordData.new_password}
                                                                    onChange={handlePasswordChange}
                                                                    placeholder="Enter new password (min. 6 characters)"
                                                                    style={{ paddingRight: "36px" }}
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                                    style={{
                                                                        position: "absolute",
                                                                        right: "10px",
                                                                        top: "50%",
                                                                        transform: "translateY(-50%)",
                                                                        background: "none",
                                                                        border: "none",
                                                                        cursor: "pointer",
                                                                        color: "#94a3b8",
                                                                        display: "flex",
                                                                        alignItems: "center",
                                                                        padding: 0,
                                                                    }}
                                                                >
                                                                    {showNewPassword ? <EyeOffIcon /> : <EyeIcon />}
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="pl-field-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label">
                                                                Confirm New Password <span className="req">*</span>
                                                            </label>
                                                            <div style={{ position: "relative" }}>
                                                                <input
                                                                    type={showConfirmPassword ? "text" : "password"}
                                                                    name="confirm_password"
                                                                    className="pl-input"
                                                                    value={passwordData.confirm_password}
                                                                    onChange={handlePasswordChange}
                                                                    placeholder="Re-enter your new password"
                                                                    style={{ paddingRight: "36px" }}
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                                    style={{
                                                                        position: "absolute",
                                                                        right: "10px",
                                                                        top: "50%",
                                                                        transform: "translateY(-50%)",
                                                                        background: "none",
                                                                        border: "none",
                                                                        cursor: "pointer",
                                                                        color: "#94a3b8",
                                                                        display: "flex",
                                                                        alignItems: "center",
                                                                        padding: 0,
                                                                    }}
                                                                >
                                                                    {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div style={{ marginBottom: "20px" }}>
                                                            <ToggleSwitch
                                                                id="user-detail-logout-all"
                                                                checked={logoutAllDevices}
                                                                onChange={(e) => setLogoutAllDevices(e.target.checked)}
                                                                label="Logout from all devices after password change"
                                                                labelClassName="pl-checkbox-label"
                                                            />
                                                            <div className="pl-field-help" style={{ marginLeft: "42px", marginTop: "2px" }}>
                                                                This will invalidate active tokens and require re-login on all browsers and devices
                                                            </div>
                                                        </div>

                                                        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                                            <button
                                                                type="button"
                                                                className="pl-btn-secondary"
                                                                onClick={() => {
                                                                    setShowChangePassword(false);
                                                                    setPasswordData({ current_password: "", new_password: "", confirm_password: "" });
                                                                    setPasswordError("");
                                                                    setLogoutAllDevices(false);
                                                                }}
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="primary-btn-3d"
                                                                onClick={handleUpdatePassword}
                                                                disabled={changingPassword}
                                                            >
                                                                <div className="button-outer">
                                                                    <div className="button-inner">
                                                                        <span>
                                                                            <Lock size={12} />
                                                                            {changingPassword ? "Updating..." : "Update Password"}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                                    </div>
                                                </div>

                                                <div className="clp-section-card">
                                                    <div className="clp-section-header">
                                                        <span className="clp-section-number-badge">02</span>
                                                        <h3 className="clp-section-title">Session Management</h3>
                                                    </div>
                                                    <div className="clp-section-body">
                                                <div style={{ padding: "8px 0" }}>
                                                    <button
                                                        type="button"
                                                        className="cancel-btn"
                                                        onClick={() => {
                                                            if (window.confirm("Are you sure you want to logout from all devices? This will end all active sessions.")) {
                                                                localStorage.clear();
                                                                navigate("/");
                                                            }
                                                        }}
                                                    >
                                                        Logout From All Devices
                                                    </button>
                                                    <div style={{ fontSize: "12px", color: "var(--pl-text-muted)", marginTop: "8px" }}>
                                                        Terminates all active user sessions across all devices
                                                    </div>
                                                </div>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="clp-section-card">
                                                <div className="clp-section-body">
                                                    <div className="warning-banner" style={{ textAlign: "center" }}>
                                                        <strong>Settings Unavailable</strong> — Settings are only accessible for your own account or by administrators.
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* TAB 5: ACTIVITY & COMMENTS */}
                                {activeTab === "Activity" && (
                                    <>
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <span className="clp-section-number-badge">01</span>
                                                <h3 className="clp-section-title">Record Activity &amp; Audit Trail</h3>
                                            </div>
                                            <div className="clp-section-body">
                                                <div style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "4px 0" }}>
                                                    {user?.created_at && (
                                                        <div className="activity-item">
                                                            <div className="activity-dot" />
                                                            <span>Account was created — {timeAgo(user.created_at)} ({new Date(user.created_at).toLocaleString()})</span>
                                                        </div>
                                                    )}
                                                    {user?.updated_at && user.updated_at !== user.created_at && (
                                                        <div className="activity-item">
                                                            <div className="activity-dot" />
                                                            <span>Profile was last updated — {timeAgo(user.updated_at)} ({new Date(user.updated_at).toLocaleString()})</span>
                                                        </div>
                                                    )}
                                                    <div className="activity-item">
                                                        <div className="activity-dot" />
                                                        <span>Authentication status: Verified &amp; Active</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <span className="clp-section-number-badge">02</span>
                                                <h3 className="clp-section-title">Comments &amp; Internal Notes</h3>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="comments-section" style={{ borderTop: "none", marginTop: 0, paddingTop: 0 }}>
                                                    <div className="comment-input-row">
                                                        <div
                                                            style={{
                                                                width: "30px",
                                                                height: "30px",
                                                                borderRadius: "50%",
                                                                background: "#2563eb",
                                                                color: "white",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                fontSize: "12px",
                                                                fontWeight: 700,
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            {formData.first_name ? formData.first_name.charAt(0).toUpperCase() : "U"}
                                                        </div>
                                                        <input
                                                            className="comment-input"
                                                            placeholder="Add an internal note or comment..."
                                                            value={comment}
                                                            onChange={(e) => setComment(e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Right: Accordion Live Summary Column (Matching BOMDetail exactly) */}
                        <aside className="pl-summary-column">
                            <div className="ls-panel">
                                <div className="ls-panel-head">
                                    <div className="ls-panel-title-wrap">
                                        <div className="ls-panel-icon">
                                            <Boxes size={13} />
                                        </div>
                                        <span className="ls-panel-heading">Live Summary</span>
                                    </div>
                                    <span className="ls-panel-id">{displayName}</span>
                                </div>

                                {/* Accordion 1: Quick Overview */}
                                <div className="ls-section">
                                    <div
                                        className="ls-row"
                                        onClick={() => toggleSidebarSection("overview")}
                                    >
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <User size={12} />
                                            </div>
                                            <span className="ls-row-label">Profile Overview</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{formData.is_active ? "Active" : "Inactive"}</span>
                                            <svg
                                                className={`ls-chevron ${openSections.includes("overview") ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSections.includes("overview") ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Status</span>
                                                <span
                                                    className={`pl-status-pill ${formData.is_active ? "status-submitted" : "status-cancelled"}`}
                                                    style={{ fontSize: "8.5px", padding: "1px 6px" }}
                                                >
                                                    {formData.is_active ? "Active" : "Inactive"}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Full Name</span>
                                                <span className="ls-v">{displayName}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Email</span>
                                                <span className="ls-v">{formData.email}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Role</span>
                                                <span className="ls-v" style={{ color: "var(--pl-text)", fontWeight: 700 }}>
                                                    {formData.role || "User"}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Type</span>
                                                <span className="ls-v">{formData.employee_type || "Full-time"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion 2: Roles & Permissions */}
                                <div className="ls-section">
                                    <div
                                        className="ls-row"
                                        onClick={() => toggleSidebarSection("roles")}
                                    >
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Shield size={12} />
                                            </div>
                                            <span className="ls-row-label">Roles &amp; Access</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{selectedRoles.length} roles</span>
                                            <svg
                                                className={`ls-chevron ${openSections.includes("roles") ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSections.includes("roles") ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Primary Role</span>
                                                <span className="ls-v">{formData.role || "User"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Assigned Roles</span>
                                                <span className="ls-v">{selectedRoles.join(", ") || "None"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Total Roles</span>
                                                <span className="ls-v">{selectedRoles.length}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Accordion 3: Contact & Work */}
                                <div className="ls-section">
                                    <div
                                        className="ls-row"
                                        onClick={() => toggleSidebarSection("contact")}
                                    >
                                        <div className="ls-row-left">
                                            <div className="ls-row-icon">
                                                <Briefcase size={12} />
                                            </div>
                                            <span className="ls-row-label">Contact &amp; Work</span>
                                        </div>
                                        <div className="ls-row-right">
                                            <span className="ls-row-preview">{formData.country || "—"}</span>
                                            <svg
                                                className={`ls-chevron ${openSections.includes("contact") ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSections.includes("contact") ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Designation</span>
                                                <span className="ls-v">{formData.designation || "—"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Mobile</span>
                                                <span className="ls-v">{formData.mobile || "—"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Country</span>
                                                <span className="ls-v">{formData.country || "—"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Region</span>
                                                <span className="ls-v">{formData.region || "—"}</span>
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
                                            <span className="ls-row-preview">{formData.is_active ? "Active" : "Inactive"}</span>
                                            <svg
                                                className={`ls-chevron ${openSections.includes("audit") ? "open" : ""}`}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                        </div>
                                    </div>

                                    <div className={`ls-body ${openSections.includes("audit") ? "open" : ""}`}>
                                        <div className="ls-body-inner">
                                            <div className="ls-kv">
                                                <span className="ls-k">Status</span>
                                                <span className="ls-v">{formData.is_active ? "Active" : "Inactive"}</span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Created At</span>
                                                <span className="ls-v">
                                                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
                                                </span>
                                            </div>
                                            <div className="ls-kv">
                                                <span className="ls-k">Last Updated</span>
                                                <span className="ls-v">
                                                    {user?.updated_at ? new Date(user.updated_at).toLocaleDateString() : "—"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Record Actions (Matching BOMDetail exactly) */}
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
                                            doctype="users"
                                            docId={userId}
                                            assignedTo={formData.assigned_to || ""}
                                            onAssignedTo={(email) => setFormData((prev) => ({ ...prev, assigned_to: email }))}
                                            ownerOptions={ownerOptions}
                                            tags={formData.tags || ""}
                                            onTagsChange={(newTags) => setFormData((prev) => ({ ...prev, tags: newTags }))}
                                            sharedWith={[]}
                                        />
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>

            {/* Password Prompt Modal */}
            {showPasswordPromptModal && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(13, 13, 20, 0.75)",
                        backdropFilter: "blur(8px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 10000,
                    }}
                >
                    <div
                        style={{
                            background: "var(--pl-card-bg, #ffffff)",
                            borderRadius: "10px",
                            width: "90%",
                            maxWidth: "440px",
                            padding: "32px",
                            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.3)",
                            textAlign: "center",
                            border: "1px solid var(--pl-card-border, #e2e8f0)",
                        }}
                    >
                        <div
                            style={{
                                width: "64px",
                                height: "64px",
                                borderRadius: "50%",
                                background: "#eff6ff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                margin: "0 auto 20px",
                                color: "#2563eb",
                            }}
                        >
                            <Lock size={28} />
                        </div>

                        <h2
                            style={{
                                fontFamily: "DM Sans, sans-serif",
                                fontSize: "20px",
                                fontWeight: "700",
                                color: "var(--pl-text, #0f172a)",
                                marginBottom: "10px",
                            }}
                        >
                            Set Your Password
                        </h2>

                        <p
                            style={{
                                fontSize: "13.5px",
                                color: "var(--pl-text-muted, #64748b)",
                                lineHeight: "1.5",
                                marginBottom: "26px",
                            }}
                        >
                            Please set a secure password for your account to ensure your workspace is fully protected.
                        </p>

                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={() => {
                                    setShowPasswordPromptModal(false);
                                    setActiveTab("Settings");
                                    setShowChangePassword(true);
                                }}
                                style={{ width: "100%", display: "block" }}
                            >
                                <div className="button-outer" style={{ width: "100%" }}>
                                    <div className="button-inner" style={{ height: "34px", minHeight: "34px" }}>
                                        <span style={{ fontSize: "13px" }}>Set Password Now</span>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowPasswordPromptModal(false)}
                                style={{
                                    background: "transparent",
                                    color: "var(--pl-text-muted, #64748b)",
                                    border: "none",
                                    padding: "8px",
                                    fontSize: "13px",
                                    cursor: "pointer",
                                    fontFamily: "DM Sans, sans-serif",
                                }}
                            >
                                Skip for Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {success && <div className="success-toast">{success}</div>}
        </>
    );
}
