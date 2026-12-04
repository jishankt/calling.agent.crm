import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { API_BASE_URL } from "../../config";
import { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import CustomizeFormModal from "../CustomizeFormModal";
import AddToDoModal from "../lead/AddToDoModal";
import ShareModal from "../lead/ShareModal";
import {
  User, Paperclip, Plus, Tag, Share2, Heart, MessageSquare,
  Image as ImageIcon, FileText, FileSpreadsheet, X, ChevronDown, Trash2, Edit2, Edit3,
  ChevronRight, ChevronLeft, Link as LinkIcon, Globe, Mail, Phone, Hash, DollarSign,
  TrendingUp, MapPin, Check, MoreVertical, Printer, Settings, Calendar, Building,
  Layers, Shield, Clock, ExternalLink, Copy, CheckCircle, AlertTriangle, UploadCloud,
  File, Sparkles, Download, Users, Search, MessageCircle
} from "lucide-react";
import ItemTable from "../item/ItemTable";
import GlobalAddressSection from "../common/GlobalAddressSection";
import RecordSidebar from "../common/RecordSidebar";
import ClickToCopy from "../common/ClickToCopy";
import SalesStageModal from "../salesStage/SalesStageModal";
import NewSourcePage from "../subModals/NewSourcePage";
import OpportunityTypeModal from "./OpportunityTypeModal";
import IndustryModal from "../industry/IndustryModal";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import NewMarketSegmentPage from "../marketSegments/NewMarketSegmentPage";
import StateCreatePage from "../state/StateCreatePage";
import CreateUserModal from "../user/CreateUserModal";
import { resolveDocumentLayout } from "../../utils/metaEngine";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import WhatsAppChatWidget from "../whatsapp/WhatsAppChatWidget";
import CustomFormField from "../common/CustomFormField";

/* ─────────────────────────────────────────────────────────────
   DESIGN TOKENS & STYLES (Strictly matching LeadScreen.jsx)
───────────────────────────────────────────────────────────── */
const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── THEME DESIGN SYSTEM TOKENS ── */
  :root,
  [data-theme="light"],
  html[data-theme="light"] {
    --lp-bg-main: #f8fafc;
    --lp-bg-header: #ffffff;
    --lp-bg-card: #ffffff;
    --lp-bg-card-hover: #f8fafc;
    --lp-bg-card-secondary: #f8fafc;
    --lp-bg-input: #ffffff;
    --lp-bg-input-hover: #f8fafc;
    --lp-border: #edf0f5;
    --lp-border-subtle: #EEF1F6;
    --lp-border-input: #e2e8f0;
    --lp-text-primary: #0f172a;
    --lp-text-secondary: #64748b;
    --lp-text-muted: #94a3b8;
    --lp-accent-primary: #2563eb;
    --lp-accent-hover: #1d4ed8;
    --lp-accent-soft: #eff6ff;
    --lp-accent-soft-text: #1d4ed8;
    --lp-card-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    --lp-metric-icon-bg-green: #eff6ff;
    --lp-metric-icon-color-green: #2563eb;
    --lp-metric-icon-bg-slate: #f1f5f9;
    --lp-metric-icon-color-slate: #64748b;
    --lp-tag-bg: #eff6ff;
    --lp-tag-color: #1e40af;
    --lp-stepper-inactive-bg: #f1f5f9;
    --lp-stepper-inactive-text: #64748b;
    --lp-stepper-inactive-hover: #e2e8f0;
    --lp-subtabs-bar-bg: #f1f5f9;
    --lp-subtab-active-bg: #ffffff;
    --lp-subtab-active-text: #2563eb;
    --lp-subtab-active-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
    --lp-btn-secondary-bg: #ffffff;
    --lp-btn-secondary-hover: #f8fafc;
    --lp-btn-secondary-border: #E8ECF2;
    --lp-btn-secondary-text: #0f172a;
    --lp-dropdown-bg: #ffffff;
    --lp-dropdown-border: #E8ECF2;
    --lp-dropdown-hover: #f1f5f9;
    --lp-dropdown-text: #0f172a;
    --lp-stepper-box-bg: #ffffff;
    --lp-uiverse-btn-bg: #ffffff;
    --lp-uiverse-btn-border: #cbd5e1;
    --lp-uiverse-btn-text: #1e293b;
    --primary-color: #2563eb;
    --primary-hover: #1d4ed8;
    --bg-main: #f8f9fc;
    --card-bg: rgba(255, 255, 255, 0.9);
    --border-color: #e2e8f0;
    --text-main: #0f172a;
    --text-muted: #64748b;
  }

  [data-theme="dark"],
  html[data-theme="dark"] {
    --lp-bg-main: #0B1118;
    --lp-bg-header: #080D13;
    --lp-bg-card: #151D27;
    --lp-bg-card-hover: #1A2430;
    --lp-bg-card-secondary: #1B2634;
    --lp-bg-input: #1B2634;
    --lp-bg-input-hover: #202C39;
    --lp-border: #293646;
    --lp-border-subtle: #202C39;
    --lp-border-input: #293646;
    --lp-text-primary: #F1F5F9;
    --lp-text-secondary: #94A3B8;
    --lp-text-muted: #718096;
    --lp-accent-primary: #00A878;
    --lp-accent-hover: #10B981;
    --lp-accent-soft: rgba(0, 168, 120, 0.12);
    --lp-accent-soft-text: #34d399;
    --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    --lp-metric-icon-bg-green: rgba(0, 168, 120, 0.14);
    --lp-metric-icon-color-green: #00A878;
    --lp-metric-icon-bg-slate: #1B2634;
    --lp-metric-icon-color-slate: #94A3B8;
    --lp-tag-bg: rgba(0, 168, 120, 0.14);
    --lp-tag-color: #34d399;
    --lp-stepper-inactive-bg: #18222E;
    --lp-stepper-inactive-text: #94A3B8;
    --lp-stepper-inactive-hover: #202C39;
    --lp-subtabs-bar-bg: #101820;
    --lp-subtab-active-bg: #151D27;
    --lp-subtab-active-text: #00A878;
    --lp-subtab-active-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    --lp-btn-secondary-bg: #1B2634;
    --lp-btn-secondary-hover: #202C39;
    --lp-btn-secondary-border: #293646;
    --lp-btn-secondary-text: #F1F5F9;
    --lp-dropdown-bg: #151D27;
    --lp-dropdown-border: #293646;
    --lp-dropdown-hover: #1B2634;
    --lp-dropdown-text: #F1F5F9;
    --lp-stepper-box-bg: #151D27;
    --lp-uiverse-btn-bg: #151D27;
    --lp-uiverse-btn-border: #293646;
    --lp-uiverse-btn-text: #F1F5F9;
    --primary-color: #00A878;
    --primary-hover: #10B981;
    --bg-main: #0B1118;
    --card-bg: #151D27;
    --border-color: #293646;
    --text-main: #F1F5F9;
    --text-muted: #718096;
  }

  .opp-detail-page {
    width: 100%;
    height: 100%;
    max-height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--lp-bg-main);
    color: var(--lp-text-primary);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }

  /* ── 1. COMPACT 48px TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border);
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

  @media (min-width: 1600px) { .clp-header { padding: 0 28px; } }
  @media (max-width: 1599px) and (min-width: 1440px) { .clp-header { padding: 0 24px; } }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-header { padding: 0 20px; } }
  @media (max-width: 1279px) and (min-width: 1024px) { .clp-header { padding: 0 18px; gap: 10px; } }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header { padding: 0 16px; gap: 12px; height: 48px !important; min-height: 48px !important; flex-wrap: nowrap !important; }
  }
  @media (max-width: 767px) {
    .clp-header { height: auto; min-height: 46px; padding: 6px 10px; flex-wrap: nowrap; gap: 8px; }
  }
  @media (max-width: 429px) {
    .clp-header {
      height: auto !important;
      min-height: 44px !important;
      padding: 5px 8px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 4px !important;
      box-sizing: border-box !important;
    }
    .clp-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      gap: 5px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      overflow: hidden !important;
    }
    .clp-lead-name-col {
      min-width: 0 !important;
      flex: 1 1 auto !important;
      overflow: hidden !important;
    }
    .clp-lead-name-row {
      min-width: 0 !important;
      flex: 1 1 auto !important;
      gap: 5px !important;
      overflow: hidden !important;
    }
    .clp-lead-name,
    html[data-theme="light"] .clp-lead-name,
    [data-theme="light"] .clp-lead-name,
    html[data-theme="dark"] .clp-lead-name,
    [data-theme="dark"] .clp-lead-name {
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      font-size: 13px !important;
      font-weight: 650 !important;
      max-width: 135px !important;
      display: inline-block !important;
    }
    .clp-lead-subtitle {
      display: none !important;
    }
    .uiverse-back-btn,
    html[data-theme="light"] .uiverse-back-btn,
    [data-theme="light"] .uiverse-back-btn,
    html[data-theme="dark"] .uiverse-back-btn,
    [data-theme="dark"] .uiverse-back-btn {
      width: 28px !important;
      min-width: 28px !important;
      max-width: 28px !important;
      height: 28px !important;
      padding: 0 !important;
      justify-content: center !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
      flex: 0 0 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: none !important;
    }
    .uiverse-back-btn .green-box {
      left: 2px !important;
      top: 2px !important;
      width: 22px !important;
      height: 22px !important;
      border-radius: 5px !important;
      padding-left: 5px !important;
    }
    .clp-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      gap: 4px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      flex-shrink: 0 !important;
    }
    .top-stage-dropdown-btn,
    html[data-theme="light"] .top-stage-dropdown-btn,
    [data-theme="light"] .top-stage-dropdown-btn,
    html[data-theme="dark"] .top-stage-dropdown-btn,
    [data-theme="dark"] .top-stage-dropdown-btn {
      height: 29px !important;
      min-height: 29px !important;
      max-height: 29px !important;
      width: 104px !important;
      min-width: 104px !important;
      max-width: 104px !important;
      padding: 0 6px !important;
      font-size: 11px !important;
      font-weight: 600 !important;
      gap: 4px !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
      flex: 0 0 104px !important;
      box-sizing: border-box !important;
      border-width: 1px !important;
    }
    .top-stage-dropdown-btn span {
      max-width: 70px !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
      font-size: 11px !important;
      font-weight: 600 !important;
    }
    .top-create-dropdown-btn {
      display: none !important;
    }
    .top-more-btn,
    html[data-theme="light"] .top-more-btn,
    [data-theme="light"] .top-more-btn,
    html[data-theme="dark"] .top-more-btn,
    [data-theme="dark"] .top-more-btn {
      width: 29px !important;
      min-width: 29px !important;
      max-width: 29px !important;
      height: 29px !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
      flex: 0 0 29px !important;
      box-sizing: border-box !important;
      border-width: 1px !important;
      padding: 0 !important;
    }
    .clp-header-actions .clp-save-btn-compact,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact {
      flex-shrink: 0 !important;
      flex: 0 0 auto !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner {
      height: 29px !important;
      padding: 0 8px !important;
      border-radius: 7px !important;
      box-sizing: border-box !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span {
      font-size: 11px !important;
      gap: 4px !important;
      font-weight: 700 !important;
    }
  }
  @media (max-width: 380px) {
    .clp-header {
      padding: 4px 5px !important;
      gap: 3px !important;
    }
    .clp-header-left {
      gap: 4px !important;
    }
    .clp-lead-name,
    html[data-theme="light"] .clp-lead-name,
    [data-theme="light"] .clp-lead-name,
    html[data-theme="dark"] .clp-lead-name,
    [data-theme="dark"] .clp-lead-name {
      max-width: 100px !important;
      font-size: 12px !important;
    }
    .uiverse-back-btn,
    html[data-theme="light"] .uiverse-back-btn,
    [data-theme="light"] .uiverse-back-btn,
    html[data-theme="dark"] .uiverse-back-btn,
    [data-theme="dark"] .uiverse-back-btn {
      width: 26px !important;
      min-width: 26px !important;
      max-width: 26px !important;
      height: 26px !important;
      flex: 0 0 26px !important;
    }
    .uiverse-back-btn .green-box {
      width: 20px !important;
      height: 20px !important;
      padding-left: 4px !important;
    }
    .clp-header-actions {
      gap: 3px !important;
    }
    .top-stage-dropdown-btn,
    html[data-theme="light"] .top-stage-dropdown-btn,
    [data-theme="light"] .top-stage-dropdown-btn,
    html[data-theme="dark"] .top-stage-dropdown-btn,
    [data-theme="dark"] .top-stage-dropdown-btn {
      height: 27px !important;
      min-height: 27px !important;
      max-height: 27px !important;
      width: 95px !important;
      min-width: 95px !important;
      max-width: 95px !important;
      padding: 0 5px !important;
      font-size: 10px !important;
      flex: 0 0 95px !important;
      box-sizing: border-box !important;
    }
    .top-stage-dropdown-btn span {
      max-width: 62px !important;
      font-size: 10px !important;
    }
    .top-more-btn,
    html[data-theme="light"] .top-more-btn,
    [data-theme="light"] .top-more-btn,
    html[data-theme="dark"] .top-more-btn,
    [data-theme="dark"] .top-more-btn {
      width: 27px !important;
      min-width: 27px !important;
      max-width: 27px !important;
      height: 27px !important;
      flex: 0 0 27px !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner {
      height: 27px !important;
      padding: 0 6px !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span {
      font-size: 10px !important;
      font-weight: 700 !important;
    }
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  /* Proportional Uiverse Go Back Button */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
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
    border-color: var(--lp-accent-primary);
    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.2);
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: var(--lp-accent-primary);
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
    color: var(--lp-text-primary);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  /* 3D Primary Button (Exact Lead Module Match) */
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
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 16px !important;
    height: 32px !important;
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
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 12.5px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
    user-select: none;
  }

  /* Compact variant */
  .clp-save-btn-compact .button-inner,
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 14px !important;
  }
  .clp-save-btn-compact .button-inner span,
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    font-weight: 700 !important;
    gap: 5px !important;
    color: #ffffff !important;
  }
  .clp-save-chevron {
    display: inline-flex !important;
  }

  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.45) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.3) !important;
  }

  /* Match stage dropdown & more button in light theme exactly to dark theme size */
  html[data-theme="light"] .top-stage-dropdown-btn,
  [data-theme="light"] .top-stage-dropdown-btn {
    height: 32px !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    line-height: normal !important;
  }
  html[data-theme="light"] .top-more-btn,
  [data-theme="light"] .top-more-btn {
    width: 32px !important;
    height: 32px !important;
  }

  /* ── 2. METRIC STRIP (5 Cards) ── */
  .clp-metric-strip {
    padding: 10px 24px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border-subtle);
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
  @media (max-width: 429px) {
    .clp-metric-strip {
      padding: 6px 8px !important;
      gap: 7px !important;
    }
  }

  .clp-metric-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: var(--lp-card-shadow);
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
    color: var(--lp-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .clp-metric-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--lp-text-primary);
  }

  @media (max-width: 1439px) {
    .clp-metric-card {
      padding: 8px 12px;
      gap: 10px;
    }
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
    .clp-metric-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 6px !important;
    }
    .clp-metric-icon svg {
      width: 14px !important;
      height: 14px !important;
    }
    .clp-metric-label {
      font-size: 9px !important;
      letter-spacing: 0.3px !important;
    }
    .clp-metric-value {
      font-size: 12px !important;
    }
  }
  @media (max-width: 429px) {
    .clp-metric-card {
      min-width: 122px !important;
      max-width: 165px !important;
      padding: 5px 8px !important;
      gap: 6px !important;
      border-radius: 8px !important;
    }
    .clp-metric-icon {
      width: 24px !important;
      height: 24px !important;
      border-radius: 6px !important;
    }
    .clp-metric-icon svg {
      width: 12px !important;
      height: 12px !important;
    }
    .clp-metric-label {
      font-size: 8.5px !important;
      letter-spacing: 0.2px !important;
    }
    .clp-metric-value {
      font-size: 11px !important;
    }
  }
  @media (max-width: 380px) {
    .clp-metric-card {
      min-width: 112px !important;
      max-width: 150px !important;
      padding: 4px 7px !important;
      gap: 5px !important;
      border-radius: 7px !important;
    }
    .clp-metric-icon {
      width: 22px !important;
      height: 22px !important;
    }
    .clp-metric-icon svg {
      width: 11px !important;
      height: 11px !important;
    }
    .clp-metric-label {
      font-size: 8px !important;
    }
    .clp-metric-value {
      font-size: 10.5px !important;
    }
  }

  /* ── 3. PIPELINE CHEVRON STEPPER ── */
  .stepper-wrapper {
    display: flex;
    width: 100%;
    margin: 8px 0 4px;
    border-radius: 8px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .stepper-wrapper::-webkit-scrollbar { display: none; }

  .step-btn {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 8px 10px 14px;
    font-size: 12px;
    font-weight: 600;
    color: #fff;
    margin-right: -6px;
    cursor: pointer;
    text-decoration: none;
    clip-path: polygon(0% 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 0% 100%, 8px 50%);
    white-space: nowrap;
    transition: all 0.2s ease;
    border: none;
    outline: none;
  }
  .step-btn:first-child {
    clip-path: polygon(8px 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px);
    border-radius: 8px 0 0 8px;
    padding-left: 12px;
  }
  .step-btn:last-child {
    clip-path: polygon(0% 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0% 100%, 8px 50%);
    border-radius: 0 8px 8px 0;
    margin-right: 0;
    padding-right: 12px;
  }
  .step-btn.completed {
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-weight: 600;
  }
  .step-btn.active {
    background: linear-gradient(135deg, var(--lp-accent-primary) 0%, var(--lp-accent-hover) 100%);
    color: #ffffff;
    font-weight: 700;
    box-shadow: inset 0 -2px 0 rgba(0,0,0,0.15), 0 2px 6px rgba(0,168,120,0.25);
  }
  .step-btn.inactive {
    background: var(--lp-stepper-inactive-bg);
    color: var(--lp-stepper-inactive-text);
    font-weight: 500;
  }
  .step-btn.inactive:hover {
    background: var(--lp-stepper-inactive-hover);
    color: var(--lp-text-primary);
  }

  /* ── 4. RESPONSIVE HORIZONTAL STEPPER (LeadScreen Style) ── */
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
      max-width: 100% !important;
      width: 100% !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
      white-space: nowrap !important;
      scrollbar-width: none !important;
      display: flex !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      padding-bottom: 6px !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      width: auto !important;
      box-sizing: border-box !important;
      padding: 7px 12px !important;
    }
    .clp-step-info {
      flex: 0 0 auto !important;
      width: auto !important;
      overflow: visible !important;
    }
    .clp-step-title {
      white-space: nowrap !important;
      display: inline-block !important;
      text-overflow: clip !important;
      overflow: visible !important;
    }
  }

  @media (max-width: 767px) {
    .clp-stepper-bar {
      gap: 8px !important;
      padding: 4px 2px 8px !important;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 7px 12px !important;
      min-height: 38px !important;
    }
  }

  @media (max-width: 429px) {
    .clp-stepper-bar {
      gap: 6px !important;
      padding: 4px 0 8px !important;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 6px 10px !important;
      min-height: 34px !important;
      gap: 6px !important;
      border-radius: 8px !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
    }
    .clp-step-title {
      font-size: 11.5px !important;
    }
  }

  @media (max-width: 380px) {
    .clp-stepper-bar {
      gap: 5px !important;
      padding: 3px 0 6px !important;
    }
    .clp-step-item {
      padding: 5px 8px !important;
      min-height: 32px !important;
      gap: 5px !important;
      border-radius: 7px !important;
    }
    .clp-step-badge {
      width: 17px !important;
      height: 17px !important;
      font-size: 9.5px !important;
    }
    .clp-step-title {
      font-size: 11px !important;
    }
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
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .clp-step-item:hover {
    border-color: var(--lp-accent-primary);
    transform: translateY(-1px);
    box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06);
  }
  .clp-step-item.active {
    background: var(--lp-accent-soft);
    border-color: var(--lp-accent-primary);
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.15);
  }
  .clp-step-badge {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--lp-border-subtle);
    color: var(--lp-text-secondary);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.2s ease;
  }
  .clp-step-item.active .clp-step-badge {
    background: var(--lp-accent-primary);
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
    color: var(--lp-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-step-item.active .clp-step-title {
    color: var(--lp-accent-soft-text);
    font-weight: 700;
  }

  /* Wizard Section Footer Navigation */
  .clp-section-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px 12px 20px;
    margin-top: 0px;
    border-top: none;
    background: transparent;
    box-sizing: border-box;
    gap: 12px;
    width: 100%;
  }
  .clp-btn-nav {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 20px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    border: 1px solid var(--lp-accent-primary, #2563eb);
    background: var(--lp-accent-primary, #2563eb);
    color: #ffffff !important;
  }
  .clp-btn-nav:hover {
    background: var(--lp-accent-hover, #1d4ed8);
    border-color: var(--lp-accent-hover, #1d4ed8);
    color: #ffffff !important;
  }
  .clp-btn-nav-primary {
    background: var(--lp-accent-primary, #2563eb);
    border-color: var(--lp-accent-primary, #2563eb);
    color: #ffffff !important;
  }
  .clp-btn-nav-primary:hover {
    background: var(--lp-accent-hover, #1d4ed8);
    border-color: var(--lp-accent-hover, #1d4ed8);
    color: #ffffff !important;
  }

  /* ── LIVE SUMMARY SIDEBAR STYLES (Matching LeadScreen exactly) ── */
  .clp-live-summary-sidebar {
    position: sticky;
    top: 0;
    height: calc(100vh - 170px);
    max-height: calc(100vh - 170px);
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #edf0f5);
    border-radius: 14px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.2s ease;
    box-sizing: border-box;
    width: 100%;
    min-height: 0;
  }
  @media (max-width: 1023px) {
    .clp-live-summary-sidebar {
      position: static;
      height: auto;
      max-height: none;
      overflow: visible;
      width: 100%;
    }
    .clp-summary-header {
      position: static !important;
      top: auto !important;
      border-radius: 14px 14px 0 0;
    }
  }

  .clp-summary-header {
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
    background: var(--lp-bg-card, #ffffff);
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 5;
  }
  .clp-summary-header-left {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--lp-text-primary, #0f172a);
  }
  .clp-summary-sparkle-icon {
    color: #2563eb;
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

  .clp-summary-actions-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
    background: var(--lp-bg-card-secondary, #f8fafc);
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
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #edf0f5);
    cursor: pointer;
    transition: all 0.15s ease;
    text-decoration: none;
    color: var(--lp-text-secondary, #64748b);
  }
  .clp-summary-action-btn:hover:not(:disabled) {
    border-color: #93c5fd;
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  }
  .clp-summary-action-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .clp-summary-action-icon.call { color: #10b981; }
  .clp-summary-action-icon.email { color: #3b82f6; }
  .clp-summary-action-icon.edit { color: #8b5cf6; }
  .clp-summary-action-icon.delete { color: #ef4444; }
  .clp-summary-action-label {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--lp-text-primary, #0f172a);
  }

  .clp-summary-accordion-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 24px;
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
    overflow-y: auto !important;
    overflow-x: hidden;
    overscroll-behavior: contain;
  }
  @media (max-width: 1023px) {
    .clp-summary-accordion-list {
      max-height: none !important;
      height: auto !important;
      overflow: visible !important;
      overflow-y: visible !important;
      padding-bottom: 16px;
    }
  }

  .clp-summary-section-box {
    border: 1px solid var(--lp-border, #edf0f5);
    border-radius: 10px;
    background: var(--lp-bg-card, #ffffff);
    overflow: hidden;
    flex-shrink: 0;
    transition: border-color 0.18s ease;
  }
  .clp-summary-section-box.is-active-step {
    border-color: #93c5fd;
    box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.15);
  }

  .clp-summary-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 12px;
    cursor: pointer;
    user-select: none;
    background: var(--lp-bg-card-secondary, #f8fafc);
    transition: background 0.15s ease;
  }
  .clp-summary-section-header:hover {
    background: #f1f5f9;
  }

  .clp-summary-section-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 700;
    color: var(--lp-text-primary, #0f172a);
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

  .clp-summary-section-body {
    padding: 8px 12px 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    border-top: 1px solid var(--lp-border-subtle, #EEF1F6);
    background: var(--lp-bg-card, #ffffff);
  }

  .clp-summary-field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    gap: 8px;
  }
  .clp-summary-field-label {
    color: var(--lp-text-muted, #94a3b8);
    font-weight: 500;
    white-space: nowrap;
  }
  .clp-summary-field-val {
    font-weight: 600;
    color: var(--lp-text-primary, #0f172a);
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 155px;
  }
  .clp-summary-field-val.empty-val {
    color: var(--lp-text-muted, #94a3b8);
    font-weight: 400;
  }

  /* ── UTILITY CARD IN LIVE SUMMARY ── */
  .clp-summary-utility-card {
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #edf0f5);
    border-radius: 12px;
    overflow: hidden;
    flex-shrink: 0;
    margin-top: 4px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  }
  .clp-summary-util-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
  }
  .clp-summary-util-row:last-child {
    border-bottom: none;
  }
  .clp-summary-util-btn {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    border: 1px solid var(--lp-border, #edf0f5);
    background: var(--lp-bg-card, #ffffff);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--lp-text-primary, #0f172a);
    transition: all 0.15s ease;
  }
  .clp-summary-util-btn:hover {
    background: var(--lp-bg-card-secondary, #f8fafc);
    border-color: var(--lp-accent-primary, #2563eb);
  }

  /* ── 5. MAIN WORKSPACE & SECTION CARDS ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
  }
  @media (max-width: 767px) { .clp-workspace { padding: 12px 14px 24px; } }

  .clp-main-content-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 330px;
    gap: 20px;
    align-items: flex-start;
    width: 100%;
    box-sizing: border-box;
  }
  @media (max-width: 1023px) {
    .clp-main-content-layout { grid-template-columns: minmax(0, 1fr); }
  }

  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .clp-section-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 10px;
    box-shadow: var(--lp-card-shadow);
    transition: all 0.2s ease;
    overflow: visible;
  }
  .clp-section-card:hover {
    border-color: #94A3B8;
  }
  [data-theme="dark"] .clp-section-card:hover {
    border-color: var(--lp-accent-primary, #00A878);
  }
  .clp-section-header {
    padding: 12px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
    border-bottom: 1px solid var(--lp-border-subtle);
    background: var(--lp-bg-card);
    border-radius: 9px 9px 0 0;
    cursor: pointer;
  }
  .clp-section-card.is-collapsed {
    overflow: hidden;
    border-radius: 10px;
  }
  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
    border-radius: 9px !important;
  }
  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 1px solid rgba(37, 99, 235, 0.25);
  }
  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: var(--lp-accent-soft, rgba(0, 168, 120, 0.12)) !important;
    color: var(--lp-accent-primary, #00A878) !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
  }
  .clp-section-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--lp-text-primary);
  }
  .clp-section-body {
    padding: 20px;
  }
  @media (max-width: 767px) {
    .clp-section-header {
      padding: 10px 14px;
    }
    .clp-section-header-left {
      gap: 10px;
    }
    .clp-section-title {
      font-size: 13px;
    }
    .clp-section-body {
      padding: 12px 14px;
    }
    .clp-connection-card {
      padding: 8px 12px !important;
      min-height: 42px !important;
    }
  }
  @media (max-width: 429px) {
    .clp-section-header {
      padding: 8px 12px;
    }
    .clp-section-header-left {
      gap: 8px;
    }
    .clp-section-number-badge {
      width: 22px;
      height: 22px;
      font-size: 10px;
    }
    .clp-section-title {
      font-size: 12.5px;
    }
    .clp-section-body {
      padding: 10px 12px;
    }
    .clp-connections-grid {
      grid-template-columns: 1fr !important;
      gap: 8px !important;
    }
    .clp-connection-card {
      padding: 7px 10px !important;
      min-height: 38px !important;
      border-radius: 7px !important;
    }
    .clp-connection-icon {
      width: 26px !important;
      height: 26px !important;
      border-radius: 5px !important;
    }
    .clp-connection-icon svg {
      width: 13px !important;
      height: 13px !important;
    }
    .clp-connection-title {
      font-size: 12px !important;
    }
    .clp-connection-sub {
      font-size: 10px !important;
    }
    .clp-connection-btn {
      padding: 3px 8px !important;
      font-size: 10.5px !important;
      height: 24px !important;
      border-radius: 4px !important;
    }
  }
  @media (max-width: 380px) {
    .clp-section-header {
      padding: 7px 10px;
    }
    .clp-section-title {
      font-size: 12px;
    }
    .clp-connection-card {
      padding: 6px 8px !important;
      min-height: 36px !important;
    }
    .clp-connection-icon {
      width: 24px !important;
      height: 24px !important;
    }
    .clp-connection-icon svg {
      width: 12px !important;
      height: 12px !important;
    }
    .clp-connection-title {
      font-size: 11.5px !important;
    }
    .clp-connection-sub {
      font-size: 9.5px !important;
    }
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;
    width: 100%;
  }
  @media (max-width: 1279px) and (min-width: 600px) {
    .details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 599px) {
    .details-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 12px 10px !important;
      align-items: start !important;
    }
    .clp-field-full {
      grid-column: 1 / -1 !important;
    }
    .clp-field-compact {
      grid-column: span 1 !important;
    }
    .clp-input, .clp-select, .clp-textarea {
      font-size: 12px !important;
      padding: 0 10px !important;
      height: 35px !important;
    }
    .clp-textarea {
      padding: 8px 10px !important;
      height: auto !important;
    }
    .clp-label {
      font-size: 11px !important;
      height: 18px !important;
      min-height: 18px !important;
      line-height: 18px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
    }
    .clp-label > span {
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      display: inline-block !important;
    }
    .clp-label .clp-label-action {
      display: none !important;
    }
    .clp-label .clp-label-full-text {
      display: none !important;
    }
    .clp-label .clp-label-compact-text {
      display: inline-block !important;
    }
  }

  .clp-label .clp-label-compact-text {
    display: none;
  }
  .clp-label .clp-label-full-text {
    display: inline-block;
  }

  /* Form inputs & View values */
  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .clp-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--lp-text-secondary);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .clp-required-star { color: #ef4444; margin-left: 3px; }

  .clp-input, .clp-select, .clp-textarea {
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--lp-border-input);
    background: var(--lp-bg-input);
    color: var(--lp-text-primary);
    font-size: 13.5px;
    font-family: inherit;
    outline: none;
    transition: all 0.2s;
  }
  .clp-textarea { height: auto; min-height: 80px; padding: 10px 12px; }
  .clp-input:hover, .clp-select:hover, .clp-textarea:hover {
    border-color: #94A3B8;
  }
  [data-theme="dark"] .clp-input:hover, [data-theme="dark"] .clp-select:hover, [data-theme="dark"] .clp-textarea:hover {
    border-color: #475569;
  }
  .clp-input:focus, .clp-select:focus, .clp-textarea:focus {
    border-color: var(--lp-accent-primary);
    box-shadow: 0 0 0 3px var(--lp-accent-soft);
  }

  /* Modals Overlay */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(15, 14, 30, 0.45); display: flex; align-items: center; justify-content: center; z-index: 1100; backdrop-filter: blur(6px);
  }

  /* ── DARK MODE OVERRIDES: Items & Products (ItemTable) ── */
  [data-theme="dark"] .so-card,
  html[data-theme="dark"] .so-card {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
    box-shadow: var(--lp-card-shadow, 0 4px 20px rgba(0, 0, 0, 0.25)) !important;
  }
  [data-theme="dark"] .so-card-header,
  html[data-theme="dark"] .so-card-header {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .so-card-title,
  html[data-theme="dark"] .so-card-title {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-table-wrap,
  html[data-theme="dark"] .so-table-wrap {
    border-color: var(--lp-border, #293646) !important;
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .so-table th,
  html[data-theme="dark"] .so-table th {
    background: var(--lp-bg-main, #0B1118) !important;
    color: var(--lp-text-secondary, #94A3B8) !important;
    border-bottom-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .so-table td,
  html[data-theme="dark"] .so-table td {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-ti,
  html[data-theme="dark"] .so-ti {
    color: var(--lp-text-primary, #F1F5F9) !important;
    background: transparent !important;
    border-color: transparent !important;
  }
  [data-theme="dark"] .so-ti:hover,
  [data-theme="dark"] .so-ti:focus,
  html[data-theme="dark"] .so-ti:hover,
  html[data-theme="dark"] .so-ti:focus {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .so-ti.num,
  html[data-theme="dark"] .so-ti.num {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-ti.num:focus,
  html[data-theme="dark"] .so-ti.num:focus {
    border-color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .ro-cell,
  html[data-theme="dark"] .ro-cell {
    background: var(--lp-bg-input, #1B2634) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
    border: 1px solid var(--lp-border, #293646);
  }
  [data-theme="dark"] .so-btn-ghost,
  html[data-theme="dark"] .so-btn-ghost {
    background: var(--lp-btn-secondary-bg, #1B2634) !important;
    border-color: var(--lp-btn-secondary-border, #293646) !important;
    color: var(--lp-btn-secondary-text, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-btn-ghost:hover,
  html[data-theme="dark"] .so-btn-ghost:hover {
    background: var(--lp-btn-secondary-hover, #202C39) !important;
    border-color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .so-label,
  html[data-theme="dark"] .so-label {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .so-input,
  html[data-theme="dark"] .so-input {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border-input, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-input input,
  html[data-theme="dark"] .so-input input {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] hr,
  html[data-theme="dark"] hr {
    border-top-color: var(--lp-border-subtle, #202C39) !important;
  }

  /* ── DARK MODE OVERRIDES: Global Addresses (GlobalAddressSection) ── */
  [data-theme="dark"] .search-as-you-type-input-box,
  html[data-theme="dark"] .search-as-you-type-input-box {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border-input, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .dropdown-options-floating-matrix-box,
  html[data-theme="dark"] .dropdown-options-floating-matrix-box {
    background: var(--lp-dropdown-bg, #151D27) !important;
    border-color: var(--lp-dropdown-border, #293646) !important;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item,
  html[data-theme="dark"] .dropdown-option-row-item {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item:hover,
  html[data-theme="dark"] .dropdown-option-row-item:hover {
    background: var(--lp-dropdown-hover, #1B2634) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item .title-bold,
  html[data-theme="dark"] .dropdown-option-row-item .title-bold {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item .sub-details,
  html[data-theme="dark"] .dropdown-option-row-item .sub-details {
    color: var(--lp-text-muted, #718096) !important;
  }
  [data-theme="dark"] .dropdown-action-option-footer-row,
  html[data-theme="dark"] .dropdown-action-option-footer-row {
    background: var(--lp-bg-main, #0B1118) !important;
    border-top-color: var(--lp-border, #293646) !important;
    color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .workspace-empty-grid-notice,
  html[data-theme="dark"] .workspace-empty-grid-notice {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .customer-label,
  html[data-theme="dark"] .customer-label {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }

  /* ── DARK MODE OVERRIDES: Live Summary Sidebar (Matching LeadScreen) ── */
  [data-theme="dark"] .clp-live-summary-sidebar,
  html[data-theme="dark"] .clp-live-summary-sidebar {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    box-shadow: var(--lp-card-shadow, 0 4px 20px rgba(0, 0, 0, 0.25)) !important;
  }
  [data-theme="dark"] .clp-summary-header,
  html[data-theme="dark"] .clp-summary-header {
    background: var(--lp-bg-card, #151D27) !important;
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-header-left,
  html[data-theme="dark"] .clp-summary-header-left {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-sparkle-icon,
  html[data-theme="dark"] .clp-summary-sparkle-icon {
    color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .clp-summary-doctype-badge,
  html[data-theme="dark"] .clp-summary-doctype-badge {
    background: rgba(0, 168, 120, 0.12) !important;
    color: #34d399 !important;
    border-color: rgba(0, 168, 120, 0.3) !important;
  }
  [data-theme="dark"] .clp-summary-actions-grid,
  html[data-theme="dark"] .clp-summary-actions-grid {
    background: var(--lp-bg-main, #0B1118) !important;
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-action-btn,
  html[data-theme="dark"] .clp-summary-action-btn {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled),
  html[data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled) {
    border-color: var(--lp-accent-primary, #00A878) !important;
    background: var(--lp-dropdown-hover, #1B2634) !important;
  }
  [data-theme="dark"] .clp-summary-action-label,
  html[data-theme="dark"] .clp-summary-action-label {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-section-box,
  html[data-theme="dark"] .clp-summary-section-box {
    border-color: var(--lp-border, #293646) !important;
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .clp-summary-section-box.is-active-step,
  html[data-theme="dark"] .clp-summary-section-box.is-active-step {
    border-color: var(--lp-accent-primary, #00A878) !important;
    box-shadow: 0 0 0 1px rgba(0, 168, 120, 0.2) !important;
  }
  [data-theme="dark"] .clp-summary-section-header,
  html[data-theme="dark"] .clp-summary-section-header {
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .clp-summary-section-header:hover,
  html[data-theme="dark"] .clp-summary-section-header:hover {
    background: var(--lp-dropdown-hover, #1B2634) !important;
  }
  [data-theme="dark"] .clp-summary-section-title-wrap,
  html[data-theme="dark"] .clp-summary-section-title-wrap {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-count-badge,
  html[data-theme="dark"] .clp-summary-count-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  [data-theme="dark"] .clp-summary-count-badge.has-filled,
  html[data-theme="dark"] .clp-summary-count-badge.has-filled {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #34d399 !important;
  }
  [data-theme="dark"] .clp-summary-section-body,
  html[data-theme="dark"] .clp-summary-section-body {
    border-top-color: var(--lp-border-subtle, #202C39) !important;
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .clp-summary-field-label,
  html[data-theme="dark"] .clp-summary-field-label {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .clp-summary-field-val,
  html[data-theme="dark"] .clp-summary-field-val {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-field-val.empty-val,
  html[data-theme="dark"] .clp-summary-field-val.empty-val {
    color: var(--lp-text-muted, #718096) !important;
  }
  [data-theme="dark"] .clp-summary-utility-card,
  html[data-theme="dark"] .clp-summary-utility-card {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .clp-summary-util-row,
  html[data-theme="dark"] .clp-summary-util-row {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-util-btn,
  html[data-theme="dark"] .clp-summary-util-btn {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-identity-header,
  html[data-theme="dark"] .clp-summary-identity-header {
    background: var(--lp-bg-card, #151D27) !important;
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-avatar,
  html[data-theme="dark"] .clp-summary-avatar {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #34d399 !important;
  }
  [data-theme="dark"] .clp-summary-identity-name,
  html[data-theme="dark"] .clp-summary-identity-name {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-identity-sub,
  html[data-theme="dark"] .clp-summary-identity-sub {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .clp-summary-util-btn:hover,
  html[data-theme="dark"] .clp-summary-util-btn:hover {
    background: var(--lp-dropdown-hover, #1B2634) !important;
    border-color: var(--lp-accent-primary, #00A878) !important;
  }

  /* ── COUNTRY CODE SELECTOR ── */
  .country-code-trigger {
    width: 80px;
    height: 38px;
    border: 1px solid var(--clp-input-border, var(--lp-border, #293646));
    border-right: none;
    border-radius: 7px 0 0 7px;
    background: var(--clp-card-subtle, var(--lp-bg-card, #151D27));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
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
    background: var(--clp-card-hover, var(--lp-dropdown-hover, #1B2634));
  }

  .country-code-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 140px;
    background: var(--clp-header-bg, var(--lp-bg-card, #151D27));
    border: 1px solid var(--clp-border, var(--lp-border, #293646));
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.4);
  }

  .country-code-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border, var(--lp-border, #293646));
    background: var(--clp-input-bg, var(--lp-bg-input, #0D131A));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    font-size: 12px;
    outline: none;
  }

  .country-code-item {
    padding: 7px 10px;
    font-size: 12px;
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle, var(--lp-border-subtle, #202C39));
  }
  .country-code-item:hover {
    background: var(--clp-primary-tint, rgba(0, 168, 120, 0.18));
    color: var(--clp-primary, #00A878);
  }

  /* ── CURRENCY DROPDOWN (MATCHES COUNTRY CODE DROPDOWN DESIGN) ── */
  .currency-dropdown-trigger {
    width: 100%;
    height: 38px;
    border: 1px solid var(--clp-input-border, var(--lp-border, #293646));
    border-radius: 7px;
    background: var(--clp-card-subtle, var(--lp-bg-card, #151D27));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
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
    background: var(--clp-card-hover, var(--lp-dropdown-hover, #1B2634));
    border-color: var(--lp-accent-primary, #00A878);
  }
  .currency-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    min-width: 140px;
    width: 100%;
    background: var(--clp-header-bg, var(--lp-bg-card, #151D27));
    border: 1px solid var(--clp-border, var(--lp-border, #293646));
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.4);
  }
  .currency-dropdown-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border, var(--lp-border, #293646));
    background: var(--clp-input-bg, var(--lp-bg-input, #0D131A));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    font-size: 12px;
    outline: none;
  }
  .currency-dropdown-item {
    padding: 7px 12px;
    font-size: 12px;
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle, var(--lp-border-subtle, #202C39));
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .currency-dropdown-item:hover, .currency-dropdown-item.is-selected {
    background: var(--clp-primary-tint, rgba(0, 168, 120, 0.18));
    color: var(--clp-primary, #00A878);
  }
`;

const DEFAULT_COUNTRY_CODES = [
  "+971", "+91", "+1", "+44", "+966", "+974", "+968", "+965", "+973",
  "+61", "+65", "+60", "+49", "+33", "+39", "+34", "+31",
  "+64", "+27", "+94", "+92", "+880", "+977", "+960"
];

/* ── SUB-COMPONENT: SEARCHABLE COUNTRY CODE SELECTOR ── */
function SearchableCountryCodeDropdown({ options = [], value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = (options || []).filter(opt =>
    opt && opt.toString().toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '80px', height: '38px', flexShrink: 0 }}>
      <div className="country-code-trigger" onClick={() => setIsOpen(!isOpen)}>
        {value || '+971'}
      </div>
      {isOpen && (
        <div className="country-code-menu">
          <input
            type="text"
            placeholder="Search code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="country-code-search-input"
            autoFocus
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map((code) => (
              <div
                key={code}
                className="country-code-item"
                onClick={() => {
                  onChange(code);
                  setIsOpen(false);
                  setSearchTerm('');
                }}
              >
                {code}
              </div>
            ))
          ) : (
            <div style={{ padding: '8px', fontSize: '11px', color: 'var(--clp-text-muted, #718096)' }}>No match</div>
          )}
        </div>
      )}
    </div>
  );
}

const DEFAULT_CURRENCY_CODES = ["INR", "USD", "EUR", "GBP", "AED", "SAR", "QAR", "OMR", "KWD", "BHD", "JPY", "AUD", "CAD", "SGD", "CNY"];

/* ── SUB-COMPONENT: SEARCHABLE CURRENCY SELECTOR (MATCHES COUNTRY CODE DROPDOWN DESIGN) ── */
function SearchableCurrencyDropdown({ options = [], value, onChange, compact = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allCurrencies = Array.from(new Set([...(options && options.length > 0 ? options : []), ...DEFAULT_CURRENCY_CODES]));

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: compact ? '80px' : '100%', height: compact ? '26px' : '38px', flexShrink: 0 }}>
      <div
        className="currency-dropdown-trigger"
        onClick={() => setIsOpen(!isOpen)}
        style={compact ? {
          height: '26px',
          padding: '2px 8px',
          fontSize: '11.5px',
          borderRadius: '5px'
        } : {}}
      >
        <span>{value || localStorage.getItem('company_currency') || 'INR'}</span>
        <ChevronDown size={compact ? 12 : 14} style={{ opacity: 0.7 }} />
      </div>
      {isOpen && (
        <div className="currency-dropdown-menu" style={{ width: compact ? '120px' : '100%' }}>
          {allCurrencies.map((curr) => (
            <div
              key={curr}
              className={`currency-dropdown-item ${curr === value ? 'is-selected' : ''}`}
              onClick={() => {
                onChange(curr);
                setIsOpen(false);
              }}
            >
              <span>{curr}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LinkedSelectDropdown({ options = [], value, onChange, placeholder = 'Select...', createLabel, onCreateNew, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalized = options.map(opt =>
    typeof opt === 'string'
      ? { value: opt, label: opt }
      : { value: opt.value ?? opt.email ?? opt.name ?? '', label: opt.label ?? opt.name ?? opt.email ?? opt.value ?? '' }
  );
  const selectedOpt = normalized.find(o => o.value === value);

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      <div
        onClick={() => { if (!disabled) setIsOpen(!isOpen); }}
        className="clp-select"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.65 : 1,
          border: isOpen ? '1px solid var(--lp-accent-primary)' : '1px solid var(--lp-border)',
          background: 'var(--lp-bg-input)',
          color: value ? 'var(--lp-text-primary)' : 'var(--lp-text-muted)'
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedOpt ? selectedOpt.label : (value || placeholder)}
        </span>
        <ChevronDown size={14} />
      </div>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'var(--lp-bg-card)',
          border: '1px solid var(--lp-border)',
          borderRadius: '8px',
          marginTop: '4px',
          zIndex: 9999,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.2), var(--lp-card-shadow)',
          maxHeight: '300px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ overflowY: 'auto', flex: 1, maxHeight: '240px' }}>
            {normalized.length > 0 ? normalized.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: value === opt.value ? '700' : '500',
                  color: 'var(--lp-text-primary)',
                  background: value === opt.value ? 'var(--lp-accent-soft)' : 'transparent'
                }}
                onMouseEnter={(e) => { if (value !== opt.value) e.currentTarget.style.background = 'var(--lp-bg-card-hover)'; }}
                onMouseLeave={(e) => { if (value !== opt.value) e.currentTarget.style.background = 'transparent'; }}
              >
                {opt.label}
              </div>
            )) : (
              <div style={{ padding: '10px 12px', fontSize: '12px', color: 'var(--lp-text-muted)' }}>No options available</div>
            )}
          </div>
          {onCreateNew && (
            <div style={{ background: 'var(--lp-bg-card-secondary)', borderTop: '1px solid var(--lp-border)', padding: '4px' }}>
              <div
                onClick={() => {
                  setIsOpen(false);
                  onCreateNew();
                }}
                style={{ padding: '8px 12px', fontSize: '12px', fontWeight: 600, color: 'var(--lp-accent-primary)', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--lp-bg-card-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontSize: '14px', fontWeight: 'bold' }}>+</span> {createLabel || 'Create New'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const PIPELINE_STAGES = [
  "Prospecting",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost"
];

const defaultFormState = {
  series: 'CRM-OPP-.YYYY.-',
  title: '',
  opportunityFrom: 'Lead',
  leadName: '',
  leadId: '',
  status: 'Open',
  visitId: '',
  company: '',
  contactPerson: '',
  jobTitle: '',
  contactEmail: '',
  contactPhoneCode: '',
  contactPhone: '',
  primaryContactCode: '',
  primaryContactNumber: '',
  alternativeNumberCode: '',
  alternativeNumber: '',
  whatsappCode: '',
  whatsapp: '',
  opportunityDate: new Date().toISOString().split('T')[0],
  dealValue: '',
  currency: localStorage.getItem('company_currency') || 'INR',
  stage: 'Qualification',
  probability: 50,
  closingDate: '',
  lossReason: '',
  pipeline: 'Sales',
  opportunityType: 'New Business',
  leadSource: '',
  opportunityOwner: '',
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
};

export default function DetailOpportunityPage() {
  const companyCurrency = useCompanyCurrency();
  const navigate = useNavigate();
  const { id } = useParams();

  // Active wizard step state
  const [activeStep, setActiveStep] = useState("opportunity_party");

  // Main Opportunity form state
  const [formData, setFormData] = useState(defaultFormState);
  const [customValues, setCustomValues] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isOpportunityIdCopied, setIsOpportunityIdCopied] = useState(false);

  // Central Global DocType Customisation Hook
  const oppCustom = useDocTypeCustomization('Opportunity', {
    docstatus: formData?.docstatus || formData?.status,
    id,
    isSaved: true,
    custom_fields: formData?.custom_fields
  });
  const {
    savedLayout,
    customFields,
    refresh: refreshCustomLayout,
    getFieldProperty,
    isFieldHidden,
    isFieldRequired,
    isFieldReadOnly,
    getFieldValue,
    setFieldValue: setCustomFieldValue,
    prepareCustomFieldsForSave,
    getSectionCustomFields,
    getFieldOrder,
    getSectionGridProps,
    registerStandardFields,
    validateForm,
    isSectionHidden,
    getSectionProperty,
    getSectionOrder,
    getSectionNumber,
    getCustomSections,
    getDynamicStepConfig,
    doesSectionBelongToTab
  } = oppCustom;

  // Unified Detail Steps: standard steps aligned with doctypeLayouts and fallback
  const DEFAULT_DETAIL_STEPS = [
    { id: "main_info", key: "main_info", num: "01", label: "Opportunity & Party" },
    { id: "deal_info", key: "deal_info", num: "02", label: "Deal & Financials" },
    { id: "org_info", key: "org_info", num: "03", label: "Organization & Source" },
    { id: "items_locations", key: "items_locations", num: "04", label: "Locations & Items" },
    { id: "additional", key: "additional", num: "05", label: "Additional Information" }
  ];

  // Resolve steps dynamically using getDynamicStepConfig so standard tabs stay intact and custom sections appear cleanly
  const resolvedSteps = useMemo(() => {
    if (typeof getDynamicStepConfig === "function") {
      const dynamic = getDynamicStepConfig(DEFAULT_DETAIL_STEPS, { includeReview: false });
      if (Array.isArray(dynamic) && dynamic.length > 0) {
        return dynamic.map((s, idx) => ({
          id: s.id || s.key,
          key: s.key || s.id,
          num: s.num || String(idx + 1).padStart(2, "0"),
          label: s.label || s.title || `Section ${idx + 1}`,
          is_custom: Boolean(s.is_custom)
        }));
      }
    }
    const resolved = resolveDocumentLayout(formData, DEFAULT_DETAIL_STEPS);
    return resolved.steps;
  }, [getDynamicStepConfig, formData?.custom_fields]);

  const activeSteps = resolvedSteps;

  // Auto-sync activeStep if current activeStep does not match any step
  useEffect(() => {
    if (activeSteps.length > 0) {
      const exists = activeSteps.some(s => (s.id || s.key) === activeStep);
      if (!exists) {
        // If 'opportunity_party' or 'main_info', match whichever exists
        const mainStep = activeSteps.find(s => (s.id || s.key) === 'main_info' || (s.id || s.key) === 'opportunity_party');
        if (mainStep) {
          setActiveStep(mainStep.id || mainStep.key);
        } else {
          setActiveStep(activeSteps[0].id || activeSteps[0].key);
        }
      }
    }
  }, [activeSteps, activeStep]);

  const activeCustomSections = useMemo(() => {
    if (savedLayout && Array.isArray(savedLayout)) {
      return savedLayout.filter(s => s.is_custom && !s.hidden);
    }
    return (formData?.custom_fields?._form_layout || [])
      .filter(s => s.is_custom && !s.hidden);
  }, [savedLayout, formData?.custom_fields]);

  const [isSmallScreen, setIsSmallScreen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 429 : false));

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth <= 429);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Items & Addresses state
  const [items, setItems] = useState([]);
  const [addresses, setAddresses] = useState([]);

  // Connection counts
  const [customerCount, setCustomerCount] = useState(0);
  const [quotationCount, setQuotationCount] = useState(0);

  // Attachments
  const [attachments, setAttachments] = useState([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);

  // Collapsible section cards
  const [collapsedSections, setCollapsedSections] = useState({
    opportunityParty: false,
    financials: false,
    organization: false,
    additional: true
  });

  // Collapsible bottom cards (Connections, Items, Addresses)
  const [isConnectionsExpanded, setIsConnectionsExpanded] = useState(false);
  const [isItemsExpanded, setIsItemsExpanded] = useState(false);
  const [isAddressesExpanded, setIsAddressesExpanded] = useState(false);

  const toggleSection = (sectionKey) => {
    setCollapsedSections(prev => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  // Header Dropdowns
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isTopCreateMenuOpen, setIsTopCreateMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isCustomizeMode, setIsCustomizeMode] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isAssignUserOpen, setIsAssignUserOpen] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState("");

  // Dropdown option states
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const [territoryOptions, setTerritoryOptions] = useState([]);
  const [countryOptions, setCountryOptions] = useState([]);
  const [countryCodes, setCountryCodes] = useState(DEFAULT_COUNTRY_CODES);
  const [stateProvinceOptions, setStateProvinceOptions] = useState([]);
  const [industryOptions, setIndustryOptions] = useState([]);
  const [marketSegmentOptions, setMarketSegmentOptions] = useState([]);
  const [leadSourceOptions, setLeadSourceOptions] = useState([]);
  const [oppTypeOptions, setOppTypeOptions] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [companyOptions, setCompanyOptions] = useState([]);
  const [stageOptions, setStageOptions] = useState([
    "Prospecting",
    "Qualification",
    "Proposal",
    "Negotiation",
    "Closed Won",
    "Closed Lost"
  ]);

  // Sales Stage & Linked DocType Dropdown / Modal states
  const [isStageDropdownOpen, setIsStageDropdownOpen] = useState(false);
  const [showSalesStageModal, setShowSalesStageModal] = useState(false);
  const [isTerritoryDropdownOpen, setIsTerritoryDropdownOpen] = useState(false);
  const [showTerritoryModal, setShowTerritoryModal] = useState(false);
  const [isSourceDropdownOpen, setIsSourceDropdownOpen] = useState(false);
  const [showNewSourceModal, setShowNewSourceModal] = useState(false);
  const [showOppTypeModal, setShowOppTypeModal] = useState(false);
  const [showIndustryModal, setShowIndustryModal] = useState(false);
  const [showMarketSegmentModal, setShowMarketSegmentModal] = useState(false);
  const [showStateModal, setShowStateModal] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [userModalTarget, setUserModalTarget] = useState('opportunityOwner');

  const stageDropdownRef = useRef(null);
  const territoryDropdownRef = useRef(null);
  const sourceDropdownRef = useRef(null);
  const topStageDropdownRef = useRef(null);
  const topCreateMenuRef = useRef(null);
  const moreMenuRef = useRef(null);

  // Close custom dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      // Header dropdowns
      if (topStageDropdownRef.current && !topStageDropdownRef.current.contains(e.target)) {
        setIsStatusDropdownOpen(false);
      }
      if (topCreateMenuRef.current && !topCreateMenuRef.current.contains(e.target)) {
        setIsTopCreateMenuOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }

      // Form body dropdowns
      if (stageDropdownRef.current && !stageDropdownRef.current.contains(e.target)) {
        setIsStageDropdownOpen(false);
      }
      if (territoryDropdownRef.current && !territoryDropdownRef.current.contains(e.target)) {
        setIsTerritoryDropdownOpen(false);
      }
      if (sourceDropdownRef.current && !sourceDropdownRef.current.contains(e.target)) {
        setIsSourceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // File Upload input ref
  const fileInputRef = useRef(null);

  // Field change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setIsDirty(true);
  };

  // Set field directly with auto-save to backend
  const setFieldValue = async (name, value) => {
    const updatedForm = { ...formData, [name]: value };
    setFormData(updatedForm);
    setIsDirty(true);

    try {
      const token = localStorage.getItem('access_token');
      if (!token || !id || id === 'new') return;

      const payload = {
        series: updatedForm.series,
        title: updatedForm.title,
        opportunity_from: updatedForm.opportunityFrom,
        lead_name: updatedForm.leadName,
        status: updatedForm.status,
        visit_id: updatedForm.visitId,
        company: updatedForm.company,
        contact_person: updatedForm.contactPerson,
        job_title: updatedForm.jobTitle,
        contact_email: updatedForm.contactEmail,
        contact_phone: updatedForm.contactPhone ? `${updatedForm.contactPhoneCode || ''} ${updatedForm.contactPhone}`.trim() : '',
        primary_contact_number: updatedForm.primaryContactNumber ? `${updatedForm.primaryContactCode || ''} ${updatedForm.primaryContactNumber}`.trim() : '',
        alternative_number: updatedForm.alternativeNumber ? `${updatedForm.alternativeNumberCode || ''} ${updatedForm.alternativeNumber}`.trim() : '',
        whatsapp: updatedForm.whatsapp ? `${updatedForm.whatsappCode || ''} ${updatedForm.whatsapp}`.trim() : '',
        opportunity_date: updatedForm.opportunityDate || null,
        deal_value: updatedForm.dealValue ? parseFloat(updatedForm.dealValue) : 0,
        currency: updatedForm.currency,
        stage: updatedForm.stage,
        probability: updatedForm.probability ? parseFloat(updatedForm.probability) : 0,
        closing_date: updatedForm.closingDate || null,
        loss_reason: updatedForm.stage === "Closed Lost" ? updatedForm.lossReason : '',
        pipeline: updatedForm.pipeline,
        opportunity_type: updatedForm.opportunityType,
        source: updatedForm.leadSource,
        opportunity_owner: updatedForm.opportunityOwner,
        assigned_to: updatedForm.assignedTo,
        priority: updatedForm.priority,
        noOf_employees: updatedForm.noOfEmployees,
        industry: updatedForm.industry,
        city: updatedForm.city,
        annual_revenue: updatedForm.annualRevenue ? parseFloat(updatedForm.annualRevenue) : 0,
        market_segment: updatedForm.marketSegment,
        state_province: updatedForm.stateProvince,
        website: updatedForm.website,
        country: updatedForm.country,
        territory: updatedForm.territory,
        print_language: updatedForm.printLanguage,
        addresses: addresses.length > 0 ? addresses : [],
        address: updatedForm.address,
        products: updatedForm.products,
        tags: updatedForm.tags,
        notes: updatedForm.notes,
        custom_fields: prepareCustomFieldsForSave(customValues).custom_fields,
        items: items.map(item => ({
          item_code: item.item_code || item.itemCode,
          description: item.description || item.item_name || '',
          qty: item.qty || 0,
          rate: item.rate || 0,
          amount: (item.qty || 0) * (item.rate || 0)
        }))
      };

      await fetch(`${API_BASE_URL}/opportunities/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.error("Auto-saving field error:", err);
    }
  };

  const handleAssignUser = async (userEmail) => {
    await setFieldValue('assignedTo', userEmail);
    setIsAssignUserOpen(false);
  };

  // Auto-save tags
  const autoSaveTags = async (newTagsString) => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token || id === 'new') return;

      const payload = {
        series: formData.series,
        title: formData.title,
        opportunity_from: formData.opportunityFrom,
        lead_name: formData.leadName,
        status: formData.status,
        company: formData.company,
        stage: formData.stage,
        closing_date: formData.closingDate || new Date().toISOString().split('T')[0],
        tags: newTagsString,
        items: items.map(item => ({
          item_code: item.item_code || item.itemCode,
          description: item.description || item.item_name || '',
          qty: item.qty,
          rate: item.rate,
          amount: (item.qty || 0) * (item.rate || 0)
        }))
      };

      await fetch(`${API_BASE_URL}/opportunities/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      console.error("Error auto-saving tags:", error);
    }
  };

  // Fetch opportunity details
  useEffect(() => {
    const fetchOpportunityDetails = async () => {
      if (!id || id === 'new') {
        setIsLoading(false);
        return;
      }
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/opportunities/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const result = await response.json();
          const initialData = result.data || result;

          let formattedDate = '';
          if (initialData.closing_date || initialData.closingDate) {
            const dateObj = new Date(initialData.closing_date || initialData.closingDate);
            if (!isNaN(dateObj.getTime())) {
              formattedDate = dateObj.toISOString().split('T')[0];
            }
          }

          let formattedOppDate = new Date().toISOString().split('T')[0];
          if (initialData.opportunity_date || initialData.opportunityDate) {
            const oppDateObj = new Date(initialData.opportunity_date || initialData.opportunityDate);
            formattedOppDate = oppDateObj.toISOString().split('T')[0];
          }

          const parsePhoneNumber = (phoneStr) => {
            if (!phoneStr || typeof phoneStr !== 'string') return { code: "", number: "" };
            if (phoneStr.includes(" ")) {
              const parts = phoneStr.split(" ");
              return { code: parts[0], number: parts.slice(1).join("").replace(/[^\d\s]/g, '') };
            }
            if (phoneStr.startsWith('+')) {
              const match = phoneStr.match(/^\+(\d{1,4})/);
              if (match) {
                return { code: match[0], number: phoneStr.substring(match[0].length).replace(/[^\d\s]/g, '') };
              }
            }
            return { code: "", number: phoneStr.replace(/[^\d\s]/g, '') };
          };

          const contactPhoneObj = parsePhoneNumber(initialData.contact_phone);
          const primaryContactObj = parsePhoneNumber(initialData.primary_contact_number);
          const alternativeObj = parsePhoneNumber(initialData.alternative_number);
          const whatsappObj = parsePhoneNumber(initialData.whatsapp);

          setAddresses(initialData.addresses || []);

          setFormData({
            series: initialData.series || 'CRM-OPP-.YYYY.-',
            title: initialData.title || '',
            opportunityFrom: initialData.opportunity_from || 'Lead',
            leadName: initialData.lead_name || '',
            leadId: initialData.lead_id || initialData.party_id || '',
            status: initialData.status || 'Open',
            visitId: initialData.visit_id || '',
            company: initialData.company || '',
            contactPerson: initialData.contact_person || '',
            jobTitle: initialData.job_title || '',
            contactEmail: initialData.contact_email || '',
            address: initialData.address || '',
            contactPhoneCode: contactPhoneObj.code,
            contactPhone: contactPhoneObj.number,
            primaryContactCode: primaryContactObj.code,
            primaryContactNumber: primaryContactObj.number,
            alternativeNumberCode: alternativeObj.code,
            alternativeNumber: alternativeObj.number,
            whatsappCode: whatsappObj.code,
            whatsapp: whatsappObj.number,
            opportunityDate: formattedOppDate,
            dealValue: initialData.deal_value || '',
            currency: initialData.currency || companyCurrency || localStorage.getItem('company_currency') || 'INR',
            stage: initialData.stage || 'Qualification',
            probability: initialData.probability || 50,
            closingDate: formattedDate,
            lossReason: initialData.loss_reason || '',
            pipeline: initialData.pipeline || 'Sales',
            opportunityType: initialData.opportunity_type || '',
            leadSource: initialData.source || '',
            assignedTo: initialData.assigned_to || '',
            opportunityOwner: initialData.opportunity_owner || '',
            priority: initialData.priority || 'Medium',
            noOfEmployees: initialData.no_of_employees || '',
            industry: initialData.industry || '',
            city: initialData.city || '',
            annualRevenue: initialData.annual_revenue || '',
            marketSegment: initialData.market_segment || '',
            stateProvince: initialData.state_province || '',
            website: initialData.website || '',
            country: initialData.country || '',
            territory: initialData.territory || '',
            printLanguage: initialData.print_language || 'English',
            products: initialData.products || '',
            tags: initialData.tags || '',
            notes: initialData.notes || '',
            custom_fields: initialData.custom_fields || {},
          });

          setCustomValues(initialData.custom_fields || {});

          const rawItems = initialData.items || [];
          if (rawItems.length > 0) {
            setItems(rawItems.map((item) => ({
              item_code: item.item_code || '',
              item_name: item.description || item.item_name || '',
              description: item.description || '',
              qty: item.qty || 0,
              rate: item.rate || 0,
              amount: item.amount || (item.qty * item.rate) || 0,
              tax: item.tax || 0,
              discount: item.discount || 0,
              total: item.total || item.amount || 0,
            })));
          } else {
            setItems([]);
          }
        }
      } catch (error) {
        console.error("Error fetching opportunity details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOpportunityDetails();
    fetchAttachments();
  }, [id]);

  // Fetch connection counts
  useEffect(() => {
    const fetchCounts = async () => {
      if (!id || id === 'new') return;
      try {
        const token = localStorage.getItem('access_token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const quotRes = await fetch(`${API_BASE_URL}/quotations`, { headers });
        if (quotRes.ok) {
          const quotData = await quotRes.json();
          const allQuots = Array.isArray(quotData) ? quotData : (quotData.data || []);
          const linkedQuots = allQuots.filter(q =>
            (String(q.opportunity) === String(id) || String(q.opportunity_id) === String(id)) &&
            (q.docstatus === 1 || String(q.docstatus) === '1' || (q.docstatus == null && q.status === 'Submitted'))
          );
          setQuotationCount(linkedQuots.length);
        }

        const [oppRes, custRes] = await Promise.all([
          fetch(`${API_BASE_URL}/opportunities/${id}`, { headers }),
          fetch(`${API_BASE_URL}/customers?limit=1000`, { headers })
        ]);
        if (oppRes.ok) {
          const oppData = await oppRes.json();
          if (custRes.ok) {
            const custData = await custRes.json();
            const allCusts = Array.isArray(custData) ? custData : (custData.data || []);
            const linkedCusts = allCusts.filter(c =>
              String(c.custom_fields?.opportunity_id || '') === String(id) ||
              (oppData.opportunity_from === 'Customer' && oppData.lead_name && (c.customer_name === oppData.lead_name || c.id === oppData.lead_name))
            );
            setCustomerCount(linkedCusts.length);
          } else {
            setCustomerCount(oppData.opportunity_from === 'Customer' ? 1 : 0);
          }
        }
      } catch (error) {
        console.error("Error fetching connection counts:", error);
      }
    };

    fetchCounts();
  }, [id]);

  const fetchSources = () => {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    fetch(`${API_BASE_URL}/sources`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.data || (Array.isArray(data) ? data : []);
        setLeadSourceOptions(list.map(s => typeof s === 'string' ? s : (s.name || s.source_name || s)));
      }).catch(() => { });
  };

  const fetchTerritories = () => {
    const token = localStorage.getItem('access_token');
    return fetch(`${API_BASE_URL}/territories`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.territories || data.data || (Array.isArray(data) ? data : []);
        setTerritoryOptions(list.map(t => t.name || t.territory_name || t));
      }).catch(() => { });
  };

  const fetchMarketSegments = () => {
    const token = localStorage.getItem('access_token');
    return fetch(`${API_BASE_URL}/market-segments`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.data || (Array.isArray(data) ? data : []);
        setMarketSegmentOptions(list.map(s => s.name || s.market_segment || s));
      }).catch(() => { });
  };

  const fetchIndustries = () => {
    const token = localStorage.getItem('access_token');
    return fetch(`${API_BASE_URL}/industries`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.data || (Array.isArray(data) ? data : []);
        setIndustryOptions(list.map(i => i.name || i.industry_name || i));
      }).catch(() => { });
  };

  const fetchOppTypes = () => {
    const token = localStorage.getItem('access_token');
    return fetch(`${API_BASE_URL}/opportunity-types`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.data || (Array.isArray(data) ? data : []);
        setOppTypeOptions(list.map(t => t.name || t));
      }).catch(() => { });
  };

  const fetchUsers = () => {
    const token = localStorage.getItem('access_token');
    return fetch(`${API_BASE_URL}/users`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.users || [];
        setOwnerOptions(list.map(u => ({
          email: u.email || u.id || "No Email",
          name: u.full_name || u.first_name || u.username || ""
        })));
      }).catch(() => { });
  };

  const fetchStates = (country) => {
    if (!country) {
      setStateProvinceOptions([]);
      return Promise.resolve();
    }
    const token = localStorage.getItem('access_token');
    return fetch(`${API_BASE_URL}/states?country=${country}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.states || data.data || (Array.isArray(data) ? data : []);
        setStateProvinceOptions(list.map(s => s.name || s.state_name || s));
      }).catch(() => { });
  };

  // Fetch Dropdowns
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const headers = { 'Authorization': `Bearer ${token}` };

    fetchSources();

    fetch(`${API_BASE_URL}/currencies`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.currencies || data.data || (Array.isArray(data) ? data : []);
        setCurrencyOptions(list.map(c => c.name || c.currency_name || c));
      }).catch(() => { });

    fetchTerritories();

    fetch(`${API_BASE_URL}/countries`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.countries || data.data || (Array.isArray(data) ? data : []);
        setCountryOptions(list.map(c => c.name || c.country_name || c));
        const dynamicCodes = Array.from(new Set(list.map(c => c.phone_code).filter(Boolean)));
        if (dynamicCodes.length > 0) {
          setCountryCodes(Array.from(new Set(['+971', '+1', ...dynamicCodes, ...DEFAULT_COUNTRY_CODES])));
        }
      }).catch(() => { });

    fetchMarketSegments();
    fetchIndustries();
    fetchOppTypes();
    fetchUsers();

    fetch(`${API_BASE_URL}/companies`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = data.companies || data.data || (Array.isArray(data) ? data : []);
        setCompanyOptions(list.map(c => c.name || c.company_name || c));
      }).catch(() => { });

    fetch(`${API_BASE_URL}/sales-stages`, { headers })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const raw = Array.isArray(data) ? data : (data.data || []);
        const parsed = raw.map(s => (typeof s === 'object' ? s.name || s.id : s)).filter(Boolean);
        if (parsed.length > 0) {
          setStageOptions(parsed);
        }
      }).catch(() => { });

    fetch(`${API_BASE_URL}/naming-series-setup/Opportunity?t=${Date.now()}`, { headers })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.series_list) {
          const list = data.series_list.split('\n').map(s => s.trim()).filter(Boolean);
          if (list.length > 0) {
            setSeriesOptions(list);
          }
        }
      })
      .catch((e) => console.error('Failed to fetch series for Opportunity:', e));
  }, []);

  // Fetch States when Country changes
  useEffect(() => {
    fetchStates(formData.country);
  }, [formData.country]);

  // Attachments handlers
  const fetchAttachments = async () => {
    if (!id || id === 'new') return;
    setAttachmentsLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/document-attachments/opportunities/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAttachments(data.map(att => ({ ...att, url: att.url.replace('/api', '') })));
      } else {
        setAttachments([]);
      }
    } catch {
      setAttachments([]);
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const token = localStorage.getItem('access_token');
    const uploadData = new FormData();
    uploadData.append('file', files[0]);

    setAttachmentsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/document-attachments/opportunities/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: uploadData
      });
      if (res.ok) {
        const newAtt = await res.json();
        setAttachments(prev => [...prev, { ...newAtt, url: newAtt.url.replace('/api', '') }]);
        e.target.value = '';
        alert('File uploaded successfully!');
      } else {
        const err = await res.json();
        alert(err.detail || 'Upload failed');
      }
    } catch {
      alert('Network error during upload');
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm("Are you sure you want to delete this attachment?")) return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/document-attachments/${attachmentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setAttachments(prev => prev.filter(a => a.id !== attachmentId));
      }
    } catch {
      alert('Failed to delete attachment');
    }
  };

  // Save / Update Opportunity
  const handleUpdate = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        series: formData.series,
        title: formData.title,
        opportunity_from: formData.opportunityFrom,
        lead_name: formData.leadName,
        status: formData.status,
        visit_id: formData.visitId,
        company: formData.company,
        contact_person: formData.contactPerson,
        job_title: formData.jobTitle,
        contact_email: formData.contactEmail,
        contact_phone: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}`.trim() : '',
        primary_contact_number: formData.primaryContactNumber ? `${formData.primaryContactCode || ''} ${formData.primaryContactNumber}`.trim() : '',
        alternative_number: formData.alternativeNumber ? `${formData.alternativeNumberCode || ''} ${formData.alternativeNumber}`.trim() : '',
        whatsapp: formData.whatsapp ? `${formData.whatsappCode || ''} ${formData.whatsapp}`.trim() : '',
        opportunity_date: formData.opportunityDate || null,
        deal_value: formData.dealValue ? parseFloat(formData.dealValue) : 0,
        currency: formData.currency,
        stage: formData.stage,
        probability: formData.probability ? parseFloat(formData.probability) : 0,
        closing_date: formData.closingDate || null,
        loss_reason: formData.stage === "Closed Lost" ? formData.lossReason : '',
        pipeline: formData.pipeline,
        opportunity_type: formData.opportunityType,
        source: formData.leadSource,
        opportunity_owner: formData.opportunityOwner,
        assigned_to: formData.assignedTo,
        priority: formData.priority,
        noOf_employees: formData.noOfEmployees,
        industry: formData.industry,
        city: formData.city,
        annual_revenue: formData.annualRevenue ? parseFloat(formData.annualRevenue) : 0,
        market_segment: formData.marketSegment,
        state_province: formData.stateProvince,
        website: formData.website,
        country: formData.country,
        territory: formData.territory,
        print_language: formData.printLanguage,
        addresses: addresses.length > 0 ? addresses : [],
        address: formData.address,
        products: formData.products,
        tags: formData.tags,
        notes: formData.notes,
        custom_fields: customValues,
        items: items.map(item => ({
          item_code: item.item_code || item.itemCode,
          description: item.description || item.item_name || '',
          qty: item.qty || 0,
          rate: item.rate || 0,
          amount: (item.qty || 0) * (item.rate || 0)
        }))
      };

      const res = await fetch(`${API_BASE_URL}/opportunities/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setIsDirty(false);
        alert("Opportunity successfully updated!");
      } else {
        alert("Failed to update opportunity.");
      }
    } catch (err) {
      console.error("Error updating opportunity:", err);
      alert("An error occurred while updating.");
    } finally {
      setIsSaving(false);
    }
  };

  // Create Customer prefill
  const handleCreateCustomer = () => {
    setIsTopCreateMenuOpen(false);
    const customerData = {
      customer_name: formData.leadName || formData.company,
      customer_type: 'Individual',
      customer_group: '',
      territory: formData.territory || 'All Territories',
      email_id: formData.contactEmail || '',
      mobile_no: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}`.trim() : '',
      primary_contact_number: formData.contactPhone ? `${formData.contactPhoneCode || ''} ${formData.contactPhone}`.trim() : '',
      opportunity_id: id
    };
    sessionStorage.setItem('customerPrefillData', JSON.stringify(customerData));
    navigate(`/customers/new?opportunity_id=${id}`, { state: { returnUrl: `/opportunity/${id}` } });
  };

  // Create Quotation prefill
  const handleCreateQuotation = () => {
    setIsTopCreateMenuOpen(false);
    const quotationData = {
      opportunity_id: id,
      lead_id: formData.opportunityFrom === 'Lead' ? formData.leadId : null,
      party: formData.opportunityFrom === 'Lead' ? formData.leadId : (formData.leadName || formData.company),
      customer_name: formData.leadName || formData.company,
      company: formData.company,
      email: formData.contactEmail,
      phone: formData.contactPhone,
      currency: formData.currency || companyCurrency || localStorage.getItem('company_currency') || 'INR',
      territory: formData.territory || '',
      sales_person: formData.assignedTo || '',
      items: items || [],
      addresses: addresses || []
    };
    sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData));
    sessionStorage.removeItem('quotationCreateFormState');
    sessionStorage.removeItem('fetchedOpportunityId');
    navigate(`/quotations/new?opportunity_id=${id}`, { state: { returnTo: `/opportunity/${id}` } });
  };

  const companyDisplayName = formData.company || formData.leadName || 'Opportunity';
  const initials = companyDisplayName.substring(0, 2).toUpperCase();

  const formattedDealValue = formData.dealValue
    ? `${formData.currency || companyCurrency || 'INR'} ${Number(formData.dealValue).toLocaleString()}`
    : '—';

  // Live Summary state
  const [openSummarySection, setOpenSummarySection] = useState("deal_details");
  const [isAddingSidebarTagInline, setIsAddingSidebarTagInline] = useState(false);
  const [sidebarTagInput, setSidebarTagInput] = useState("");

  const getFileIcon = (fileName = "") => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return <ImageIcon size={14} />;
    if (["pdf"].includes(ext)) return <FileText size={14} />;
    if (["doc", "docx"].includes(ext)) return <FileText size={14} />;
    if (["xls", "xlsx"].includes(ext)) return <FileSpreadsheet size={14} />;
    return <Paperclip size={14} />;
  };

  // Duplicate Opportunity handler
  const handleDuplicateOpportunity = () => {
    const duplicateData = { ...formData };
    delete duplicateData.id;
    delete duplicateData.created_at;
    delete duplicateData.updated_at;
    delete duplicateData.series;

    navigate('/opportunities/new', { state: { initialData: duplicateData, isEditing: false } });
  };

  // Delete Opportunity handler
  const handleDeleteOpportunity = async () => {
    if (!window.confirm("Are you sure you want to delete this opportunity? This action cannot be undone.")) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/opportunities/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Opportunity deleted successfully.");
        navigate("/opportunity");
      } else {
        alert("Failed to delete opportunity.");
      }
    } catch {
      alert("Network error while deleting opportunity.");
    }
  };

  // Editable summary field component matching LeadScreen & original CRM.34.4
  const EditableSummaryField = ({ label, value, fieldName, type = 'text', options = null, placeholder = '—' }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value || '');

    useEffect(() => {
      setTempValue(value !== undefined && value !== null ? value : '');
    }, [value]);

    const handleCommit = () => {
      setIsEditing(false);
      if (tempValue !== (value || '')) {
        setFieldValue(fieldName, tempValue);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleCommit();
      } else if (e.key === 'Escape') {
        setTempValue(value || '');
        setIsEditing(false);
      }
    };

    return (
      <div className="clp-summary-field-row" style={{ minHeight: '26px' }}>
        <span className="clp-summary-field-label">{label}</span>
        {isEditing ? (
          fieldName === 'currency' ? (
            <SearchableCurrencyDropdown
              options={options}
              value={tempValue}
              onChange={(newVal) => {
                setTempValue(newVal);
                setIsEditing(false);
                setFieldValue(fieldName, newVal);
              }}
              compact={true}
            />
          ) : options && Array.isArray(options) ? (
            <select
              value={tempValue}
              onChange={(e) => {
                const newVal = e.target.value;
                setTempValue(newVal);
                setIsEditing(false);
                setFieldValue(fieldName, newVal);
              }}
              onBlur={() => setIsEditing(false)}
              autoFocus
              style={{
                fontSize: '11.5px',
                padding: '2px 6px',
                borderRadius: '5px',
                border: '1px solid var(--lp-accent-primary, #2563eb)',
                background: 'var(--lp-bg-input, #ffffff)',
                color: 'var(--lp-text-primary, #0f172a)',
                outline: 'none',
                maxWidth: '160px',
                fontFamily: 'inherit'
              }}
            >
              <option value="">{placeholder || 'Select...'}</option>
              {options.map((opt) => {
                const val = typeof opt === 'string' ? opt : (opt.name || opt.value || opt.label || opt.email);
                const lbl = typeof opt === 'string' ? opt : (opt.label || opt.name || opt.value || opt.email);
                return <option key={val} value={val}>{lbl}</option>;
              })}
            </select>
          ) : (
            <input
              type={type}
              value={tempValue}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                const newVal = e.target.value;
                setTempValue(newVal);
                if (type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(newVal) && newVal !== (value || '')) {
                  setFieldValue(fieldName, newVal);
                }
              }}
              onBlur={handleCommit}
              onKeyDown={handleKeyDown}
              autoFocus
              placeholder={placeholder}
              style={{
                fontSize: '11.5px',
                padding: '2px 6px',
                borderRadius: '5px',
                border: '1px solid var(--lp-accent-primary, #2563eb)',
                background: 'var(--lp-bg-input, #ffffff)',
                color: 'var(--lp-text-primary, #0f172a)',
                outline: 'none',
                maxWidth: '160px',
                width: '100%',
                fontFamily: 'inherit'
              }}
            />
          )
        ) : (
          <span
            className={`clp-summary-field-val ${value ? '' : 'empty-val'}`}
            onClick={() => setIsEditing(true)}
            title="Click to edit"
            style={{
              cursor: 'pointer',
              borderBottom: '1px dashed transparent',
              transition: 'all 0.15s ease',
              padding: '1px 3px',
              borderRadius: '3px',
              fontStyle: !value && placeholder && placeholder !== '—' ? 'italic' : 'normal'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderBottomColor = 'var(--lp-accent-primary, #2563eb)';
              e.currentTarget.style.backgroundColor = 'rgba(37, 99, 235, 0.06)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderBottomColor = 'transparent';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            {value ? String(value) : placeholder}
          </span>
        )}
      </div>
    );
  };

  // Standard field descriptors with renderers for React-level layout customization & cross-section field movement
  const standardFields = [
    {
      fieldname: 'status',
      label: 'Status',
      required: false,
      order: 7,
      render: () => !getFieldProperty('status', { hidden: false }).hidden && (
        <div key="status" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('status', { label: 'Status' }).label}{getFieldProperty('status', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <select
            className="clp-select"
            name="status"
            value={formData.status}
            onChange={handleChange}
            disabled={getFieldProperty('status', {}).read_only}
          >
            <option value="Open">Open</option>
            <option value="Quotation">Quotation</option>
            <option value="Converted">Converted</option>
            <option value="Lost">Lost</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'series',
      label: 'Series',
      required: false,
      order: 1,
      render: () => !getFieldProperty('series', { hidden: false }).hidden && (
        <div key="series" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('series', { label: 'Series' }).label}{getFieldProperty('series', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <ClickToCopy text={formData.series || (id !== 'new' ? id : '')} disabled={true}>
            <input
              type="text"
              className="clp-input"
              value={formData.series || (id !== 'new' ? id : 'OPP-NEW')}
              readOnly
              disabled
              style={{ backgroundColor: "var(--clp-bg-subtle, #f1f5f9)", cursor: "pointer" }}
              title="Click to copy Series"
            />
          </ClickToCopy>
        </div>
      )
    },
    {
      fieldname: 'title',
      label: 'Opportunity Title',
      required: true,
      order: 2,
      render: () => !getFieldProperty('title', { hidden: false }).hidden && (
        <div key="title" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('title', { label: 'Opportunity Title' }).label} <span className="clp-required-star">*</span></span>
          </label>
          <input
            type="text"
            className="clp-input"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Enterprise License"
            disabled={getFieldProperty('title', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'opportunity_from',
      label: 'Opportunity From',
      required: true,
      order: 3,
      render: () => !getFieldProperty('opportunity_from', { hidden: false }).hidden && (
        <div key="opportunity_from" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('opportunity_from', { label: 'Opportunity From' }).label} <span className="clp-required-star">*</span></span>
          </label>
          <select className="clp-select" name="opportunityFrom" value={formData.opportunityFrom} onChange={handleChange} disabled={getFieldProperty('opportunity_from', {}).read_only}>
            <option value="Lead">Lead</option>
            <option value="Customer">Customer</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'lead_name',
      label: 'Lead Name',
      required: true,
      order: 4,
      render: () => !getFieldProperty('lead_name', { hidden: false }).hidden && (
        <div key="lead_name" className="clp-form-group">
          <label className="clp-label">
            <span>{formData.opportunityFrom === 'Customer' ? 'Customer Name' : (getFieldProperty('lead_name', { label: 'Lead Name' }).label)} <span className="clp-required-star">*</span></span>
          </label>
          <input
            type="text"
            className="clp-input"
            name="leadName"
            value={formData.leadName}
            onChange={handleChange}
            placeholder="Contact or Company Name"
            disabled={getFieldProperty('lead_name', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'company',
      label: 'Company',
      required: true,
      order: 5,
      render: () => !getFieldProperty('company', { hidden: false }).hidden && (
        <div key="company" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('company', { label: 'Company' }).label} <span className="clp-required-star">*</span></span>
          </label>
          <input
            type="text"
            className="clp-input"
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder="Company name"
            disabled={getFieldProperty('company', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'opportunity_date',
      label: 'Opportunity Date',
      required: false,
      order: 6,
      render: () => !getFieldProperty('opportunity_date', { hidden: false }).hidden && (
        <div key="opportunity_date" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('opportunity_date', { label: 'Opportunity Date' }).label}{getFieldProperty('opportunity_date', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <input
            type="date"
            className="clp-input"
            name="opportunityDate"
            value={formData.opportunityDate}
            onChange={handleChange}
            disabled={getFieldProperty('opportunity_date', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'contact_person',
      label: 'Contact Person',
      required: false,
      order: 7,
      render: () => !getFieldProperty('contact_person', { hidden: false }).hidden && (
        <div key="contact_person" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('contact_person', { label: 'Contact Person' }).label}{getFieldProperty('contact_person', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <input
            type="text"
            className="clp-input"
            name="contactPerson"
            value={formData.contactPerson}
            onChange={handleChange}
            placeholder="Key person name"
            disabled={getFieldProperty('contact_person', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'job_title',
      label: 'Job Title',
      required: false,
      order: 8,
      render: () => !getFieldProperty('job_title', { hidden: false }).hidden && (
        <div key="job_title" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('job_title', { label: 'Job Title' }).label}{getFieldProperty('job_title', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <input
            type="text"
            className="clp-input"
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            placeholder="e.g. VP Operations"
            disabled={getFieldProperty('job_title', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'contact_email',
      label: 'Contact Email',
      required: false,
      order: 9,
      render: () => !getFieldProperty('contact_email', { hidden: false }).hidden && (
        <div key="contact_email" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('contact_email', { label: 'Email' }).label}{getFieldProperty('contact_email', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <input
            type="email"
            className="clp-input"
            name="contactEmail"
            value={formData.contactEmail}
            onChange={handleChange}
            placeholder="email@example.com"
            disabled={getFieldProperty('contact_email', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'contact_phone',
      label: 'Contact Phone',
      required: false,
      order: 10,
      render: () => !getFieldProperty('contact_phone', { hidden: false }).hidden && (
        <div key="contact_phone" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('contact_phone', { label: 'Contact Phone' }).label}{getFieldProperty('contact_phone', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <div style={{ display: "flex", width: "100%" }}>
            <SearchableCountryCodeDropdown
              options={countryCodes}
              value={formData.contactPhoneCode}
              onChange={(code) => setFormData(prev => ({ ...prev, contactPhoneCode: code }))}
            />
            <input
              type="tel"
              className="clp-input"
              style={{ borderRadius: "0 8px 8px 0" }}
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              placeholder="Phone number"
              disabled={getFieldProperty('contact_phone', {}).read_only}
            />
          </div>
        </div>
      )
    },
    {
      fieldname: 'primary_contact_number',
      label: 'Primary Contact Number',
      required: false,
      order: 11,
      render: () => !getFieldProperty('primary_contact_number', { hidden: false }).hidden && (
        <div key="primary_contact_number" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('primary_contact_number', { label: 'Primary Contact Number' }).label}{getFieldProperty('primary_contact_number', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <div style={{ display: "flex", width: "100%" }}>
            <SearchableCountryCodeDropdown
              options={countryCodes}
              value={formData.primaryContactCode}
              onChange={(code) => setFormData(prev => ({ ...prev, primaryContactCode: code }))}
            />
            <input
              type="tel"
              className="clp-input"
              style={{ borderRadius: "0 8px 8px 0" }}
              name="primaryContactNumber"
              value={formData.primaryContactNumber}
              onChange={handleChange}
              placeholder="Primary number"
              disabled={getFieldProperty('primary_contact_number', {}).read_only}
            />
          </div>
        </div>
      )
    },
    {
      fieldname: 'alternative_number',
      label: 'Alternative Number',
      required: false,
      order: 12,
      render: () => !getFieldProperty('alternative_number', { hidden: false }).hidden && (
        <div key="alternative_number" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('alternative_number', { label: 'Alternative Number' }).label}{getFieldProperty('alternative_number', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <div style={{ display: "flex", width: "100%" }}>
            <SearchableCountryCodeDropdown
              options={countryCodes}
              value={formData.alternativeNumberCode}
              onChange={(code) => setFormData(prev => ({ ...prev, alternativeNumberCode: code }))}
            />
            <input
              type="tel"
              className="clp-input"
              style={{ borderRadius: "0 8px 8px 0" }}
              name="alternativeNumber"
              value={formData.alternativeNumber}
              onChange={handleChange}
              placeholder="Alternative number"
              disabled={getFieldProperty('alternative_number', {}).read_only}
            />
          </div>
        </div>
      )
    },
    {
      fieldname: 'whatsapp',
      label: 'WhatsApp',
      required: false,
      order: 13,
      render: () => !getFieldProperty('whatsapp', { hidden: false }).hidden && (
        <div key="whatsapp" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('whatsapp', { label: 'WhatsApp' }).label}{getFieldProperty('whatsapp', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <div style={{ display: "flex", width: "100%" }}>
            <SearchableCountryCodeDropdown
              options={countryCodes}
              value={formData.whatsappCode || formData.contactPhoneCode}
              onChange={(code) => setFormData(prev => ({ ...prev, whatsappCode: code }))}
            />
            <input
              type="tel"
              className="clp-input"
              style={{ borderRadius: "0 8px 8px 0" }}
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleChange}
              placeholder="WhatsApp number"
              disabled={getFieldProperty('whatsapp', {}).read_only}
            />
          </div>
        </div>
      )
    },
    {
      fieldname: 'website',
      label: 'Website',
      required: false,
      order: 14,
      render: () => !getFieldProperty('website', { hidden: false }).hidden && (
        <div key="website" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('website', { label: 'Website' }).label}{getFieldProperty('website', {}).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <input
            type="text"
            className="clp-input"
            name="website"
            value={formData.website}
            onChange={handleChange}
            placeholder="https://example.com"
            disabled={getFieldProperty('website', {}).read_only}
          />
        </div>
      )
    }
  ];

  const standardDealFields = [
    {
      fieldname: 'territory',
      label: 'Territory',
      required: false,
      order: 1,
      render: () => (
        <div
          key="territory"
          className="clp-form-group"
          style={{ position: "relative", zIndex: isTerritoryDropdownOpen ? 150 : 1 }}
          ref={territoryDropdownRef}
        >
          <label className="clp-label">
            <span>Territory</span>
          </label>
          <div
            onClick={() => setIsTerritoryDropdownOpen(!isTerritoryDropdownOpen)}
            className="clp-select"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              border: isTerritoryDropdownOpen ? "1px solid var(--lp-accent-primary)" : "1px solid var(--lp-border)",
              background: "var(--lp-bg-input)",
              color: formData.territory ? "var(--lp-text-primary)" : "var(--lp-text-muted)"
            }}
          >
            <span>{formData.territory || "Select territory..."}</span>
            <ChevronDown size={14} />
          </div>

          {isTerritoryDropdownOpen && (
            <div style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              background: "var(--lp-bg-card)",
              border: "1px solid var(--lp-border)",
              borderRadius: "8px",
              marginTop: "4px",
              zIndex: 9999,
              boxShadow: "0 12px 30px rgba(0, 0, 0, 0.2), var(--lp-card-shadow)",
              maxHeight: "360px",
              display: "flex",
              flexDirection: "column"
            }}>
              <div style={{ overflowY: "auto", flex: 1, maxHeight: "240px" }}>
                {territoryOptions
                  .map((t) => (
                    <div
                      key={t}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, territory: t }));
                        setIsTerritoryDropdownOpen(false);
                        setIsDirty(true);
                      }}
                      style={{
                        padding: "8px 12px", cursor: "pointer", fontSize: "13px",
                        fontWeight: formData.territory === t ? "700" : "500",
                        color: "var(--lp-text-primary)",
                        background: formData.territory === t ? "var(--lp-accent-soft)" : "transparent"
                      }}
                      onMouseEnter={(e) => { if (formData.territory !== t) e.currentTarget.style.background = "var(--lp-bg-card-hover)"; }}
                      onMouseLeave={(e) => { if (formData.territory !== t) e.currentTarget.style.background = "transparent"; }}
                    >
                      {t}
                    </div>
                  ))}
              </div>
              <div style={{ background: "var(--lp-bg-card-secondary)", borderTop: "1px solid var(--lp-border)", padding: "4px" }}>
                <div
                  onClick={() => {
                    setIsTerritoryDropdownOpen(false);
                    setShowTerritoryModal(true);
                  }}
                  style={{ padding: "8px 12px", fontSize: "12px", fontWeight: 600, color: "var(--lp-accent-primary)", cursor: "pointer", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--lp-bg-card-hover)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <span style={{ fontSize: "14px", fontWeight: "bold" }}>+</span> Create a new Territory
                </div>
              </div>
            </div>
          )}
        </div>
      )
    },
    {
      fieldname: 'currency',
      label: 'Currency',
      required: false,
      order: 2,
      render: () => (
        <div key="currency" className="clp-form-group" style={{ position: 'relative' }}>
          <label className="clp-label"><span>Currency</span></label>
          <SearchableCurrencyDropdown
            options={currencyOptions}
            value={formData.currency}
            onChange={(val) => {
              setFormData(prev => ({ ...prev, currency: val }));
              setIsDirty(true);
            }}
          />
        </div>
      )
    },
    {
      fieldname: 'stage',
      label: 'Sales Stage',
      required: true,
      order: 3,
      render: () => (
        <div
          key="stage"
          className="clp-form-group"
          style={{ position: "relative", zIndex: isStageDropdownOpen ? 150 : 1 }}
          ref={stageDropdownRef}
        >
          <label className="clp-label">
            <span>Sales Stage</span>
          </label>
          <div
            onClick={() => setIsStageDropdownOpen(!isStageDropdownOpen)}
            className="clp-select"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              border: isStageDropdownOpen ? "1px solid var(--lp-accent-primary)" : "1px solid var(--lp-border)",
              background: "var(--lp-bg-input)",
              color: formData.stage ? "var(--lp-text-primary)" : "var(--lp-text-muted)"
            }}
          >
            <span>{formData.stage || "Select stage..."}</span>
            <ChevronDown size={14} />
          </div>

          {isStageDropdownOpen && (
            <div style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              background: "var(--lp-bg-card)",
              border: "1px solid var(--lp-border)",
              borderRadius: "8px",
              marginTop: "4px",
              zIndex: 9999,
              boxShadow: "0 12px 30px rgba(0, 0, 0, 0.2), var(--lp-card-shadow)",
              maxHeight: "360px",
              display: "flex",
              flexDirection: "column"
            }}>
              <div style={{ overflowY: "auto", flex: 1, maxHeight: "240px" }}>
                {stageOptions
                  .map((s) => (
                    <div
                      key={s}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, stage: s }));
                        setIsStageDropdownOpen(false);
                        setIsDirty(true);
                      }}
                      style={{
                        padding: "8px 12px", cursor: "pointer", fontSize: "13px",
                        fontWeight: formData.stage === s ? "700" : "500",
                        color: "var(--lp-text-primary)",
                        background: formData.stage === s ? "var(--lp-accent-soft)" : "transparent"
                      }}
                      onMouseEnter={(e) => { if (formData.stage !== s) e.currentTarget.style.background = "var(--lp-bg-card-hover)"; }}
                      onMouseLeave={(e) => { if (formData.stage !== s) e.currentTarget.style.background = "transparent"; }}
                    >
                      {s}
                    </div>
                  ))}
              </div>
              <div style={{ background: "var(--lp-bg-card-secondary)", borderTop: "1px solid var(--lp-border)", padding: "4px" }}>
                <div
                  onClick={() => {
                    setIsStageDropdownOpen(false);
                    setShowSalesStageModal(true);
                  }}
                  style={{ padding: "8px 12px", fontSize: "12px", fontWeight: 600, color: "var(--lp-accent-primary)", cursor: "pointer", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--lp-bg-card-hover)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <span style={{ fontSize: "14px", fontWeight: "bold" }}>+</span> Create a new Sales Stage
                </div>
              </div>
            </div>
          )}
        </div>
      )
    },
    {
      fieldname: 'probability',
      label: 'Probability',
      required: false,
      order: 4,
      render: () => (
        <div key="probability" className="clp-form-group">
          <label className="clp-label"><span>Probability</span></label>
          <select
            className="clp-select"
            name="probability"
            value={formData.probability !== undefined && formData.probability !== null ? String(formData.probability) : "50"}
            onChange={(e) => handleChange({ target: { name: 'probability', value: Number(e.target.value) } })}
          >
            <option value="25">Cool</option>
            <option value="50">Warm</option>
            <option value="75">Hot</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'deal_value',
      label: 'Opportunity Amount (Deal Value)',
      required: false,
      order: 5,
      render: () => (
        <div key="deal_value" className="clp-form-group">
          <label className="clp-label">
            <span className="clp-label-full-text">Opportunity Amount (Deal Value)</span>
            <span className="clp-label-compact-text">Deal Value</span>
          </label>
          <input
            type="number"
            className="clp-input"
            style={{ textAlign: 'right' }}
            name="dealValue"
            value={formData.dealValue}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>
      )
    },
    {
      fieldname: 'closing_date',
      label: 'Expected Closing Date',
      required: true,
      order: 6,
      render: () => !getFieldProperty('closing_date', { hidden: false }).hidden && (
        <div key="closing_date" className="clp-form-group">
          <label className="clp-label">
            <span>{getFieldProperty('closing_date', { label: 'Expected Closing Date' }).label}{getFieldProperty('closing_date', { required: true }).required && <span className="clp-required-star">*</span>}</span>
          </label>
          <input
            type="date"
            className="clp-input"
            name="closingDate"
            value={formData.closingDate || ''}
            onChange={handleChange}
            disabled={false}
            readOnly={false}
            required={getFieldProperty('closing_date', { required: true }).required}
          />
        </div>
      )
    }
  ];

  const standardOrgFields = [
    {
      fieldname: 'lead_source',
      label: 'Lead Source',
      required: false,
      order: 1,
      render: () => (
        <div key="lead_source" className="clp-form-group" ref={sourceDropdownRef} style={{ position: "relative" }}>
          <label className="clp-label"><span>Lead Source</span></label>
          <div
            onClick={() => setIsSourceDropdownOpen(!isSourceDropdownOpen)}
            className="clp-select"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              border: isSourceDropdownOpen ? "1px solid var(--lp-accent-primary)" : "1px solid var(--lp-border)",
              background: "var(--lp-bg-input)",
              color: formData.leadSource ? "var(--lp-text-primary)" : "var(--lp-text-muted)"
            }}
          >
            <span>{formData.leadSource || "Select source..."}</span>
            <ChevronDown size={14} />
          </div>

          {isSourceDropdownOpen && (
            <div style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              background: "var(--lp-bg-card)",
              border: "1px solid var(--lp-border)",
              borderRadius: "8px",
              marginTop: "4px",
              zIndex: 9999,
              boxShadow: "0 12px 30px rgba(0, 0, 0, 0.2), var(--lp-card-shadow)",
              maxHeight: "360px",
              display: "flex",
              flexDirection: "column"
            }}>
              <div style={{ overflowY: "auto", flex: 1, maxHeight: "240px" }}>
                {leadSourceOptions
                  .map((s) => (
                    <div
                      key={s}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, leadSource: s }));
                        setIsSourceDropdownOpen(false);
                        setIsDirty(true);
                      }}
                      style={{
                        padding: "8px 12px", cursor: "pointer", fontSize: "13px",
                        fontWeight: formData.leadSource === s ? "700" : "500",
                        color: "var(--lp-text-primary)",
                        background: formData.leadSource === s ? "var(--lp-accent-soft)" : "transparent"
                      }}
                      onMouseEnter={(e) => { if (formData.leadSource !== s) e.currentTarget.style.background = "var(--lp-bg-card-hover)"; }}
                      onMouseLeave={(e) => { if (formData.leadSource !== s) e.currentTarget.style.background = "transparent"; }}
                    >
                      {s}
                    </div>
                  ))}
              </div>
              <div style={{ background: "var(--lp-bg-card-secondary)", borderTop: "1px solid var(--lp-border)", padding: "4px" }}>
                <div
                  onClick={() => {
                    setIsSourceDropdownOpen(false);
                    setShowNewSourceModal(true);
                  }}
                  style={{ padding: "8px 12px", fontSize: "12px", fontWeight: 600, color: "var(--lp-accent-primary)", cursor: "pointer", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--lp-bg-card-hover)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <span style={{ fontSize: "14px", fontWeight: "bold" }}>+</span> Create a new Lead Source
                </div>
              </div>
            </div>
          )}
        </div>
      )
    },
    {
      fieldname: 'opportunity_type',
      label: 'Opportunity Type',
      required: false,
      order: 2,
      render: () => (
        <div key="opportunity_type" className="clp-form-group">
          <label className="clp-label"><span>Opportunity Type</span></label>
          <LinkedSelectDropdown
            options={Array.from(new Set(['New Business', 'Existing Business', 'Renewal', 'Upgrade', ...oppTypeOptions]))}
            value={formData.opportunityType}
            onChange={(val) => { setFormData(prev => ({ ...prev, opportunityType: val })); setIsDirty(true); }}
            placeholder="Select type..."
            createLabel="Create a new Opportunity Type"
            onCreateNew={() => setShowOppTypeModal(true)}
          />
        </div>
      )
    },
    {
      fieldname: 'priority',
      label: 'Priority',
      required: false,
      order: 3,
      render: () => (
        <div key="priority" className="clp-form-group">
          <label className="clp-label"><span>Priority</span></label>
          <select className="clp-select" name="priority" value={formData.priority} onChange={handleChange}>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'opportunity_owner',
      label: 'Opportunity Owner',
      required: false,
      order: 4,
      render: () => (
        <div key="opportunity_owner" className="clp-form-group">
          <label className="clp-label"><span>Opportunity Owner</span></label>
          <LinkedSelectDropdown
            options={ownerOptions.map(u => ({ value: u.email, label: u.name || u.email }))}
            value={formData.opportunityOwner}
            onChange={(val) => { setFormData(prev => ({ ...prev, opportunityOwner: val })); setIsDirty(true); }}
            placeholder="Select owner..."
            createLabel="Create a new User"
            onCreateNew={() => { setUserModalTarget('opportunityOwner'); setShowCreateUserModal(true); }}
          />
        </div>
      )
    },
    {
      fieldname: 'assigned_to',
      label: 'Assigned To',
      required: false,
      order: 5,
      render: () => (
        <div key="assigned_to" className="clp-form-group">
          <label className="clp-label"><span>Assigned To</span></label>
          <LinkedSelectDropdown
            options={ownerOptions.map(u => ({ value: u.email, label: u.name || u.email }))}
            value={formData.assignedTo}
            onChange={(val) => { setFormData(prev => ({ ...prev, assignedTo: val })); setIsDirty(true); }}
            placeholder="Select user..."
            createLabel="Create a new User"
            onCreateNew={() => { setUserModalTarget('assignedTo'); setShowCreateUserModal(true); }}
          />
        </div>
      )
    },
    {
      fieldname: 'industry',
      label: 'Industry',
      required: false,
      order: 6,
      render: () => (
        <div key="industry" className="clp-form-group">
          <label className="clp-label"><span>Industry</span></label>
          <LinkedSelectDropdown
            options={industryOptions}
            value={formData.industry}
            onChange={(val) => { setFormData(prev => ({ ...prev, industry: val })); setIsDirty(true); }}
            placeholder="Select industry..."
            createLabel="Create a new Industry"
            onCreateNew={() => setShowIndustryModal(true)}
          />
        </div>
      )
    },
    {
      fieldname: 'market_segment',
      label: 'Market Segment',
      required: false,
      order: 7,
      render: () => (
        <div key="market_segment" className="clp-form-group">
          <label className="clp-label"><span>Market Segment</span></label>
          <LinkedSelectDropdown
            options={marketSegmentOptions}
            value={formData.marketSegment}
            onChange={(val) => { setFormData(prev => ({ ...prev, marketSegment: val })); setIsDirty(true); }}
            placeholder="Select segment..."
            createLabel="Create a new Market Segment"
            onCreateNew={() => setShowMarketSegmentModal(true)}
          />
        </div>
      )
    },
    {
      fieldname: 'no_of_employees',
      label: 'No. of Employees',
      required: false,
      order: 8,
      render: () => (
        <div key="no_of_employees" className="clp-form-group">
          <label className="clp-label"><span>No. of Employees</span></label>
          <select className="clp-select" name="noOfEmployees" value={formData.noOfEmployees} onChange={handleChange}>
            <option value="">Select range...</option>
            <option value="1-10">1-10</option>
            <option value="11-50">11-50</option>
            <option value="51-200">51-200</option>
            <option value="201-500">201-500</option>
            <option value="500+">500+</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'annual_revenue',
      label: 'Annual Revenue',
      required: false,
      order: 9,
      render: () => (
        <div key="annual_revenue" className="clp-form-group">
          <label className="clp-label"><span>Annual Revenue</span></label>
          <input
            type="number"
            className="clp-input"
            style={{ textAlign: 'right' }}
            name="annualRevenue"
            value={formData.annualRevenue}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>
      )
    },
    {
      fieldname: 'country',
      label: 'Country',
      required: false,
      order: 10,
      render: () => (
        <div key="country" className="clp-form-group">
          <label className="clp-label"><span>Country</span></label>
          <select className="clp-select" name="country" value={formData.country} onChange={handleChange}>
            <option value="">Select country...</option>
            {countryOptions.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )
    },
    {
      fieldname: 'state_province',
      label: 'State / Province',
      required: false,
      order: 11,
      render: () => (
        <div key="state_province" className="clp-form-group">
          <label className="clp-label"><span>State / Province</span></label>
          <LinkedSelectDropdown
            options={stateProvinceOptions}
            value={formData.stateProvince}
            onChange={(val) => { setFormData(prev => ({ ...prev, stateProvince: val })); setIsDirty(true); }}
            placeholder="Select state..."
            createLabel="Create a new State"
            onCreateNew={() => setShowStateModal(true)}
          />
        </div>
      )
    },
    {
      fieldname: 'city',
      label: 'City',
      required: false,
      order: 12,
      render: () => (
        <div key="city" className="clp-form-group">
          <label className="clp-label"><span>City</span></label>
          <input
            type="text"
            className="clp-input"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="City"
          />
        </div>
      )
    }
  ];

  const allOpportunityStandardFields = [
    ...standardFields,
    ...standardDealFields,
    ...standardOrgFields
  ];

  if (oppCustom && typeof oppCustom.registerStandardFields === 'function') {
    oppCustom.registerStandardFields(allOpportunityStandardFields);
  }


  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--lp-bg-main, #f8fafc)', color: 'var(--lp-text-muted, #64748b)', fontFamily: "'Inter', sans-serif" }}>
        Loading Opportunity Details...
      </div>
    );
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="opp-detail-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            {/* Proportional Uiverse Go Back Button */}
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/opportunity')}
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

            {/* Title & Series */}
            <div className="clp-lead-name-col" style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
              <div style={{
                width: "30px", height: "30px", borderRadius: "8px",
                background: "linear-gradient(135deg, var(--lp-accent-primary) 0%, var(--lp-accent-hover) 100%)",
                color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: "12px", flexShrink: 0
              }}>
                {initials}
              </div>
              <div className="clp-lead-name-row" style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
                <span className="clp-lead-name" title={companyDisplayName} style={{ fontSize: "14px", fontWeight: 700, color: "var(--lp-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {companyDisplayName}
                </span>
                <span className="clp-lead-subtitle" style={{ fontSize: "12px", color: "var(--lp-text-muted)", paddingLeft: "8px", borderLeft: "1px solid var(--lp-border)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {formData.title || formData.series}
                </span>
                {isDirty && (
                  <span className="clp-unsaved-badge" style={{ height: '18px', padding: '0 6px', background: '#fef3c7', color: '#92400e', borderRadius: '10px', fontSize: '10px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                    Unsaved
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Header Right Actions */}
          <div className="clp-header-actions">
            {/* Sales Stage Controller Dropdown */}
            <div style={{ position: 'relative' }} ref={topStageDropdownRef}>
              <button
                type="button"
                className="top-stage-dropdown-btn"
                onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                style={{
                  height: '32px', minWidth: '120px', padding: '0 12px',
                  background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-btn-secondary-border)', borderRadius: '8px',
                  fontSize: '12px', fontWeight: 600, color: 'var(--lp-btn-secondary-text)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
                  transition: 'all 0.15s'
                }}
                title="Change Sales Stage"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                  <div style={{
                    width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0,
                    background: formData.stage === 'Closed Won'
                      ? '#10b981'
                      : formData.stage === 'Closed Lost'
                        ? '#ef4444'
                        : formData.stage === 'Negotiation'
                          ? '#f59e0b'
                          : '#3b82f6'
                  }} />
                  <span style={{ maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {formData.stage || "Qualification"}
                  </span>
                </div>
                <ChevronDown size={13} color="var(--lp-text-secondary)" style={{ transform: isStatusDropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.2s', flexShrink: 0 }} />
              </button>
              {isStatusDropdownOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                  background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                  boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                  minWidth: '200px', padding: '6px'
                }}>
                  <div style={{ padding: '6px 10px', fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Pipeline Stage
                  </div>
                  {(stageOptions.length > 0 ? stageOptions : PIPELINE_STAGES).map((st) => {
                    const isSelected = formData.stage === st;
                    const stageColor = st === 'Closed Won' ? '#10b981' : st === 'Closed Lost' ? '#ef4444' : st === 'Negotiation' ? '#f59e0b' : '#3b82f6';
                    return (
                      <div
                        key={st}
                        onClick={() => {
                          const newStatus = st === 'Closed Won' ? 'Converted' : st === 'Closed Lost' ? 'Lost' : 'Open';
                          setFormData(prev => ({
                            ...prev,
                            stage: st,
                            status: newStatus
                          }));
                          setIsDirty(true);
                          setIsStatusDropdownOpen(false);
                        }}
                        style={{
                          padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px',
                          background: isSelected ? 'var(--lp-dropdown-hover)' : 'transparent',
                          color: 'var(--lp-dropdown-text)', fontWeight: isSelected ? 600 : 500,
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px'
                        }}
                        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--lp-dropdown-hover)'; }}
                        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: stageColor, flexShrink: 0 }} />
                          <span>{st}</span>
                        </div>
                        {isSelected && <Check size={14} color="var(--lp-accent-primary)" />}
                      </div>
                    );
                  })}
                  <div style={{ borderTop: '1px solid var(--lp-border-subtle)', marginTop: '4px', paddingTop: '4px' }}>
                    <div
                      onClick={() => {
                        setIsStatusDropdownOpen(false);
                        setShowSalesStageModal(true);
                      }}
                      style={{
                        padding: '8px 12px', fontSize: '12px', fontWeight: 600,
                        color: 'var(--lp-accent-primary)', cursor: 'pointer', borderRadius: '6px',
                        display: 'flex', alignItems: 'center', gap: '6px'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <Plus size={13} />
                      <span>Create New Stage</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3-Dots Action Menu */}
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="top-more-btn"
                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                style={{
                  width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--lp-btn-secondary-border)',
                  background: 'var(--lp-btn-secondary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--lp-text-secondary)'
                }}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {isMoreMenuOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                  background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                  boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                  minWidth: '170px', padding: '6px'
                }}>
                  {/* On small screen, show Create Customer & Quotation inside 3-dots menu */}
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); handleCreateCustomer(); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <User size={14} color="#8b5cf6" /> Create Customer
                  </div>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); handleCreateQuotation(); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <FileText size={14} color="var(--lp-accent-primary)" /> Create Quotation
                  </div>
                  <div style={{ height: '1px', background: 'var(--lp-border-subtle, #202C39)', margin: '4px 0' }} />

                  <div
                    onClick={() => { setIsMoreMenuOpen(false); navigate(`/print/Opportunity/${id}`); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Printer size={14} /> Print
                  </div>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); handleDuplicateOpportunity(); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Copy size={14} color="var(--lp-accent-primary)" /> Duplicate
                  </div>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); setShowShareModal(true); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Share2 size={14} /> Share
                  </div>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); setShowCustomizeModal(true); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Settings size={14} /> Customize Form
                  </div>
                </div>
              )}
            </div>

            {/* Save / Create Unified Action Button (matches LeadScreen) */}
            {isDirty ? (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleUpdate}
                disabled={isSaving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Check size={13} strokeWidth={2.5} />
                      {isSaving ? "Saving..." : isSmallScreen ? "Save" : "Save Changes"}
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <div style={{ position: 'relative' }} ref={topCreateMenuRef}>
                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={() => setIsTopCreateMenuOpen(!isTopCreateMenuOpen)}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>
                        <Plus size={13} strokeWidth={2.5} />
                        Create
                        <ChevronDown size={13} className="clp-save-chevron" style={{ transform: isTopCreateMenuOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                      </span>
                    </div>
                  </div>
                </button>
                {isTopCreateMenuOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                    background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                    boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                    minWidth: '160px', padding: '6px'
                  }}>
                    <div
                      onClick={handleCreateCustomer}
                      style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <User size={14} color="#8b5cf6" /> Customer
                    </div>
                    <div
                      onClick={handleCreateQuotation}
                      style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <FileText size={14} color="var(--lp-accent-primary)" /> Quotation
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* WhatsApp Button */}
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              title="WhatsApp"
              onClick={() => {
                setIsWhatsAppOpen(true);
              }}
              style={{
                backgroundColor: "rgba(37, 211, 102, 0.25)"
              }}
            >
              <div className="button-outer">
                <div
                  className="button-inner"
                  style={{
                    backgroundImage: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                    borderColor: "rgba(255, 255, 255, 0.4)"
                  }}
                >
                  <span style={{ color: "#ffffff", fontWeight: 700 }}>
                    <MessageCircle size={13} strokeWidth={2.5} />
                    WhatsApp
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* ── 2. METRIC CARDS STRIP (5 Cards) ── */}
        <div className="clp-metric-strip">
          {/* Card 1: Opportunity Series / ID */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <FileText size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'visible', flex: 1 }}>
              <div className="clp-metric-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>OPPORTUNITY ID</span>
                {isOpportunityIdCopied && (
                  <span style={{
                    background: '#10b981',
                    color: '#ffffff',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.3px',
                    textTransform: 'none',
                    animation: 'fadeInOut 2s ease-in-out'
                  }}>
                    Copied!
                  </span>
                )}
              </div>
              <div className="clp-metric-value" style={{ marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span title={formData.series || (id !== 'new' ? id : 'OPP-NEW')} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {formData.series || (id !== 'new' ? id : 'OPP-NEW')}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const textToCopy = formData.series || (id !== 'new' ? id : '');
                    if (textToCopy) {
                      navigator.clipboard.writeText(textToCopy);
                      setIsOpportunityIdCopied(true);
                      setTimeout(() => setIsOpportunityIdCopied(false), 2000);
                    }
                  }}
                  title="Copy Opportunity ID"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: isOpportunityIdCopied ? '#10b981' : 'var(--lp-text-muted)',
                    padding: '2px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    transition: 'all 0.15s',
                    flexShrink: 0
                  }}
                  onMouseEnter={e => !isOpportunityIdCopied && (e.currentTarget.style.color = 'var(--lp-accent-primary, #10b981)')}
                  onMouseLeave={e => !isOpportunityIdCopied && (e.currentTarget.style.color = 'var(--lp-text-muted)')}
                >
                  {isOpportunityIdCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Deal Value */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <DollarSign size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">
                DEAL VALUE
              </div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {formattedDealValue}
              </div>
            </div>
          </div>

          {/* Card 3: Stage & Win Probability */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <TrendingUp size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">
                STAGE / PROBABILITY
              </div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {formData.stage || 'Qualification'} ({formData.probability || 0}%)
              </div>
            </div>
          </div>

          {/* Card 4: Assigned To */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <User size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">
                ASSIGNED TO
              </div>
              <div
                className="clp-metric-value"
                title={(() => {
                  if (!formData.assignedTo) return 'Unassigned';
                  const u = (ownerOptions || []).find(o =>
                    (o.email && o.email.toLowerCase() === String(formData.assignedTo).toLowerCase()) ||
                    String(o.id) === String(formData.assignedTo)
                  );
                  return (u && (u.name || [u.first_name, u.last_name].filter(Boolean).join(' ') || u.full_name)) || formData.assignedTo;
                })()}
                style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                {(() => {
                  if (!formData.assignedTo) return 'Unassigned';
                  const u = (ownerOptions || []).find(o =>
                    (o.email && o.email.toLowerCase() === String(formData.assignedTo).toLowerCase()) ||
                    String(o.id) === String(formData.assignedTo)
                  );
                  return (u && (u.name || [u.first_name, u.last_name].filter(Boolean).join(' ') || u.full_name)) || formData.assignedTo;
                })()}
              </div>
            </div>
          </div>

          {/* Card 5: Source & Territory */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <MapPin size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">
                SOURCE &amp; TERRITORY
              </div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {formData.leadSource || 'Direct'} · {formData.territory || 'Global'}
              </div>
            </div>
          </div>
        </div>

        {/* ── 3. MAIN WORKSPACE ── */}
        <main className="clp-workspace">
          <div className="clp-main-content-layout">

            {/* ── LEFT COLUMN: Stepper + Subtabs + Tab Contents ── */}
            <div className="clp-form-column">

              {/* Stepper Bar (Opportunity Wizard Steps) */}
              <div className="clp-stepper-bar">
                {activeSteps.map(step => {
                  const stepKey = step.id || step.key;
                  const isActive = activeStep === stepKey;
                  return (
                    <div
                      key={stepKey}
                      className={`clp-step-item ${isActive ? "active" : ""}`}
                      onClick={() => setActiveStep(stepKey)}
                    >
                      <div className="clp-step-badge">
                        {step.num}
                      </div>
                      <div className="clp-step-info">
                        <span className="clp-step-title">{step.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* STEP 1: OPPORTUNITY & PARTY DETAILS */}
              {(activeStep === "opportunity_party" || activeStep === "main_info") && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Section 1: Opportunity & Party */}
                  <div className="clp-section-card" data-section="main_info" data-section-key="main_info" data-section-label={getSectionProperty('main_info', { label: 'Opportunity & Party' }).label} data-section-columns="2" style={{ display: isSectionHidden('main_info') ? 'none' : undefined }}>
                    <div className="clp-section-header" style={{ cursor: 'default' }}>
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{getSectionNumber('main_info', '01')}</div>
                        <div className="clp-section-title">{getSectionProperty('main_info', { label: 'Opportunity & Party Details' }).label}</div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      {(() => {
                        const { numCols, columnBuckets } = getSectionGridProps('main_info', 2, standardFields);
                        return (
                          <div
                            className="clp-multi-column-grid"
                            style={{
                              display: 'grid',
                              gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                              gap: '16px 20px',
                              alignItems: 'start',
                              width: '100%'
                            }}
                          >
                            {columnBuckets.map((colItems, cIdx) => (
                              <div
                                key={`col-${cIdx}`}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '16px',
                                  minWidth: 0
                                }}
                              >
                                {colItems.map((item) => {
                                  if (item.hidden) return null;
                                  if (item.render) {
                                    return (
                                      <CustomFormField
                                        key={item.fieldname}
                                        fieldname={item.fieldname}
                                        section="main_info"
                                        customization={oppCustom}
                                        label={item.label}
                                        required={item.required}
                                        showLabel={false}
                                      >
                                        {item.render()}
                                      </CustomFormField>
                                    );
                                  }
                                  if (item.is_custom) {
                                    const cf = item.field || item;
                                    if (!cf || !cf.fieldname) return null;
                                    return (
                                      <CustomFormField
                                        key={cf.fieldname}
                                        fieldname={cf.fieldname}
                                        section="main_info"
                                        customization={oppCustom}
                                        label={cf.label}
                                        required={cf.reqd || cf.required}
                                        readOnly={cf.read_only}
                                        isCustom={true}
                                        showLabel={false}
                                      >
                                        <div className="clp-form-group">
                                          <DynamicCustomField
                                            field={cf}
                                            value={customValues[cf.fieldname] !== undefined ? customValues[cf.fieldname] : (customValues[cf.fieldname.toLowerCase()] || "")}
                                            onChange={(val) => {
                                              setCustomValues(prev => ({ ...prev, [cf.fieldname]: val }));
                                              setIsDirty(true);
                                            }}
                                            disabled={cf.read_only}
                                          />
                                        </div>
                                      </CustomFormField>
                                    );
                                  }
                                  return null;
                                })}
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                    <div className="clp-section-footer">
                      <div />
                      <button
                        type="button"
                        className="clp-btn-nav clp-btn-nav-primary"
                        onClick={() => setActiveStep("financials")}
                      >
                        Next
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: DEAL FINANCIALS & STAGE */}
              {(activeStep === "financials" || activeStep === "deal_info") && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Section 2: Financials & Stage */}
                  <div
                    className="clp-section-card"
                    data-section="deal_info"
                    data-section-key="deal_info"
                    data-section-label={getSectionProperty('deal_info', { label: 'Deal & Financials' }).label}
                    data-section-columns="2"
                    style={{
                      position: 'relative',
                      zIndex: (isStageDropdownOpen || isTerritoryDropdownOpen) ? 100 : 1,
                      display: isSectionHidden('deal_info') ? 'none' : undefined
                    }}
                  >
                    <div className="clp-section-header" style={{ cursor: 'default' }}>
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{getSectionNumber('deal_info', '02')}</div>
                        <div className="clp-section-title">{getSectionProperty('deal_info', { label: 'Deal Financials & Stage' }).label}</div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      {(() => {
                        const { numCols, columnBuckets } = getSectionGridProps('deal_info', 2, standardDealFields);
                        return (
                          <div
                            className="clp-multi-column-grid"
                            style={{
                              display: 'grid',
                              gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                              gap: '16px 20px',
                              alignItems: 'start',
                              width: '100%'
                            }}
                          >
                            {columnBuckets.map((colItems, cIdx) => (
                              <div
                                key={`col-${cIdx}`}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '16px',
                                  minWidth: 0
                                }}
                              >
                                {colItems.map((item) => {
                                  if (item.hidden) return null;
                                  if (item.render) {
                                    return (
                                      <CustomFormField
                                        key={item.fieldname}
                                        fieldname={item.fieldname}
                                        section="deal_info"
                                        customization={oppCustom}
                                        label={item.label}
                                        required={item.required}
                                        showLabel={false}
                                      >
                                        {item.render()}
                                      </CustomFormField>
                                    );
                                  }
                                  if (item.is_custom) {
                                    const cf = item.field || item;
                                    if (!cf || !cf.fieldname) return null;
                                    return (
                                      <CustomFormField
                                        key={cf.fieldname}
                                        fieldname={cf.fieldname}
                                        section="deal_info"
                                        customization={oppCustom}
                                        label={cf.label}
                                        required={cf.reqd || cf.required}
                                        readOnly={cf.read_only}
                                        isCustom={true}
                                        showLabel={false}
                                      >
                                        <div className="clp-form-group">
                                          <DynamicCustomField
                                            field={cf}
                                            value={customValues[cf.fieldname] !== undefined ? customValues[cf.fieldname] : (customValues[cf.fieldname.toLowerCase()] || "")}
                                            onChange={(val) => {
                                              setCustomValues(prev => ({ ...prev, [cf.fieldname]: val }));
                                              setIsDirty(true);
                                            }}
                                            disabled={cf.read_only}
                                          />
                                        </div>
                                      </CustomFormField>
                                    );
                                  }
                                  return null;
                                })}
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                    <div className="clp-section-footer">
                      <button
                        type="button"
                        className="clp-btn-nav"
                        onClick={() => setActiveStep("opportunity_party")}
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </button>
                      <button
                        type="button"
                        className="clp-btn-nav clp-btn-nav-primary"
                        onClick={() => setActiveStep("organization")}
                      >
                        Next
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: ORGANIZATION, SOURCE & TERRITORY */}
              {(activeStep === "organization" || activeStep === "org_info") && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Section 3: Organization & Market */}
                  <div className="clp-section-card" data-section="org_info" data-section-key="org_info" data-section-label={getSectionProperty('org_info', { label: 'Organization & Source' }).label} data-section-columns="2" style={{ display: isSectionHidden('org_info') ? 'none' : undefined }}>
                    <div className="clp-section-header" style={{ cursor: 'default' }}>
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{getSectionNumber('org_info', '03')}</div>
                        <div className="clp-section-title">{getSectionProperty('org_info', { label: 'Organization, Source & Territory' }).label}</div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      {(() => {
                        const { numCols, columnBuckets } = getSectionGridProps('org_info', 2, standardOrgFields);
                        return (
                          <div
                            className="clp-multi-column-grid"
                            style={{
                              display: 'grid',
                              gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                              gap: '16px 20px',
                              alignItems: 'start',
                              width: '100%'
                            }}
                          >
                            {columnBuckets.map((colItems, cIdx) => (
                              <div
                                key={`col-${cIdx}`}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '16px',
                                  minWidth: 0
                                }}
                              >
                                {colItems.map((item) => {
                                  if (item.hidden) return null;
                                  if (item.render) {
                                    return (
                                      <CustomFormField
                                        key={item.fieldname}
                                        fieldname={item.fieldname}
                                        section="org_info"
                                        customization={oppCustom}
                                        label={item.label}
                                        required={item.required}
                                        showLabel={false}
                                      >
                                        {item.render()}
                                      </CustomFormField>
                                    );
                                  }
                                  if (item.is_custom) {
                                    const cf = item.field || item;
                                    if (!cf || !cf.fieldname) return null;
                                    return (
                                      <CustomFormField
                                        key={cf.fieldname}
                                        fieldname={cf.fieldname}
                                        section="org_info"
                                        customization={oppCustom}
                                        label={cf.label}
                                        required={cf.reqd || cf.required}
                                        readOnly={cf.read_only}
                                        isCustom={true}
                                        showLabel={false}
                                      >
                                        <div className="clp-form-group">
                                          <DynamicCustomField
                                            field={cf}
                                            value={customValues[cf.fieldname] !== undefined ? customValues[cf.fieldname] : (customValues[cf.fieldname.toLowerCase()] || "")}
                                            onChange={(val) => {
                                              setCustomValues(prev => ({ ...prev, [cf.fieldname]: val }));
                                              setIsDirty(true);
                                            }}
                                            disabled={cf.read_only}
                                          />
                                        </div>
                                      </CustomFormField>
                                    );
                                  }
                                  return null;
                                })}
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                    <div className="clp-section-footer">
                      <button
                        type="button"
                        className="clp-btn-nav"
                        onClick={() => setActiveStep("financials")}
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </button>
                      <button
                        type="button"
                        className="clp-btn-nav clp-btn-nav-primary"
                        onClick={() => setActiveStep("additional")}
                      >
                        Next
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: ADDITIONAL INFORMATION & NOTES */}
              {activeStep === "additional" && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Section 4: Additional Notes */}
                  <div className="clp-section-card" data-section="additional" data-section-key="additional" data-section-label={getSectionProperty('additional', { label: 'Additional Information & Notes' }).label} data-section-columns="1" style={{ display: isSectionHidden('additional') ? 'none' : undefined }}>
                    <div className="clp-section-header" style={{ cursor: 'default' }}>
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{getSectionNumber('additional', '04')}</div>
                        <div className="clp-section-title">{getSectionProperty('additional', { label: 'Additional Information & Notes' }).label}</div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div className="clp-form-group clp-field-full">
                          <label className="clp-label"><span>Products / Services Interested In</span></label>
                          <input
                            type="text"
                            className="clp-input"
                            name="products"
                            value={formData.products}
                            onChange={handleChange}
                            placeholder="e.g. CRM Suite, Cloud Hosting"
                          />
                        </div>

                        <div className="clp-form-group clp-field-full">
                          <label className="clp-label"><span>Notes</span></label>
                          <textarea
                            className="clp-textarea"
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            placeholder="Key meeting takeaways, deal requirements..."
                            rows={3}
                          />
                        </div>

                        {/* Dynamic Custom Fields placed in Additional Info */}
                        {getSectionCustomFields('additional_info').filter(cf => !cf.hidden).map(cf => (
                          <div className="clp-form-group clp-field-full" key={cf.fieldname}>
                            <DynamicCustomField
                              field={cf}
                              value={customValues[cf.fieldname]}
                              onChange={(val) => {
                                setCustomValues(prev => ({ ...prev, [cf.fieldname]: val }));
                                setIsDirty(true);
                              }}
                              disabled={cf.read_only}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="clp-section-footer">
                      <button
                        type="button"
                        className="clp-btn-nav"
                        onClick={() => setActiveStep("organization")}
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </button>
                      <button
                        type="button"
                        className="clp-btn-nav clp-btn-nav-primary"
                        onClick={handleUpdate}
                        disabled={isSaving}
                      >
                        <Check size={16} strokeWidth={2.5} />
                        {isSaving ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* DYNAMIC CUSTOM SECTIONS (Rendered inside their assigned tab or as custom tab steps) */}
              {(() => {
                const STEP_ALIASES = {
                  main_info: ["opportunity_party", "Opportunity & Party"],
                  opportunity_party: ["main_info", "Opportunity & Party"],
                  deal_info: ["financials", "Deal & Financials"],
                  financials: ["deal_info", "Deal & Financials"],
                  org_info: ["organization", "Organization & Source"],
                  organization: ["org_info", "Organization & Source"],
                };
                const activeStepObj = activeSteps.find(s => (s.id || s.key) === activeStep);
                const stepTarget = {
                  id: activeStep,
                  key: activeStep,
                  label: activeStepObj?.label || activeStepObj?.title,
                  aliases: STEP_ALIASES[activeStep] || [],
                };
                const matchingCustomSecs = activeCustomSections.filter(sec =>
                  (sec.key || sec.id) === activeStep || Boolean(doesSectionBelongToTab?.(sec, stepTarget))
                );
                if (matchingCustomSecs.length === 0) return null;

                return matchingCustomSecs.map((sec) => {
                  const numCols = sec.columns || 2;
                  const visibleFields = (sec.fields || []).filter(f => !f.hidden);
                  const currentStepIdx = activeSteps.findIndex(s => (s.id || s.key) === activeStep);
                  const prevStep = currentStepIdx > 0 ? activeSteps[currentStepIdx - 1] : null;
                  const nextStep = currentStepIdx < activeSteps.length - 1 ? activeSteps[currentStepIdx + 1] : null;
                  const isOwnCustomTab = (sec.key || sec.id) === activeStep;

                  return (
                    <div key={sec.key} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: isOwnCustomTab ? 0 : '16px' }}>
                    <div className="clp-section-card">
                      <div className="clp-section-header" style={{ cursor: 'default' }}>
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">
                            {activeSteps.find(s => (s.id || s.key) === sec.key)?.num || '05'}
                          </div>
                          <div className="clp-section-title-wrap">
                            <h2 className="clp-section-title">
                              {sec.label || 'Custom Section'}
                              {sec.mandatory && <span className="clp-required-star">*</span>}
                            </h2>
                            <p className="clp-section-desc" style={{ margin: 0, fontSize: '12px', color: 'var(--lp-text-muted)' }}>
                              Custom section configured for this record
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        {visibleFields.length > 0 ? (
                          (() => {
                            const columnBuckets = Array.from({ length: numCols }, () => []);
                            visibleFields.forEach((f, idx) => {
                              let cIdx = -1;
                              if (f.custom_column && f.custom_column.startsWith("col_")) {
                                cIdx = parseInt(f.custom_column.replace("col_", ""), 10);
                              }
                              if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
                                cIdx = idx % Math.min(2, numCols);
                              }
                              columnBuckets[cIdx].push(f);
                            });

                            return (
                              <div
                                className="clp-multi-column-grid"
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                                  gap: '16px',
                                  alignItems: 'start',
                                  width: '100%'
                                }}
                              >
                                {columnBuckets.map((colFields, cIdx) => (
                                  <div
                                    key={`col-${cIdx}`}
                                    style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}
                                  >
                                    {colFields.map(f => (
                                      <div key={f.fieldname} className="clp-form-group">
                                        <DynamicCustomField
                                          field={f}
                                          value={customValues[f.fieldname]}
                                          onChange={(val) => {
                                            setCustomValues(prev => ({ ...prev, [f.fieldname]: val }));
                                            setIsDirty(true);
                                          }}
                                          disabled={f.read_only || sec.read_only}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            );
                          })()
                        ) : (
                          <p style={{ fontSize: '13px', color: 'var(--lp-text-muted)', margin: 0, fontStyle: 'italic' }}>
                            No fields in this section.
                          </p>
                        )}
                      </div>

                      {isOwnCustomTab && (
                        <div className="clp-section-footer">
                          {prevStep ? (
                            <button
                              type="button"
                              className="clp-btn-nav"
                              onClick={() => setActiveStep(prevStep.id || prevStep.key)}
                            >
                              <ChevronLeft size={16} />
                              Previous
                            </button>
                          ) : <div />}
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {nextStep && (
                              <button
                                type="button"
                                className="clp-btn-nav"
                                onClick={() => setActiveStep(nextStep.id || nextStep.key)}
                              >
                                Next
                                <ChevronRight size={16} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="clp-btn-nav clp-btn-nav-primary"
                              onClick={handleUpdate}
                              disabled={isSaving}
                            >
                              <Check size={16} strokeWidth={2.5} />
                              {isSaving ? "Saving..." : "Save Changes"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  );
                });
              })()}


              {/* ── STACKED BOTTOM ACCORDIONS (Items, Addresses, Connections) ── */}
              <div style={{ marginTop: '0px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '0px' }}>

                  {/* 1. Items Accordion Card */}
                  {!getFieldProperty('items', { hidden: false }).hidden && (
                    <div className={`clp-section-card ${!isItemsExpanded ? 'is-collapsed' : ''}`} data-section="items_locations" data-section-key="items_locations" data-section-label={getSectionProperty('items_locations', { label: 'Locations & Items' }).label} data-section-columns="1" style={{ display: isSectionHidden('items_locations') ? 'none' : undefined }}>
                      <div
                        className="clp-section-header"
                        onClick={() => setIsItemsExpanded(prev => !prev)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                            <Layers size={13} />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span className="clp-section-title">
                              {getFieldProperty('items', { label: 'Items & Products' }).label}
                              {getFieldProperty('items', {}).required && <span className="clp-required-star">*</span>}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                              {items.length} line {items.length === 1 ? 'item' : 'items'} added
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {isItemsExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                        </div>
                      </div>
                      {isItemsExpanded && (
                        <div className="clp-section-body">
                          <ItemTable
                            items={items}
                            setItems={(updater) => {
                              setItems(updater);
                              setIsDirty(true);
                            }}
                            currency={formData.currency || companyCurrency || "INR"}
                            parentDocType="Opportunity"
                            isReadOnly={getFieldProperty('items', {}).read_only}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. Addresses Accordion Card */}
                  {!getFieldProperty('addresses', { hidden: false }).hidden && (
                    <div className={`clp-section-card ${!isAddressesExpanded ? 'is-collapsed' : ''}`}>
                      <div
                        className="clp-section-header"
                        onClick={() => setIsAddressesExpanded(prev => !prev)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                            <MapPin size={13} />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span className="clp-section-title">
                              {getFieldProperty('addresses', { label: 'Global Addresses' }).label}
                              {getFieldProperty('addresses', {}).required && <span className="clp-required-star">*</span>}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                              {addresses.length} {addresses.length === 1 ? 'address' : 'addresses'} configured
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {isAddressesExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                        </div>
                      </div>
                      {isAddressesExpanded && (
                        <div className="clp-section-body">
                          <GlobalAddressSection
                            addresses={addresses}
                            setAddresses={setAddresses}
                            isReadOnly={getFieldProperty('addresses', {}).read_only}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. Connections Accordion Card */}
                  <div className={`clp-section-card ${!isConnectionsExpanded ? 'is-collapsed' : ''}`}>
                    <div
                      className="clp-section-header"
                      onClick={() => setIsConnectionsExpanded(prev => !prev)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge" style={{ background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb' }}>
                          <LinkIcon size={13} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span className="clp-section-title">Connections</span>
                          <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                            Linked customer ({customerCount}) and quotation ({quotationCount}) records
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isConnectionsExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                      </div>
                    </div>
                    {isConnectionsExpanded && (
                      <div className="clp-section-body clp-connections-body" style={{ padding: '12px 20px' }}>
                        <div className="clp-connections-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                          {/* Customer */}
                          <div className="clp-connection-card" style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--lp-border)', background: 'var(--lp-bg-card-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '48px' }}>
                            <div
                              onClick={() => navigate(`/customers?opportunity_id=${id}`)}
                              title="View linked Customers"
                              style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1, cursor: 'pointer' }}
                            >
                              <div className="clp-connection-icon" style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(139, 92, 246, 0.12)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <User size={16} />
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div className="clp-connection-title" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--lp-text-primary)', lineHeight: '1.2' }}>Customer</div>
                                <div className="clp-connection-sub" style={{ fontSize: '11px', color: 'var(--lp-text-muted)', marginTop: '2px' }}>{customerCount} linked {customerCount === 1 ? 'record' : 'records'}</div>
                              </div>
                            </div>
                            <button type="button" className="clp-connection-btn" onClick={handleCreateCustomer} style={{ padding: '4px 10px', borderRadius: '5px', border: '1px solid var(--lp-border)', background: 'var(--lp-btn-secondary-bg)', color: 'var(--lp-btn-secondary-text)', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                              <Plus size={12} /> Add
                            </button>
                          </div>
                          {/* Quotation */}
                          <div className="clp-connection-card" style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--lp-border)', background: 'var(--lp-bg-card-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '48px' }}>
                            <div
                              onClick={() => navigate(`/quotations?opportunity_id=${id}`)}
                              title="View linked Quotations"
                              style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1, cursor: 'pointer' }}
                            >
                              <div className="clp-connection-icon" style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(37, 99, 235, 0.12)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <FileText size={16} />
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div className="clp-connection-title" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--lp-text-primary)', lineHeight: '1.2' }}>Quotations</div>
                                <div className="clp-connection-sub" style={{ fontSize: '11px', color: 'var(--lp-text-muted)', marginTop: '2px' }}>{quotationCount} linked {quotationCount === 1 ? 'quote' : 'quotes'}</div>
                              </div>
                            </div>
                            <button type="button" className="clp-connection-btn" onClick={handleCreateQuotation} style={{ padding: '4px 10px', borderRadius: '5px', border: '1px solid var(--lp-border)', background: 'var(--lp-btn-secondary-bg)', color: 'var(--lp-btn-secondary-text)', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                              <Plus size={12} /> Add
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN: LIVE SUMMARY SIDEBAR WITH INTEGRATED UTILITY CARD ── */}
            <aside className="clp-live-summary-sidebar">
              {/* Header */}
              <div className="clp-summary-header">
                <div className="clp-summary-header-left">
                  <Sparkles size={16} className="clp-summary-sparkle-icon" />
                  <span>Live Summary</span>
                </div>
                <span className="clp-summary-doctype-badge">Opportunity</span>
              </div>

              {/* 4 Action Buttons: Call, Email, Edit, Delete */}
              <div className="clp-summary-actions-grid">
                <a
                  href={formData.contactPhone ? `tel:${formData.contactPhoneCode || ""}${formData.contactPhone}` : undefined}
                  className="clp-summary-action-btn"
                  title="Call"
                  style={{ pointerEvents: formData.contactPhone ? "auto" : "none" }}
                  onClick={(e) => !formData.contactPhone && e.preventDefault()}
                >
                  <span className="clp-summary-action-icon call"><Phone size={15} /></span>
                  <span className="clp-summary-action-label">Call</span>
                </a>
                <button
                  type="button"
                  className="clp-summary-action-btn"
                  title="Email"
                  onClick={() => {
                    if (formData.contactEmail) {
                      window.location.href = `mailto:${formData.contactEmail}`;
                    } else {
                      alert("No email address configured for this opportunity.");
                    }
                  }}
                >
                  <span className="clp-summary-action-icon email"><Mail size={15} /></span>
                  <span className="clp-summary-action-label">Email</span>
                </button>
                <button
                  type="button"
                  className="clp-summary-action-btn"
                  title="Edit Step"
                  onClick={() => setActiveStep("opportunity_party")}
                >
                  <span className="clp-summary-action-icon edit"><Edit3 size={15} /></span>
                  <span className="clp-summary-action-label">Edit</span>
                </button>
                <button
                  type="button"
                  className="clp-summary-action-btn"
                  title="Delete Opportunity"
                  onClick={handleDeleteOpportunity}
                >
                  <span className="clp-summary-action-icon delete"><Trash2 size={15} /></span>
                  <span className="clp-summary-action-label">Delete</span>
                </button>
              </div>

              {/* Identity Header */}
              <div className="clp-summary-identity-header" style={{ padding: '14px 14px 10px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--lp-border-subtle, #EEF1F6)', background: 'var(--lp-bg-card, #ffffff)' }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div className="clp-summary-avatar" style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {initials || 'OP'}
                  </div>
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--lp-text-primary, #0f172a)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {companyDisplayName}
                  </h3>
                  <span className="clp-summary-identity-sub" style={{ fontSize: '11.5px', color: 'var(--lp-text-secondary, #64748b)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {formData.title || formData.opportunityOwner || 'Opportunity Record'}
                  </span>
                </div>
              </div>

              {/* Accordion Sections List */}
              <div className="clp-summary-accordion-list">
                {/* Section 1: Deal Details */}
                <div className={`clp-summary-section-box ${openSummarySection === "deal_details" ? "is-active-step" : ""}`}>
                  <div
                    className="clp-summary-section-header"
                    onClick={() => setOpenSummarySection(prev => prev === "deal_details" ? null : "deal_details")}
                  >
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySection === "deal_details" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <TrendingUp size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Deal Details</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '10px', fontSize: '10px' }}>
                      {formData.stage || 'Qualification'}
                    </span>
                  </div>
                  {openSummarySection === "deal_details" && (
                    <div className="clp-summary-section-body">
                      <EditableSummaryField label="Tags" value={formData.tags} fieldName="tags" placeholder="tag, gkg" />
                      <EditableSummaryField label="Opportunity Title" value={formData.title} fieldName="title" placeholder="Add title..." />
                      <EditableSummaryField label="Stage" value={formData.stage} fieldName="stage" options={stageOptions} placeholder="Select stage..." />
                      <EditableSummaryField label="Status" value={formData.status} fieldName="status" options={['Open', 'Quotation', 'Converted', 'Lost', 'Closed']} placeholder="Select status..." />
                      <EditableSummaryField label="Priority" value={formData.priority} fieldName="priority" options={['High', 'Medium', 'Low']} placeholder="Select priority..." />
                      <EditableSummaryField label="Probability (%)" value={formData.probability !== undefined && formData.probability !== null ? String(formData.probability) : ''} fieldName="probability" type="number" placeholder="50" />
                      <EditableSummaryField label="Deal Value" value={formData.dealValue !== undefined && formData.dealValue !== null ? String(formData.dealValue) : ''} fieldName="dealValue" type="number" placeholder="0.00" />
                      <EditableSummaryField label="Currency" value={formData.currency} fieldName="currency" options={currencyOptions} placeholder="Select..." />
                      <EditableSummaryField label="Closing Date" value={formData.closingDate} fieldName="closingDate" type="date" placeholder="Select date..." />
                      <EditableSummaryField label="Opportunity Owner" value={formData.opportunityOwner} fieldName="opportunityOwner" options={ownerOptions.map(o => o.email || o)} placeholder="Select owner..." />
                      <EditableSummaryField label="Assigned To" value={formData.assignedTo} fieldName="assignedTo" options={ownerOptions.map(o => o.email || o)} placeholder="Select user..." />
                      <EditableSummaryField label="Lead Source" value={formData.leadSource} fieldName="leadSource" options={leadSourceOptions} placeholder="Select source..." />
                      <EditableSummaryField label="Opportunity Type" value={formData.opportunityType} fieldName="opportunityType" options={oppTypeOptions} placeholder="Select type..." />
                      <EditableSummaryField label="Territory" value={formData.territory} fieldName="territory" options={territoryOptions} placeholder="Select territory..." />
                    </div>
                  )}
                </div>

                {/* Section 2: Contact */}
                <div className={`clp-summary-section-box ${openSummarySection === "contact" ? "is-active-step" : ""}`}>
                  <div
                    className="clp-summary-section-header"
                    onClick={() => setOpenSummarySection(prev => prev === "contact" ? null : "contact")}
                  >
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySection === "contact" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <User size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Contact</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled">
                      {formData.contactEmail || formData.contactPhone ? '✓' : '0'}
                    </span>
                  </div>
                  {openSummarySection === "contact" && (
                    <div className="clp-summary-section-body">
                      <EditableSummaryField label="Lead / Party" value={formData.leadName} fieldName="leadName" placeholder="Add name..." />
                      <EditableSummaryField label="Company" value={formData.company} fieldName="company" placeholder="Add company..." />
                      <EditableSummaryField label="Contact Person" value={formData.contactPerson} fieldName="contactPerson" placeholder="Add contact..." />
                      <EditableSummaryField label="Job Title" value={formData.jobTitle} fieldName="jobTitle" placeholder="Add job title..." />
                      <EditableSummaryField label="Email" value={formData.contactEmail} fieldName="contactEmail" type="email" placeholder="email@example.com" />
                      <EditableSummaryField label="Phone" value={formData.contactPhone} fieldName="contactPhone" type="tel" placeholder="Add phone..." />
                      <EditableSummaryField label="WhatsApp" value={formData.whatsapp} fieldName="whatsapp" type="tel" placeholder="Add WhatsApp..." />
                      <EditableSummaryField label="Website" value={formData.website} fieldName="website" placeholder="www.example.com" />
                    </div>
                  )}
                </div>

                {/* Section 3: Organization */}
                <div className={`clp-summary-section-box ${openSummarySection === "organization" ? "is-active-step" : ""}`}>
                  <div
                    className="clp-summary-section-header"
                    onClick={() => setOpenSummarySection(prev => prev === "organization" ? null : "organization")}
                  >
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySection === "organization" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <Building size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Organization</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled">
                      {formData.company || formData.territory ? '✓' : '0'}
                    </span>
                  </div>
                  {openSummarySection === "organization" && (
                    <div className="clp-summary-section-body">
                      <EditableSummaryField label="Industry" value={formData.industry} fieldName="industry" options={industryOptions} placeholder="Select industry..." />
                      <EditableSummaryField label="Market Segment" value={formData.marketSegment} fieldName="marketSegment" options={marketSegmentOptions} placeholder="Select segment..." />
                      <EditableSummaryField label="No. of Employees" value={formData.noOfEmployees} fieldName="noOfEmployees" options={['1-10', '11-50', '51-200', '201-500', '500+']} placeholder="Select employees..." />
                      <EditableSummaryField label="Annual Revenue" value={formData.annualRevenue !== undefined && formData.annualRevenue !== null ? String(formData.annualRevenue) : ''} fieldName="annualRevenue" type="number" placeholder="0.00" />
                      <EditableSummaryField label="Country" value={formData.country} fieldName="country" options={countryOptions} placeholder="Select country..." />
                      <EditableSummaryField label="State / Province" value={formData.stateProvince} fieldName="stateProvince" options={stateProvinceOptions.length > 0 ? stateProvinceOptions : null} placeholder="Add state..." />
                      <EditableSummaryField label="City" value={formData.city} fieldName="city" placeholder="Add city..." />
                    </div>
                  )}
                </div>

                {/* Section 4: Additional */}
                <div className={`clp-summary-section-box ${openSummarySection === "additional" ? "is-active-step" : ""}`}>
                  <div
                    className="clp-summary-section-header"
                    onClick={() => setOpenSummarySection(prev => prev === "additional" ? null : "additional")}
                  >
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySection === "additional" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <Layers size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Additional</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled">
                      {formData.products || formData.notes ? '✓' : '0'}
                    </span>
                  </div>
                  {openSummarySection === "additional" && (
                    <div className="clp-summary-section-body">
                      <EditableSummaryField label="Pipeline" value={formData.pipeline} fieldName="pipeline" options={['Sales', 'Pre-Sales', 'Post-Sales']} placeholder="Select pipeline..." />
                      <EditableSummaryField label="Products" value={formData.products} fieldName="products" placeholder="Add products..." />
                      <EditableSummaryField label="Opportunity Date" value={formData.opportunityDate} fieldName="opportunityDate" type="date" placeholder="Select date..." />
                      <EditableSummaryField label="Notes" value={formData.notes} fieldName="notes" placeholder="Add notes..." />
                    </div>
                  )}
                </div>

                {/* Grouped Utility Card (Inside Live Summary Sidebar matching Lead details page) */}
                <div className="clp-summary-utility-card">
                  {/* Assigned To */}
                  <div className="clp-summary-util-row">
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                      onClick={() => setIsAssignUserOpen(true)}
                      title="Assign User"
                    >
                      <User size={14} color="var(--lp-text-secondary, #64748b)" />
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--lp-text-primary, #0f172a)' }}>Assigned To</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{ fontSize: '11px', color: 'var(--lp-text-secondary, #64748b)', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer' }}
                        onClick={() => setIsAssignUserOpen(true)}
                        title={(() => {
                          if (!formData.assignedTo) return "Unassigned";
                          const u = (ownerOptions || []).find(o =>
                            (o.email && o.email.toLowerCase() === String(formData.assignedTo).toLowerCase()) ||
                            String(o.id) === String(formData.assignedTo)
                          );
                          return (u && (u.name || [u.first_name, u.last_name].filter(Boolean).join(' ') || u.full_name)) || formData.assignedTo;
                        })()}
                      >
                        {(() => {
                          if (!formData.assignedTo) return '--';
                          const u = (ownerOptions || []).find(o =>
                            (o.email && o.email.toLowerCase() === String(formData.assignedTo).toLowerCase()) ||
                            String(o.id) === String(formData.assignedTo)
                          );
                          return (u && (u.name || [u.first_name, u.last_name].filter(Boolean).join(' ') || u.full_name)) || formData.assignedTo;
                        })()}
                      </span>
                      <button
                        type="button"
                        className="clp-summary-util-btn"
                        onClick={() => setIsAssignUserOpen(true)}
                        title="Assign User"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Attachments */}
                  <div className="clp-summary-util-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Paperclip size={14} color="var(--lp-text-secondary, #64748b)" />
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--lp-text-primary, #0f172a)' }}>Attachments</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--lp-text-secondary, #64748b)' }}>
                          {attachments?.length || 0}
                        </span>
                        <button
                          type="button"
                          className="clp-summary-util-btn"
                          onClick={() => fileInputRef.current?.click()}
                          title="Upload Attachment"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    {attachments && attachments.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '2px' }}>
                        {attachments.map((att, i) => (
                          <div key={att.id || i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', fontSize: '11px', color: 'var(--lp-text-secondary, #64748b)', background: 'var(--lp-bg-card-secondary, #f8fafc)', padding: '3px 6px', borderRadius: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                              {getFileIcon(att.file_name)}
                              <a
                                href={att.file_path ? att.file_path : (att.url ? (att.url.startsWith('http') ? att.url : `${API_BASE_URL}${att.url}`) : '#')}
                                target="_blank"
                                rel="noreferrer"
                                style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--lp-text-primary, #0f172a)', textDecoration: 'none' }}
                                title={att.file_name}
                              >
                                {att.file_name}
                              </a>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteAttachment(att.id)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#ef4444', display: 'flex', alignItems: 'center' }}
                              title="Delete Attachment"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="clp-summary-util-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Tag size={14} color="var(--lp-text-secondary, #64748b)" />
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--lp-text-primary, #0f172a)' }}>Tags</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--lp-text-secondary, #64748b)' }}>
                          {formData.tags ? formData.tags.split(',').filter(Boolean).length : 0}
                        </span>
                        <button
                          type="button"
                          className="clp-summary-util-btn"
                          onClick={() => setIsAddingSidebarTagInline(prev => !prev)}
                          title="Add Tag"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    {isAddingSidebarTagInline && (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <input
                          type="text"
                          placeholder="Tag & Enter..."
                          value={sidebarTagInput}
                          onChange={e => setSidebarTagInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && sidebarTagInput.trim()) {
                              e.preventDefault();
                              const currentList = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
                              const updated = [...currentList, sidebarTagInput.trim()].join(', ');
                              setFieldValue('tags', updated);
                              autoSaveTags(updated);
                              setSidebarTagInput('');
                              setIsAddingSidebarTagInline(false);
                            }
                          }}
                          autoFocus
                          style={{ flex: 1, padding: '4px 8px', borderRadius: '5px', border: '1px solid var(--lp-accent-primary, #2563eb)', background: 'var(--lp-bg-input, #ffffff)', color: 'var(--lp-text-primary, #0f172a)', fontSize: '11px', outline: 'none' }}
                        />
                      </div>
                    )}
                    {formData.tags && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {formData.tags.split(',').map(t => t.trim()).filter(Boolean).map((t, idx) => (
                          <span key={idx} style={{ fontSize: '10.5px', padding: '2px 6px', borderRadius: '10px', background: 'var(--lp-tag-bg, #eff6ff)', color: 'var(--lp-tag-color, #1e40af)', border: '1px solid var(--lp-border, #edf0f5)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            {t}
                            <button
                              type="button"
                              onClick={() => {
                                const updated = formData.tags.split(',').map(x => x.trim()).filter(x => x && x !== t).join(', ');
                                setFieldValue('tags', updated);
                                autoSaveTags(updated);
                              }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--lp-text-muted, #94a3b8)', fontSize: '10px' }}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Shared With */}
                  <div className="clp-summary-util-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Users size={14} color="var(--lp-text-secondary, #64748b)" />
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--lp-text-primary, #0f172a)' }}>Shared With</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--lp-text-secondary, #64748b)' }}>
                          0
                        </span>
                        <button
                          type="button"
                          className="clp-summary-util-btn"
                          onClick={() => setShowShareModal(true)}
                          title="Share Record"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

          </div>
        </main>
      </div>

      {/* Hidden File Input for Attachments */}
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />

      {/* Add To Do Modal */}
      {showAddToDoModal && (
        <AddToDoModal
          onClose={() => setShowAddToDoModal(false)}
          onSubmit={async (todoData) => {
            try {
              const token = localStorage.getItem('access_token');
              const res = await fetch(`${API_BASE_URL}/opportunities/${id}/todos`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                  assigned_to: todoData.assignedTo,
                  assigned_group: todoData.assignToGroup,
                  due_date: todoData.completeBy,
                  priority: todoData.priority,
                  comment: todoData.comment,
                  opportunity_id: id
                })
              });
              if (res.ok) {
                if (todoData.assignedTo) {
                  setFieldValue('assignedTo', todoData.assignedTo);
                }
                setShowAddToDoModal(false);
              } else {
                const err = await res.json();
                alert(err.detail || "Failed to create todo");
              }
            } catch {
              alert("Network error. Please try again.");
            }
          }}
          leadId={id}
        />
      )}

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal
          onClose={() => setShowShareModal(false)}
          entityType="opportunities"
          entityId={id}
          leadSeries={formData?.series || getDoctypeAlias('Opportunity')}
        />
      )}

      {/* ── ASSIGN USER MODAL (FOR LIVE SUMMARY) ── */}
      {isAssignUserOpen && (
        <div className="modal-overlay" onClick={() => setIsAssignUserOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'var(--lp-bg-card, #ffffff)', borderRadius: '12px', width: '380px', maxWidth: '90%', padding: '20px', border: '1px solid var(--lp-border, #e2e8f0)', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--lp-text-primary, #0f172a)' }}>Assign User (Assigned To)</h3>
              <button onClick={() => setIsAssignUserOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lp-text-secondary, #64748b)' }}><X size={16} /></button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--lp-bg-input, #f8fafc)', border: '1px solid var(--lp-border, #cbd5e1)', borderRadius: '8px', padding: '8px 12px', marginBottom: '14px' }}>
              <Search size={15} color="var(--lp-text-muted, #94a3b8)" />
              <input
                type="text"
                placeholder="Search user by name or email..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '13px', color: 'var(--lp-text-primary, #0f172a)', width: '100%' }}
                autoFocus
              />
            </div>

            <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {ownerOptions.filter(u => {
                if (!userSearchQuery) return true;
                const q = userSearchQuery.toLowerCase();
                const name = (u.name || '').toLowerCase();
                const email = (u.email || '').toLowerCase();
                return name.includes(q) || email.includes(q);
              }).map(u => {
                const isSelected = formData?.assignedTo === u.email;
                return (
                  <div
                    key={u.email}
                    onClick={() => handleAssignUser(u.email)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 12px', borderRadius: '8px', cursor: 'pointer',
                      background: isSelected ? 'var(--lp-accent-soft, #eff6ff)' : 'transparent',
                      border: isSelected ? '1px solid var(--lp-accent-primary, #2563eb)' : '1px solid var(--lp-border-subtle, #f1f5f9)'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--lp-text-primary, #0f172a)' }}>{u.name || u.email}</div>
                      <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary, #64748b)' }}>{u.email}</div>
                    </div>
                    {isSelected && <Check size={15} color="var(--lp-accent-primary, #2563eb)" />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
{/* Sales Stage Modal */}
      {showSalesStageModal && (
        <SalesStageModal
          isOpen={showSalesStageModal}
          onClose={() => setShowSalesStageModal(false)}
          onSuccess={(newStageName) => {
            if (newStageName) {
              setStageOptions(prev => {
                if (!prev.includes(newStageName)) return [...prev, newStageName];
                return prev;
              });
              setFormData(prev => ({ ...prev, stage: newStageName }));
              setIsDirty(true);
            }
            setShowSalesStageModal(false);
          }}
        />
      )}

      {/* New Source Modal */}
      {showNewSourceModal && (
        <NewSourcePage
          isOpen={showNewSourceModal}
          onClose={() => setShowNewSourceModal(false)}
          onSuccess={(newSource) => {
            fetchSources();
            if (newSource) {
              setFormData(prev => ({ ...prev, leadSource: newSource }));
              setIsDirty(true);
            }
            setShowNewSourceModal(false);
          }}
        />
      )}

      {showTerritoryModal && (
        <NewTerritoryPage
          isOpen={showTerritoryModal}
          onClose={() => setShowTerritoryModal(false)}
          onSuccess={async (newTerritory) => {
            await fetchTerritories();
            const name = typeof newTerritory === 'string' ? newTerritory : (newTerritory?.territory_name || newTerritory?.name);
            if (name) {
              setFormData(prev => ({ ...prev, territory: name }));
              setIsDirty(true);
            }
            setShowTerritoryModal(false);
          }}
        />
      )}

      {showOppTypeModal && (
        <OpportunityTypeModal
          isOpen={showOppTypeModal}
          onClose={() => setShowOppTypeModal(false)}
          onSuccess={async (newType) => {
            await fetchOppTypes();
            const name = typeof newType === 'string' ? newType : (newType?.name || newType?.opportunity_type);
            if (name) {
              setFormData(prev => ({ ...prev, opportunityType: name }));
              setIsDirty(true);
            }
            setShowOppTypeModal(false);
          }}
        />
      )}

      {showIndustryModal && (
        <IndustryModal
          isOpen={showIndustryModal}
          onClose={() => setShowIndustryModal(false)}
          onSuccess={async (newIndustry) => {
            await fetchIndustries();
            const name = typeof newIndustry === 'string' ? newIndustry : (newIndustry?.industry_name || newIndustry?.name);
            if (name) {
              setFormData(prev => ({ ...prev, industry: name }));
              setIsDirty(true);
            }
            setShowIndustryModal(false);
          }}
        />
      )}

      {showMarketSegmentModal && (
        <NewMarketSegmentPage
          isOpen={showMarketSegmentModal}
          onClose={() => setShowMarketSegmentModal(false)}
          onSuccess={async (newSeg) => {
            await fetchMarketSegments();
            const name = typeof newSeg === 'string' ? newSeg : (newSeg?.market_segment_name || newSeg?.market_segment || newSeg?.name);
            if (name) {
              setFormData(prev => ({ ...prev, marketSegment: name }));
              setIsDirty(true);
            }
            setShowMarketSegmentModal(false);
          }}
        />
      )}

      {showStateModal && (
        <StateCreatePage
          isOpen={showStateModal}
          onClose={() => setShowStateModal(false)}
          defaultCountry={formData.country}
          onSuccess={async (newState) => {
            await fetchStates(formData.country);
            const name = typeof newState === 'string' ? newState : (newState?.state_name || newState?.name);
            if (name) {
              setFormData(prev => ({ ...prev, stateProvince: name }));
              setIsDirty(true);
            }
            setShowStateModal(false);
          }}
        />
      )}

      {showCreateUserModal && (
        <div className="modal-overlay" onClick={() => setShowCreateUserModal(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <CreateUserModal
              isOpen={showCreateUserModal}
              onClose={() => setShowCreateUserModal(false)}
              onSubmit={async (newUser) => {
                await fetchUsers();
                const email = newUser?.email || newUser?.user?.email || newUser?.data?.email || '';
                if (email) {
                  setFormData(prev => ({ ...prev, [userModalTarget]: email }));
                  setIsDirty(true);
                }
                setShowCreateUserModal(false);
              }}
            />
          </div>
        </div>
      )}

      {/* WhatsApp Live Chat Drawer */}
      <WhatsAppChatWidget
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        phoneNumber={
          formData?.primaryContactNumber ||
          formData?.contactPhone ||
          formData?.whatsapp ||
          formData?.alternativeNumber ||
          (formData?.contactPhoneCode ? `${formData.contactPhoneCode}${formData.contactPhone}` : "") ||
          ""
        }
        countryCode={formData?.contactPhoneCode || null}
        contactName={
          formData?.contactPerson ||
          companyDisplayName ||
          formData?.company ||
          formData?.title ||
          "Opportunity Contact"
        }
        entityType="Opportunity"
      />

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Opportunity"
          onSave={() => {
            if (oppCustom && typeof oppCustom.refresh === 'function') {
              oppCustom.refresh();
            }
          }}
        />
      )}
    </>
  );
}
