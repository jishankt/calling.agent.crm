import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { mergeMetadata, isMatchingSection, matchesFieldname, toSnake, toCamel } from "../../utils/metaEngine";
import { mergeLayout, sanitizeLeadSavedLayout } from "../../utils/mergeLayout";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CreateUserModal from "../user/CreateUserModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";
import NewSourcePage from "../subModals/NewSourcePage";
import CountryCreateForm from "../country/CountryCreateForm";
import IndustryModal from "../industry/IndustryModal";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import NewMarketSegmentPage from "../marketSegments/NewMarketSegmentPage";
import StateCreatePage from "../state/StateCreatePage";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CampaignModal from "../campaign/CampaignModal";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { usePermissions } from "../../hooks/usePermissions";
import { useCompanyCurrency, getCurrencySymbol, getCleanCurrencyCode, getCurrencyDecimals, getCurrencyForCountry } from "../../hooks/useCompanyCurrency";
import {
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Building,
  MapPin,
  Phone,
  Mail,
  FileText,
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  HelpCircle,
  Info,
  User,
  Globe,
  Tag,
  DollarSign,
  Layers,
  Shield,
  Hash,
  ExternalLink,
  Save,
  Clock,
  Briefcase,
  Settings
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   PREMIUM ENTERPRISE DESIGN TOKENS (KyleCRM SaaS Standard)
───────────────────────────────────────────────────────────── */
const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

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
    --clp-input-bg: #182330;
    --clp-input-border: #263445;
    --clp-input-hover: #3E4F63;
    --clp-input-focus-ring: rgba(0, 168, 120, 0.25);
    --clp-text-primary: #F1F5F9;
    --clp-text-secondary: #94A3B8;
    --clp-text-muted: #64748B;
    --clp-primary: #00A878;
    --clp-primary-hover: #087F5B;
    --clp-primary-tint: rgba(0, 168, 120, 0.14);
    --clp-primary-tint-hover: rgba(0, 168, 120, 0.22);
    --clp-primary-glow: rgba(0, 168, 120, 0.35);
    --clp-accent-blue: #60A5FA;
    --clp-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    --clp-card-elevated-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    --clp-stepper-bg: #111A24;
    --clp-stepper-border: #263445;
    --clp-stepper-item-bg: #151F2B;
    --clp-stepper-item-active-bg: rgba(0, 168, 120, 0.15);
    --clp-stepper-item-complete-bg: rgba(0, 168, 120, 0.10);
    --clp-btn-ghost-bg: #182330;
    --clp-btn-ghost-text: #CBD5E1;
    --clp-btn-ghost-hover: #223042;
  }

  /* ── STICKY PAGE TOP HEADER ── */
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
    .clp-header {
      padding: 0 20px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header {
      padding: 0 16px;
      gap: 12px;
    }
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
    .clp-header {
      padding: 8px 12px;
      gap: 8px;
    }
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  @media (max-width: 767px) {
    .clp-header-left {
      gap: 10px;
      width: 100%;
      justify-content: space-between;
    }
  }

  @media (max-width: 429px) {
    .clp-header-left {
      gap: 8px;
    }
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
    .clp-title-row {
      gap: 6px;
    }
    .clp-status-pill {
      font-size: 10px;
      padding: 1px 7px;
    }
  }

  .clp-title {
    font-family: var(--clp-font-family, 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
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
    border-radius: 9999px;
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
    .clp-header-actions {
      width: 100%;
      justify-content: flex-end;
      gap: 8px;
    }
  }

  @media (max-width: 429px) {
    .clp-header-actions {
      justify-content: space-between;
      gap: 8px;
    }
    .clp-header-actions .clp-btn-ghost {
      flex: 1 1 auto;
    }
    .clp-header-actions .primary-btn-3d {
      flex: 1 1 auto;
      text-align: center;
    }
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
    .clp-btn {
      min-height: 40px;
      height: 40px;
    }
    .clp-save-btn-compact .button-inner {
      height: 40px !important;
    }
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
  .clp-btn-primary:active:not(:disabled) {
    transform: translateY(0);
  }
  .clp-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  /* 3D Primary Button (Same as Add Lead button) */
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
    background: linear-gradient(
      -135deg,
      rgba(5, 5, 5, 0.5),
      transparent 20%,
      transparent 100%
    );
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
    box-shadow:
      0 0 0 0 rgba(5, 5, 5, 1),
      0 0 0 0 rgba(5, 5, 5, 0.5),
      0 0 0 0 rgba(5, 5, 5, 0.25);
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
    background-image: linear-gradient(
      135deg,
      #1e293b,
      #0f172a
    );
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition:
      box-shadow 300ms ease,
      clip-path 250ms ease,
      background-image 250ms ease,
      transform 250ms ease;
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
    clip-path: inset(
      clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em
    );
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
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

  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }

  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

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
    box-shadow:
      0 0 0 0 rgba(30, 58, 138, 0.6),
      0 0 0 0 rgba(30, 58, 138, 0.4),
      0 0 0 0 rgba(37, 99, 235, 0.25) !important;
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
    padding: 10px 18px 24px;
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
    gap: 8px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-main-content-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 16px;
    align-items: flex-start;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  @media (max-width: 1023px) {
    .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-sizing: border-box;
  }

  /* ── LIVE SUMMARY SIDEBAR STYLES ── */
  .clp-live-summary-sidebar {
    position: sticky;
    top: 16px;
    margin-top: 48px;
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

  .clp-summary-sparkle-icon {
    color: #2563eb;
  }
  [data-theme="dark"] .clp-summary-sparkle-icon,
  html[data-theme="dark"] .clp-summary-sparkle-icon {
    color: #00A878;
  }

  .clp-summary-doctype-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 9999px;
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

  /* Summary quick action buttons */
  .clp-summary-actions-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-subtle);
    flex-shrink: 0;
  }

  .clp-summary-action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 7px 4px;
    border-radius: 9px;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    cursor: pointer;
    transition: all 0.15s ease;
    text-decoration: none;
    color: var(--clp-text-secondary);
  }
  .clp-summary-action-btn:hover:not(:disabled) {
    border-color: #93c5fd;
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  }
  .clp-summary-action-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  [data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled),
  html[data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled) {
    border-color: #00A878;
  }

  .clp-summary-action-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease;
  }
  .clp-summary-action-icon.call { color: #10b981; }
  .clp-summary-action-icon.email { color: #3b82f6; }
  .clp-summary-action-icon.edit { color: #8b5cf6; }
  .clp-summary-action-icon.delete { color: #ef4444; }

  .clp-summary-action-label {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
  }

  /* Summary accordion sections - internal scroll ONLY */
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
    scrollbar-width: thin;
    scrollbar-color: rgba(148, 163, 184, 0.5) transparent;
  }

  .clp-summary-accordion-list::-webkit-scrollbar {
    width: 5px;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-track {
    background: transparent;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-thumb {
    background-color: rgba(148, 163, 184, 0.4);
    border-radius: 4px;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-thumb:hover {
    background-color: rgba(148, 163, 184, 0.7);
  }
  [data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-thumb,
  html[data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-thumb {
    background-color: rgba(255, 255, 255, 0.15);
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
  .clp-summary-section-header:hover {
    background: var(--clp-card-hover);
  }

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
  .clp-summary-count-badge.has-filled {
    background: #dbeafe;
    color: #1d4ed8;
  }
  [data-theme="dark"] .clp-summary-count-badge,
  html[data-theme="dark"] .clp-summary-count-badge {
    background: #1e293b;
    color: #94a3b8;
  }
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
    color: #475569;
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

  .clp-summary-add-field-btn {
    margin-top: 4px;
    width: 100%;
    padding: 5px 8px;
    border-radius: 7px;
    background: transparent;
    border: 1px dashed var(--clp-border);
    color: var(--clp-text-secondary);
    font-size: 11px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .clp-summary-add-field-btn:hover {
    border-color: #93c5fd;
    color: #2563eb;
    background: #eff6ff;
  }
  [data-theme="dark"] .clp-summary-add-field-btn:hover,
  html[data-theme="dark"] .clp-summary-add-field-btn:hover {
    border-color: #00A878;
    color: #34d399;
    background: rgba(0, 168, 120, 0.1);
  }

  /* ── RESPONSIVE HORIZONTAL STEPPER (Reference 2 & 3 style - Full Width Expand) ── */
  .clp-stepper-bar {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    background: transparent;
    padding: 0 0 4px;
    margin-bottom: 4px;
    display: flex;
    align-items: stretch;
    justify-content: flex-start;
    gap: 8px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    flex-wrap: nowrap;
  }

  .clp-stepper-bar::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-stepper-bar {
      gap: 6px;
    }
    .clp-step-item {
      padding: 6px 8px;
    }
  }

  @media (max-width: 1279px) {
    .clp-stepper-bar {
      gap: 6px;
      padding-bottom: 4px;
    }
    .clp-step-item {
      flex: 1 1 0;
      min-width: 90px;
    }
  }

  @media (max-width: 767px) {
    .clp-stepper-bar {
      gap: 6px;
      padding-bottom: 4px;
    }
    .clp-step-item {
      flex: 0 0 auto;
      min-width: 120px;
      padding: 6px 10px;
      min-height: 34px;
    }
  }

  @media (max-width: 429px) {
    .clp-step-item {
      min-width: 110px;
      padding: 6px 8px;
      min-height: 34px;
    }
  }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 7px 10px;
    border-radius: 8px;
    background: #FFFFFF;
    border: 1px solid var(--clp-border);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    z-index: 1;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    min-height: 34px;
    height: 34px;
    flex-shrink: 0;
  }

  [data-theme="dark"] .clp-step-item,
  html[data-theme="dark"] .clp-step-item {
    background: var(--clp-card-bg);
  }

  .clp-step-item:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  }

  /* Active step: soft highlighted background and border */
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

  /* Completed step: clean white or soft tint with blue/primary circle check */
  .clp-step-item.completed {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .clp-step-item.completed.active {
    background: #eff6ff;
    border-color: #93c5fd;
  }
  [data-theme="dark"] .clp-step-item.completed,
  html[data-theme="dark"] .clp-step-item.completed {
    background: var(--clp-card-bg);
    border-color: #263445;
  }
  [data-theme="dark"] .clp-step-item.completed.active,
  html[data-theme="dark"] .clp-step-item.completed.active {
    background: linear-gradient(rgba(0, 168, 120, 0.14), rgba(0, 168, 120, 0.14)), var(--clp-card-bg);
    border-color: #00A878;
  }

  /* Circular Badge */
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
  html[data-theme="dark"] .clp-step-badge {
    background: #1e293b;
    color: #94a3b8;
  }

  /* Active badge without complete */
  .clp-step-item.active .clp-step-badge {
    background: #2563eb;
    color: #FFFFFF;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878;
    color: #FFFFFF;
  }

  /* Completed badge: solid blue circular check in light mode, emerald green in dark mode */
  .clp-step-item.completed .clp-step-badge {
    background: #2563eb;
    color: #FFFFFF;
  }
  [data-theme="dark"] .clp-step-item.completed .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.completed .clp-step-badge {
    background: #00A878;
    color: #FFFFFF;
  }

  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .clp-step-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-step-item.active .clp-step-title {
    color: #1d4ed8;
    font-weight: 700;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-title,
  html[data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34d399;
  }

  .clp-step-desc {
    display: none;
  }

  /* ── SECTION CARD CONTAINER ── */
  .clp-section-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    transition: all 0.2s ease;
    overflow: visible;
  }

  .clp-section-card.is-collapsed {
    overflow: hidden;
    border-radius: 10px;
  }

  .clp-section-card:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-section-header {
    padding: 10px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    border-radius: 9px 9px 0 0;
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-section-header {
      padding: 9px 14px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-section-header {
      padding: 9px 14px;
    }
  }

  @media (max-width: 767px) {
    .clp-section-header {
      padding: 8px 12px;
    }
  }

  @media (max-width: 429px) {
    .clp-section-header {
      padding: 7px 10px;
    }
    .clp-section-title {
      font-size: 12px;
    }
    .clp-section-desc {
      font-size: 10.5px;
    }
  }

  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
    border-radius: 9px !important;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .clp-section-number-badge {
    width: 22px;
    height: 22px;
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
    border: 1px solid rgba(0, 168, 120, 0.25);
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
    width: 24px;
    height: 24px;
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
    padding: 12px 18px 18px;
    box-sizing: border-box;
    width: 100%;
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-section-body {
      padding: 12px 16px 16px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-section-body {
      padding: 10px 14px 14px;
    }
  }

  @media (max-width: 767px) {
    .clp-section-body {
      padding: 10px 12px 12px;
    }
  }
    }
  }

  @media (max-width: 429px) {
    .clp-section-body {
      padding: 12px;
    }
  }

  /* ── SECTION FOOTER & WIZARD NAVIGATION ── */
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
    .clp-section-footer {
      flex-wrap: wrap;
      gap: 10px;
    }
    .clp-section-footer .clp-btn {
      flex: 1 1 120px;
      min-height: 44px;
      font-size: 13px;
    }
  }

  /* ── RESPONSIVE 3-COLUMN FIELD GRID ── */
  .clp-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 18px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  @media (max-width: 1279px) {
    .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 16px;
    }
  }

  @media (max-width: 767px) {
    .clp-grid-3 {
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }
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

  .clp-form-group.col-span-2 {
    grid-column: span 2;
  }

  .clp-form-group.col-span-3 {
    grid-column: span 3;
  }

  @media (max-width: 1279px) {
    .clp-form-group.col-span-3 {
      grid-column: span 2;
    }
  }

  @media (max-width: 767px) {
    .clp-form-group.col-span-2,
    .clp-form-group.col-span-3 {
      grid-column: span 1;
    }
  }

  .clp-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0;
  }

  .clp-required-star {
    color: #EF4444;
    font-weight: 700;
    margin-left: 2px;
  }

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

  .clp-input:hover,
  .clp-select:hover,
  .searchable-input:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-input:focus,
  .clp-select:focus,
  .searchable-input:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
  }

  .clp-input::placeholder,
  .searchable-input::placeholder {
    color: var(--clp-text-muted);
  }

  .clp-input[disabled],
  .clp-select[disabled],
  .searchable-input[disabled] {
    opacity: 0.65;
    cursor: not-allowed;
    background: var(--clp-card-subtle);
  }

  /* ── PREFIX / SUFFIX INPUT WRAPPER ── */
  .clp-input-prefix-wrapper {
    display: flex;
    align-items: center;
    position: relative;
    width: 100%;
  }

  .clp-input-prefix {
    position: absolute;
    left: 10px;
    color: var(--clp-text-muted);
    font-size: 12.5px;
    font-weight: 600;
    pointer-events: none;
    display: flex;
    align-items: center;
  }

  .clp-input-with-prefix {
    padding-left: 30px !important;
  }

  .clp-input-suffix {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--clp-text-muted);
    font-size: 12.5px;
    pointer-events: none;
    display: flex;
    align-items: center;
  }

  .clp-input-with-suffix {
    padding-right: 32px !important;
  }

  /* ── DEDICATED CURRENCY INPUT WRAPPER (NO-OVERLAP FLEX DESIGN) ── */
  .clp-currency-field-wrap {
    display: flex;
    align-items: center;
    width: 100%;
    height: 38px;
    background: var(--clp-input-bg, #ffffff);
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: var(--clp-radius, 8px);
    transition: all 0.2s ease;
    overflow: hidden;
  }
  .clp-currency-field-wrap:focus-within {
    border-color: var(--clp-primary, #4361ee) !important;
    box-shadow: 0 0 0 3px rgba(67, 97, 238, 0.15) !important;
  }
  .clp-currency-field-prefix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 12px;
    height: 100%;
    color: var(--clp-text-muted, #64748b);
    font-size: 13.5px;
    font-weight: 600;
    white-space: nowrap;
    background: var(--clp-card-subtle, #f8fafc);
    border-right: 1px solid var(--clp-border, #cbd5e1);
    flex-shrink: 0;
    user-select: none;
  }
  .clp-currency-field-input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: none !important;
    outline: none !important;
    background: transparent !important;
    box-shadow: none !important;
    padding: 0 12px !important;
    font-size: 13.5px;
    color: var(--clp-text-primary, #1e293b);
  }
  .clp-currency-field-input::placeholder {
    color: var(--clp-text-muted, #94a3b8);
  }

  [data-theme="dark"] .clp-currency-field-wrap,
  html[data-theme="dark"] .clp-currency-field-wrap {
    background: var(--clp-card-bg, #1e293b);
    border-color: var(--clp-border, #334155);
  }
  [data-theme="dark"] .clp-currency-field-prefix,
  html[data-theme="dark"] .clp-currency-field-prefix {
    background: rgba(255, 255, 255, 0.04);
    border-right-color: var(--clp-border, #334155);
    color: var(--clp-text-secondary, #cbd5e1);
  }
  [data-theme="dark"] .clp-currency-field-input,
  html[data-theme="dark"] .clp-currency-field-input {
    color: var(--clp-text-primary, #f1f5f9);
  }

  /* ── DEDICATED TOGGLE SWITCHES (MATCHING STOCK SETTINGS) ── */
  .lead-switch-control-wrap {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    user-select: none;
    flex-shrink: 0;
  }
  .lead-switch-state-label {
    font-size: 11px;
    font-weight: 500;
    color: #94a3b8;
    transition: color 0.2s ease, font-weight 0.2s ease;
    cursor: pointer;
    letter-spacing: -0.2px;
  }
  .lead-switch-state-label.is-active {
    color: #1e293b;
    font-weight: 600;
  }
  .lead-switch-btn {
    position: relative;
    display: inline-block;
    cursor: pointer;
    margin: 0;
    padding: 0;
    line-height: 0;
  }
  .lead-switch-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .lead-switch-track {
    display: block;
    width: 38px;
    height: 20px;
    background: #e2e8f0;
    border: 1.2px solid #cbd5e1;
    border-radius: 6px;
    position: relative;
    cursor: pointer;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
    box-sizing: border-box;
  }
  .lead-switch-input:checked + .lead-switch-track {
    background: #16a34a;
    border-color: #15803d;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
  }
  .lead-switch-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    transition: opacity 0.18s ease, transform 0.18s ease;
  }
  .lead-switch-icon-check {
    left: 4.5px;
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .lead-switch-icon-cross {
    right: 4.5px;
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-check {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-cross {
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .lead-switch-thumb {
    position: absolute;
    top: 1px;
    left: 1.5px;
    width: 16px;
    height: 16px;
    background: #ffffff;
    border-radius: 4.5px;
    box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 0.5px 1px rgba(0,0,0,0.08);
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-thumb {
    transform: translateX(17.5px);
  }
  .lead-switch-grip {
    display: flex;
    align-items: center;
    gap: 1.5px;
    pointer-events: none;
  }
  .lead-switch-grip span {
    display: block;
    width: 1.2px;
    height: 7.5px;
    background: #cbd5e1;
    border-radius: 1px;
    transition: background 0.2s ease;
  }

  /* Dark mode overrides for dedicated switches */
  html[data-theme="dark"] .lead-switch-state-label, [data-theme="dark"] .lead-switch-state-label { color: #64748B; }
  html[data-theme="dark"] .lead-switch-state-label.is-active, [data-theme="dark"] .lead-switch-state-label.is-active { color: #F1F5F9; }
  html[data-theme="dark"] .lead-switch-track, [data-theme="dark"] .lead-switch-track { background: #1E293B; border-color: #334155; box-shadow: inset 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .lead-switch-input:checked + .lead-switch-track, [data-theme="dark"] .lead-switch-input:checked + .lead-switch-track { background: #16a34a; border-color: #22c55e; box-shadow: 0 0 8px rgba(34, 197, 94, 0.4); }
  html[data-theme="dark"] .lead-switch-thumb, [data-theme="dark"] .lead-switch-thumb { background: #F8FAFC; box-shadow: 0 1px 3px rgba(0,0,0,0.5); }
  html[data-theme="dark"] .lead-switch-grip span, [data-theme="dark"] .lead-switch-grip span { background: #94A3B8; }
  html[data-theme="dark"] .lead-switch-icon-cross svg, [data-theme="dark"] .lead-switch-icon-cross svg { stroke: #94A3B8; }

  /* ── ADDITIONAL INFORMATION: INPUTS ON TOP, TOGGLES ON BOTTOM ── */
  .clp-additional-inputs-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    width: 100%;
  }
  .clp-additional-toggles-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    width: 100%;
  }

  /* ── ADDITIONAL INFORMATION: SPLIT LAYOUT (CAMPAIGN/COMPANY ON LEFT, TOGGLES ON RIGHT) ── */
  .clp-additional-split-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    width: 100%;
    align-items: stretch;
  }
  .clp-additional-left-fields {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .clp-additional-right-toggles {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 9px;
  }
  .clp-toggle-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    transition: all 0.2s ease;
    box-sizing: border-box;
    min-height: 46px;
  }
  .clp-toggle-box:hover {
    background: #f1f5f9;
    border-color: #cbd5e1;
  }
  .clp-toggle-box .clp-form-group {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: space-between !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  .clp-toggle-box .clp-form-group .clp-label {
    margin: 0 !important;
    padding: 0 !important;
    font-size: 13px !important;
    font-weight: 500 !important;
    color: #1e293b !important;
    cursor: default;
    user-select: none;
    line-height: 1.2;
  }
  .clp-toggle-box .lead-switch-control-wrap {
    margin-top: 0 !important;
  }

  @media (max-width: 900px) {
    .clp-additional-toggles-grid {
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }
  }

  @media (max-width: 820px) {
    .clp-additional-split-layout {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .clp-additional-right-toggles {
      justify-content: flex-start;
      gap: 10px;
    }
  }

  @media (max-width: 640px) {
    .clp-additional-inputs-grid {
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .clp-additional-toggles-grid {
      grid-template-columns: 1fr;
      gap: 10px;
    }
  }

  /* Dark Theme Overrides for clp-toggle-box */
  html[data-theme="dark"] .clp-toggle-box,
  [data-theme="dark"] .clp-toggle-box {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .clp-toggle-box:hover,
  [data-theme="dark"] .clp-toggle-box:hover {
    background: #182330;
    border-color: #334155;
  }
  html[data-theme="dark"] .clp-toggle-box .clp-form-group .clp-label,
  [data-theme="dark"] .clp-toggle-box .clp-form-group .clp-label {
    color: #E2E8F0 !important;
  }

  /* ── CUSTOM FIELDS BUILDER CARD ── */
  .clp-custom-fields-empty {
    border: 2px dashed var(--clp-border);
    border-radius: 10px;
    padding: 28px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: var(--clp-card-subtle);
    text-align: center;
  }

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
    .clp-review-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }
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
  .clp-review-edit-btn:hover {
    background: var(--clp-primary-tint);
  }

  .clp-review-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
  }

  .clp-review-label {
    color: #475569;
    font-weight: 500;
  }

  .clp-review-value {
    color: var(--clp-text-primary);
    font-weight: 600;
    max-width: 60%;
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── DROPDOWNS & AUTOCOMPLETE ── */
  .searchable-wrapper {
    position: relative;
    width: 100%;
    z-index: 20;
  }
  .searchable-wrapper:focus-within {
    z-index: 100;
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
  .dropdown-item:last-child {
    border-bottom: none;
  }
  .dropdown-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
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
    z-index: 100;
    box-shadow: var(--clp-card-elevated-shadow);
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

  /* DatePicker Full Width & Elevated Popper */
  .react-datepicker-wrapper,
  .react-datepicker__input-container {
    display: block;
    width: 100%;
  }

  .react-datepicker-popper {
    z-index: 99999 !important;
  }

  .react-datepicker {
    font-family: inherit !important;
    background-color: var(--clp-header-bg) !important;
    border: 1px solid var(--clp-border) !important;
    border-radius: 12px !important;
    box-shadow: 0 16px 36px -4px rgba(0, 0, 0, 0.2), 0 8px 16px -6px rgba(0, 0, 0, 0.1) !important;
    overflow: hidden !important;
  }

  .react-datepicker__header {
    background-color: var(--clp-card-subtle) !important;
    border-bottom: 1px solid var(--clp-border) !important;
    padding-top: 10px !important;
  }

  .react-datepicker__current-month,
  .react-datepicker-time__header {
    color: var(--clp-text-primary) !important;
    font-weight: 700 !important;
    font-size: 13.5px !important;
  }

  .react-datepicker__day-name {
    color: var(--clp-text-muted) !important;
    font-weight: 600 !important;
    font-size: 11px !important;
    width: 32px !important;
    line-height: 32px !important;
    margin: 2px !important;
  }

  .react-datepicker__day {
    color: var(--clp-text-primary) !important;
    font-size: 12.5px !important;
    width: 32px !important;
    line-height: 32px !important;
    margin: 2px !important;
    border-radius: 8px !important;
    transition: all 0.15s ease !important;
  }

  .react-datepicker__day:hover {
    background-color: var(--clp-primary-tint) !important;
    color: var(--clp-primary) !important;
  }

  .react-datepicker__day--selected,
  .react-datepicker__day--keyboard-selected {
    background-color: var(--clp-primary) !important;
    color: #FFFFFF !important;
    font-weight: 700 !important;
  }

  .react-datepicker__day--today {
    font-weight: 700 !important;
    border: 1px solid var(--clp-primary) !important;
  }

  .react-datepicker__day--outside-month {
    color: var(--clp-text-muted) !important;
    opacity: 0.4 !important;
  }

  .react-datepicker__navigation {
    top: 8px !important;
  }

  .react-datepicker__navigation-icon::before {
    border-color: var(--clp-text-secondary) !important;
  }

  .react-datepicker__triangle {
    display: none !important;
  }

  /* ── SUB-MODALS OVERLAY ── */
  .sub-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .adv-search-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
  }

  .adv-search-modal {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 14px;
    width: 540px;
    max-width: 90vw;
    box-shadow: var(--clp-card-elevated-shadow);
    overflow: hidden;
  }

  @media (max-width: 600px) {
    .adv-search-modal {
      width: calc(100vw - 24px);
      max-width: calc(100vw - 24px);
      margin: 12px;
    }
    .adv-search-body {
      padding: 14px;
    }
    .adv-search-header {
      padding: 12px 16px;
    }
  }

  .adv-search-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--clp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .adv-search-header h4 {
    font-size: 15px;
    font-weight: 700;
    color: var(--clp-text-primary);
    margin: 0;
  }

  .adv-search-close {
    background: none;
    border: none;
    color: var(--clp-text-muted);
    font-size: 20px;
    cursor: pointer;
  }

  .adv-search-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .adv-search-input {
    height: 40px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 8px;
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 13.5px;
    width: 100%;
    outline: none;
  }

  .adv-search-results {
    max-height: 200px;
    overflow-y: auto;
    border: 1px solid var(--clp-border);
    border-radius: 8px;
  }

  .adv-search-result-item {
    padding: 10px 14px;
    font-size: 13px;
    color: var(--clp-text-primary);
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
  }
  .adv-search-result-item:hover {
    background: var(--clp-primary-tint);
    color: var(--clp-primary);
  }
`;

// Initial Form State
const INITIAL_FORM = {
  series: "CRM-LEAD-.YYYY.-",
  jobTitle: "",
  leadOwner: "",
  salutation: "Mr",
  gender: "",
  status: "Lead",
  firstName: "",
  lastName: "",
  middleName: "",
  source: "",
  date: null,
  nextFollowUp: null,
  estimatedValue: "",
  currency: "",
  requestType: "",
  leadCategory: "",
  email: "",
  phone: "",
  website: "",
  whatsapp: "",
  whatsappCode: "",
  phoneExt: "",
  phoneExtCode: "",
  primaryContact: "Mobile No",
  organizationName: "",
  annualRevenue: "",
  territory: "",
  noOfEmployees: "1-10",
  industry: "",
  fax: "",
  marketSegment: "",
  city: "",
  stateProvince: "",
  qualificationStatus: "Unqualified",
  qualifiedBy: "",
  qualifiedOn: "",
  campaignName: "",
  printLanguage: "English",
  company: "",
  disabled: false,
  unsubscribed: false,
  blogSubscriber: false,
  country: "",
  countryCode: "",
  mobileNo: "",
  primaryContactCode: "",
  primaryContactNumber: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  postalCode: "",
  addressType: "Office",
};

const INITIAL_LAYOUT = [
  {
    key: "main_info",
    label: "Main Information",
    desc: "Basic lead identity, ownership, and classification",
    icon: <User size={16} />,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Data", is_default: true },
      { fieldname: "jobTitle", label: "Job Title", fieldtype: "Data", is_default: true },
      { fieldname: "leadOwner", label: "Lead Owner", fieldtype: "Link", is_default: true },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Select", is_default: true },
      { fieldname: "firstName", label: "First Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "middleName", label: "Middle Name", fieldtype: "Data", is_default: true },
      { fieldname: "lastName", label: "Last Name", fieldtype: "Data", is_default: true },
      { fieldname: "leadCategory", label: "Lead Category", fieldtype: "Select", is_default: true },
      { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
      { fieldname: "gender", label: "Gender", fieldtype: "Select", is_default: true },
      { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
      { fieldname: "date", label: "Date", fieldtype: "Date", is_default: true },
      { fieldname: "nextFollowUp", label: "Next Follow-Up", fieldtype: "Date", is_default: true },
      { fieldname: "estimatedValue", label: "Estimated Value", fieldtype: "Float", is_default: true },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
      { fieldname: "requestType", label: "Request Type", fieldtype: "Select", is_default: true }
    ]
  },
  {
    key: "organization",
    label: "Organization",
    desc: "Company, revenue, territory, and market classification",
    icon: <Building size={16} />,
    fields: [
      { fieldname: "organizationName", label: "Organization Name", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "annualRevenue", label: "Annual Revenue", fieldtype: "Data", is_default: true },
      { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
      { fieldname: "noOfEmployees", label: "No of Employees", fieldtype: "Select", is_default: true },
      { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
      { fieldname: "marketSegment", label: "Market Segment", fieldtype: "Select", is_default: true }
    ]
  },
  {
    key: "address",
    label: "Address",
    desc: "Physical address, city, state, country, and postal details",
    icon: <MapPin size={16} />,
    fields: [
      { fieldname: "addressLine1", label: "Address Line 1", fieldtype: "Data", is_default: true },
      { fieldname: "addressLine2", label: "Address Line 2", fieldtype: "Data", is_default: true },
      { fieldname: "landmark", label: "Landmark", fieldtype: "Data", is_default: true },
      { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
      { fieldname: "stateProvince", label: "State / Province", fieldtype: "Data", is_default: true },
      { fieldname: "postalCode", label: "Postal Code", fieldtype: "Data", is_default: true },
      { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
      { fieldname: "addressType", label: "Address Type", fieldtype: "Select", is_default: true }
    ]
  },
  {
    key: "contact_info",
    label: "Contact",
    desc: "Email, phone numbers, WhatsApp, and website",
    icon: <Phone size={16} />,
    fields: [
      { fieldname: "email", label: "Email", fieldtype: "Data", is_default: true },
      { fieldname: "mobileNo", label: "Mobile No", fieldtype: "Data", is_default: true, required: true },
      { fieldname: "primaryContactNumber", label: "Primary Contact Number", fieldtype: "Data", is_default: true },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
      { fieldname: "phoneExt", label: "Phone Ext.", fieldtype: "Data", is_default: true },
      { fieldname: "phone", label: "Phone", fieldtype: "Data", is_default: true },
      { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
      { fieldname: "primaryContact", label: "Primary Contact", fieldtype: "Select", is_default: true }
    ]
  },
  {
    key: "additional_info",
    label: "Additional",
    desc: "Marketing campaigns, company linkage, and subscriber toggles.",
    icon: <Sparkles size={16} />,
    fields: [
      { fieldname: "campaignName", label: "Campaign Name", fieldtype: "Select", is_default: true },
      { fieldname: "company", label: "Company", fieldtype: "Data", is_default: true },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", is_default: true },
      { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", is_default: true },
      { fieldname: "blogSubscriber", label: "Blog Subscriber", fieldtype: "Check", is_default: true }
    ]
  }
];

export const LEAD_DEFAULT_SECTIONS = INITIAL_LAYOUT.map(({ icon, ...sec }) => sec);

const DEFAULT_FIELDS_SET = new Set(
  INITIAL_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
);

const isDefaultField = (fieldname) => DEFAULT_FIELDS_SET.has(fieldname);

const STATUS_OPTIONS = [
  "Lead", "Open", "Replied", "Opportunity", "Quotation",
  "Lost Quotation", "Interested", "Converted", "Do Not Contact"
];
const REQUEST_TYPE_OPTIONS = ["Product Enquiry", "Request for Information", "Suggestions", "Other"];
const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
const LEAD_CATEGORY_OPTIONS = ["Individual", "Corporate", "Sales", "Business"];
const TOP_CURRENCIES = [];
const TOP_COUNTRIES = [];
const PRIMARY_CONTACT_OPTIONS = ["Mobile No", "Email", "Phone", "WhatsApp"];

/* ── SUB-COMPONENT: LEAD OWNER DROPDOWN ── */
function LeadOwnerDropdown({ value, onChange, users, onRefreshUsers, usersLoading, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const openCreateUserModal = () => {
    if (disabled) return;
    const newParams = new URLSearchParams(searchParams);
    newParams.set("modal", "new-user");
    setSearchParams(newParams);
  };

  const closeCreateUserModal = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("modal");
    setSearchParams(newParams, { replace: true });
  };

  const isCreateUserModalOpen = searchParams.get("modal") === "new-user";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredUsers = users.filter(user =>
  (user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <>
      <div className="searchable-wrapper" ref={dropdownRef}>
        <input
          type="text"
          className="searchable-input"
          value={value || searchTerm}
          onClick={() => !usersLoading && !disabled && setIsOpen(true)}
          onChange={(e) => {
            if (!disabled) {
              setSearchTerm(e.target.value);
              onChange(e.target.value);
              setIsOpen(true);
            }
          }}
          placeholder={usersLoading ? "Loading owners..." : "Select lead owner..."}
          disabled={usersLoading || disabled}
          readOnly={disabled}
          style={disabled ? { backgroundColor: "#f1f5f9", cursor: "not-allowed", color: "#64748b" } : {}}
        />
        {isOpen && !usersLoading && !disabled && (
          <div className="dropdown-list">
            {filteredUsers.map(user => (
              <div
                key={user.id || user.email}
                className="dropdown-item"
                onClick={() => {
                  onChange(user.email);
                  setSearchTerm("");
                  setIsOpen(false);
                }}
              >
                <div style={{ fontWeight: 600 }}>{user.email}</div>
                <div style={{ fontSize: "11px", color: "var(--clp-text-muted)" }}>
                  {user.first_name} {user.last_name || ""} • {user.role || "User"}
                </div>
              </div>
            ))}
            <div
              className="dropdown-item"
              style={{ color: "var(--clp-primary)", fontWeight: 700 }}
              onClick={() => {
                openCreateUserModal();
                setIsOpen(false);
              }}
            >
              + Create New User
            </div>
          </div>
        )}
      </div>

      {isCreateUserModalOpen && (
        <div className="sub-modal-overlay" onClick={closeCreateUserModal}>
          <div onClick={e => e.stopPropagation()}>
            <CreateUserModal
              isOpen={true}
              onClose={closeCreateUserModal}
              onSubmit={async (newUser) => {
                await onRefreshUsers();
                onChange(newUser.email);
                closeCreateUserModal();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}

/* ── SUB-COMPONENT: COUNTRY CODE SELECTOR ── */
function SearchableCountryCodeDropdown({ options = [], value, onChange, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt =>
    opt && opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: "relative", width: "80px", height: "40px", flexShrink: 0 }}>
      <div
        className="country-code-trigger"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f1f5f9" : undefined,
          color: disabled ? "#64748b" : undefined,
          pointerEvents: disabled ? "none" : "auto"
        }}
      >
        {value || "+91"}
      </div>
      {isOpen && !disabled && (
        <div className="country-code-menu">
          <input
            type="text"
            placeholder="Search code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="country-code-search-input"
          />
          {filteredOptions.length > 0 ? filteredOptions.map(code => (
            <div
              key={code}
              className="country-code-item"
              onClick={() => {
                onChange(code);
                setIsOpen(false);
                setSearchTerm("");
              }}
            >
              {code}
            </div>
          )) : (
            <div style={{ padding: "8px", fontSize: "11px", color: "var(--clp-text-muted)" }}>No match</div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── SUB-COMPONENT: SEARCHABLE SELECT DROPDOWN ── */
function SearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  loading = false,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const [dropdownStyle, setDropdownStyle] = useState({});

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        // We also need to check if they clicked inside the portal
        const portalEl = document.getElementById("searchable-portal");
        if (portalEl && portalEl.contains(event.target)) {
          return;
        }
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen || disabled) return;

    const updatePosition = () => {
      if (!dropdownRef.current) return;
      const rect = dropdownRef.current.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setIsOpen(false);
        return;
      }
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const spaceAbove = rect.top - 8;
      const openUpward = spaceBelow < 180 && spaceAbove > spaceBelow;
      const maxHeight = Math.min(250, Math.max(120, openUpward ? spaceAbove : spaceBelow));

      setDropdownStyle({
        position: "fixed",
        ...(openUpward
          ? { bottom: window.innerHeight - rect.top + 4, top: "auto" }
          : { top: rect.bottom + 4, bottom: "auto" }),
        left: rect.left,
        width: rect.width,
        zIndex: 999999,
        background: "var(--clp-header-bg, #FFFFFF)",
        border: "1px solid var(--clp-border, #E2E8F0)",
        borderRadius: "7px",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
        maxHeight: `${maxHeight}px`,
        overflowY: "auto",
        padding: "4px 0"
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, disabled]);

  const filteredOptions = (options || []).filter(opt => {
    if (!opt) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  const displayValue = searchTerm !== "" ? searchTerm : (value || "");

  return (
    <div className="searchable-wrapper" ref={dropdownRef}>
      <input
        type="text"
        className="searchable-input"
        value={displayValue}
        onClick={() => {
          if (!loading && !disabled) {
            setSearchTerm("");
            setIsOpen(true);
          }
        }}
        onChange={(e) => {
          if (!disabled) {
            setSearchTerm(e.target.value);
            onChange(e.target.value);
            setIsOpen(true);
          }
        }}
        placeholder={loading ? `Loading ${entityName}...` : placeholder}
        disabled={loading || disabled}
        readOnly={disabled}
        style={disabled ? { backgroundColor: "#f1f5f9", cursor: "not-allowed", color: "#64748b" } : {}}
      />
      {isOpen && !loading && !disabled && createPortal(
        <div id="searchable-portal" className="dropdown-list" style={dropdownStyle}>
          {filteredOptions.length > 0 ? (
            filteredOptions.map(opt => (
              <div
                key={opt}
                className="dropdown-item"
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  fontSize: "12.5px",
                  fontWeight: 500,
                  color: "var(--clp-text-primary, #1E293B)",
                  borderBottom: "1px solid var(--clp-border-subtle, #F1F5F9)"
                }}
                onClick={() => {
                  onChange(opt);
                  setIsOpen(false);
                  setSearchTerm("");
                }}
              >
                {opt}
              </div>
            ))
          ) : (
            <div className="dropdown-item" style={{ padding: "8px 12px", color: "var(--clp-text-muted, #64748B)", fontStyle: "italic", fontSize: "12.5px" }}>
              No results found
            </div>
          )}
          {onCreateNew && (
            <div
              className="dropdown-item"
              style={{ padding: "8px 12px", color: "var(--clp-primary, #00A878)", fontWeight: 700, cursor: "pointer", fontSize: "12.5px" }}
              onClick={() => {
                onCreateNew();
                setIsOpen(false);
              }}
            >
              + Create New {entityName}
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

function LeadSwitch({
  checked = false,
  onChange,
  activeText = "Active",
  inactiveText = "Inactive",
  disabled = false,
  name
}) {
  const isChecked = Boolean(checked);
  return (
    <div className="lead-switch-control-wrap" style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      <span
        className={`lead-switch-state-label ${isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && !isChecked && onChange?.(true)}
      >
        {activeText}
      </span>
      <label className="lead-switch-btn" title={isChecked ? activeText : inactiveText}>
        <input
          type="checkbox"
          className="lead-switch-input"
          name={name}
          checked={isChecked}
          onChange={e => onChange?.(e.target.checked)}
          disabled={disabled}
        />
        <span className="lead-switch-track">
          <span className="lead-switch-icon lead-switch-icon-check" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
          <span className="lead-switch-icon lead-switch-icon-cross" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </span>
          <span className="lead-switch-thumb">
            <span className="lead-switch-grip">
              <span />
              <span />
              <span />
            </span>
          </span>
        </span>
      </label>
      <span
        className={`lead-switch-state-label ${!isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && isChecked && onChange?.(false)}
      >
        {inactiveText}
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT: CreateLeadPage
───────────────────────────────────────────────────────────── */
export default function CreateLeadPage({ onSubmit, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { initialData, isEditing: isEditingState } = location.state || {};
  const isEditing = isEditingState || !!initialData?.id;
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSubModal = searchParams.get("modal");

  const companyCurrency = useCompanyCurrency();
  const [activeStep, setActiveStep] = useState("main_info");
  const [collapsedSections, setCollapsedSections] = useState({});

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem("leadModalFormData");
    if (saved && sessionStorage.getItem("navigatingFromLeadModal") === "true") {
      try {
        sessionStorage.removeItem("navigatingFromLeadModal");
        return JSON.parse(saved);
      } catch (e) { }
    }
    const baseForm = initialData || INITIAL_FORM;
    let companyName = baseForm.company || localStorage.getItem("setup_company_name") || "";
    let currentUserEmail = baseForm.leadOwner || "";
    if (!currentUserEmail) {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        if (token) {
          const payload = JSON.parse(atob(token.split('.')[1]));
          currentUserEmail = payload.sub;
        }
      } catch (e) {
        console.error("Error decoding token:", e);
      }
    }

    const today = new Date().toISOString().split('T')[0];
    const initialCurr = baseForm.currency || localStorage.getItem("company_currency") || "INR";
    return {
      ...baseForm,
      currency: initialCurr,
      company: companyName,
      leadOwner: currentUserEmail,
      date: (initialData && initialData.id) ? baseForm.date : today,
    };
  });

  const userManuallySetCurrencyRef = useRef(false);

  useEffect(() => {
    if (companyCurrency && !initialData?.currency && !userManuallySetCurrencyRef.current) {
      setFormData(prev => {
        if (prev.currency !== companyCurrency) {
          return { ...prev, currency: companyCurrency };
        }
        return prev;
      });
    }
  }, [companyCurrency, initialData]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const DEFAULT_STATES = [];

  const [genderOptions, setGenderOptions] = useState([]);
  const [salutationOptions, setSalutationOptions] = useState([]);
  const [sourceOptions, setSourceOptions] = useState([]);
  const [industryOptions, setIndustryOptions] = useState([]);
  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [campaignOptions, setCampaignOptions] = useState([]);
  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const { permissions } = usePermissions();

  // Masters State
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [seriesLoading, setSeriesLoading] = useState(false);
  const [countryOptions, setCountryOptions] = useState(TOP_COUNTRIES);
  const [countriesRawData, setCountriesRawData] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);

  const [currencyOptions, setCurrencyOptions] = useState(() => {
    const defaultCurr = localStorage.getItem("company_currency");
    return Array.from(new Set([defaultCurr, ...TOP_CURRENCIES].filter(Boolean)));
  });

  useEffect(() => {
    if (companyCurrency) {
      setCurrencyOptions(prev => Array.from(new Set([companyCurrency, ...prev].filter(Boolean))));
    }
  }, [companyCurrency]);

  const [countryCodes, setCountryCodes] = useState(["+91", "+1", "+44", "+971", "+61", "+65", "+49"]);

  // Central Global DocType Customisation Hook
  const leadCustom = useDocTypeCustomization("Lead");
  const {
    getFieldProperty,
    isFieldHidden,
    isFieldRequired,
    isFieldReadOnly,
    getFieldOrder,
    getGlobalFieldOrder,
    getFieldValue,
    setFieldValue,
    prepareCustomFieldsForSave,
    getSectionCustomFields,
    getCustomSections,
    customFields,
    savedLayout,
    customFieldValues,
    setCustomFieldValues,
    validateForm
  } = leadCustom;
  const [propertySetters, setPropertySetters] = useState([]);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById("create-lead-comprehensive-form") || document.querySelector(".clp-form-column") || document.querySelector(".clp-container");
    if (formEl) {
      setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
    }
    setShowCustomizeModal(true);
  };

  const renderCustomFieldsForSection = (secKeyOrLabel, excludeFields = []) => {
    let fields = [];
    if (leadCustom && typeof leadCustom.getSectionCustomFields === 'function') {
      fields = leadCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && customFields && customFields.length > 0) {
      fields = customFields.filter(f => {
        return isMatchingSection({ key: secKeyOrLabel, label: secKeyOrLabel }, f.section);
      });
    }
    const excluded = new Set(
      (excludeFields || [])
        .filter(Boolean)
        .flatMap(f => {
          const fn = typeof f === 'string' ? f : f.fieldname;
          return fn ? [String(fn).toLowerCase(), toSnake(fn)] : [];
        })
    );
    fields = (fields || []).filter(cf => {
      if (!cf || !cf.fieldname) return false;
      const fn = String(cf.fieldname).toLowerCase();
      return !excluded.has(fn) && !excluded.has(toSnake(cf.fieldname)) && !isFieldHidden(cf.fieldname);
    });
    if (fields.length === 0) return null;
    return fields.map((cf, idx) => {
      const order = leadCustom && typeof leadCustom.getFieldOrder === 'function'
        ? leadCustom.getFieldOrder(cf.fieldname, cf.order || cf.section_order || (100 + idx))
        : (cf.order || cf.section_order || (100 + idx));
      return (
        <DynamicCustomField
          key={cf.fieldname}
          field={{ ...cf, order }}
          value={getFieldValue(cf.fieldname)}
          onChange={(val) => setFieldValue(cf.fieldname, val)}
          disabled={isFieldReadOnly(cf.fieldname)}
        />
      );
    });
  };

  const openSubModal = (modalName) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("modal", modalName);
    setSearchParams(newParams);
  };

  const closeSubModal = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("modal");
    setSearchParams(newParams, { replace: true });
  };

  const handleChange = (field, value) => {
    if (field === "currency") {
      userManuallySetCurrencyRef.current = true;
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleSectionCollapse = (key) => {
    setCollapsedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollToSection = (key) => {
    setActiveStep(key);
    const workspace = document.querySelector(".clp-workspace");
    if (workspace) {
      workspace.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Fetch Masters
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.users) {
          setUsers(data.users);
          if (!formData.leadOwner && data.users.length > 0 && permissions?.email) {
            setFormData(prev => ({ ...prev, leadOwner: permissions.email }));
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchSeriesOptions = async () => {
    setSeriesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/naming-series-setup/Lead?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.series_list) {
          const list = data.series_list.split("\n").map(s => s.trim()).filter(Boolean);
          if (!list.includes("CRM-LEAD-.YYYY.-")) list.unshift("CRM-LEAD-.YYYY.-");
          setSeriesOptions(list);
          if (!formData.series || formData.series === "CRM-LEAD-.YYYY.-") {
            setFormData(prev => ({ ...prev, series: list[0] || "" }));
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch series:", err);
    } finally {
      setSeriesLoading(false);
    }
  };

  const fetchCountryOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCountriesRawData(data);
        const names = data.map(c => c.country_name).filter(Boolean);
        setCountryOptions(names);
        const codes = Array.from(new Set(data.map(c => c.phone_code).filter(Boolean)));
        if (codes.length > 0) setCountryCodes(codes);
      }
    } catch (err) {
      console.error("Failed to fetch countries:", err);
    }
  };

  const fetchStatesForCountry = async (countryName) => {
    if (!countryName) {
      setStateOptions([]);
      return;
    }
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(countryName)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(s => (typeof s === "string" ? s : s.state_name || s.name)).filter(Boolean) : [];
        setStateOptions(list);
      } else {
        setStateOptions([]);
      }
    } catch (err) {
      console.error("Failed to fetch states:", err);
      setStateOptions([]);
    }
  };

  const fetchSourceOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/sources`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(s => (typeof s === "string" ? s : s.source_name || s.name || s.source)).filter(Boolean) : [];
        if (list.length > 0) setSourceOptions(list);
      }
    } catch (err) {
      console.error("Failed to fetch sources:", err);
    }
  };

  const fetchTerritoryOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/territories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(t => (typeof t === "string" ? t : t.territory_name || t.name || t.territory)).filter(Boolean) : [];
        if (list.length > 0) setTerritoryOptions(list);
      }
    } catch (err) {
      console.error("Failed to fetch territories:", err);
    }
  };

  const fetchIndustryOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/industries`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(i => (typeof i === "string" ? i : i.industry_name || i.name || i.industry)).filter(Boolean) : [];
        if (list.length > 0) setIndustryOptions(list);
      }
    } catch (err) {
      console.error("Failed to fetch industries:", err);
    }
  };

  const fetchCampaignOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(c => (typeof c === "string" ? c : c.campaign_name || c.name || c.campaign)).filter(Boolean) : [];
        if (list.length > 0) setCampaignOptions(list);
      }
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
    }
  };

  const fetchSalutationOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/salutations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(s => (typeof s === "string" ? s : s.salutation || s.name || s.salutation_name)).filter(Boolean) : [];
        if (list.length > 0) {
          setSalutationOptions(list);
        }
      }
    } catch (err) {
      console.error("Failed to fetch salutations:", err);
    }
  };

  const fetchGenderOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/genders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(g => (typeof g === "string" ? g : g.name || g.gender || g.gender_name)).filter(Boolean) : [];
        if (list.length > 0) {
          setGenderOptions(list);
        }
      }
    } catch (err) {
      console.error("Failed to fetch genders:", err);
    }
  };

  const fetchMarketSegmentOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/market-segments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data.map(m => (typeof m === "string" ? m : m.market_segment_name || m.name || m.market_segment)).filter(Boolean) : [];
        if (list.length > 0) setMarketSegmentOptions(list);
      }
    } catch (err) {
      console.error("Failed to fetch market segments:", err);
    }
  };

  const fetchCurrencyOptions = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : (data.data || data.currencies || []);
        const names = rawList.map(c => typeof c === "string" ? c : (c.currency_name || c.name || c.currency)).filter(Boolean);
        const combined = Array.from(new Set([...TOP_CURRENCIES, ...names]));
        if (combined.length > 0) setCurrencyOptions(combined);
      }
    } catch (err) {
      console.error("Failed to fetch currencies:", err);
    }
  };

  const fetchCustomFields = async () => {
    if (leadCustom.refresh) leadCustom.refresh();
  };

  const fetchCustomLayout = async () => {
    if (leadCustom.refresh) leadCustom.refresh();
  };

  useEffect(() => {
    fetchUsers();
    fetchSeriesOptions();
    fetchCountryOptions();
    fetchSourceOptions();
    fetchTerritoryOptions();
    fetchIndustryOptions();
    fetchCampaignOptions();
    fetchSalutationOptions();
    fetchGenderOptions();
    fetchMarketSegmentOptions();
    fetchCurrencyOptions();
    fetchCustomFields();
    fetchCustomLayout();
    if (formData.country) {
      fetchStatesForCountry(formData.country);
    }

    const handleLayoutUpdate = (e) => {
      if (!e.detail?.doctype || e.detail.doctype.toLowerCase() === 'lead') {
        fetchCustomFields();
        fetchCustomLayout();
      }
    };
    window.addEventListener("crm:layout_updated", handleLayoutUpdate);
    return () => window.removeEventListener("crm:layout_updated", handleLayoutUpdate);
  }, []);

  useEffect(() => {
    if (formData.country) {
      fetchStatesForCountry(formData.country);
    } else {
      setStateOptions([]);
    }
  }, [formData.country]);

  // Section completion helper (checks mandatory / filled fields)
  const isSectionComplete = (key) => {
    switch (key) {
      case "main_info":
        // Mandatory: firstName
        return Boolean(formData.firstName?.trim());
      case "organization":
        // Mandatory: organizationName
        return Boolean(formData.organizationName?.trim());
      case "address":
      case "address_contacts":
        // Optional section: complete if user filled any address detail
        return Boolean(formData.city?.trim() || formData.addressLine1?.trim() || formData.country?.trim() || formData.stateProvince?.trim() || formData.postalCode?.trim());
      case "contact_info":
        // Mandatory: mobileNo
        return Boolean(formData.mobileNo?.trim());
      case "additional_info":
        // Optional section: complete if any marketing / additional field is filled
        return Boolean(formData.campaignName || formData.company?.trim() || formData.disabled || formData.unsubscribed || formData.blogSubscriber);
      case "custom_fields":
        return customFields.length > 0 && Object.keys(customFieldValues).length > 0;
      case "review_save":
        return Boolean(formData.firstName?.trim() && formData.organizationName?.trim() && formData.mobileNo?.trim());
      default:
        return false;
    }
  };

  // Live Summary Accordion State (single accordion: only one section open at a time)
  const [openSummarySection, setOpenSummarySection] = useState("main_info");

  const toggleSummarySection = (key) => {
    // If clicking the currently open section, close it (or leave it open depending on click, here toggle)
    setOpenSummarySection(prev => (prev === key ? null : key));
  };

  // Calculate count of filled fields in a section for Live Summary badge
  const getSectionFilledCount = (sectionKey) => {
    switch (sectionKey) {
      case "main_info": {
        let cnt = 0;
        if (formData.firstName?.trim()) cnt++;
        if (formData.jobTitle?.trim()) cnt++;
        if (formData.leadOwner) cnt++;
        if (formData.status) cnt++;
        if (formData.source) cnt++;
        return cnt;
      }
      case "organization": {
        let cnt = 0;
        if (formData.organizationName?.trim()) cnt++;
        if (formData.industry) cnt++;
        if (formData.territory) cnt++;
        if (formData.annualRevenue?.trim()) cnt++;
        if (formData.currency) cnt++;
        return cnt;
      }
      case "address":
      case "address_contacts": {
        let cnt = 0;
        if (formData.addressLine1?.trim()) cnt++;
        if (formData.city?.trim()) cnt++;
        if (formData.stateProvince?.trim()) cnt++;
        if (formData.country) cnt++;
        if (formData.postalCode?.trim()) cnt++;
        return cnt;
      }
      case "contact_info": {
        let cnt = 0;
        if (formData.mobileNo?.trim()) cnt++;
        if (formData.email?.trim()) cnt++;
        if (formData.whatsapp?.trim()) cnt++;
        if (formData.website?.trim()) cnt++;
        return cnt;
      }
      case "additional_info": {
        let cnt = 0;
        if (formData.campaignName) cnt++;
        if (formData.company?.trim()) cnt++;
        if (formData.blogSubscriber) cnt++;
        return cnt;
      }
      case "custom_fields": {
        return Object.values(customFieldValues).filter(v => Boolean(v && String(v).trim())).length;
      }
      default:
        return 0;
    }
  };

  // Form Submission
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");

    if (validateForm) {
      const validation = validateForm(formData, customFieldValues);
      if (!validation.valid) {
        const errorMsg =
          validation.error ||
          validation.message ||
          (Array.isArray(validation.errors) && validation.errors.length > 0
            ? `Please fill in required fields: ${validation.errors.join(', ')}`
            : "Please fill in all required fields.");
        setError(errorMsg);
        return;
      }
    }

    // Dynamic validation based on active layout's required flags
    const activeLayout = getActiveLayout();
    for (const sec of activeLayout) {
      if (sec.hidden) continue;
      for (const field of (sec.fields || [])) {
        if (field.hidden) continue;
        if (field.required) {
          const fn = field.fieldname;
          const snk = toSnake(fn);
          const cml = toCamel(fn);

          let val = formData[cml] !== undefined ? formData[cml] : formData[fn];
          if (val === undefined && formData[snk] !== undefined) val = formData[snk];

          // Check in customFieldValues
          if (val === undefined || val === null || val === "") {
            if (customFieldValues[fn] !== undefined) val = customFieldValues[fn];
            else if (customFieldValues[snk] !== undefined) val = customFieldValues[snk];
          }

          const isEmpty = val === undefined || val === null || String(val).trim() === "";
          if (isEmpty) {
            setError(`${field.label || fn} is required in ${sec.label}.`);
            scrollToSection(sec.key);
            return;
          }
        }
      }
    }

    const fnProp = leadCustom.getFieldProperty("first_name", { required: true });
    if (!fnProp.hidden && fnProp.required !== false && !formData.firstName?.trim()) {
      setError("First Name is required in Main Information.");
      scrollToSection("main_info");
      return;
    }
    const orgProp = leadCustom.getFieldProperty("organization_name", { required: true });
    if (!orgProp.hidden && orgProp.required !== false && !formData.organizationName?.trim()) {
      setError("Organization Name is required in Organization section.");
      scrollToSection("organization");
      return;
    }
    const mobProp = leadCustom.getFieldProperty("mobile_no", { required: true });
    if (!mobProp.hidden && mobProp.required !== false && !formData.mobileNo?.trim()) {
      setError("Mobile Number is required in Contact Information.");
      scrollToSection("contact_info");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const payload = {
        series: formData.series,
        salutation: formData.salutation,
        first_name: formData.firstName,
        middle_name: formData.middleName,
        last_name: formData.lastName,
        full_name: [formData.firstName, formData.middleName, formData.lastName].filter(Boolean).join(" "),
        gender: formData.gender,
        status: formData.status,
        job_title: formData.jobTitle,
        lead_owner: formData.leadOwner,
        request_type: formData.requestType,
        source: formData.source,
        lead_category: formData.leadCategory,
        date: formData.date || null,
        next_follow_up: formData.nextFollowUp || null,
        estimated_value: formData.estimatedValue ? parseFloat(formData.estimatedValue) : null,
        email: formData.email || null,
        mobile_no: formData.mobileNo,
        phone: formData.phone,
        phone_ext: formData.phoneExt,
        whatsapp: formData.whatsapp,
        website: formData.website,
        primary_contact: formData.primaryContact,
        country_code: formData.countryCode,
        whatsapp_code: formData.whatsappCode,
        primary_contact_code: formData.primaryContactCode,
        primary_contact_number: formData.primaryContactNumber,
        organization_name: formData.organizationName,
        annual_revenue: formData.annualRevenue ? String(formData.annualRevenue) : null,
        territory: formData.territory,
        no_of_employees: formData.noOfEmployees,
        industry: formData.industry,
        fax: formData.fax,
        market_segment: formData.marketSegment,
        currency: formData.currency,
        city: formData.city,
        state_province: formData.stateProvince,
        country: formData.country,
        address_line_1: formData.addressLine1,
        address_line_2: formData.addressLine2,
        landmark: formData.landmark,
        postal_code: formData.postalCode,
        address_type: formData.addressType,
        qualification_status: formData.qualificationStatus,
        qualified_by: formData.qualifiedBy,
        qualified_on: formData.qualifiedOn || null,
        campaign_name: formData.campaignName,
        print_language: formData.printLanguage,
        company: formData.company,
        disabled: formData.disabled,
        unsubscribed: formData.unsubscribed,
        blog_subscriber: formData.blogSubscriber,
        custom_fields: {
          ...leadCustom.prepareCustomFieldsForSave().custom_fields,
          _form_layout: getActiveLayout()
        },
      };

      const url = isEditing
        ? `${API_BASE_URL}/leads/${initialData.id}`
        : `${API_BASE_URL}/leads`;

      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        const errorMsg = typeof errData.detail === 'object' ? JSON.stringify(errData.detail) : errData.detail;
        throw new Error(errorMsg || "Failed to save lead");
      }

      const saved = await res.json();
      if (onSubmit) {
        onSubmit(saved);
      } else {
        if (location.state?.returnTo) {
          const newLeadName = saved?.first_name || saved?.organization_name || saved?.company || saved?.name || formData.firstName || formData.organizationName;
          navigate(location.state.returnTo, { replace: true, state: { newLead: newLeadName, newLeadId: saved?.id } });
        } else {
          navigate("/leadlist");
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderDefaultField = (fieldname, label, required = false, isReadOnly = false, fieldObj = null) => {
    const matchedCustomMeta = (customFields || []).find(
      cf => cf?.fieldname && (cf.fieldname === fieldname || toSnake(cf.fieldname) === toSnake(fieldname))
    );
    const isCustomField = Boolean(fieldObj?.is_custom || fieldObj?.isCustom || matchedCustomMeta);
    if (isCustomField) {
      const resolvedMeta = { ...(matchedCustomMeta || {}), ...(fieldObj || {}) };
      const fn = resolvedMeta.fieldname || fieldname;
      const prop = leadCustom.getFieldProperty(fn, {
        label: resolvedMeta.label || label,
        required: resolvedMeta.required !== undefined ? resolvedMeta.required : required,
        read_only: resolvedMeta.read_only !== undefined ? resolvedMeta.read_only : isReadOnly
      });
      if (prop.hidden || resolvedMeta.hidden) return null;
      const finalLabel = prop.label || resolvedMeta.label || label || fn;
      const finalRequired = prop.required !== undefined ? prop.required : (resolvedMeta.required !== undefined ? resolvedMeta.required : required);
      const finalReadOnly = prop.read_only !== undefined ? prop.read_only : (resolvedMeta.read_only !== undefined ? resolvedMeta.read_only : isReadOnly);

      return (
        <DynamicCustomField
          key={fn}
          field={{
            ...resolvedMeta,
            label: finalLabel,
            required: finalRequired,
            read_only: finalReadOnly
          }}
          value={customFieldValues[fn] !== undefined ? customFieldValues[fn] : ""}
          onChange={(val) => setCustomFieldValues(prev => ({ ...prev, [fn]: val }))}
          disabled={Boolean(finalReadOnly)}
        />
      );
    }

    const prop = leadCustom.getFieldProperty(fieldname, { label, required, read_only: isReadOnly });
    if (prop.hidden) return null;
    const finalLabel = prop.label || label;
    const finalRequired = prop.required !== undefined ? prop.required : required;
    const finalReadOnly = prop.read_only !== undefined ? prop.read_only : isReadOnly;
    const readOnlyInputStyle = finalReadOnly ? { backgroundColor: "#f1f5f9", cursor: "not-allowed", color: "#64748b" } : {};

    const renderInnerField = () => {
      switch (fieldname) {
        case "series":
          return (
            <div className="clp-form-group" key="series">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              {seriesLoading ? (
                <input type="text" className="clp-input" value="Loading series..." disabled style={readOnlyInputStyle} />
              ) : (
                <select
                  className="clp-select"
                  value={formData.series}
                  onChange={(e) => handleChange("series", e.target.value)}
                  disabled={finalReadOnly}
                  style={readOnlyInputStyle}
                >
                  <option value="">Select Series</option>
                  {seriesOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              )}
            </div>
          );

        case "jobTitle":
          return (
            <div className="clp-form-group" key="jobTitle">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.jobTitle}
                onChange={(e) => handleChange("jobTitle", e.target.value)}
                placeholder="e.g. Sales Director, CEO"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "leadOwner":
          return (
            <div className="clp-form-group" key="leadOwner">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <LeadOwnerDropdown
                value={formData.leadOwner}
                onChange={(val) => handleChange("leadOwner", val)}
                users={users}
                onRefreshUsers={fetchUsers}
                usersLoading={usersLoading}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "salutation":
          return (
            <div className="clp-form-group" key="salutation">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={salutationOptions}
                value={formData.salutation}
                onChange={(val) => handleChange("salutation", val)}
                placeholder="Select salutation..."
                entityName="Salutation"
                onCreateNew={() => openSubModal("new-salutation")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "firstName":
          return (
            <div className="clp-form-group" key="firstName">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
                placeholder="First name"
                required={finalRequired}
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "middleName":
          return (
            <div className="clp-form-group" key="middleName">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.middleName}
                onChange={(e) => handleChange("middleName", e.target.value)}
                placeholder="Middle name"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "lastName":
          return (
            <div className="clp-form-group" key="lastName">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
                placeholder="Last name"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "leadCategory":
          return (
            <div className="clp-form-group" key="leadCategory">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <select
                className="clp-select"
                value={formData.leadCategory}
                onChange={(e) => handleChange("leadCategory", e.target.value)}
                disabled={finalReadOnly}
                style={readOnlyInputStyle}
              >
                <option value="">Select Category</option>
                {LEAD_CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          );

        case "status":
          return (
            <div className="clp-form-group" key="status">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <select
                className="clp-select"
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
                disabled={finalReadOnly}
                style={readOnlyInputStyle}
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          );

        case "gender":
          return (
            <div className="clp-form-group" key="gender">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={genderOptions}
                value={formData.gender}
                onChange={(val) => handleChange("gender", val)}
                placeholder="Select gender..."
                entityName="Gender"
                onCreateNew={() => openSubModal("new-gender")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "source":
          return (
            <div className="clp-form-group" key="source">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={sourceOptions}
                value={formData.source}
                onChange={(val) => handleChange("source", val)}
                placeholder="Select source..."
                entityName="Source"
                onCreateNew={() => openSubModal("new-source")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "date":
          return (
            <div className="clp-form-group" key="date">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div className="clp-input-prefix-wrapper" style={finalReadOnly ? { pointerEvents: "none" } : {}}>
                <DatePicker
                  selected={formData.date ? new Date(formData.date) : null}
                  onChange={(date) => {
                    if (date) {
                      const y = date.getFullYear();
                      const m = String(date.getMonth() + 1).padStart(2, "0");
                      const d = String(date.getDate()).padStart(2, "0");
                      handleChange("date", `${y}-${m}-${d}`);
                    } else {
                      handleChange("date", null);
                    }
                  }}
                  dateFormat="dd-MM-yyyy"
                  placeholderText="Select date"
                  disabled={finalReadOnly}
                  className="clp-input clp-input-with-suffix"
                  style={readOnlyInputStyle}
                />
                <span className="clp-input-suffix"><CalendarIcon size={15} /></span>
              </div>
            </div>
          );

        case "nextFollowUp":
          return (
            <div className="clp-form-group" key="nextFollowUp" data-fieldname="nextFollowUp">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div className="clp-input-prefix-wrapper" style={finalReadOnly ? { pointerEvents: "none" } : {}}>
                <DatePicker
                  selected={formData.nextFollowUp ? new Date(formData.nextFollowUp) : null}
                  onChange={(date) => {
                    if (date) {
                      const y = date.getFullYear();
                      const m = String(date.getMonth() + 1).padStart(2, "0");
                      const d = String(date.getDate()).padStart(2, "0");
                      handleChange("nextFollowUp", `${y}-${m}-${d}`);
                    } else {
                      handleChange("nextFollowUp", null);
                    }
                  }}
                  dateFormat="dd-MM-yyyy"
                  placeholderText="Follow-up date"
                  disabled={finalReadOnly}
                  className="clp-input clp-input-with-suffix"
                  style={readOnlyInputStyle}
                />
                <span className="clp-input-suffix"><CalendarIcon size={15} /></span>
              </div>
            </div>
          );

        case "estimatedValue": {
          const curr = formData.currency || (formData.country ? getCurrencyForCountry(formData.country) : null) || companyCurrency || "INR";
          const symbol = getCurrencySymbol(curr);
          const decimals = getCurrencyDecimals(curr);
          const placeholder = decimals === 0 ? "0" : "0." + "0".repeat(decimals);

          return (
            <div className="clp-form-group" key="estimatedValue">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div className="clp-currency-field-wrap">
                <span className="clp-currency-field-prefix" title={curr}>
                  {symbol}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  className="clp-currency-field-input"
                  value={formData.estimatedValue || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Allow numbers and decimal point only
                    if (val === "" || /^[0-9]*\.?[0-9]*$/.test(val)) {
                      handleChange("estimatedValue", val);
                    }
                  }}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val !== "" && !isNaN(Number(val))) {
                      handleChange("estimatedValue", Number(val).toFixed(decimals));
                    }
                  }}
                  placeholder={placeholder}
                  disabled={finalReadOnly}
                  readOnly={finalReadOnly}
                  style={{ ...readOnlyInputStyle, textAlign: "right" }}
                />
              </div>
            </div>
          );
        }

        case "requestType":
          return (
            <div className="clp-form-group" key="requestType">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <select
                className="clp-select"
                value={formData.requestType}
                onChange={(e) => handleChange("requestType", e.target.value)}
                disabled={finalReadOnly}
                style={readOnlyInputStyle}
              >
                <option value="">Select Request Type</option>
                {REQUEST_TYPE_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          );

        /* ── ORGANIZATION FIELDS ── */
        case "organizationName":
          return (
            <div className="clp-form-group" key="organizationName">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.organizationName}
                onChange={(e) => handleChange("organizationName", e.target.value)}
                placeholder="Company or Organization"
                required={finalRequired}
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "annualRevenue":
          return (
            <div className="clp-form-group" key="annualRevenue">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.annualRevenue}
                onChange={(e) => handleChange("annualRevenue", e.target.value)}
                placeholder={`e.g. ${getCleanCurrencyCode(formData.currency || companyCurrency || 'INR')} 1,000,000`}
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={{ ...readOnlyInputStyle, textAlign: "right" }}
              />
            </div>
          );

        case "territory":
          return (
            <div className="clp-form-group" key="territory">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={territoryOptions}
                value={formData.territory}
                onChange={(val) => handleChange("territory", val)}
                placeholder="Select territory..."
                entityName="Territory"
                onCreateNew={() => openSubModal("new-territory")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "noOfEmployees":
          return (
            <div className="clp-form-group" key="noOfEmployees">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <select
                className="clp-select"
                value={formData.noOfEmployees}
                onChange={(e) => handleChange("noOfEmployees", e.target.value)}
                disabled={finalReadOnly}
                style={readOnlyInputStyle}
              >
                {EMPLOYEE_COUNT_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          );

        case "industry":
          return (
            <div className="clp-form-group" key="industry">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={industryOptions}
                value={formData.industry}
                onChange={(val) => handleChange("industry", val)}
                placeholder="Select industry..."
                entityName="Industry"
                onCreateNew={() => openSubModal("new-industry")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "marketSegment":
          return (
            <div className="clp-form-group" key="marketSegment">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={marketSegmentOptions}
                value={formData.marketSegment}
                onChange={(val) => handleChange("marketSegment", val)}
                placeholder="Select market segment..."
                entityName="Market Segment"
                onCreateNew={() => openSubModal("new-market-segment")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "currency":
          return (
            <div className="clp-form-group" key="currency">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={currencyOptions}
                value={formData.currency || ""}
                onChange={(val) => {
                  handleChange("currency", val);
                  if (formData.estimatedValue !== "" && !isNaN(formData.estimatedValue)) {
                    const targetDecimals = getCurrencyDecimals(val);
                    handleChange("estimatedValue", Number(formData.estimatedValue).toFixed(targetDecimals));
                  }
                }}
                placeholder="Select currency..."
                entityName="Currency"
                disabled={finalReadOnly}
              />
            </div>
          );

        /* ── ADDRESS FIELDS ── */
        case "addressLine1":
          return (
            <div className="clp-form-group col-span-2" key="addressLine1">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.addressLine1}
                onChange={(e) => handleChange("addressLine1", e.target.value)}
                placeholder="Street address, building, suite"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "addressLine2":
          return (
            <div className="clp-form-group col-span-2" key="addressLine2">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.addressLine2}
                onChange={(e) => handleChange("addressLine2", e.target.value)}
                placeholder="Apartment, unit, floor"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "landmark":
          return (
            <div className="clp-form-group" key="landmark">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.landmark}
                onChange={(e) => handleChange("landmark", e.target.value)}
                placeholder="Nearby landmark"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "city":
          return (
            <div className="clp-form-group" key="city">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.city}
                onChange={(e) => handleChange("city", e.target.value)}
                placeholder="City"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "stateProvince":
          return (
            <div className="clp-form-group" key="stateProvince">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={stateOptions}
                value={formData.stateProvince}
                onChange={(val) => handleChange("stateProvince", val)}
                placeholder={formData.country ? "Select state..." : "Select country first"}
                entityName="State"
                onCreateNew={() => {
                  if (!formData.country) {
                    alert("Please select a country first");
                    return;
                  }
                  openSubModal("new-state");
                }}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "postalCode":
          return (
            <div className="clp-form-group" key="postalCode">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.postalCode}
                onChange={(e) => handleChange("postalCode", e.target.value)}
                placeholder="ZIP / Postal Code"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "country":
          return (
            <div className="clp-form-group" key="country">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={countryOptions}
                value={formData.country}
                onChange={(val) => {
                  handleChange("country", val);
                  handleChange("stateProvince", "");
                  if (val) {
                    fetchStatesForCountry(val);
                  } else {
                    setStateOptions([]);
                  }
                  if (val && countriesRawData?.length > 0) {
                    const sel = countriesRawData.find(c => c.country_name === val);
                    if (sel?.phone_code) handleChange("countryCode", sel.phone_code);
                  }
                }}
                placeholder="Select country..."
                entityName="Country"
                onCreateNew={() => openSubModal("new-country")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "addressType":
          return (
            <div className="clp-form-group" key="addressType">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <select
                className="clp-select"
                value={formData.addressType}
                onChange={(e) => handleChange("addressType", e.target.value)}
                disabled={finalReadOnly}
                style={readOnlyInputStyle}
              >
                <option value="Office">Office</option>
                <option value="Home">Home</option>
                <option value="Business">Business</option>
                <option value="Other">Other</option>
              </select>
            </div>
          );

        /* ── CONTACT INFORMATION FIELDS ── */
        case "email":
          return (
            <div className="clp-form-group" key="email">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div className="clp-input-prefix-wrapper">
                <span className="clp-input-prefix"><Mail size={14} /></span>
                <input
                  type="email"
                  className="clp-input clp-input-with-prefix"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="name@company.com"
                  disabled={finalReadOnly}
                  readOnly={finalReadOnly}
                  style={readOnlyInputStyle}
                />
              </div>
            </div>
          );

        case "mobileNo":
          return (
            <div className="clp-form-group" key="mobileNo">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div style={{ display: "flex", width: "100%" }}>
                <SearchableCountryCodeDropdown
                  options={countryCodes}
                  value={formData.countryCode}
                  onChange={(code) => handleChange("countryCode", code)}
                  disabled={finalReadOnly}
                />
                <input
                  type="text"
                  className="clp-input"
                  style={{ borderRadius: "0 8px 8px 0", ...readOnlyInputStyle }}
                  value={formData.mobileNo}
                  onChange={(e) => handleChange("mobileNo", e.target.value)}
                  placeholder="98765 43210"
                  required={finalRequired}
                  disabled={finalReadOnly}
                  readOnly={finalReadOnly}
                />
              </div>
            </div>
          );

        case "primaryContactNumber":
          return (
            <div className="clp-form-group" key="primaryContactNumber">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.primaryContactNumber}
                onChange={(e) => handleChange("primaryContactNumber", e.target.value)}
                placeholder="Alternative phone"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "whatsapp":
          return (
            <div className="clp-form-group" key="whatsapp">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div style={{ display: "flex", width: "100%" }}>
                <SearchableCountryCodeDropdown
                  options={countryCodes}
                  value={formData.whatsappCode || formData.countryCode}
                  onChange={(code) => handleChange("whatsappCode", code)}
                  disabled={finalReadOnly}
                />
                <input
                  type="text"
                  className="clp-input"
                  style={{ borderRadius: "0 8px 8px 0", ...readOnlyInputStyle }}
                  value={formData.whatsapp}
                  onChange={(e) => handleChange("whatsapp", e.target.value)}
                  placeholder="WhatsApp number"
                  disabled={finalReadOnly}
                  readOnly={finalReadOnly}
                />
              </div>
            </div>
          );

        case "phoneExt":
          return (
            <div className="clp-form-group" key="phoneExt">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div style={{ display: "flex", width: "100%" }}>
                <SearchableCountryCodeDropdown
                  options={countryCodes}
                  value={formData.phoneExtCode || formData.countryCode}
                  onChange={(code) => handleChange("phoneExtCode", code)}
                  disabled={finalReadOnly}
                />
                <input
                  type="text"
                  className="clp-input"
                  style={{ borderRadius: "0 8px 8px 0", ...readOnlyInputStyle }}
                  value={formData.phoneExt}
                  onChange={(e) => handleChange("phoneExt", e.target.value)}
                  placeholder="e.g. 104"
                  disabled={finalReadOnly}
                  readOnly={finalReadOnly}
                />
              </div>
            </div>
          );

        case "phone":
          return (
            <div className="clp-form-group" key="phone">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="Landline number"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "website":
          return (
            <div className="clp-form-group" key="website">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <div className="clp-input-prefix-wrapper" style={{ position: "relative" }}>
                <span className="clp-input-prefix"><Globe size={14} /></span>
                <input
                  type="text"
                  className="clp-input clp-input-with-prefix"
                  value={formData.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  placeholder="https://example.com"
                  disabled={finalReadOnly}
                  readOnly={finalReadOnly}
                  style={{
                    paddingRight: formData.website ? "36px" : "12px",
                    ...(readOnlyInputStyle || {})
                  }}
                />
                {formData.website && (
                  <a
                    href={formData.website.startsWith("http://") || formData.website.startsWith("https://") ? formData.website : `https://${formData.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open link in new tab"
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--clp-primary)",
                      padding: "3px",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                    onClick={e => e.stopPropagation()}
                  >
                    <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>
          );

        case "primaryContact":
          return (
            <div className="clp-form-group" key="primaryContact">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <select
                className="clp-select"
                value={formData.primaryContact}
                onChange={(e) => handleChange("primaryContact", e.target.value)}
                disabled={finalReadOnly}
                style={readOnlyInputStyle}
              >
                {PRIMARY_CONTACT_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          );

        /* ── ADDITIONAL INFORMATION FIELDS ── */
        case "campaignName":
          return (
            <div className="clp-form-group" key="campaignName">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <SearchableDropdown
                options={campaignOptions}
                value={formData.campaignName}
                onChange={(val) => handleChange("campaignName", val)}
                placeholder="Select campaign..."
                entityName="Campaign"
                onCreateNew={() => openSubModal("new-campaign")}
                disabled={finalReadOnly}
              />
            </div>
          );

        case "company":
          return (
            <div className="clp-form-group" key="company">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <input
                type="text"
                className="clp-input"
                value={formData.company}
                onChange={(e) => handleChange("company", e.target.value)}
                placeholder="Internal Company entity"
                disabled={finalReadOnly}
                readOnly={finalReadOnly}
                style={readOnlyInputStyle}
              />
            </div>
          );

        case "disabled":
          return (
            <div className="clp-form-group" key="disabled">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <LeadSwitch
                checked={formData.disabled}
                onChange={(val) => handleChange("disabled", val)}
                disabled={finalReadOnly}
                name="disabled"
              />
            </div>
          );

        case "unsubscribed":
          return (
            <div className="clp-form-group" key="unsubscribed">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <LeadSwitch
                checked={formData.unsubscribed}
                onChange={(val) => handleChange("unsubscribed", val)}
                disabled={finalReadOnly}
                name="unsubscribed"
              />
            </div>
          );

        case "blogSubscriber":
          return (
            <div className="clp-form-group" key="blogSubscriber">
              <label className="clp-label">
                <span>{finalLabel}{finalRequired && <span className="clp-required-star">*</span>}</span>
              </label>
              <LeadSwitch
                checked={formData.blogSubscriber}
                onChange={(val) => handleChange("blogSubscriber", val)}
                disabled={finalReadOnly}
                name="blogSubscriber"
              />
            </div>
          );

        default: {
          const isCustom = Boolean(fieldObj?.is_custom || fieldObj?.isCustom);
          if (!isCustom) {
            console.warn(`[Lead] no renderer for field "${fieldname}"`);
            return null;
          }

          const foundCustom = (customFields || []).find(cf => cf.fieldname === fieldname || toSnake(cf.fieldname) === toSnake(fieldname));
          const foundField = foundCustom || (savedLayout || []).flatMap(s => s.fields || []).find(f => f.fieldname === fieldname || toSnake(f.fieldname) === toSnake(fieldname));
          if (foundField) {
            const fn = foundField.fieldname;
            const val = customFieldValues[fn] !== undefined ? customFieldValues[fn] : (customFieldValues[toSnake(fn)] || "");
            const setVal = (v) => setCustomFieldValues(prev => ({ ...prev, [fn]: v, [toSnake(fn)]: v }));
            const fieldtype = foundField.fieldtype || "Data";
            const fieldReadOnly = finalReadOnly || isReadOnly || !!foundField.read_only;

            if (fieldtype === "Select") {
              return (
                <div className="clp-form-group" key={fn}>
                  <label className="clp-label">
                    <span>{finalLabel || foundField.label}{finalRequired && <span className="clp-required-star">*</span>}</span>
                  </label>
                  <select
                    className="clp-select"
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    disabled={fieldReadOnly}
                    style={fieldReadOnly ? { backgroundColor: "#f1f5f9", cursor: "not-allowed" } : {}}
                  >
                    <option value="">Select...</option>
                    {(foundField.options || "").split("\n").filter(Boolean).map(opt => (
                      <option key={opt.trim()} value={opt.trim()}>{opt.trim()}</option>
                    ))}
                  </select>
                </div>
              );
            }

            return (
              <DynamicCustomField
                key={fn}
                field={{
                  ...foundField,
                  label: finalLabel,
                  required: finalRequired,
                  read_only: fieldReadOnly
                }}
                value={val}
                disabled={fieldReadOnly}
                onChange={setVal}
              />
            );
          }
          return null;
        }
      }
    };

    const rendered = renderInnerField();
    if (!rendered) return null;
    return (
      <div
        data-fieldname={toSnake(fieldname)}
        data-required={finalRequired ? "true" : "false"}
        data-readonly={finalReadOnly ? "true" : "false"}
        style={{ display: "contents" }}
      >
        {rendered}
      </div>
    );
  };

  const getActiveLayout = () => {
    const hasSaved = Boolean(
      leadCustom?.hasSavedLayout &&
      ((Array.isArray(leadCustom?.sections) && leadCustom.sections.length > 0) ||
       (Array.isArray(leadCustom?.savedLayout) && leadCustom.savedLayout.length > 0))
    );
    const savedLayoutSections = hasSaved
      ? (Array.isArray(leadCustom?.sections) && leadCustom.sections.length > 0 ? leadCustom.sections : leadCustom.savedLayout)
      : null;

    // Remap or strip generic backend-generated sections (primary_details, contact_address, financial_details, more_info)
    // so they never render as duplicate tabs alongside INITIAL_LAYOUT.
    const sanitizedSaved = sanitizeLeadSavedLayout(savedLayoutSections, INITIAL_LAYOUT);

    return mergeLayout(INITIAL_LAYOUT, sanitizedSaved, leadCustom?.customFields || customFields || []);
  };

  const hasCustomFields = customFields && customFields.length > 0;

  const normLeadToken = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const rawSteps = (() => {
    const layout = getActiveLayout().filter(s => !s.hidden);
    const seenTitles = new Set();
    const seenIds = new Set();
    const steps = [];

    layout.forEach(s => {
      const titleNorm = normLeadToken(s.label);
      const idNorm = normLeadToken(s.key);
      const tabNorm = normLeadToken(s.tab_key || s.tab);

      // If this custom section belongs to an existing tab/step, keep it inside that tab instead of creating a new tab
      if (s.is_custom && tabNorm) {
        const hasParentTab = steps.some(existing =>
          normLeadToken(existing.id) === tabNorm ||
          normLeadToken(existing.title) === tabNorm
        );
        if (hasParentTab) return;
      }

      const isDuplicate = steps.some(existing =>
        isMatchingSection(existing, s.key) ||
        isMatchingSection(existing, s.label) ||
        normLeadToken(existing.id) === idNorm ||
        normLeadToken(existing.title) === titleNorm
      );
      if (!isDuplicate && !seenTitles.has(titleNorm) && !seenIds.has(idNorm)) {
        seenTitles.add(titleNorm);
        seenIds.add(idNorm);
        steps.push({
          id: s.key,
          title: s.label,
          desc: s.desc || (s.is_custom ? 'Custom fields' : 'Section details'),
          is_custom: s.is_custom || false
        });
      }
    });

    steps.push({ id: "review_save", title: "Review & Save", desc: "Verify summary" });
    return steps;
  })();

  const activeStepObj = rawSteps.find(st => st.id === activeStep) || rawSteps[0];

  const isSectionInActiveTab = (sec) => {
    if (!sec) return false;
    if (activeStep === sec.key) return true;
    if (!sec.is_custom) return false;
    const secTabNorm = normLeadToken(sec.tab_key || sec.tab);
    if (!secTabNorm || !activeStepObj) return false;
    return secTabNorm === normLeadToken(activeStepObj.id) || secTabNorm === normLeadToken(activeStepObj.title);
  };

  const resolveStepForSection = (sec) => {
    if (!sec) return activeStep;
    const direct = rawSteps.find(st => st.id === sec.key);
    if (direct) return direct.id;
    const secTabNorm = normLeadToken(sec.tab_key || sec.tab);
    if (secTabNorm) {
      const parent = rawSteps.find(st => normLeadToken(st.id) === secTabNorm || normLeadToken(st.title) === secTabNorm);
      if (parent) return parent.id;
    }
    return sec.key;
  };

  const STEP_CONFIG = rawSteps.map((step, idx) => ({
    ...step,
    num: String(idx + 1).padStart(2, "0"),
  }));

  const currentStepIndex = STEP_CONFIG.findIndex(s => s.id === activeStep) !== -1
    ? STEP_CONFIG.findIndex(s => s.id === activeStep)
    : 0;

  useEffect(() => {
    if (STEP_CONFIG.length > 0 && !STEP_CONFIG.some(s => s.id === activeStep)) {
      setActiveStep(STEP_CONFIG[0].id);
    }
  }, [STEP_CONFIG, activeStep]);
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === STEP_CONFIG.length - 1;

  const validateSection = (sectionKey) => {
    // Check dynamic fields from activeLayout for this section
    const activeLayout = getActiveLayout();
    const sec = activeLayout.find(s => s.key === sectionKey);
    if (sec && !sec.hidden) {
      for (const field of (sec.fields || [])) {
        if (field.hidden) continue;
        if (field.required) {
          const fn = field.fieldname;
          const snk = toSnake(fn);
          const cml = toCamel(fn);

          let val = formData[cml] !== undefined ? formData[cml] : formData[fn];
          if (val === undefined && formData[snk] !== undefined) val = formData[snk];

          if (val === undefined || val === null || val === "") {
            if (customFieldValues[fn] !== undefined) val = customFieldValues[fn];
            else if (customFieldValues[snk] !== undefined) val = customFieldValues[snk];
          }

          const isEmpty = val === undefined || val === null || String(val).trim() === "";
          if (isEmpty) {
            return `${field.label || fn} is required in ${sec.label}.`;
          }
        }
      }
    }

    // Default mandatory checks for core sections
    const fnProp = leadCustom.getFieldProperty("first_name", { required: true });
    if (sectionKey === "main_info" && !fnProp.hidden && fnProp.required !== false && !formData.firstName?.trim()) {
      return "First Name is required in Main Information.";
    }
    const orgProp = leadCustom.getFieldProperty("organization_name", { required: true });
    if (sectionKey === "organization" && !orgProp.hidden && orgProp.required !== false && !formData.organizationName?.trim()) {
      return "Organization Name is required in Organization section.";
    }
    const mobProp = leadCustom.getFieldProperty("mobile_no", { required: true });
    if (sectionKey === "contact_info" && !mobProp.hidden && mobProp.required !== false && !formData.mobileNo?.trim()) {
      return "Mobile Number is required in Contact Information.";
    }

    return null;
  };

  const handleStepClick = (targetStepId) => {
    const targetIdx = STEP_CONFIG.findIndex(s => s.id === targetStepId);
    if (targetIdx > currentStepIndex) {
      for (let i = currentStepIndex; i < targetIdx; i++) {
        const errorMsg = validateSection(STEP_CONFIG[i].id);
        if (errorMsg) {
          setError(errorMsg);
          break;
        }
      }
    } else {
      setError("");
    }
    scrollToSection(targetStepId);
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setError("");
      scrollToSection(STEP_CONFIG[currentStepIndex - 1].id);
    }
  };

  const handleNextStep = () => {
    if (currentStepIndex < STEP_CONFIG.length - 1) {
      const errorMsg = validateSection(STEP_CONFIG[currentStepIndex].id);
      if (errorMsg) {
        setError(errorMsg);
      } else {
        setError("");
      }
      scrollToSection(STEP_CONFIG[currentStepIndex + 1].id);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      const target = e.target;
      const tagName = target.tagName ? target.tagName.toLowerCase() : "";
      if (tagName === "textarea" || tagName === "button") {
        return;
      }
      e.preventDefault();
      if (!isLastStep) {
        handleNextStep();
      } else {
        handleSubmit(e);
      }
    }
  };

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
              onClick={() => navigate(-1)}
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
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div className="clp-title-row">
                <h1 className="clp-title">{isEditing ? "Edit Lead" : "Create Lead"}</h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="clp-btn clp-btn-secondary"
              onClick={handleOpenCustomize}
              title="Customize Form"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Settings size={14} />
              <span>Customize Form</span>
            </button>
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate("/leadlist")}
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
                        {isEditing ? "Update Lead" : "Save Lead"}
                      </>
                    )}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* ── MAIN SCROLLABLE FORM CANVAS ── */}
        <main className="clp-workspace">
          <div className="clp-container" onKeyDown={handleKeyDown}>

            {/* Error Alert */}
            {error && (
              <div style={{
                background: "rgba(239, 68, 68, 0.10)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#EF4444",
                borderRadius: "10px",
                padding: "12px 18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "13.5px",
                fontWeight: "500"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Info size={18} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError("")}
                  style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: "16px" }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* ── 7-STEP HORIZONTAL PROGRESS BAR ── */}
            <div className="clp-stepper-bar">
              {STEP_CONFIG.map(step => {
                const complete = isSectionComplete(step.id);
                const isActive = activeStep === step.id;
                return (
                  <div
                    key={step.id}
                    className={`clp-step-item ${isActive ? "active" : ""} ${complete ? "completed" : ""}`}
                    onClick={() => handleStepClick(step.id)}
                  >
                    <div className="clp-step-badge">
                      {complete ? <Check size={14} /> : step.num}
                    </div>
                    <div className="clp-step-info">
                      <span className="clp-step-title">{step.title}</span>
                      <span className="clp-step-desc">{step.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── MAIN FORM CONTENT (FULL WIDTH) ── */}
            <div id="create-lead-comprehensive-form" className="clp-form-column">

              {/* ── SECTION: REVIEW & SAVE SUMMARY ── */}
              <section id="sec-review_save" className="clp-section-card" style={{ display: activeStep === "review_save" ? "block" : "none" }}>
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">
                      {STEP_CONFIG[currentStepIndex]?.num || String(getActiveLayout().length + (hasCustomFields ? 2 : 1)).padStart(2, "0")}
                    </div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        [ {STEP_CONFIG[currentStepIndex]?.num || String(getActiveLayout().length + (hasCustomFields ? 2 : 1)).padStart(2, "0")} ] Review & Save Summary
                      </h2>
                      <p className="clp-section-desc">
                        Verify entered information before final submission
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-review-grid">
                    {/* Card 1: Lead Information */}
                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title"><User size={14} /> Lead Identity</span>
                        <button type="button" className="clp-review-edit-btn" onClick={() => scrollToSection("main_info")}>
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Full Name:</span>
                        <span className="clp-review-value">{formData.salutation} {formData.firstName} {formData.lastName || ""}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Job Title:</span>
                        <span className="clp-review-value">{formData.jobTitle || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Lead Owner:</span>
                        <span className="clp-review-value">{formData.leadOwner || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Status:</span>
                        <span className="clp-review-value">{formData.status}</span>
                      </div>
                    </div>

                    {/* Card 2: Organization */}
                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title"><Building size={14} /> Organization</span>
                        <button type="button" className="clp-review-edit-btn" onClick={() => scrollToSection("organization")}>
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Organization:</span>
                        <span className="clp-review-value">{formData.organizationName || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Territory:</span>
                        <span className="clp-review-value">{formData.territory || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Industry:</span>
                        <span className="clp-review-value">{formData.industry || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Currency:</span>
                        <span className="clp-review-value">{formData.currency || "-"}</span>
                      </div>
                    </div>

                    {/* Card 3: Contact Channels */}
                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title"><Phone size={14} /> Contact Details</span>
                        <button type="button" className="clp-review-edit-btn" onClick={() => scrollToSection("contact_info")}>
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Email:</span>
                        <span className="clp-review-value">{formData.email || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Mobile:</span>
                        <span className="clp-review-value">{formData.countryCode} {formData.mobileNo || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">WhatsApp:</span>
                        <span className="clp-review-value">{formData.whatsapp ? `${formData.whatsappCode} ${formData.whatsapp}` : "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Website:</span>
                        <span className="clp-review-value">{formData.website || "--"}</span>
                      </div>
                    </div>

                    {/* Card 4: Location */}
                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title"><MapPin size={14} /> Location</span>
                        <button type="button" className="clp-review-edit-btn" onClick={() => scrollToSection("address")}>
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Address:</span>
                        <span className="clp-review-value">{formData.addressLine1 || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">City / State:</span>
                        <span className="clp-review-value">{formData.city || "--"}, {formData.stateProvince || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Country:</span>
                        <span className="clp-review-value">{formData.country || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Type:</span>
                        <span className="clp-review-value">{formData.addressType}</span>
                      </div>
                    </div>

                    {/* Dynamic Custom Sections Review Cards */}
                    {getActiveLayout().filter(s => s.is_custom && !s.hidden).map(sec => (
                      <div className="clp-review-card" key={sec.key}>
                        <div className="clp-review-card-header">
                          <span className="clp-review-card-title">{sec.label}</span>
                          <button type="button" className="clp-review-edit-btn" onClick={() => scrollToSection(resolveStepForSection(sec))}>
                            <Edit3 size={12} /> Edit
                          </button>
                        </div>
                        {(sec.fields || []).map(f => {
                          const val = customFieldValues?.[f.fieldname] ?? formData?.[f.fieldname];
                          const displayVal = typeof val === 'boolean' ? (val ? 'Yes' : 'No') : (val !== undefined && val !== null && val !== '' ? String(val) : '--');
                          return (
                            <div className="clp-review-row" key={f.fieldname}>
                              <span className="clp-review-label">{f.label || f.fieldname}:</span>
                              <span className="clp-review-value">{displayVal}</span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Wizard Footer Navigation */}
                  <div className="clp-section-footer">
                    <button
                      type="button"
                      className="clp-btn clp-btn-primary"
                      onClick={handlePrevStep}
                      disabled={isFirstStep}
                      style={{
                        visibility: isFirstStep ? "hidden" : "visible",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px"
                      }}
                    >
                      <ChevronLeft size={16} />
                      Previous
                    </button>

                    <button
                      type="button"
                      className="clp-btn clp-btn-primary"
                      onClick={handleSubmit}
                      disabled={loading}
                    >
                      {loading ? (
                        <>Saving...</>
                      ) : (
                        <>
                          <Check size={16} strokeWidth={2.5} />
                          {isEditing ? "Update Lead" : "Save Lead"}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </section>

              {/* ── ALL LAYOUT SECTIONS (RETAINED MOUNT) ── */}
              {(() => {
                const activeLayoutList = getActiveLayout();
                const visibleInTabKeys = activeLayoutList
                  .filter(sec => {
                    const secHidden = leadCustom && typeof leadCustom.isSectionHidden === 'function'
                      ? leadCustom.isSectionHidden(sec.key) || leadCustom.isSectionHidden(sec.label)
                      : false;
                    return !sec.hidden && !secHidden && isSectionInActiveTab(sec);
                  })
                  .map(sec => sec.key);
                const lastVisibleKeyInTab = visibleInTabKeys[visibleInTabKeys.length - 1];

                return activeLayoutList.map((currentSection, sectionIdx) => {
                  const sectionNum = String(sectionIdx + 1).padStart(2, "0");
                  const isSecHidden = leadCustom && typeof leadCustom.isSectionHidden === 'function'
                    ? leadCustom.isSectionHidden(currentSection.key) || leadCustom.isSectionHidden(currentSection.label)
                    : false;
                  if (isSecHidden) return null;
                  const isVisibleNow = !currentSection.hidden && isSectionInActiveTab(currentSection);
                  const showFooter = currentSection.key === lastVisibleKeyInTab;

                  return (
                    <section
                      key={currentSection.key}
                      id={`sec-${currentSection.key}`}
                      data-section={currentSection.key}
                      data-section-label={currentSection.label}
                      data-section-columns={currentSection.columns || 2}
                      className="clp-section-card"
                      style={{
                        display: isVisibleNow ? "block" : "none",
                        marginBottom: showFooter ? 0 : "16px",
                        order: leadCustom && typeof leadCustom.getSectionOrder === 'function' ? leadCustom.getSectionOrder(currentSection.key, sectionIdx + 1) : sectionIdx + 1
                      }}
                    >
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">
                          {isSectionComplete(currentSection.key) ? <Check size={14} /> : sectionNum}
                        </div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            {currentSection.label}
                          </h2>
                          <p className="clp-section-desc">
                            {currentSection.desc || `Enter details for ${currentSection.label}`}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div id={`slot-section-${currentSection.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      {(() => {
                        const numCols = currentSection.columns || 2;
                        const fieldsToRender = (currentSection.fields || []).filter(field => !field.hidden);
                        const isLayoutOrColsCustomized = Boolean(
                          currentSection.is_columns_customized ||
                          currentSection.is_layout_customized ||
                          currentSection.is_custom
                        );
                        const toggleKeys = new Set(["disabled", "unsubscribed", "blogSubscriber", "blog_subscriber"]);
                        const isDefaultAdditional = currentSection.key === "additional_info" && !isLayoutOrColsCustomized && numCols <= 2;

                        const renderFieldListGrid = (list) => {
                          if (!list || list.length === 0) return null;
                          const hasCustomColAssignment = isLayoutOrColsCustomized && list.some(f => f.custom_column && f.custom_column !== "col_0");
                          if (hasCustomColAssignment || numCols > 2) {
                            const columnBuckets = Array.from({ length: numCols }, () => []);
                            list.forEach((field, flatIdx) => {
                              let cIdx = -1;
                              if (field.custom_column && field.custom_column.startsWith("col_")) {
                                cIdx = parseInt(field.custom_column.replace("col_", ""), 10);
                              }
                              if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
                                cIdx = flatIdx % numCols;
                              }
                              columnBuckets[cIdx].push(field);
                            });

                            return (
                              <div
                                className="clp-multi-column-grid"
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                                  gap: "16px",
                                  alignItems: "start",
                                  width: "100%"
                                }}
                              >
                                {columnBuckets.map((colFields, cIdx) => (
                                  <div
                                    key={`col-${cIdx}`}
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "16px",
                                      minWidth: 0,
                                      width: "100%"
                                    }}
                                  >
                                    {colFields.map(field =>
                                      renderDefaultField(field.fieldname, field.label, field.required, Boolean(field.read_only || currentSection.read_only), field)
                                    )}
                                  </div>
                                ))}
                              </div>
                            );
                          }

                          return (
                            <div
                              className="clp-grid-2"
                              style={{
                                width: "100%",
                                display: "grid",
                                gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                                gap: "12px 16px"
                              }}
                            >
                              {list.map(field =>
                                renderDefaultField(field.fieldname, field.label, field.required, Boolean(field.read_only || currentSection.read_only), field)
                              )}
                            </div>
                          );
                        };

                        if (isDefaultAdditional) {
                          const toggleFields = fieldsToRender.filter(f => toggleKeys.has(f.fieldname) || toggleKeys.has(toSnake(f.fieldname)));
                          const gridFields = fieldsToRender.filter(f => !toggleKeys.has(f.fieldname) && !toggleKeys.has(toSnake(f.fieldname)));
                          return (
                            <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}>
                              {renderFieldListGrid(gridFields)}
                              {toggleFields.length > 0 && (
                                <div className="clp-additional-toggles-grid">
                                  {toggleFields.map(field => (
                                    <div className="clp-toggle-box" key={field.fieldname}>
                                      {renderDefaultField(field.fieldname, field.label, field.required, Boolean(field.read_only || currentSection.read_only), field)}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        }

                        return renderFieldListGrid(fieldsToRender);
                      })()}

                      {/* Wizard Footer Navigation (only on the last visible section of the active tab) */}
                      {showFooter && (
                        <div className="clp-section-footer">
                          <button
                            type="button"
                            className="clp-btn clp-btn-primary"
                            onClick={handlePrevStep}
                            disabled={isFirstStep}
                            style={{
                              visibility: isFirstStep ? "hidden" : "visible",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px"
                            }}
                          >
                            <ChevronLeft size={16} />
                            Previous
                          </button>

                          <button
                            type="button"
                            className="clp-btn clp-btn-primary"
                            onClick={handleNextStep}
                          >
                            Next
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  </section>
                );
                });
              })()}
            </div>

          </div>
        </main>

        {/* ── MASTER CREATION SUB-MODALS (Controlled via URL query param ?modal=...) ── */}
        {activeSubModal === "new-territory" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <NewTerritoryPage
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={async (newTerritory) => {
                  await fetchTerritoryOptions();
                  if (newTerritory) handleChange("territory", newTerritory);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-industry" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <IndustryModal
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={async (newIndustry) => {
                  await fetchIndustryOptions();
                  if (newIndustry) handleChange("industry", newIndustry);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-country" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <CountryCreateForm
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={async (newCountryName) => {
                  await fetchCountryOptions();
                  const name = typeof newCountryName === "string" ? newCountryName : newCountryName?.country_name;
                  if (name) handleChange("country", name);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-gender" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <NewGenderPage
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={(newGender) => {
                  fetchGenderOptions();
                  handleChange("gender", newGender);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-salutation" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <AddSalutation
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={(newSalutation) => {
                  fetchSalutationOptions();
                  handleChange("salutation", newSalutation);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-source" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <NewSourcePage
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={(newSource) => {
                  fetchSourceOptions();
                  handleChange("source", newSource);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-state" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <StateCreatePage
                isOpen={true}
                onClose={closeSubModal}
                defaultCountry={formData.country}
                onSuccess={async (newStateName) => {
                  await fetchStatesForCountry(formData.country);
                  const name = typeof newStateName === "string" ? newStateName : newStateName?.state_name;
                  if (name) handleChange("stateProvince", name);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-market-segment" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <NewMarketSegmentPage
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={(newSeg) => {
                  fetchMarketSegmentOptions();
                  const name = typeof newSeg === "string" ? newSeg : newSeg?.market_segment_name || newSeg?.name || newSeg?.market_segment;
                  if (name) handleChange("marketSegment", name);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-campaign" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <CampaignModal
                isOpen={true}
                onClose={closeSubModal}
                onSubmit={async (newCampaign) => {
                  await fetchCampaignOptions();
                  const campaignName = newCampaign?.campaign_name || newCampaign?.name;
                  if (campaignName) handleChange("campaignName", campaignName);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        {activeSubModal === "new-currency" && (
          <div className="sub-modal-overlay" onClick={closeSubModal}>
            <div onClick={e => e.stopPropagation()}>
              <CurrencyCreateForm
                isOpen={true}
                onClose={closeSubModal}
                onSuccess={(newCurr) => {
                  if (newCurr) handleChange("currency", newCurr);
                  closeSubModal();
                }}
              />
            </div>
          </div>
        )}

        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Lead"
          defaultSections={INITIAL_LAYOUT}
          onSave={() => {
            if (leadCustom && typeof leadCustom.refresh === 'function') {
              leadCustom.refresh();
            }
          }}
        />

      </div>
    </>
  );
}
