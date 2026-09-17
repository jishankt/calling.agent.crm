import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { mergeMetadata } from "../../utils/metaEngine";
import { useParams, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { API_BASE_URL, MEDIA_URL } from "../../config";
import DatePicker from "react-datepicker";
import {
    ChevronDown, ChevronLeft, ChevronRight, Search, Bell, User, Contact, MoreVertical, Menu, Plus,
    Phone, Mail, Briefcase, MapPin, Calendar, DollarSign, CheckCircle,
    Clock, Globe, Filter, X, Printer, Paperclip, Tag, Share2, Heart, MessageSquare, Video, Calendar as CalendarIcon, RefreshCw, Download,
    Trash2,
    Image as ImageIcon,
    FileText,
    Pencil,
    Camera,
    ArrowLeft,
    ArrowRight,
    UploadCloud, Grid,
    LayoutDashboard, Info, Users, Link, Activity, GitBranch, History, GripVertical, Settings, Check,
    Folder, Award, Ban, Star, Copy, Circle, Edit3, Building, Sparkles, File, FileSpreadsheet,
    AlertTriangle, CheckCircle2, TrendingUp, Radio, MoreHorizontal, ExternalLink, Eye, EyeOff, Repeat, CalendarPlus
} from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";
import { useGoogleLogin } from "@react-oauth/google";
import ErrorBoundary from "../common/ErrorBoundary";

import CreateUserModal from "../user/CreateUserModal";
import CreateOpportunityModal from "../opportunity/CreateOpportunityPage";
import NewSourcePage from "../subModals/NewSourcePage";
import CustomizeFormModal from "../CustomizeFormModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";
import CountryCreateForm from "../country/CountryCreateForm";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import IndustryModal from "../industry/IndustryModal";
import NewMarketSegmentPage from "../marketSegments/NewMarketSegmentPage";
import StateCreatePage from "../state/StateCreatePage";
import AddToDoModal from "../lead/AddToDoModal";
import ShareModal from "../lead/ShareModal";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CustomerModal from "../customer/CustomerModal";
import RecordSidebar from "../common/RecordSidebar";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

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
    --glass-bg: rgba(255, 255, 255, 0.7);
    --glass-border: rgba(255, 255, 255, 0.3);
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
    --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
    --radius-md: 12px;
    --radius-lg: 16px;
    --font-family: 'Inter', sans-serif;
    --font-size-base: 14px;
    --line-height-base: 1.5;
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
    padding: 0 18px !important;
    height: 38px !important;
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

  /* Compact header Save button variant (matches Create Lead page) */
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

  /* ── Enterprise CRM Drawer & Collapsible Card Styles ── */
  .crm-right-drawer {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 420px;
    max-width: 90vw;
    background: #ffffff;
    box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
    z-index: 1000;
    display: flex;
    flex-direction: column;
    animation: slideInRight 0.25s ease-out;
  }
  @keyframes slideInRight {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  }
  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
  }
  .drawer-header h3 {
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
  }
  .drawer-close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #64748b;
    padding: 4px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .drawer-close-btn:hover {
    background: #e2e8f0;
    color: #0f172a;
  }
  .drawer-body {
    padding: 20px;
    overflow-y: auto;
    flex: 1;
  }
  .file-upload-box {
    border: 2px dashed #cbd5e1;
    border-radius: 12px;
    padding: 24px;
    text-align: center;
    cursor: pointer;
    background: #f8fafc;
    transition: all 0.2s;
  }
  .file-upload-box:hover {
    border-color: #099268;
    background: #f0fdf4;
  }
  .doc-item-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #ffffff;
  }

  [data-theme="dark"] .crm-right-drawer {
    background: #0f172a;
    border-left: 1px solid #1e293b;
    color: #f8fafc;
  }
  [data-theme="dark"] .drawer-header {
    background: #1e293b;
    border-bottom-color: #334155;
  }
  [data-theme="dark"] .drawer-header h3 {
    color: #f8fafc;
  }
  [data-theme="dark"] .file-upload-box {
    background: #1e293b;
    border-color: #334155;
  }
  [data-theme="dark"] .doc-item-row {
    background: #1e293b;
    border-color: #334155;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  Body, .lead-page, input, button, select, textarea {
  font-family: var(--font-family);
  font-size: var(--font-size-base);
  line-height: var(--line-height-base);
}

  Body {
    font-family: 'Inter', sans-serif;
    background: var(--bg-main);
    color: var(--text-main);
  }

  .lead-page {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
  }

  /* Stepper */
  .stepper-wrapper {
    display: flex;
    width: 100%;
    margin: 8px 0 4px; /* Use margin instead of padding */
    border-radius: 8px; /* Curve the clipping boundary itself */
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none; /* Hide scrollbar for Firefox */
  }
  .stepper-wrapper::-webkit-scrollbar {
    display: none; /* Hide scrollbar for Chrome/Safari/Opera */
  }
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
  }
  .step-btn:first-child {
    clip-path: polygon(
      8px 0%, 
      calc(100% - 8px) 0%, 
      100% 50%, 
      calc(100% - 8px) 100%, 
      8px 100%, 
      5.5px calc(100% - 0.5px), 
      3.3px calc(100% - 1.4px), 
      1.4px calc(100% - 3.3px), 
      0.5px calc(100% - 5.5px), 
      0% calc(100% - 8px), 
      0% 8px, 
      0.5px 5.5px, 
      1.4px 3.3px, 
      3.3px 1.4px, 
      5.5px 0.5px
    );
    border-radius: 8px 0 0 8px;
    padding-left: 10px;
  }
  .step-btn:last-child {
    clip-path: polygon(
      0% 0%, 
      calc(100% - 8px) 0%, 
      calc(100% - 5.5px) 0.5px, 
      calc(100% - 3.3px) 1.4px, 
      calc(100% - 1.4px) 3.3px, 
      calc(100% - 0.5px) 5.5px, 
      100% 8px, 
      100% calc(100% - 8px), 
      calc(100% - 0.5px) calc(100% - 5.5px), 
      calc(100% - 1.4px) calc(100% - 3.3px), 
      calc(100% - 3.3px) calc(100% - 1.4px), 
      calc(100% - 5.5px) calc(100% - 0.5px), 
      calc(100% - 8px) 100%, 
      0% 100%, 
      8px 50%
    );
    border-radius: 0 8px 8px 0;
    margin-right: 0;
    padding-right: 10px;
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
  .step-btn i, .step-btn svg {
    margin-right: 6px;
    font-size: 12px;
    flex-shrink: 0;
  }

/* Section toggle switch */
.switch-wrapper { display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 500; color: #6b7280; cursor: pointer; }
.switch { position: relative; display: inline-block; width: 30px; height: 16px; flex-shrink: 0; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; inset: 0; background: #ccc; transition: .4s; border-radius: 34px; cursor: pointer; }
.slider:before { content: ""; position: absolute; height: 12px; width: 12px; left: 2px; bottom: 2px; background: #fff; transition: .4s; border-radius: 50%; }
input:checked + .slider { background: #099268; }
input:checked + .slider:before { transform: translateX(14px); }

/* Collapsible sidebars */
.left-panel.collapsed { width: 0; overflow: hidden; border-right: none; padding: 0; }
.right-sidebar.collapsed { width: 0; min-width: 0; padding: 0; overflow: hidden; border-left: none; }
.sidebar-toggle-btn {
  position: absolute; z-index: 100; background: #fff; border: 1px solid #e5e7eb;
  color: #6b7280; width: 24px; height: 24px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; cursor: pointer;
  box-shadow: 0 1px 2px rgba(0,0,0,.08);
}

  /* DatePicker Full Width */
  .react-datepicker-wrapper { width: 100%; }

  /* G——G—— Top bar G——G—— */
  .topbar {
    height: 72px;
    background: #fff;
    border-bottom: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    flex-shrink: 0;
    z-index: 100;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .menu-icon {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    transition: all 0.2s;
  }
  .menu-icon:hover { background: #e2e8f0; color: var(--text-main); }

  .lead-title {
    font-size: 24px;
    font-weight: 700;
    color: var(--text-main);
    letter-spacing: -0.02em;
  }

  .not-saved-badge {
    font-size: 12px;
    color: #d97706;
    background: #fffbeb;
    border: 1px solid #fef3c7;
    border-radius: 20px;
    padding: 4px 12px;
    font-weight: 600;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .tb-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: var(--lp-btn-secondary-bg, white);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    color: var(--text-main);
    transition: all 0.2s;
  }
  .tb-btn:hover { border-color: var(--primary-color); color: var(--primary-color); background: var(--lp-btn-secondary-hover, #f8fafc); }

  .tb-btn-icon {
    width: 34px;
    height: 34px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: var(--lp-btn-secondary-bg, white);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text-muted);
    transition: all 0.2s;
  }
  .tb-btn-icon:hover { border-color: var(--primary-color); color: var(--primary-color); background: var(--lp-btn-secondary-hover, #f8fafc); }

  .save-btn {
    padding: 8px 16px;
    background: var(--primary-color);
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
  }
  .save-btn:hover { background: var(--primary-hover); transform: translateY(-1px); }
  .save-btn:disabled { background: #94a3b8; cursor: not-allowed; transform: none; }

  /* G——G—— body layout G——G—— */
.body-wrap {
    display: flex;
    flex: 1;
    overflow: hidden;
    position: relative;
}

  .left-panel {
    width: 280px;
    background: white;
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  

  .avatar-box {
    padding: 40px 24px 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    border-bottom: 1px solid var(--border-color);
  }

  .avatar-circle {
    width: 120px;
    height: 120px;
    background: linear-gradient(135deg, #4361ee, #4cc9f0);
    border-radius: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 42px;
    font-weight: 700;
    color: white;
    box-shadow: 0 10px 25px rgba(67, 97, 238, 0.2);
  }

  .meta-items {
    padding: 24px 0;
    flex: 1;
  }

  .meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 24px;
    cursor: pointer;
    transition: all 0.2s;
    color: var(--text-main);
    font-size: 14px;
    font-weight: 500;
  }
  .meta-row:hover { background: #f8fafc; color: var(--primary-color); }

  .meta-row-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .meta-add {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    transition: all 0.2s;
  }
  .meta-add:hover { background: var(--primary-color); color: white; }

  .meta-divider {
    height: 1px;
    background: #f1f3f5;
    margin: 10px 24px;
  }

  .meta-footer {
    padding: 24px;
    background: #f8fafc;
    border-top: 1px solid var(--border-color);
  }

  .follow-btn {
    width: 100%;
    margin-top: 16px;
    padding: 10px;
    background: white;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    color: var(--text-main);
    cursor: pointer;
    transition: all 0.2s;
  }
  .follow-btn:hover { border-color: var(--primary-color); color: var(--primary-color); }

  /* G——G—— Right content area G——G—— */
.right-area {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    padding: 0;
    background: var(--bg-main);
    display: flex;
    flex-direction: column;
}
    .right-sidebar {
  width: 320px;
  background: white;
  border-left: 1px solid var(--border-color);
  overflow-y: auto;
  flex-shrink: 0;
  padding: 24px;
}
.right-area {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
}
  .sidebar-section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 20px 0 12px;
  cursor: pointer;
}
  .sidebar-field-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
}

.sidebar-field-label { color: #94a3b8; }

.sidebar-field-value {
  color: #1e293b;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  max-width: 180px;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sidebar-field-value:hover { background: #f1f5f9; }
.sidebar-field-value.empty { color: #cbd5e1; font-style: italic; }

.sidebar-field-input {
  height: 32px;
  font-size: 13px;
  padding: 0 8px;
  border: 1.5px solid #099268;
  border-radius: 6px;
  outline: none;
  text-align: right;
  max-width: 180px;
}

@media (max-width: 1200px) { .right-sidebar { display: none; } }

  .tabs-bar {
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border-color);
    padding: 0 40px;
    display: flex;
    gap: 8px;
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .crm-panel-breadcrumb {
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 16px;
  font-weight: 500;
}
.crm-panel-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-bottom: 20px;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 8px;
}
.crm-panel-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 10px;
}
.crm-panel-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 12px;
}
.crm-panel-icon-row {
  display: flex;
  gap: 8px;
}
.crm-icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
}
.crm-icon-btn:hover { background: #f1f5f9; color: #0f172a; }
.crm-icon-btn.danger:hover { background: #fef2f2; color: #ef4444; border-color: #fecaca; }

.crm-section-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  cursor: pointer;
  margin-top: 8px;
}
.crm-section-toggle-left {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}
.crm-section-toggle .chevron {
  transition: transform 0.2s;
  color: #94a3b8;
}
.crm-section-toggle .chevron.collapsed { transform: rotate(-90deg); }
.crm-section-edit-icon { color: #94a3b8; cursor: pointer; }
.crm-section-edit-icon:hover { color: #099268; }

  .number-cell, .financial-amount, .annual-revenue {
  font-variant-numeric: tabular-nums;
}

  .tab {
    padding: 20px 24px;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
    cursor: pointer;
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    transition: all 0.2s;
  }
  .tab:hover { color: var(--text-main); }
  .tab.active { color: var(--primary-color); border-bottom-color: var(--primary-color); }

  .form-content {
    padding: 32px 40px 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* G——G—— Section G——G—— */
  .form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 28px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    position: relative;
  }
  .form-section-card:hover {
    box-shadow: 0 12px 30px rgba(15, 14, 30, 0.04);
  }

  .section-header-row {
    padding: 20px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    background: #fcfcfd;
    border-bottom: 1px solid var(--border-color);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }

  .section-title {
    font-size: 18px;
  font-weight: 600;
    color: var(--text-main);
  }

  .card-title {
  font-size: 16px;
  font-weight: 600;
}

  .section-body {
    padding: 28px;
  }

  .four-col-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px 24px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .form-group-full-width {
    grid-column: span 2;
  }

.field-label {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  text-transform: none;
  letter-spacing: normal;
  margin-bottom: 6px;
}

.field-input, .field-select {
    height: 40px;
    padding: 0 14px;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 400;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
  }
    .table-header {
  font-size: 14px;
  font-weight: 600;
}
  .table-data {
  font-size: 13px;
  font-weight: 400;
}


  .field-input:focus, .field-select:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .field-checkbox-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    font-size: 14px;
    color: #374151;
    cursor: pointer;
  }

  .field-checkbox-row input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: #099268;
    cursor: pointer;
    margin: 0;
  }

  /* Searchable Dropdown */
 /* Improved Dropdown Styles */
.searchable-wrapper {
  position: relative;
  width: 100%;
}

.dropdown-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1.5px solid #dee2e6;
  border-radius: 12px;
  margin-top: 8px;
  max-height: 320px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.dropdown-item {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 400;
  transition: background 0.15s;
  border-bottom: 1px solid #f1f3f5;
}
.dropdown-item:hover { background: #f8f9fa; }

.dropdown-item:last-child {
  border-bottom: none;
}

.dropdown-divider {
  height: 1px;
  background: #e9ecef;
  margin: 8px 0;
}

.create-new-link {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #099268;
  font-weight: 600;
  transition: background 0.15s;
}
.create-new-link:hover { background: #f8f9fa; }

.advanced-search-link {
  padding: 12px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
  transition: background 0.15s;
  border-top: 1px solid #e9ecef;
}
.advanced-search-link:hover { background: #f8f9fa; color: #099268; }

  .center {
    display: flex;
    height: 100vh;
    align-items: center;
    justify-content: center;
    background: white;
  }

  .spinner {
    width: 48px;
    height: 48px;
    border: 4px solid #f1f5f9;
    border-top-color: var(--primary-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
    .sub-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 14, 30, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  backdrop-filter: blur(4px);
}

.sub-modal {
  background: white;
  border-radius: 20px;
  width: 600px;
  max-width: 90vw;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 25px 50px rgba(0,0,0,0.25);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 14, 30, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(8px);
}

.btn {
  height: 44px;
  padding: 0 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  transition: all 0.2s;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  outline: none;
}

.btn-secondary {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  color: #475569;
}

.btn-secondary:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

/* Add this to your CSS */
.sidebar-section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 20px 0 12px;
  cursor: pointer;
  padding-bottom: 8px;
  border-bottom: 1px solid #e2e8f0;
}

.sidebar-field-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 13px;
  border-bottom: 1px solid #f1f5f9;
  transition: all 0.2s;
}

.sidebar-field-row:hover {
  background: #f8fafc;
}

.sidebar-field-label {
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
}

.sidebar-field-value {
  color: #1e293b;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  max-width: 180px;
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 13px;
  transition: all 0.2s;
}

.sidebar-field-value:hover {
  background: #f1f5f9;
}

.sidebar-field-value.empty {
  color: #94a3b8;
  font-style: italic;
}

.sidebar-field-input {
  height: 36px;
  font-size: 13px;
  padding: 0 12px;
  border: 1.5px solid #099268;
  border-radius: 8px;
  outline: none;
  background: #f8fafc;
  width: 100%;
  color: #1e293b;
  font-family: 'Inter', sans-serif;
}

.sidebar-field-input:focus {
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
}

.sidebar-field-value-wrapper:hover {
  cursor: pointer;
}

.sidebar-field-value-wrapper:hover .edit-icon { opacity: 1; }

.btn-primary {
  background: #099268;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
}

.btn-primary:hover {
  background: #087f5b;
}
  /* G——G—— Left panel G——G—— */
.left-panel {
  width: 280px;
  background: white;
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  flex-shrink: 0;
}

.avatar-box {
  padding: 40px 24px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  border-bottom: 1px solid var(--border-color);
}

.avatar-circle {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: 700;
  color: #64748b;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.meta-items {
  padding: 16px 0;
  flex: 1;
}

.tb-btn, .save-btn, .btn, button {
  font-size: 14px;
  font-weight: 600;
}

.helper-text, .small-note, .not-saved-badge {
  font-size: 12px;
  font-weight: 400;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 24px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-main);
  font-size: 14px;
  font-weight: 500;
}

.meta-row:hover {
  background: #f8fafc;
}

.meta-row-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.meta-add {
  background: #f1f5f9;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.2s;
}



.meta-add:hover {
  background: var(--primary-color);
  color: white;
}

.meta-divider {
  height: 1px;
  background: #f1f3f5;
  margin: 8px 24px;
}

.meta-footer {
  padding: 20px 24px;
  background: #f8fafc;
  border-top: 1px solid var(--border-color);
}

.follow-btn {
  width: 100%;
  margin-top: 16px;
  padding: 10px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
  cursor: pointer;
  transition: all 0.2s;
}

.follow-btn:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

/* G——G—— Responsive G——G—— */
@media (max-width: 768px) {
  .left-panel { display: none; }
}

  @keyframes spin { to { transform: rotate(360deg); } }

  @media (max-width: 1400px) { .four-col-grid { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 1100px) { .four-col-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 768px) { .four-col-grid { grid-template-columns: 1fr; } .left-panel { display: none; } }

  .draggable-field-container {
    transition: all 0.2s ease;
  }
  .draggable-field-container:hover {
    border-color: #099268 !important;
    background: #f0fdf4 !important;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.08);
  }
    /* ===== INLINE EDITABLE FIELD STYLES ===== */
.inline-input {
  width: 100%;
  padding: 6px 10px;
  border: 2px solid #099268;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  height: 36px;
  background: #f8fafc;
  color: #1e293b;
  transition: all 0.2s;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  font-family: 'Inter', sans-serif;
}

.inline-input:focus {
  border-color: #099268;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
}

.inline-dropdown {
  width: 100%;
  padding: 6px 10px;
  border: 2px solid #099268;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  height: 36px;
  background: #f8fafc;
  color: #1e293b;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  font-family: 'Inter', sans-serif;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 30px;
}

.inline-dropdown:focus {
  border-color: #099268;
  box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
}

.view-field-container {
  cursor: pointer;
  padding: 4px 8px;
  min-height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  width: 100%;
  transition: all 0.2s ease;
  background-color: transparent;
  border: 1px solid transparent;
  color: #1e293b;
  font-size: 14px;
  font-weight: 400;
}

.view-field-container:hover {
  background-color: #f0fdf4;
  border-color: #bbf7d0;
}

.view-field-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.view-field-value {
  color: #1e293b;
  font-weight: 400;
}

.view-field-placeholder {
  color: #94a3b8;
  font-style: italic;
}

.view-field-edit-icon {
  font-size: 10px;
  color: #94a3b8;
  opacity: 0;
  transition: opacity 0.2s;
}

.view-field-container:hover .view-field-edit-icon {
  opacity: 1;
}


/* ===== DETAILS VIEW LAYOUT ===== */
  .details-section {
    background: var(--lp-bg-card);
    border-radius: 14px;
    border: 1px solid var(--lp-border);
    padding: 22px 26px;
    margin-bottom: 16px;
    box-shadow: var(--lp-card-shadow);
    transition: box-shadow 0.2s ease;
  }

  @media (max-width: 1279px) and (min-width: 1024px) {
    .details-section {
      padding: 20px 22px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .details-section {
      padding: 18px 20px;
      margin-bottom: 14px;
    }
  }

  @media (max-width: 767px) and (min-width: 600px) {
    .details-section {
      padding: 16px 18px;
      margin-bottom: 12px;
      border-radius: 12px;
    }
  }

  @media (max-width: 599px) and (min-width: 430px) {
    .details-section {
      padding: 14px 16px;
      margin-bottom: 10px;
      border-radius: 10px;
    }
  }

  @media (max-width: 429px) {
    .details-section {
      padding: 12px 14px;
      margin-bottom: 8px;
      border-radius: 10px;
    }
  }

.details-section-title {
  font-size: 15px;          
  font-weight: 700;
  margin-bottom: 14px;       
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--lp-text-primary);
}

  .details-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px 24px;
  }

.details-field {
  display: flex;
  flex-direction: column;
  gap: 2px;                 
  min-width: 0;
}

  .details-field-label {
    font-size: 11px;
    color: var(--lp-text-muted);
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 4px;
    padding-left: 2px;
  }

  /* Premium pill sub-tabs */
  .premium-subtabs-bar {
    display: flex;
    gap: 4px;
    background: var(--lp-subtabs-bar-bg);
    padding: 4px;
    border-radius: 10px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    width: fit-content;
    border: 1px solid var(--lp-border);
  }
  .premium-subtab-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 12.5px;
    font-weight: 600;
    padding: 7px 16px;
    border-radius: 7px;
    color: var(--lp-text-secondary);
    transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
  }
  .premium-subtab-btn:hover {
    color: var(--lp-text-primary);
    background: rgba(255, 255, 255, 0.04);
  }
  .premium-subtab-btn.active {
    background: var(--lp-subtab-active-bg);
    color: var(--lp-subtab-active-text);
    box-shadow: var(--lp-subtab-active-shadow);
    border: 1px solid var(--lp-border);
  }

  @media (max-width: 767px) {
    .premium-subtabs-bar {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      flex-wrap: nowrap;
    }
    .premium-subtabs-bar::-webkit-scrollbar {
      display: none;
    }
    .premium-subtab-btn {
      padding: 6px 12px;
      font-size: 12px;
      white-space: nowrap;
      flex-shrink: 0;
    }
  }

  @media (max-width: 429px) {
    .premium-subtab-btn {
      padding: 6px 10px;
      font-size: 11.5px;
    }
  }

  /* ── Responsive Activities & Events (Mobile & Tablet) ── */
  .act-summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 8px;
    width: 100%;
  }

  .act-summary-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 8px !important;
    padding: 6px 10px !important;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    min-height: 48px;
  }

  .act-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    padding-bottom: 4px;
    border-bottom: 1px solid var(--lp-border-subtle);
  }

  .act-header-btns {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .act-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    height: 28px;
    font-size: 11.5px;
    font-weight: 600;
    border-radius: 6px;
    cursor: pointer;
    line-height: 1;
    white-space: nowrap;
    transition: all 0.15s ease;
  }

  .act-filter-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    padding: 4px 0;
  }

  .act-card-item {
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .act-timeline-date-body {
    margin-left: 34px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* Medium / Tablet screens (<= 900px) */
  @media (max-width: 900px) {
    .act-summary-grid {
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 8px;
    }
    .act-header-row {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .act-header-btns {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-wrap: nowrap;
      width: auto;
    }
    .act-action-btn {
      height: 26px !important;
      padding: 3px 8px !important;
      font-size: 11px !important;
      border-radius: 6px !important;
      flex: 0 0 auto !important;
      width: auto !important;
    }
    .act-action-btn svg {
      width: 12px !important;
      height: 12px !important;
    }
    .act-action-btn img {
      width: 11px !important;
      height: 11px !important;
    }
  }

  /* Small / Mobile screens (<= 767px) */
  @media (max-width: 767px) {
    .act-section-wrap {
      padding: 10px 8px !important;
      gap: 12px !important;
    }
    .act-summary-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }
    .act-summary-card {
      padding: 6px 8px !important;
      min-height: 40px !important;
    }
    .act-summary-val {
      font-size: 14px !important;
    }
    .act-header-row {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
    }
    .act-header-row h3 {
      font-size: 14px !important;
      margin-bottom: 2px !important;
    }
    .act-header-row p {
      font-size: 11px !important;
    }
    .act-header-btns {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      width: 100%;
    }
    .act-action-btn {
      flex: 1 1 calc(33.333% - 4px);
      min-width: 0;
      justify-content: center;
      padding: 2px 6px !important;
      height: 24px !important;
      font-size: 10.5px !important;
      border-radius: 4px !important;
    }
    .act-action-btn svg {
      width: 11px !important;
      height: 11px !important;
    }
    .act-action-btn img {
      width: 11px !important;
      height: 11px !important;
    }
    .act-filter-bar {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      flex-wrap: nowrap;
      padding-bottom: 2px;
      width: 100%;
      gap: 4px !important;
    }
    .act-filter-bar::-webkit-scrollbar {
      display: none;
    }
    .act-filter-btn {
      flex-shrink: 0;
      white-space: nowrap;
      height: 22px !important;
      padding: 2px 8px !important;
      font-size: 10.5px !important;
    }
    .act-card-item {
      gap: 8px;
      padding: 8px !important;
    }
    .act-timeline-date-body {
      margin-left: 12px !important;
    }
  }

  /* Extra Small Mobile (<= 480px) */
  @media (max-width: 480px) {
    .act-summary-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 5px;
    }
    .act-summary-card:last-child:nth-child(odd) {
      grid-column: span 2;
    }
    .act-header-btns {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      width: 100%;
    }
    .act-action-btn {
      flex: 1 1 calc(50% - 4px);
      height: 24px !important;
      padding: 2px 5px !important;
      font-size: 10px !important;
    }
  }

  /* ── Past Activities 'Show More' & Popup Modal (Mobile, Tablet, Desktop) ── */
  .past-show-more-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 5px 14px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid var(--lp-border);
    background: var(--lp-bg-card);
    color: var(--lp-accent-primary);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    transition: all 0.15s ease;
  }
  .past-show-more-btn:hover {
    background: var(--lp-bg-input);
    border-color: var(--lp-accent-primary);
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(0,0,0,0.06);
  }

  .past-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 99999;
    padding: 16px;
    animation: pastModalFadeIn 0.2s ease;
  }
  @keyframes pastModalFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .past-modal-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 16px;
    width: 100%;
    max-width: 820px;
    max-height: 88vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 40px -10px rgba(0,0,0,0.25);
    overflow: hidden;
    animation: pastModalSlideUp 0.25s ease;
  }
  @keyframes pastModalSlideUp {
    from { transform: translateY(16px) scale(0.98); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }

  .past-modal-header {
    padding: 18px 24px;
    border-bottom: 1px solid var(--lp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
    background: var(--lp-bg-card);
  }

  .past-modal-search {
    flex: 1;
    min-width: 200px;
    max-width: 320px;
    position: relative;
  }

  .past-modal-body {
    padding: 22px 24px;
    overflow-y: auto;
    flex: 1;
  }

  @media (max-width: 767px) {
    .past-modal-overlay {
      padding: 8px !important;
    }
    .past-modal-card {
      max-height: 94vh !important;
      border-radius: 12px !important;
    }
    .past-modal-header {
      padding: 10px 12px !important;
      gap: 8px !important;
    }
    .past-modal-header-info {
      gap: 8px !important;
    }
    .past-modal-header-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 7px !important;
    }
    .past-modal-header-icon svg {
      width: 14px !important;
      height: 14px !important;
    }
    .past-modal-title {
      font-size: 13.5px !important;
    }
    .past-modal-count-badge {
      font-size: 10px !important;
      padding: 1px 6px !important;
    }
    .past-modal-subtitle {
      font-size: 10.5px !important;
      line-height: 1.2 !important;
      margin-top: 1px !important;
    }
    .past-modal-search {
      max-width: 100% !important;
      width: 100% !important;
      order: 3 !important;
    }
    .past-modal-search input {
      font-size: 11.5px !important;
      padding: 5px 10px 5px 28px !important;
      height: 30px !important;
    }
    .past-modal-search svg {
      width: 12px !important;
      height: 12px !important;
      left: 8px !important;
    }
    .past-modal-close-btn {
      width: 28px !important;
      height: 28px !important;
      border-radius: 6px !important;
    }
    .past-modal-close-btn svg {
      width: 14px !important;
      height: 14px !important;
    }
    .past-modal-body {
      padding: 12px 10px !important;
    }
    .past-modal-date-row {
      margin-bottom: 10px !important;
      gap: 8px !important;
    }
    .past-modal-date-dot {
      width: 18px !important;
      height: 18px !important;
    }
    .past-modal-date-dot > div {
      width: 4px !important;
      height: 4px !important;
    }
    .past-modal-date-text {
      font-size: 10.5px !important;
    }
    .past-modal-date-body {
      margin-left: 24px !important;
      gap: 8px !important;
    }
    .past-modal-footer {
      padding: 8px 12px !important;
      gap: 8px !important;
    }
    .past-modal-footer-count {
      font-size: 11px !important;
    }
    .past-modal-footer-btn {
      padding: 5px 14px !important;
      font-size: 11.5px !important;
      height: 28px !important;
    }

    /* Compact Mobile Activity Card Styles (Only on Mobile screens <= 767px) */
    .act-card-item {
      padding: 7px 10px !important;
      gap: 8px !important;
      border-radius: 7px !important;
    }
    .act-card-item > div:first-child {
      width: 24px !important;
      height: 24px !important;
      border-radius: 6px !important;
    }
    .act-card-item > div:first-child svg {
      width: 13px !important;
      height: 13px !important;
    }
    .act-card-item .act-type-badge,
    .act-card-item span[style*="border-radius: 4px"] {
      font-size: 9.5px !important;
      padding: 1px 5px !important;
    }
    .act-card-item .act-card-title,
    .act-card-item div[style*="font-size: 12.5px"],
    .act-card-item div[style*="font-size:12.5px"] {
      font-size: 11.5px !important;
      line-height: 1.25 !important;
    }
    .act-card-item .act-card-desc,
    .act-card-item div[style*="font-size: 11.5px"],
    .act-card-item div[style*="font-size:11.5px"] {
      font-size: 10.5px !important;
      line-height: 1.3 !important;
    }
    .act-card-item .act-card-meta,
    .act-card-item div[style*="font-size: 11px"],
    .act-card-item div[style*="font-size:11px"] {
      font-size: 10px !important;
      gap: 4px !important;
    }
    .act-card-item .act-card-meta svg,
    .act-card-item div[style*="font-size: 11px"] svg,
    .act-card-item div[style*="font-size:11px"] svg {
      width: 10px !important;
      height: 10px !important;
    }
    .act-card-item button svg {
      width: 13px !important;
      height: 13px !important;
    }

    /* Mobile Inline Past Section & Show More Button */
    .past-section-header {
      padding: 10px 12px !important;
    }
    .past-section-header-left {
      gap: 7px !important;
    }
    .past-section-icon {
      width: 24px !important;
      height: 24px !important;
      border-radius: 6px !important;
    }
    .past-section-icon svg {
      width: 13px !important;
      height: 13px !important;
    }
    .past-section-title {
      font-size: 13px !important;
    }
    .past-section-badge {
      font-size: 9.5px !important;
      padding: 1px 6px !important;
    }
    .past-show-more-btn {
      padding: 5px 12px !important;
      font-size: 11px !important;
    }
    .past-show-more-btn svg {
      width: 13px !important;
      height: 13px !important;
    }
  }

  /* ── CUSTOMIZE SIDEBAR FIELDS MODAL THEME STYLES ── */
  .sf-modal-card {
    background: var(--lp-bg-card) !important;
    border: 1px solid var(--lp-border) !important;
    color: var(--lp-text-primary) !important;
  }
  .sf-modal-header {
    border-bottom: 1px solid var(--lp-border-subtle) !important;
    background: var(--lp-bg-card) !important;
  }
  .sf-modal-title {
    color: var(--lp-text-primary) !important;
  }
  .sf-modal-subtitle {
    color: var(--lp-text-secondary) !important;
  }
  .sf-modal-close-btn {
    color: var(--lp-text-secondary) !important;
    background: transparent !important;
  }
  .sf-modal-close-btn:hover {
    background: var(--lp-bg-card-hover) !important;
    color: var(--lp-text-primary) !important;
  }
  .sf-modal-section-title {
    color: var(--lp-accent-primary) !important;
    border-bottom: 1px solid var(--lp-border-subtle) !important;
  }
  .sf-modal-field-item {
    background: var(--lp-bg-card) !important;
    border: 1px solid var(--lp-border) !important;
    color: var(--lp-text-primary) !important;
  }
  .sf-modal-field-item:hover {
    background: var(--lp-bg-card-hover) !important;
    border-color: var(--lp-border-input) !important;
  }
  .sf-modal-field-label {
    color: var(--lp-text-primary) !important;
  }
  .sf-modal-field-input {
    background: var(--lp-bg-input) !important;
    color: var(--lp-text-primary) !important;
    border: 1.5px solid var(--lp-accent-primary) !important;
  }
  .sf-modal-custom-badge {
    color: var(--lp-accent-soft-text) !important;
    background: var(--lp-accent-soft) !important;
  }
  .sf-modal-icon-btn {
    color: var(--lp-text-secondary) !important;
  }
  .sf-modal-icon-btn:hover {
    color: var(--lp-text-primary) !important;
  }
  .sf-modal-add-box {
    background: var(--lp-bg-card-secondary) !important;
    border: 1px solid var(--lp-border) !important;
  }
  .sf-modal-input,
  .sf-modal-select {
    background: var(--lp-bg-input) !important;
    border: 1.5px solid var(--lp-border-input) !important;
    color: var(--lp-text-primary) !important;
  }
  .sf-modal-add-trigger {
    border: 1.5px dashed var(--lp-border-input) !important;
    color: var(--lp-text-secondary) !important;
    background: transparent !important;
  }
  .sf-modal-add-trigger:hover {
    border-color: var(--lp-accent-primary) !important;
    color: var(--lp-accent-primary) !important;
    background: var(--lp-accent-soft) !important;
  }
  .sf-modal-footer {
    border-top: 1px solid var(--lp-border-subtle) !important;
    background: var(--lp-bg-card) !important;
  }
  .sf-modal-cancel-btn {
    background: var(--lp-btn-secondary-bg) !important;
    border: 1px solid var(--lp-btn-secondary-border) !important;
    color: var(--lp-btn-secondary-text) !important;
  }
  .sf-modal-cancel-btn:hover {
    background: var(--lp-btn-secondary-hover) !important;
  }
  .sf-modal-save-btn {
    background: var(--lp-accent-primary) !important;
    color: #ffffff !important;
  }
  .sf-modal-save-btn:hover {
    background: var(--lp-accent-hover) !important;
  }


  /* Proportional Uiverse Go Back Button */
  .uiverse-back-btn {
    position: relative;
    height: 36px;
    width: 108px;
    background: var(--lp-uiverse-btn-bg);
    border: 1px solid var(--lp-uiverse-btn-border);
    border-radius: 10px;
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
    box-shadow: 0 3px 10px rgba(0, 168, 120, 0.15);
  }

  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 28px;
    width: 28px;
    background: var(--lp-accent-primary);
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 6.5px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
  }

  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
    background: var(--lp-accent-primary);
  }

  .uiverse-back-btn .back-arrow-icon {
    width: 15px;
    height: 15px;
    fill: #ffffff;
    flex-shrink: 0;
  }

  .uiverse-back-btn .btn-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--lp-uiverse-btn-text);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 28px;
  }

  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }
  

/* ===== CHECKBOX FIELDS ===== */
.checkbox-field-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  background: var(--lp-bg-input);
  border-radius: 8px;
  border: 1px solid var(--lp-border-input);
  height: 44px;
}

.checkbox-field-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--lp-text-secondary);
  white-space: nowrap;
  min-width: 100px;
}

.checkbox-field-value {
  flex: 1;
  max-width: 120px;
}

/* ===== RESPONSIVE ===== */
@media (min-width: 1600px) {
  .details-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1599px) and (min-width: 1440px) {
  .details-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1439px) and (min-width: 1280px) {
  .details-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1279px) and (min-width: 1024px) {
  .details-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1023px) and (min-width: 768px) {
  .details-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) and (min-width: 600px) {
  .details-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 599px) {
  .details-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
}

@media (max-width: 767px) {
  .details-grid {
    gap: 12px 16px;
  }
  .details-section-title {
    font-size: 13.5px;
    margin-bottom: 12px;
  }
}

@media (max-width: 429px) {
  .details-grid {
    gap: 10px;
  }
  .details-section-title {
    font-size: 13px;
    margin-bottom: 10px;
  }
}

/* ===== TABBED LAYOUT STYLES ===== */
.tab-header-container {
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1.5px solid #f1f5f9;
  padding-bottom: 8px;
  margin-bottom: 14px;
}
.tab-icon-wrapper {
  color: #64748b;
  display: flex;
  align-items: center;
}
.tab-pills-wrapper {
  display: inline-flex;
  background: #f1f5f9;
  border-radius: 8px;
  padding: 3px;
  gap: 2px;
}
.tab-pill-btn {
  border: none;
  background: transparent;
  padding: 5px 14px;
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.tab-pill-btn:hover {
  color: #0f172a;
}
.tab-pill-btn.active {
  background: #e0f2fe;
  color: #0284c7;
  font-weight: 600;
}

  /* ─────────────────────────────────────────────────────────────
     CREATE LEAD DESIGN SYSTEM (.clp-*) INTEGRATION FOR LEADSCREEN
  ───────────────────────────────────────────────────────────── */
  :root, [data-theme="light"], html[data-theme="light"] {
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
  }

  [data-theme="dark"], html[data-theme="dark"] {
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
    --clp-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  .lead-page {
    font-family: var(--clp-font-family);
  }

  /* ── RESPONSIVE PAGE TOP HEADER ── */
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

  @media (min-width: 1600px) {
    .clp-header {
      padding: 0 28px;
    }
  }

  @media (max-width: 1599px) and (min-width: 1440px) {
    .clp-header {
      padding: 0 24px;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-header {
      padding: 0 20px;
    }
  }

  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-header {
      padding: 0 18px;
      gap: 10px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header {
      padding: 0 16px;
      gap: 12px;
      height: 48px !important;
      min-height: 48px !important;
      flex-wrap: nowrap !important;
    }
    .clp-header-left {
      flex: 1 1 auto;
      min-width: 0;
      justify-content: flex-start !important;
      gap: 10px;
    }
    .clp-header-actions {
      flex-shrink: 0;
      width: auto !important;
      justify-content: flex-end !important;
      gap: 8px;
    }
    .clp-lead-name {
      max-width: 260px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  @media (max-width: 767px) and (min-width: 600px) {
    .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 14px !important;
      flex-wrap: nowrap !important;
      gap: 10px;
    }
    .clp-header-left {
      flex: 1 1 auto;
      min-width: 0;
      justify-content: flex-start !important;
      gap: 10px;
      width: auto !important;
    }
    .clp-header-actions {
      flex-shrink: 0;
      width: auto !important;
      justify-content: flex-end !important;
      gap: 8px;
    }
    .clp-lead-name {
      max-width: 180px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  @media (max-width: 599px) and (min-width: 430px) {
    .clp-header {
      height: auto;
      min-height: 52px;
      padding: 8px 12px;
      flex-wrap: wrap;
      gap: 8px;
    }
  }

  @media (max-width: 429px) {
    .clp-header {
      padding: 8px 10px;
      gap: 8px;
    }
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
    flex: 1 1 auto;
  }

  @media (max-width: 767px) {
    .clp-header-left {
      gap: 10px;
      width: auto;
      justify-content: flex-start;
    }
  }

  @media (max-width: 429px) {
    .clp-header-left {
      gap: 8px;
    }
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  @media (max-width: 767px) {
    .clp-header-actions {
      width: auto;
      justify-content: flex-end;
      gap: 8px;
    }
  }

  @media (max-width: 429px) {
    .clp-header-actions {
      justify-content: space-between;
      gap: 8px;
      width: auto;
    }
    .clp-header-actions .primary-btn-3d {
      flex: 1 1 auto;
      text-align: center;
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
    font-size: 13px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
    user-select: none;
  }

  /* Compact header Save button variant */
  .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 13px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
  }

  /* ── RESPONSIVE METRIC CARDS STRIP ── */
  .clp-metric-strip {
    padding: 10px 24px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border-subtle);
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
    box-sizing: border-box;
    width: 100%;
  }

  @media (min-width: 1600px) {
    .clp-metric-strip {
      padding: 10px 28px;
      gap: 16px;
    }
  }

  @media (max-width: 1599px) and (min-width: 1440px) {
    .clp-metric-strip {
      padding: 10px 20px;
      gap: 12px;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-metric-strip {
      padding: 8px 18px;
      gap: 10px;
    }
  }

  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-metric-strip {
      padding: 8px 16px;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-metric-strip {
      padding: 8px 14px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
  }

  @media (max-width: 767px) {
    .clp-metric-strip {
      padding: 8px 12px;
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      gap: 10px !important;
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
    }
    .clp-metric-strip::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  }

  @media (max-width: 429px) {
    .clp-metric-strip {
      padding: 6px 10px !important;
      gap: 8px !important;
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
    transition: padding 0.15s ease, gap 0.15s ease;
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
      min-width: 145px !important;
      max-width: 200px !important;
      padding: 6px 10px !important;
      gap: 8px !important;
      border-radius: 10px !important;
    }
  }

  @media (max-width: 429px) {
    .clp-metric-card {
      min-width: 130px !important;
      max-width: 175px !important;
      padding: 5px 8px !important;
      gap: 7px !important;
      border-radius: 9px !important;
    }
  }

  /* ── MAIN SCROLLABLE WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 20px 24px 40px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }

  @media (min-width: 1600px) {
    .clp-workspace {
      padding: 20px 28px 40px;
    }
  }

  @media (max-width: 1599px) and (min-width: 1440px) {
    .clp-workspace {
      padding: 16px 20px 32px;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-workspace {
      padding: 14px 18px 28px;
    }
  }

  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-workspace {
      padding: 14px 16px 24px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-workspace {
      padding: 14px 16px 24px;
    }
  }

  @media (max-width: 767px) and (min-width: 600px) {
    .clp-workspace {
      padding: 12px 14px 20px;
    }
  }

  @media (max-width: 599px) and (min-width: 430px) {
    .clp-workspace {
      padding: 10px 12px 20px;
    }
  }

  @media (max-width: 429px) {
    .clp-workspace {
      padding: 8px 8px 16px;
    }
  }


  /* ── WORKSPACE INNER WRAPPER (full-width responsive) ── */
  .clp-workspace-inner {
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }

  @media (max-width: 1599px) and (min-width: 1440px) {
    .clp-workspace-inner {
      max-width: 100%;
    }
  }

  @media (max-width: 1439px) {
    .clp-workspace-inner {
      max-width: 100%;
    }
  }

  /* ── 2-COLUMN WORKSPACE GRID (Left Form / Right Live Summary) ── */

  .clp-main-content-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 350px;
    gap: 20px;
    align-items: flex-start;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    transition: gap 0.15s ease;
  }

  @media (min-width: 1600px) {
    .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 370px;
      gap: 24px;
    }
  }

  @media (max-width: 1599px) and (min-width: 1440px) {
    .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 340px;
      gap: 20px;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 320px;
      gap: 16px;
    }
  }

  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 300px;
      gap: 14px;
    }
  }

  @media (max-width: 1023px) {
    .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
    }
  }

  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
  }

  @media (max-width: 767px) and (min-width: 600px) {
    .clp-form-column {
      gap: 14px;
    }
  }

  @media (max-width: 599px) and (min-width: 430px) {
    .clp-form-column {
      gap: 12px;
    }
  }

  @media (max-width: 429px) {
    .clp-form-column {
      gap: 10px;
    }
  }

  /* ── RESPONSIVE HORIZONTAL STEPPER ── */
  .clp-stepper-bar {
    width: 100%;
    max-width: 100%;
    background: transparent;
    padding: 0 0 6px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    position: relative;
    box-sizing: border-box;
    overflow-x: visible;
  }

  .clp-step-item {
    flex: 1 1 auto;
    min-width: fit-content;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 9px;
    background: #FFFFFF;
    border: 1px solid var(--clp-border);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    z-index: 1;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    white-space: nowrap;
    flex-shrink: 0;
  }

  @media (min-width: 1280px) {
    .clp-stepper-bar {
      justify-content: space-between;
      overflow-x: visible;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-stepper-bar {
      gap: 6px;
    }
    .clp-step-item {
      padding: 6px 10px;
    }
  }

  @media (max-width: 1279px) {
    .clp-stepper-bar {
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      gap: 8px;
      padding-bottom: 6px;
      width: 100%;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 7px 12px !important;
    }
  }

  @media (max-width: 767px) {
    .clp-stepper-bar {
      gap: 8px;
      padding: 4px 2px 8px;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 7px 12px !important;
      min-height: 38px;
    }
  }

  @media (max-width: 429px) {
    .clp-stepper-bar {
      gap: 6px;
      padding: 4px 0 8px;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      padding: 7px 11px !important;
      min-height: 38px;
      gap: 6px;
    }
  }

  [data-theme="dark"] .clp-step-item,
  html[data-theme="dark"] .clp-step-item {
    background: var(--clp-card-bg);
  }

  .clp-step-item:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
  }

  /* Active step: soft highlighted blue background and clean blue border */
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1.5px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.12);
  }
  [data-theme="dark"] .clp-step-item.active,
  html[data-theme="dark"] .clp-step-item.active {
    background: linear-gradient(rgba(0, 168, 120, 0.18), rgba(0, 168, 120, 0.18)), var(--clp-card-bg) !important;
    border-color: #00A878 !important;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.2);
  }

  /* Inactive or regular step */
  .clp-step-item:not(.active) {
    background: #FFFFFF;
    border-color: var(--clp-border);
  }
  [data-theme="dark"] .clp-step-item:not(.active),
  html[data-theme="dark"] .clp-step-item:not(.active) {
    background: var(--clp-card-bg);
    border-color: var(--clp-border);
  }

  /* Circular Badge */
  .clp-step-badge {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #1e293b;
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

  /* Active badge: bright solid blue circle with white number */
  .clp-step-item.active .clp-step-badge {
    background: #1d4ed8;
    color: #FFFFFF;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878;
    color: #FFFFFF;
  }

  .clp-step-info {
    min-width: 0;
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .clp-step-title {
    font-size: 12px;
    font-weight: 600;
    color: #1e293b;
    white-space: nowrap;
  }

  .clp-step-item.active .clp-step-title {
    color: #1d4ed8;
    font-weight: 700;
  }
  [data-theme="dark"] .clp-step-title {
    color: var(--clp-text-primary);
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-title,
  html[data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34d399;
  }

  .clp-step-desc {
    display: none !important;
  }

  /* ── SECTION CARD ── */
  .clp-section-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    transition: all 0.2s ease;
    overflow: visible;
  }

  .clp-section-card.is-collapsed {
    overflow: hidden;
    border-radius: 12px;
  }

  .clp-section-card:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-section-header {
    padding: 12px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    border-radius: 11px 11px 0 0;
  }

  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
    border-radius: 11px !important;
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-section-header {
      padding: 10px 16px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-section-header {
      padding: 10px 16px;
    }
  }

  @media (max-width: 767px) {
    .clp-section-header {
      padding: 10px 14px;
    }
  }

  @media (max-width: 429px) {
    .clp-section-header {
      padding: 8px 12px;
    }
    .clp-section-title {
      font-size: 12.5px;
    }
    .clp-section-desc {
      font-size: 11px;
    }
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

  .clp-section-body {
    padding: 20px 22px;
    box-sizing: border-box;
    width: 100%;
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-section-body {
      padding: 18px 18px 20px;
    }
  }

  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-section-body {
      padding: 16px 18px 18px;
    }
  }

  @media (max-width: 767px) {
    .clp-section-body {
      padding: 16px;
    }
  }

  @media (max-width: 429px) {
    .clp-section-body {
      padding: 12px;
    }
  }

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

  /* ── RESPONSIVE 3-COLUMN FORM GRID ── */
  /* >=1280px: 3 col, 768-1279px: 2 col, 600-767px: 2 col, <600px: 1 col */
  .clp-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px 18px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  @media (max-width: 1279px) and (min-width: 768px) {
    .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 16px;
    }
  }

  @media (max-width: 767px) and (min-width: 600px) {
    .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 14px;
    }
  }

  @media (max-width: 599px) {
    .clp-grid-3 {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 10px 10px !important;
    }
    /* Full-width fields for large inputs on small mobile screens */
    .clp-field-full {
      grid-column: 1 / -1 !important;
    }
    /* Compact fields (default to 1 column in a 2-column mobile grid) */
    .clp-field-compact {
      grid-column: span 1 !important;
    }
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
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

  .clp-input, .clp-select {
    height: 38px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    background: var(--clp-input-bg);
    color: var(--clp-text-primary);
    font-size: 13px;
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-input:focus, .clp-select:focus {
    border-color: var(--clp-primary);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
  }

  @media (max-width: 429px) {
    .clp-input, .clp-select {
      height: 40px;
    }
  }

  .clp-btn {
    height: 36px;
    min-height: 36px;
    padding: 0 16px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid transparent;
    transition: all 0.15s ease;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .clp-btn-primary {
    background: var(--clp-primary);
    color: #ffffff;
  }
  .clp-btn-primary:hover {
    background: var(--clp-primary-hover);
  }
  .clp-btn-secondary {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    color: var(--clp-text-primary);
  }
  .clp-btn-secondary:hover {
    background: var(--clp-card-subtle);
  }

  @media (max-width: 429px) {
    .clp-btn {
      height: 40px;
      min-height: 40px;
    }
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
  .clp-review-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
  }
  .clp-review-label {
    color: var(--clp-text-muted);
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

  /* ── LIVE SUMMARY SIDEBAR STYLES ── */
  .clp-live-summary-sidebar {
    position: sticky;
    top: 0;
    height: calc(100vh - 170px);
    max-height: calc(100vh - 170px);
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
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
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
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
  [data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled),
  html[data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled) {
    border-color: #00A878;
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
    color: var(--clp-text-primary);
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
    scrollbar-width: thin;
    scrollbar-color: #94a3b8 rgba(226, 232, 240, 0.5);
  }
  .clp-summary-accordion-list::-webkit-scrollbar {
    width: 6px;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-track {
    background: rgba(226, 232, 240, 0.4);
    border-radius: 4px;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-thumb {
    background: #94a3b8;
    border-radius: 4px;
  }
  .clp-summary-accordion-list::-webkit-scrollbar-thumb:hover {
    background: #64748b;
  }
  [data-theme="dark"] .clp-summary-accordion-list,
  html[data-theme="dark"] .clp-summary-accordion-list {
    scrollbar-color: #475569 rgba(15, 23, 42, 0.6);
  }
  [data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-track,
  html[data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-track {
    background: rgba(15, 23, 42, 0.5);
  }
  [data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-thumb,
  html[data-theme="dark"] .clp-summary-accordion-list::-webkit-scrollbar-thumb {
    background: #475569;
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
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
    overflow: hidden;
    flex-shrink: 0;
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
    box-sizing: border-box;
  }

  .clp-summary-field-label {
    color: var(--clp-text-muted);
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .clp-summary-field-val {
    font-weight: 600;
    color: var(--clp-text-primary);
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 160px;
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

  /* ── UTILITY CARD IN LIVE SUMMARY ── */
  .clp-summary-utility-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    overflow: hidden;
    flex-shrink: 0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  }
  .clp-summary-util-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--clp-border-subtle);
  }
  .clp-summary-util-row:last-child {
    border-bottom: none;
  }
  .clp-summary-util-btn {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--clp-text-primary);
    transition: all 0.15s ease;
  }
  .clp-summary-util-btn:hover {
    background: var(--clp-card-subtle);
    border-color: var(--clp-primary);
  }

  @media (max-width: 767px) {
    .clp-live-summary-sidebar {
      position: static;
      max-height: none;
      overflow: visible;
    }
    .clp-summary-accordion-list {
      max-height: none;
      overflow-y: visible !important;
    }
  }

  /* ── SAAS SWITCH TOGGLE ── */
  .clp-toggle-box {
    height: 38px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    background: var(--clp-input-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    transition: all 0.15s ease;
    box-sizing: border-box;
    width: 100%;
  }
  .clp-toggle-box:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-toggle-desc {
    font-size: 11.5px;
    color: var(--clp-text-muted);
    user-select: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-switch {
    width: 36px;
    height: 20px;
    border-radius: 9999px;
    background: var(--clp-border);
    position: relative;
    transition: background 0.2s ease;
    flex-shrink: 0;
  }

  .clp-switch.checked {
    background: var(--clp-primary);
  }

  .clp-switch-handle {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #FFFFFF;
    position: absolute;
    top: 2px;
    left: 2px;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  }

  .clp-switch.checked .clp-switch-handle {
    transform: translateX(16px);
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
    background: var(--clp-header-bg, #FFFFFF);
    border: 1px solid var(--clp-border, #E2E8F0);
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
    color: var(--clp-text-primary, #1e293b);
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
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
    background: var(--clp-primary-tint, rgba(0, 168, 120, 0.08));
    color: var(--clp-primary, #00A878);
  }

  /* ── COUNTRY CODE SELECTOR ── */
  .country-code-trigger {
    width: 75px;
    height: 38px;
    border: 1px solid var(--clp-input-border, #CBD5E1);
    border-right: none;
    border-radius: 7px 0 0 7px;
    background: var(--clp-card-subtle, #F8FAFC);
    color: var(--clp-text-primary, #1e293b);
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.15s ease;
    user-select: none;
  }
  .country-code-trigger:hover {
    background: var(--clp-btn-ghost-hover, #F1F5F9);
    border-color: var(--clp-input-hover, #94A3B8);
  }

  .country-code-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 140px;
    background: var(--clp-header-bg, #FFFFFF);
    border: 1px solid var(--clp-border, #E2E8F0);
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  }

  .country-code-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border, #E2E8F0);
    background: var(--clp-input-bg, #FFFFFF);
    color: var(--clp-text-primary, #1e293b);
    font-size: 12px;
    outline: none;
    box-sizing: border-box;
  }

  .country-code-item {
    padding: 7px 10px;
    font-size: 12px;
    color: var(--clp-text-primary, #1e293b);
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    transition: background 0.12s ease;
  }
  .country-code-item:hover {
    background: var(--clp-primary-tint, rgba(0, 168, 120, 0.08));
    color: var(--clp-primary, #00A878);
  }

  /* ═════════════ RESPONSIVE FINISHING LAYER — LEAD DETAILS ═════════════ */

  /* ── Overflow guards: NEVER allow page-level horizontal scroll ── */
  .lead-page, .clp-workspace, .clp-workspace-inner, .clp-form-column,
  .clp-main-content-layout, .details-grid, .clp-metric-strip { min-width: 0; }
  .clp-workspace { overflow-x: hidden; }
  .lifecycle-stepper-track { max-width: 100%; }
  .lead-page img, .lead-page svg, .lead-page video, .lead-page canvas { max-width: 100%; }

  /* ── Header lead name: truncate on desktop, wrap ≤767px ── */
  .clp-lead-name-col { min-width: 0; max-width: 100%; }
  .clp-lead-name-row { min-width: 0; flex-wrap: nowrap; }
  .clp-lead-name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* ── InlineEditableField (details view) base — replaces inline styles ── */
  .lp-ief {
    width: 100%;
    padding: 0 12px;
    border: 1.5px solid var(--lp-accent-primary);
    border-radius: 8px;
    font-size: 13.5px;
    font-weight: 500;
    outline: none;
    height: 38px;
    background: var(--lp-bg-input);
    color: var(--lp-text-primary);
    box-shadow: 0 0 0 3px var(--lp-accent-soft);
    font-family: 'Inter', sans-serif;
    box-sizing: border-box;
  }
  .lp-ief-select { cursor: pointer; appearance: none; background-image: none; }
  .lp-ief-view {
    cursor: pointer;
    border: 1px solid var(--lp-border-input);
    box-shadow: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: all 0.15s ease;
  }
  .lp-ief-view:hover {
    border-color: var(--lp-accent-primary);
    background-color: var(--lp-bg-input-hover);
    box-shadow: 0 0 0 1px var(--lp-accent-primary);
  }

  /* ── 1280–1439 · Small Desktop ── */
  @media (max-width: 1439px) and (min-width: 1280px) {
    .lp-ief { font-size: 13px; }
  }

  /* ── 1024–1279 · Tablet Landscape ── */
  @media (max-width: 1279px) and (min-width: 1024px) {
    .lp-ief { font-size: 13px; height: 37px; }
  }

  /* ── 768–1023 · Tablet Portrait ── */
  @media (max-width: 1023px) and (min-width: 768px) {
    .lp-ief { font-size: 13px; }
  }

  /* ── 600–767 · Mobile Large: 1-col details grid, 2-col metrics, wrap name ── */
  @media (max-width: 767px) and (min-width: 600px) {
    .details-grid { grid-template-columns: minmax(0, 1fr) !important; }
    .clp-metric-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .clp-lead-name-row { flex-wrap: wrap; }
    .clp-lead-name {
      white-space: normal;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      line-height: 1.25;
    }
    .lp-ief { font-size: 13px; }
    .checkbox-field-row { flex-wrap: wrap; height: auto; min-height: 44px; padding: 8px 12px; row-gap: 6px; }
    .checkbox-field-value { max-width: 100%; width: 100%; }
  }

  /* ── 430–599 · Mobile ── */
  @media (max-width: 599px) and (min-width: 430px) {
    .clp-header {
      height: auto !important;
      min-height: 48px !important;
      padding: 8px 12px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
    }
    .clp-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      gap: 8px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
    }
    .clp-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      gap: 6px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
    }
    .uiverse-back-btn {
      width: 32px !important;
      min-width: 32px !important;
      height: 32px !important;
      padding: 0 !important;
      justify-content: center !important;
    }
    .uiverse-back-btn .btn-label {
      display: none !important;
    }
    .uiverse-back-btn .green-box {
      left: 2px !important;
      top: 2px !important;
      width: 26px !important;
      height: 26px !important;
      padding-left: 6.5px !important;
    }
    .details-grid { grid-template-columns: minmax(0, 1fr) !important; }
    .clp-lead-name-row { flex-wrap: nowrap !important; }
    .clp-lead-name { white-space: nowrap !important; text-overflow: ellipsis !important; overflow: hidden !important; max-width: 140px !important; font-size: 14px !important; }
    .lp-ief { font-size: 12.5px; height: 40px; }
    .details-field-label { font-size: 10.5px; }
    .checkbox-field-row { flex-wrap: wrap; height: auto; min-height: 44px; padding: 8px 10px; row-gap: 6px; }
    .checkbox-field-value { max-width: 100%; width: 100%; }
    .crm-right-drawer { width: 100%; max-width: 100vw; }
  }

  /* ── ≤429 · Small Mobile ── */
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
      gap: 5px !important;
    }
    .clp-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      gap: 6px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
    }
    .uiverse-back-btn {
      width: 28px !important;
      min-width: 28px !important;
      height: 28px !important;
      padding: 0 !important;
      justify-content: center !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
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
    .clp-header-avatar {
      width: 28px !important;
      height: 28px !important;
      border-radius: 7px !important;
      font-size: 11.5px !important;
      flex-shrink: 0 !important;
    }
    .clp-lead-name-col {
      min-width: 0 !important;
      flex: 1 1 auto !important;
      max-width: none !important;
    }
    .clp-lead-name-row {
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      gap: 5px !important;
    }
    .clp-lead-name {
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      font-size: 13.5px !important;
      font-weight: 650 !important;
      max-width: 100% !important;
      display: block !important;
    }
    .clp-unsaved-badge {
      font-size: 9.5px !important;
      padding: 0 5px !important;
      height: 18px !important;
    }
    .clp-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      gap: 5px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
    }
    .clp-header-status-btn {
      height: 29px !important;
      min-width: 0 !important;
      padding: 0 7px !important;
      font-size: 11.5px !important;
      gap: 4px !important;
      border-radius: 7px !important;
    }
    .clp-header-more-btn {
      width: 29px !important;
      height: 29px !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
    }
    .clp-header-actions .primary-btn-3d {
      flex: 0 0 auto !important;
      width: auto !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner {
      height: 29px !important;
      padding: 0 8px !important;
      border-radius: 7px !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner span {
      font-size: 11px !important;
      gap: 4px !important;
    }
    .clp-save-chevron {
      display: none !important;
    }
    .details-grid { grid-template-columns: minmax(0, 1fr) !important; }
    .lp-ief { font-size: 12px; height: 40px; padding: 0 10px; }
    .details-field-label { font-size: 10px; }
    .details-section-title { font-size: 12.5px; }
    .checkbox-field-row { flex-wrap: wrap; height: auto; min-height: 40px; padding: 6px 10px; row-gap: 4px; }
    .checkbox-field-value { max-width: 100%; width: 100%; }
    .crm-right-drawer { width: 100%; max-width: 100vw; }
    .drawer-body { padding: 14px; }
  }

  /* ── ≤380 · Smallest devices (e.g. 320–375px) ── */
  @media (max-width: 380px) {
    .clp-header {
      padding: 4px 6px !important;
      gap: 4px !important;
    }
    .clp-header-left {
      gap: 4px !important;
    }
    .uiverse-back-btn {
      width: 26px !important;
      min-width: 26px !important;
      height: 26px !important;
    }
    .uiverse-back-btn .green-box {
      width: 20px !important;
      height: 20px !important;
      padding-left: 4px !important;
    }
    .clp-header-avatar {
      width: 26px !important;
      height: 26px !important;
      font-size: 10.5px !important;
    }
    .clp-lead-name {
      font-size: 12.5px !important;
    }
    .clp-header-actions {
      gap: 4px !important;
    }
    .clp-header-status-btn {
      height: 27px !important;
      padding: 0 5px !important;
      font-size: 10.5px !important;
    }
    .clp-header-more-btn {
      width: 27px !important;
      height: 27px !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner {
      height: 27px !important;
      padding: 0 6px !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner span {
      font-size: 10.5px !important;
    }
    .clp-metric-card { padding: 7px 9px; gap: 7px; }
    .clp-metric-card .clp-metric-label { font-size: 10px; }
    .clp-metric-card .clp-metric-value { font-size: 12px; }
    .lp-ief { height: 40px; }
    .premium-subtab-btn { padding: 6px 9px; font-size: 11px; }
  }

  /* ── Stepper: hard guarantee it scrolls inside its own box only and never clips ── */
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
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      width: auto !important;
      box-sizing: border-box !important;
    }
    .clp-step-info {
      flex: 0 0 auto !important;
      width: auto !important;
    }
    .clp-step-title {
      white-space: nowrap !important;
      display: inline-block !important;
    }
  }

  /* ── MOBILE & TABLET UNIFIED SCROLL FIX (≤1023px) ── */
  @media (max-width: 1023px) {
    /* Ensure the entire lead page scrolls smoothly without getting trapped */
    .lead-page {
      height: 100% !important;
      min-height: 100% !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      -webkit-overflow-scrolling: touch !important;
    }

    /* Workspace expands freely to allow one single natural page scrollbar */
    .clp-workspace {
      flex: 1 0 auto !important;
      height: auto !important;
      min-height: 0 !important;
      overflow-y: visible !important;
      overflow-x: hidden !important;
      padding-bottom: 80px !important;
    }

    /* Live summary accordion and sidebar expand freely so user can scroll past it seamlessly */
    .clp-live-summary-sidebar {
      position: static !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05) !important;
      margin-bottom: 24px !important;
    }

    .clp-summary-accordion-list {
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      overscroll-behavior: auto !important;
      padding-bottom: 16px !important;
    }

    .clp-summary-accordion-list .clp-summary-section-box {
      overflow: visible !important;
    }

    /* Compact 5-card horizontal swipe strip */
    .clp-metric-strip {
      flex-shrink: 0 !important;
      border-radius: 0 !important;
      padding: 8px 12px !important;
      gap: 8px !important;
    }

    .clp-metric-card {
      height: 48px !important;
      padding: 4px 10px !important;
      gap: 8px !important;
    }

    .clp-metric-card .clp-metric-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 6px !important;
    }

    .clp-metric-card .clp-metric-label {
      font-size: 9px !important;
      letter-spacing: 0.3px !important;
    }

    .clp-metric-card .clp-metric-value {
      font-size: 11.5px !important;
      margin-top: 1px !important;
    }

    /* Micro notes and activities lists allow touch scroll without trapping parent scroll */
    .clp-live-summary-sidebar div[style*="overflowY: 'auto'"],
    .clp-live-summary-sidebar div[style*="overflow-y: auto"] {
      overscroll-behavior: contain !important;
      -webkit-overflow-scrolling: touch !important;
    }
  }

  /* ── ACTION MODALS (TASK & EVENT) DARK / LIGHT THEME STYLES ── */
  .lam-modal-card {
    background: var(--lp-bg-card, #ffffff) !important;
    color: var(--lp-text-primary, #111827) !important;
    border: 1px solid var(--lp-border, #e2e8f0) !important;
    box-shadow: var(--lp-card-shadow, 0 25px 50px rgba(0,0,0,0.25)) !important;
  }
  .lam-modal-header {
    background: var(--lp-bg-card, #ffffff) !important;
    border-bottom: 1px solid var(--lp-border, #f1f3f5) !important;
  }
  .lam-modal-title {
    color: var(--lp-text-primary, #111827) !important;
  }
  .lam-modal-close-btn {
    color: var(--lp-text-secondary, #6b7280) !important;
  }
  .lam-modal-close-btn:hover {
    background: var(--lp-bg-input-hover, #f3f4f6) !important;
  }
  .lam-label {
    color: var(--lp-text-secondary, #6b7280) !important;
  }
  .lam-input {
    background: var(--lp-bg-input, #ffffff) !important;
    color: var(--lp-text-primary, #111827) !important;
    border: 1.5px solid var(--lp-border, #e2e6ea) !important;
  }
  .lam-input:focus {
    border-color: var(--lp-accent-primary, #099268) !important;
  }
  .lam-dropdown-box {
    background: var(--lp-bg-card, #ffffff) !important;
    border: 1.5px solid var(--lp-border, #dee2e6) !important;
    box-shadow: var(--lp-card-shadow, 0 8px 20px rgba(0,0,0,0.12)) !important;
  }
  .lam-dropdown-item {
    border-bottom: 1px solid var(--lp-border, #f1f3f5) !important;
    color: var(--lp-text-primary, #111827) !important;
  }
  .lam-dropdown-item:hover {
    background: var(--lp-bg-card-hover, #f8f9fa) !important;
  }
  .lam-dropdown-item-meta {
    color: var(--lp-text-secondary, #868e96) !important;
  }
  .lam-divider {
    background: var(--lp-border, #f1f3f5) !important;
  }
  .lam-editor-wrap {
    border: 1.5px solid var(--lp-border, #e2e6ea) !important;
  }
  .lam-editor-toolbar {
    background: var(--lp-bg-card-secondary, #f9fafb) !important;
    border-bottom: 1px solid var(--lp-border, #e2e6ea) !important;
  }
  .lam-editor-btn {
    color: var(--lp-text-secondary, #374151) !important;
  }
  .lam-editor-btn:hover {
    background: var(--lp-bg-input-hover, #e9ecef) !important;
    color: var(--lp-text-primary, #111827) !important;
  }
  .lam-editor-sep {
    background: var(--lp-border, #e2e6ea) !important;
  }
  .lam-editor-body {
    background: var(--lp-bg-input, #ffffff) !important;
    color: var(--lp-text-primary, #111827) !important;
  }
  .lam-attachment-tag {
    background: var(--lp-bg-card-secondary, #f3f4f6) !important;
    color: var(--lp-text-primary, #374151) !important;
    border: 1px solid var(--lp-border, transparent) !important;
  }
  .lam-modal-footer {
    background: var(--lp-bg-card, #ffffff) !important;
    border-top: 1px solid var(--lp-border, #f1f3f5) !important;
  }
  .lam-submit-btn {
    background: var(--lp-accent-primary, #111827) !important;
    color: #ffffff !important;
  }
  .lam-submit-btn:hover {
    filter: brightness(1.1) !important;
  }
`;


const parseUTCDate = (dateString) => {
    if (!dateString) return null;

    // If it's already a Date object
    if (dateString instanceof Date) return dateString;

    // If the string doesn't have Z or timezone, add Z to treat as UTC
    let dateStr = dateString;
    if (!dateStr.includes('Z') && !dateStr.includes('+') && !dateStr.includes('-')) {
        dateStr = dateStr + 'Z';
    }

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
        console.warn('Invalid date:', dateString);
        return null;
    }
    return date;
};

const timeAgo = (dateString) => {
    if (!dateString) return '';

    try {
        // Handle all formats by letting Date parse it directly
        // This handles: "2026-06-02T10:30:00+00:00", "2026-06-02T10:30:00Z", 
        // "2026-06-02 10:30:00" (SQLite format)
        let normalized = dateString;

        // SQLite format "2026-06-01 11:39:00" - add Z to treat as UTC
        if (typeof dateString === 'string' &&
            dateString.includes(' ') &&
            !dateString.includes('T') &&
            !dateString.includes('+')) {
            normalized = dateString.replace(' ', 'T') + 'Z';
        }

        const date = new Date(normalized);

        if (isNaN(date.getTime())) {
            console.warn('timeAgo: invalid date:', dateString);
            return '';
        }

        const now = new Date();
        const diffMs = now - date;
        const diffMinutes = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMinutes / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMinutes < 1) return 'just now';
        if (diffMinutes === 1) return '1 minute ago';
        if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
        if (diffHours === 1) return '1 hour ago';
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays === 1) return 'yesterday';
        if (diffDays < 30) return `${diffDays} days ago`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
        return `${Math.floor(diffDays / 365)} years ago`;

    } catch (e) {
        console.error('timeAgo error:', e, dateString);
        return '';
    }
};

// Helper function to format date to DD/MM/YYYY
const formatDate = (dateString) => {
    if (!dateString) return '';

    try {
        // Get user's timezone from localStorage
        const userTimezone = localStorage.getItem('user_timezone') || Intl.DateTimeFormat().resolvedOptions().timeZone;

        // Parse the UTC date string
        const utcDate = new Date(dateString);

        // Convert to user's local timezone
        const localDate = new Date(utcDate.toLocaleString('en-US', { timeZone: userTimezone }));

        if (isNaN(localDate.getTime())) return '';

        const day = localDate.getDate().toString().padStart(2, '0');
        const month = (localDate.getMonth() + 1).toString().padStart(2, '0');
        const year = localDate.getFullYear();
        return `${day}/${month}/${year}`;
    } catch (e) {
        return '';
    }
};

// Helper function to format date and time to DD/MM/YYYY at HH:MM
const formatDateTime = (dateString) => {
    if (!dateString) return '';

    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';

        // If time is 00:00:00, show only date
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const seconds = date.getSeconds();

        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();

        // If time is midnight (00:00:00), show only date
        if (hours === 0 && minutes === 0 && seconds === 0) {
            return `${day}/${month}/${year}`;
        }

        const hoursStr = hours.toString().padStart(2, '0');
        const minutesStr = minutes.toString().padStart(2, '0');

        return `${day}/${month}/${year} at ${hoursStr}:${minutesStr}`;
    } catch (e) {
        return '';
    }
};

const SECTIONS = ['Details', 'Activities', 'Notes'];
const STATUS_OPTIONS = ["Lead", "Open", "Replied", "Opportunity", "Quotation", "Lost Quotation", "Interested", "Converted", "Do Not Contact"];
const DISPOSITION_OPTIONS = ["Do Not Contact", "Contacted", "Virtual", "Unqualified", "Junk"];
const LEAD_TYPE_OPTIONS = ["", "Client", "Channel Partner", "Consultant"];
const REQUEST_TYPE_OPTIONS = ["", "Product Enquiry", "Request for Information", "Suggestions", "Other"];
const EMPLOYEE_COUNT_OPTIONS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
const QUALIFICATION_OPTIONS = ["Unqualified", "In Process", "Qualified"];
const LEAD_CATEGORY_OPTIONS = ["Individual", "Corporate", "Sales", "Business"];
const TOP_CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "AED", "SGD", "CNY"];
const TOP_COUNTRIES = ["India", "United States", "United Kingdom", "United Arab Emirates", "Australia", "Canada", "Singapore", "Germany", "China", "Saudi Arabia"];
const DEFAULT_STATES = [
    "Kerala", "Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Gujarat", "Uttar Pradesh", "Telangana",
    "Andhra Pradesh", "West Bengal", "Rajasthan", "Punjab", "Haryana", "Bihar", "Madhya Pradesh", "Goa",
    "Dubai", "Abu Dhabi", "Sharjah", "California", "Texas", "New York", "Florida", "Ontario", "London"
];
const DEFAULT_GENDERS = ["Female", "Male", "Other", "Prefer not to say"];
const DEFAULT_SALUTATIONS = ["Mr.", "Ms.", "Mrs.", "Miss", "Dr.", "Prof."];
const DEFAULT_SOURCES = ["Organic Search", "Direct", "Referral", "Social Media", "Cold Call", "Email Campaign", "Advertisement", "Website"];
const DEFAULT_INDUSTRIES = ["Technology", "Healthcare", "Finance", "Retail", "Manufacturing", "Education", "Consulting", "Real Estate", "Services"];
const DEFAULT_TERRITORIES = ["All Territories", "North America", "Europe", "Asia", "South America", "Africa", "India", "Middle East", "Oceania"];
const DEFAULT_CAMPAIGNS = ["Summer Sale", "Newsletter Signup", "Webinar Series"];
const DEFAULT_MARKET_SEGMENTS = ["Enterprise", "Mid-Market", "Small Business", "Startup", "Commercial", "Retail"];

function SearchableCountryCodeDropdown({ options = [], value, onChange }) {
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
        <div ref={dropdownRef} style={{ position: "relative", width: "75px", height: "38px", flexShrink: 0 }}>
            <div className="country-code-trigger" onClick={() => setIsOpen(!isOpen)}>
                {value || "+91"}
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

function AdvancedSearchableDropdown({
    options = [],
    value,
    onChange,
    placeholder,
    entityName,
    onCreateNew,
    onAddNew,
    onAdvancedSearch,
    onNavigateToDetail,
    canNavigate = false,
    loading = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);
    const [dropdownStyle, setDropdownStyle] = useState({});

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                const portalEl = document.getElementById("lead-screen-searchable-portal");
                if (portalEl && portalEl.contains(event.target)) {
                    return;
                }
                setIsOpen(false);
            }
        };
        const handleCloseAll = () => {
            setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        window.addEventListener("closeAllDropdowns", handleCloseAll);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            window.removeEventListener("closeAllDropdowns", handleCloseAll);
        };
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        const updatePosition = () => {
            if (dropdownRef.current) {
                const rect = dropdownRef.current.getBoundingClientRect();
                const spaceBelow = window.innerHeight - rect.bottom;
                const dropdownHeight = 250;
                const openUpward = spaceBelow < dropdownHeight && rect.top > dropdownHeight;

                setDropdownStyle({
                    position: "fixed",
                    top: openUpward ? Math.max(8, rect.top - dropdownHeight - 4) : rect.bottom + 4,
                    left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
                    width: Math.min(rect.width, window.innerWidth - 16),
                    zIndex: 999999,
                    background: "var(--clp-header-bg, #FFFFFF)",
                    border: "1px solid var(--clp-border, #E2E8F0)",
                    borderRadius: "7px",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
                    maxHeight: "250px",
                    overflowY: "auto",
                    padding: "4px 0"
                });
            }
        };

        updatePosition();
        window.addEventListener("scroll", updatePosition, true);
        window.addEventListener("resize", updatePosition);

        return () => {
            window.removeEventListener("scroll", updatePosition, true);
            window.removeEventListener("resize", updatePosition);
        };
    }, [isOpen]);

    const getDisplayValue = () => {
        if (searchTerm) return searchTerm;
        if (!value) return "";
        const selected = (options || []).find(opt => opt === value);
        return selected || value;
    };

    const getFilteredOptions = () => {
        const opts = options || [];
        if (!searchTerm.trim()) return opts;
        return opts.filter(opt =>
            opt && opt.toString().toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    const displayValue = getDisplayValue();
    const filteredOptions = getFilteredOptions();
    const hasNoMatch = searchTerm && filteredOptions.length === 0;

    return (
        <div className="searchable-wrapper" ref={dropdownRef} style={{ width: "100%", position: 'relative' }}>
            <input
                ref={inputRef}
                type="text"
                className="clp-input"
                value={displayValue}
                onClick={() => {
                    if (!loading) {
                        setSearchTerm("");
                        setIsOpen(true);
                    }
                }}
                onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsOpen(true);
                    if (e.target.value === "") {
                        onChange("");
                    }
                }}
                placeholder={loading ? `Loading ${entityName}...` : placeholder}
                disabled={loading}
            />
            {isOpen && !loading && createPortal(
                <div id="lead-screen-searchable-portal" className="dropdown-list" style={dropdownStyle}>
                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((opt, idx) => (
                            <div
                                key={idx}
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

                    {/* Create new from search term - appears when no match found */}
                    {hasNoMatch && onAddNew && (
                        <div
                            className="dropdown-item"
                            style={{ padding: "8px 12px", color: "var(--clp-primary, #00A878)", fontWeight: 700, cursor: "pointer", fontSize: "12.5px" }}
                            onClick={() => {
                                onAddNew(searchTerm);
                                setIsOpen(false);
                                setSearchTerm("");
                            }}
                        >
                            + Create new {entityName}: "{searchTerm}"
                        </div>
                    )}

                    {/* Create New modal trigger */}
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

                    {/* Advanced search option */}
                    {onAdvancedSearch && (
                        <div
                            className="dropdown-item"
                            style={{ padding: "8px 12px", color: "var(--clp-text-secondary, #6b7280)", fontWeight: 500, borderTop: "1px solid var(--clp-border, #e9ecef)", cursor: "pointer", fontSize: "12px", display: "flex", alignItems: "center", gap: "6px" }}
                            onClick={() => {
                                onAdvancedSearch();
                                setIsOpen(false);
                                setSearchTerm("");
                            }}
                        >
                            <Search size={13} />
                            Advanced Search
                        </div>
                    )}
                </div>,
                document.body
            )}
        </div>
    );
}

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
            <div onClick={e => e.stopPropagation()} style={{
                background: "white",
                borderRadius: "20px",
                width: "600px",
                maxWidth: "90vw",
                maxHeight: "80vh",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
            }}>
                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "20px 24px",
                    borderBottom: "1px solid #e2e8f0"
                }}>
                    <h4 style={{
                        margin: 0,
                        fontFamily: "Sora, sans-serif",
                        fontSize: "18px",
                        fontWeight: 600
                    }}>
                        Advanced Search - {title}
                    </h4>
                    <button
                        onClick={onClose}
                        style={{
                            background: "none",
                            border: "none",
                            fontSize: "24px",
                            cursor: "pointer",
                            color: "#64748b"
                        }}
                    ><X size={20} /></button>
                </div>

                <div style={{
                    padding: "24px",
                    flex: 1,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column"
                }}>
                    <div style={{ marginBottom: "16px" }}>
                        <label style={{
                            fontSize: "12px",
                            fontWeight: 600,
                            color: "#475569",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                            display: "block",
                            marginBottom: "8px"
                        }}>
                            Search Pattern (use % for wildcard)
                        </label>
                        <input
                            autoFocus
                            type="text"
                            className="searchable-input"
                            value={pattern}
                            onChange={e => setPattern(e.target.value)}
                            placeholder="Examples: Tech, Corp, Solutions"
                            style={{
                                width: "100%",
                                height: "46px",
                                padding: "0 18px",
                                border: "1.5px solid #e2e8f0",
                                borderRadius: "12px",
                                fontSize: "15px",
                                fontFamily: "DM Sans, sans-serif",
                                outline: "none"
                            }}
                        />
                        <div style={{
                            fontSize: "11px",
                            color: "#9ca3af",
                            marginTop: "6px"
                        }}>
                            Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
                        </div>
                    </div>

                    <div style={{
                        flex: 1,
                        overflowY: "auto",
                        border: "1px solid #e2e8f0",
                        borderRadius: "12px",
                        marginBottom: "16px"
                    }}>
                        {filtered.length > 0 ? (
                            filtered.map(opt => (
                                <div
                                    key={opt}
                                    onClick={() => {
                                        onSelect(opt);
                                        onClose();
                                    }}
                                    style={{
                                        padding: "12px 16px",
                                        cursor: "pointer",
                                        borderBottom: "1px solid #f1f5f9",
                                        fontSize: "14px",
                                        transition: "background 0.15s"
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                    onMouseLeave={e => e.currentTarget.style.background = "white"}
                                >
                                    {opt}
                                </div>
                            ))
                        ) : (
                            <div style={{
                                padding: "40px",
                                textAlign: "center",
                                color: "#9ca3af"
                            }}>
                                No results found
                            </div>
                        )}
                    </div>

                    <div style={{
                        display: "flex",
                        gap: "12px",
                        justifyContent: "flex-end"
                    }}>
                        <button
                            onClick={onClose}
                            className="btn btn-secondary"
                            style={{
                                padding: "10px 20px",
                                borderRadius: "10px",
                                fontSize: "13px",
                                fontWeight: 600
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onClose}
                            className="btn btn-primary"
                            style={{
                                padding: "10px 20px",
                                borderRadius: "10px",
                                fontSize: "13px",
                                fontWeight: 600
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

// add this before leadscreen function
function NewTaskModal({ onClose, onSubmit, users = [], onRefreshUsers, usersLoading, timezone = "Asia/Kolkata", leadId, onUploadSuccess }) {
    const [taskDate, setTaskDate] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [description, setDescription] = useState("");
    const [attachments, setAttachments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
    const [showCreateUserModal, setShowCreateUserModal] = useState(false);
    const editorRef = useRef(null);
    const fileInputRef = useRef(null);
    const dateInputRef = useRef(null);
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);
    const [taskTitle, setTaskTitle] = useState("");
    const navigate = useNavigate();

    const toolbarActions = [
        { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
        { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
        { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
        { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
    ];

    const exec = (cmd) => {
        editorRef.current?.focus();
        document.execCommand(cmd, false, null);
    };

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            const token = localStorage.getItem('access_token');

            try {
                const response = await fetch(`${API_BASE_URL}/leads/${leadId}/attachments`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });

                if (response.ok) {
                    const newAtt = await response.json();
                    setAttachments(prev => [...prev, newAtt.file_name]);
                    if (onUploadSuccess) onUploadSuccess();
                }
            } catch (err) {
                console.error("Upload failed", err);
            }
        }
    };

    // Filter users based on search term
    const filteredUsers = users.filter(user =>
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.first_name + " " + user.last_name)?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
                inputRef.current && !inputRef.current.contains(event.target)) {
                setIsUserDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);



    const handleOpenCreateUser = () => {
        window.history.pushState({ modal: 'createUserInTask' }, '');
        setShowCreateUserModal(true);
    };



    const handleSelectUser = (user) => {
        setAssignedTo(user.email);
        setSearchTerm("");
        setIsUserDropdownOpen(false);
    };

    const handleUserCreated = async (newUser) => {
        if (onRefreshUsers) {
            await onRefreshUsers();
        }
        setAssignedTo(newUser.email);
        setSearchTerm("");
        setShowCreateUserModal(false);
        setIsUserDropdownOpen(false);
    };

    const handleSubmit = () => {
        if (!taskTitle.trim()) {
            alert("Please enter a task title");
            return;
        }
        const content = editorRef.current?.innerHTML || "";
        // Send the date exactly as from the datetime-local input
        onSubmit({
            title: taskTitle.trim(),
            due: taskDate, // This is "YYYY-MM-DDThh:mm" format
            assignedTo: assignedTo,
            description: content,
            attachments: attachments.join(','),
            done: false,
        });
    };

    const selectedUser = users.find(u => u.email === assignedTo);

    return (
        <>
            <div
                onClick={onClose}
                style={{
                    position: "fixed", inset: 0,
                    background: "rgba(0,0,0,0.6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    zIndex: 99999,
                    backdropFilter: "blur(2px)",
                }}
            >
                <div
                    onClick={e => e.stopPropagation()}
                    className="lam-modal-card"
                    style={{
                        position: "relative",
                        zIndex: 1,
                        borderRadius: "20px",
                        width: "900px",
                        maxWidth: "95%",
                        maxHeight: "85vh",
                        overflowY: "auto",
                        fontFamily: "Inter, sans-serif",
                    }}
                >
                    {/* Header */}
                    <div className="lam-modal-header" style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "24px 32px 20px",
                        position: "sticky",
                        top: 0,
                        zIndex: 10,
                    }}>
                        <span className="lam-modal-title" style={{ fontSize: "22px", fontWeight: 600 }}>New Task</span>
                        <button
                            onClick={onClose}
                            className="lam-modal-close-btn"
                            style={{
                                background: "none", border: "none", cursor: "pointer",
                                fontSize: "24px", lineHeight: 1,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                width: "36px", height: "36px", borderRadius: "8px",
                            }}
                        ><X size={20} /></button>
                    </div>

                    {/* body */}
                    <div style={{ padding: "28px 32px" }}>

                        {/* Title */}
                        <div style={{ marginBottom: "20px" }}>
                            <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                Title <span style={{ color: "#e53e3e" }}>*</span>
                            </label>
                            <input
                                type="text"
                                value={taskTitle}
                                onChange={e => setTaskTitle(e.target.value)}
                                placeholder="Enter task title..."
                                className="lam-input"
                                style={{
                                    width: "100%", height: "44px", padding: "0 16px",
                                    borderRadius: "10px",
                                    fontSize: "14px", fontFamily: "inherit", outline: "none",
                                }}
                                autoFocus
                            />
                        </div>

                        {/* Two column layout for Date and Assigned To */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "24px", marginBottom: "24px" }}>
                            {/* Date - Changed to datetime-local */}
                            <div>
                                <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                    Date & Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={taskDate}
                                    onChange={(e) => {
                                        setTaskDate(e.target.value);
                                        e.target.blur();
                                    }}
                                    onClick={(e) => {
                                        e.target.showPicker(); // Opens the picker on click anywhere
                                    }}
                                    className="lam-input"
                                    style={{
                                        width: "100%",
                                        height: "44px",
                                        padding: "0 16px",
                                        borderRadius: "10px",
                                        fontSize: "14px",
                                        fontFamily: "inherit",
                                        outline: "none",
                                        WebkitAppearance: "none",
                                        MozAppearance: "none",
                                        appearance: "none",
                                        backgroundImage: "none",
                                    }}
                                />

                            </div>
                            {/* Assigned To - Searchable Dropdown */}
                            <div style={{ position: "relative" }}>
                                <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                    Assigned To
                                </label>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                    <div style={{ flex: 1, position: "relative" }}>
                                        <input
                                            ref={inputRef}
                                            type="text"
                                            value={searchTerm || assignedTo || ""}
                                            onChange={(e) => { setSearchTerm(e.target.value); setIsUserDropdownOpen(true); }}
                                            onFocus={() => setIsUserDropdownOpen(true)}
                                            placeholder={usersLoading ? "Loading users..." : "Type to search or select user..."}
                                            className="lam-input"
                                            style={{
                                                width: "100%", height: "44px", padding: "0 16px",
                                                borderRadius: "10px",
                                                fontSize: "14px", fontFamily: "inherit", outline: "none",
                                            }}
                                            disabled={usersLoading}
                                        />
                                        {isUserDropdownOpen && !usersLoading && (
                                            <div ref={dropdownRef} className="lam-dropdown-box" style={{
                                                position: "absolute", top: "100%", left: 0, right: 0,
                                                borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
                                                overflowY: "auto", zIndex: 100
                                            }}>
                                                <input
                                                    type="text"
                                                    placeholder="Search users..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="lam-input"
                                                    style={{
                                                        margin: "8px", width: "calc(100% - 16px)", height: "38px",
                                                        padding: "0 12px",
                                                        borderRadius: "8px", fontSize: "13px", outline: "none"
                                                    }}
                                                    onClick={(e) => e.stopPropagation()}
                                                />
                                                {filteredUsers.length > 0 ? (
                                                    filteredUsers.map(user => (
                                                        <div
                                                            key={user.id}
                                                            onClick={() => handleSelectUser(user)}
                                                            className="lam-dropdown-item"
                                                            style={{
                                                                padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                                                                transition: "background 0.15s"
                                                            }}
                                                        >
                                                            <div style={{ fontWeight: 500 }}>{user.email}</div>
                                                            <div className="lam-dropdown-item-meta" style={{ fontSize: "12px" }}>
                                                                {user.first_name} {user.last_name || ''}  {user.role || user.employee_type || 'User'}
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="lam-dropdown-item-meta" style={{ padding: "12px 16px", fontSize: "14px" }}>
                                                        No users found matching "{searchTerm}"
                                                    </div>
                                                )}
                                                <div className="lam-divider" style={{ height: "1px", margin: "8px 0" }} />
                                                <div
                                                    onClick={handleOpenCreateUser}
                                                    style={{
                                                        padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                                                        color: "var(--lp-accent-primary, #099268)", fontWeight: 600, transition: "background 0.15s"
                                                    }}
                                                    onMouseEnter={e => e.currentTarget.style.background = "var(--lp-bg-card-hover, #f8f9fa)"}
                                                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                                >
                                                    + Create New User
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* Info/View button */}
                                    {selectedUser && selectedUser.id > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                sessionStorage.setItem('returnToLeadScreen', 'true');
                                                sessionStorage.setItem('activeTab', 'Activities');
                                                sessionStorage.setItem('taskModalWasOpen', 'true');
                                                sessionStorage.setItem('taskModalState', JSON.stringify({
                                                    taskTitle,
                                                    taskDate,
                                                    assignedTo,
                                                    description,
                                                    attachments,
                                                    searchTerm,
                                                }));
                                                navigate(`/users/${selectedUser.id}`);
                                            }}
                                            style={{
                                                height: "44px", width: "44px", padding: "0",
                                                border: "1.5px solid var(--lp-border, #dee2e6)", borderRadius: "10px",
                                                background: "var(--lp-bg-input, #fff)", color: "var(--lp-text-primary, #111827)", cursor: "pointer",
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                                transition: "all 0.2s", flexShrink: 0,
                                            }}
                                            title={`View ${selectedUser.email} details`}
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                                <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
                                                <path d="M12 12V16" />
                                                <path d="M12 8H12.01" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="lam-divider" style={{ height: "1px", margin: "24px 0" }} />

                        {/* Rich Text Editor */}
                        <div style={{ marginBottom: "24px" }}>
                            <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                Description
                            </label>
                            <div className="lam-editor-wrap" style={{
                                borderRadius: "12px", overflow: "hidden",
                            }}>
                                {/* Toolbar row */}
                                <div className="lam-editor-toolbar" style={{
                                    display: "flex", alignItems: "center", gap: "4px",
                                    padding: "10px 14px",
                                    flexWrap: "wrap",
                                }}>
                                    <select
                                        onChange={e => { exec("formatBlock"); document.execCommand("formatBlock", false, e.target.value); }}
                                        className="lam-input"
                                        style={{
                                            height: "32px", padding: "0 10px",
                                            borderRadius: "6px", fontSize: "12px", fontFamily: "inherit",
                                            cursor: "pointer", marginRight: "4px",
                                        }}
                                    >
                                        <option value="p">Normal</option>
                                        <option value="h1">Heading 1</option>
                                        <option value="h2">Heading 2</option>
                                        <option value="h3">Heading 3</option>
                                    </select>

                                    <div className="lam-editor-sep" style={{ width: "1px", height: "24px", margin: "0 6px" }} />

                                    {toolbarActions.map(({ label, cmd, style: btnStyle }) => (
                                        <button
                                            key={cmd}
                                            onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                                            title={cmd}
                                            className="lam-editor-btn"
                                            style={{
                                                background: "none", border: "none", borderRadius: "6px",
                                                padding: "6px 10px", cursor: "pointer", fontSize: "13px",
                                                height: "32px", minWidth: "32px",
                                                display: "flex", alignItems: "center", justifyContent: "center",
                                                ...btnStyle,
                                            }}
                                        >
                                            {label}
                                        </button>
                                    ))}

                                    <div className="lam-editor-sep" style={{ width: "1px", height: "24px", margin: "0 6px" }} />

                                    <button
                                        onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
                                        title="Bullet List"
                                        className="lam-editor-btn"
                                        style={{
                                            background: "none", border: "none", borderRadius: "6px",
                                            padding: "6px 9px", cursor: "pointer", height: "32px",
                                            display: "flex", alignItems: "center",
                                        }}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
                                            <circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />
                                        </svg>
                                    </button>
                                    <button
                                        onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
                                        title="Numbered List"
                                        className="lam-editor-btn"
                                        style={{
                                            background: "none", border: "none", borderRadius: "6px",
                                            padding: "6px 9px", cursor: "pointer", height: "32px",
                                            display: "flex", alignItems: "center",
                                        }}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
                                            <path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
                                        </svg>
                                    </button>

                                    <div className="lam-editor-sep" style={{ width: "1px", height: "24px", margin: "0 6px" }} />

                                    {[
                                        { title: "Align Left", cmd: "justifyLeft", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" /></svg> },
                                        { title: "Align Center", cmd: "justifyCenter", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg> },
                                        { title: "Align Right", cmd: "justifyRight", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="6" y1="18" x2="21" y2="18" /></svg> },
                                    ].map(({ title, cmd, icon }) => (
                                        <button
                                            key={cmd}
                                            onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                                            title={title}
                                            className="lam-editor-btn"
                                            style={{
                                                background: "none", border: "none", borderRadius: "6px",
                                                padding: "6px 9px", cursor: "pointer", height: "32px",
                                                display: "flex", alignItems: "center",
                                            }}
                                        >
                                            {icon}
                                        </button>
                                    ))}

                                    <div className="lam-editor-sep" style={{ width: "1px", height: "24px", margin: "0 6px" }} />

                                    <button
                                        onMouseDown={e => { e.preventDefault(); exec("formatBlock"); document.execCommand("formatBlock", false, "blockquote"); }}
                                        title="Blockquote"
                                        className="lam-editor-btn"
                                        style={{
                                            background: "none", border: "none", borderRadius: "6px",
                                            padding: "6px 10px", cursor: "pointer", height: "32px",
                                            display: "flex", alignItems: "center", fontSize: "14px",
                                        }}
                                    >
                                        "
                                    </button>

                                    <button
                                        onMouseDown={e => { e.preventDefault(); exec("formatBlock"); document.execCommand("formatBlock", false, "pre"); }}
                                        title="Code"
                                        className="lam-editor-btn"
                                        style={{
                                            background: "none", border: "none", borderRadius: "6px",
                                            padding: "6px 10px", cursor: "pointer", height: "32px",
                                            display: "flex", alignItems: "center", fontSize: "12px",
                                            fontFamily: "monospace",
                                        }}
                                    >
                                        {"</>"}
                                    </button>
                                </div>

                                {/* Editor area */}
                                <div
                                    ref={editorRef}
                                    contentEditable
                                    suppressContentEditableWarning
                                    onInput={e => setDescription(e.currentTarget.innerHTML)}
                                    className="lam-editor-body"
                                    style={{
                                        minHeight: "220px",
                                        padding: "16px 18px",
                                        fontSize: "14px",
                                        fontFamily: "Inter, sans-serif",
                                        outline: "none",
                                        lineHeight: "1.6",
                                    }}
                                />
                            </div>
                        </div>

                        {/* Attachments */}
                        <div style={{ marginTop: "24px" }}>
                            <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "10px", display: 'flex', justifyContent: 'space-between' }}>
                                <span className="lam-label">Select Attachments</span>
                                {attachments.length > 0 && <span style={{ color: 'var(--lp-accent-primary, #099268)' }}>{attachments.length} selected</span>}
                            </div>
                            {attachments.length > 0 && (
                                <div style={{ marginBottom: "12px" }}>
                                    {attachments.map((name, i) => (
                                        <div key={i} className="lam-attachment-tag" style={{
                                            display: "inline-flex", alignItems: "center", gap: "8px",
                                            borderRadius: "8px",
                                            padding: "6px 12px", fontSize: "13px",
                                            marginRight: "10px", marginBottom: "8px",
                                        }}>
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                                            </svg>
                                            {name}
                                            <button
                                                onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                                                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--lp-text-secondary, #9ca3af)", fontSize: "16px", lineHeight: 1, padding: "0 4px" }}
                                            ><X size={18} /></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <input
                                type="file"
                                ref={fileInputRef}
                                multiple
                                onChange={handleFileChange}
                                style={{ display: "none" }}
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                style={{
                                    display: "flex", alignItems: "center", gap: "8px",
                                    background: "none", border: "none", cursor: "pointer",
                                    color: "var(--lp-accent-primary, #099268)", fontSize: "14px", fontFamily: "inherit",
                                    fontWeight: 500, padding: 0,
                                }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                </svg>
                                Add Attachment
                            </button>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="lam-modal-footer" style={{
                        display: "flex", justifyContent: "flex-end",
                        padding: "20px 32px 28px",
                        position: "sticky",
                        bottom: 0,
                    }}>
                        <button
                            onClick={handleSubmit}
                            className="lam-submit-btn"
                            style={{
                                padding: "12px 36px",
                                border: "none", borderRadius: "10px",
                                fontSize: "15px", fontWeight: 600,
                                cursor: "pointer", fontFamily: "inherit",
                                transition: "all 0.15s ease",
                            }}
                        >
                            Create Task
                        </button>
                    </div>
                </div>
            </div>

            {/* Create User Modal */}
            {showCreateUserModal && (
                <CreateUserModal
                    isOpen={showCreateUserModal}
                    onClose={() => setShowCreateUserModal(false)}
                    onSubmit={handleUserCreated}
                    isEditing={false}
                    initialData={null}
                />
            )}

        </>
    );
}

// add this before leadscreen function
function NewEventModal({ onClose, onSubmit, users = [], onRefreshUsers, usersLoading, timezone = "Asia/Kolkata", leadId, onUploadSuccess }) {
    const [eventDate, setEventDate] = useState("");
    const [eventCategory, setEventCategory] = useState("Event");
    const [isPublic, setIsPublic] = useState(false);
    const [assignedTo, setAssignedTo] = useState("");
    const [summary, setSummary] = useState("");
    const [description, setDescription] = useState("");
    const [attachments, setAttachments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
    const [showCreateUserModal, setShowCreateUserModal] = useState(false);
    const editorRef = useRef(null);
    const fileInputRef = useRef(null);
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    const eventCategories = ["Event", "Meeting", "Call", "Sent/Received Email", "Other"];

    const toolbarActions = [
        { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
        { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
        { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
        { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
    ];

    const exec = (cmd) => {
        editorRef.current?.focus();
        document.execCommand(cmd, false, null);
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setAttachments(prev => [...prev, ...files.map(f => f.name)]);
    };

    const filteredUsers = users.filter(user =>
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.first_name + " " + user.last_name)?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
                inputRef.current && !inputRef.current.contains(event.target)) {
                setIsUserDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Restore modal state when returning from user page (same as Task modal)
    useEffect(() => {
        const savedState = sessionStorage.getItem('restoreEventModal');
        if (savedState) {
            try {
                const state = JSON.parse(savedState);
                if (state.eventCategory) setEventCategory(state.eventCategory);
                if (state.isPublic !== undefined) setIsPublic(state.isPublic);
                if (state.assignedTo) setAssignedTo(state.assignedTo);
                if (state.summary) setSummary(state.summary);
                if (state.description) setDescription(state.description);
                if (state.attachments) setAttachments(state.attachments);
                if (state.eventDate) setEventDate(state.eventDate);
                sessionStorage.removeItem('restoreEventModal');
            } catch (e) { }
        }
    }, []);

    useEffect(() => {
        const handlePopState = () => {
            if (showCreateUserModal) {
                setShowCreateUserModal(false);
                return;
            }
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [showCreateUserModal]);

    const handleOpenCreateUser = () => {
        window.history.pushState({ modal: 'createUserInEvent' }, '');
        setShowCreateUserModal(true);
    };

    const handleSelectUser = (user) => {
        setAssignedTo(user.email);
        setSearchTerm("");
        setIsUserDropdownOpen(false);
    };

    const handleUserCreated = async (newUser) => {
        if (onRefreshUsers) {
            await onRefreshUsers();
        }
        setAssignedTo(newUser.email);
        setSearchTerm("");
        setShowCreateUserModal(false);
        setIsUserDropdownOpen(false);
    };

    const handleSubmit = () => {
        if (!summary.trim()) {
            alert("Please enter an event subject");
            return;
        }
        if (!eventDate) {
            alert("Please select a date");
            return;
        }
        const content = editorRef.current?.innerHTML || "";

        // DON'T convert to UTC - send local datetime string
        // The backend will handle conversion using user's timezone
        onSubmit({
            category: eventCategory,
            summary: summary.trim(),
            date: eventDate, // Send local datetime string "2026-04-28T14:39"
            assignedTo: assignedTo,
            description: content,
            attachments: attachments,
            isPublic: isPublic
        });
    };

    const selectedUser = users.find(u => u.email === assignedTo);

    return (
        <>
            <div
                onClick={onClose}
                style={{
                    position: "fixed", inset: 0,
                    background: "rgba(0,0,0,0.6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    zIndex: 99999,
                    backdropFilter: "blur(2px)",
                }}
            >
                <div
                    onClick={e => e.stopPropagation()}
                    className="lam-modal-card"
                    style={{
                        position: "relative",
                        zIndex: 1,
                        borderRadius: "20px",
                        width: "900px",
                        maxWidth: "95%",
                        maxHeight: "85vh",
                        overflowY: "auto",
                        fontFamily: "Inter, sans-serif",
                    }}
                >
                    {/* Header */}
                    <div className="lam-modal-header" style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "24px 32px 20px",
                        position: "sticky",
                        top: 0,
                        zIndex: 10,
                    }}>
                        <span className="lam-modal-title" style={{ fontSize: "22px", fontWeight: 600 }}>New Event</span>
                        <button
                            onClick={onClose}
                            className="lam-modal-close-btn"
                            style={{
                                background: "none", border: "none", cursor: "pointer",
                                fontSize: "24px", lineHeight: 1,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                width: "36px", height: "36px", borderRadius: "8px",
                            }}
                        ><X size={20} /></button>
                    </div>

                    {/* body */}
                    <div style={{ padding: "28px 32px" }}>
                        {/* Category Dropdown */}
                        <div style={{ marginBottom: "20px" }}>
                            <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                Category
                            </label>
                            <select
                                value={eventCategory}
                                onChange={e => setEventCategory(e.target.value)}
                                className="lam-input"
                                style={{
                                    width: "100%",
                                    height: "44px",
                                    padding: "0 16px",
                                    borderRadius: "10px",
                                    fontSize: "14px",
                                    fontFamily: "inherit",
                                    outline: "none",
                                    cursor: "pointer"
                                }}
                            >
                                {eventCategories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>

                            {/* Public Checkbox */}
                            <label style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                marginTop: "12px",
                                fontSize: "14px",
                                color: "var(--lp-text-primary, #374151)",
                                cursor: "pointer"
                            }}>
                                <input
                                    type="checkbox"
                                    checked={isPublic}
                                    onChange={e => setIsPublic(e.target.checked)}
                                    style={{
                                        width: "16px",
                                        height: "16px",
                                        accentColor: "var(--lp-accent-primary, #099268)",
                                        cursor: "pointer"
                                    }}
                                />
                                Public
                            </label>
                        </div>

                        {/* Summary and Date Row */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "24px", marginBottom: "24px" }}>
                            <div>
                                <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                    Subject <span style={{ color: "#e53e3e" }}>*</span>
                                </label>
                                <input
                                    type="text"
                                    value={summary}
                                    onChange={e => setSummary(e.target.value)}
                                    placeholder="Enter event subject..."
                                    className="lam-input"
                                    style={{
                                        width: "100%", height: "44px", padding: "0 16px",
                                        borderRadius: "10px",
                                        fontSize: "14px", fontFamily: "inherit", outline: "none",
                                    }}
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                    Date <span style={{ color: "#e53e3e" }}>*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    value={eventDate}
                                    onChange={(e) => {
                                        setEventDate(e.target.value);
                                        e.target.blur();
                                    }}
                                    onClick={(e) => {
                                        e.target.showPicker(); // Opens the picker on click anywhere
                                    }}
                                    className="lam-input"
                                    style={{
                                        width: "100%",
                                        height: "44px",
                                        padding: "0 16px",
                                        borderRadius: "10px",
                                        fontSize: "14px",
                                        fontFamily: "inherit",
                                        outline: "none",
                                        WebkitAppearance: "none",
                                        MozAppearance: "none",
                                        appearance: "none",
                                        backgroundImage: "none",
                                    }}
                                />

                            </div>
                        </div>

                        {/* Assigned To */}
                        <div style={{ marginBottom: "24px" }}>
                            <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                Assigned To
                            </label>
                            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                <div style={{ flex: 1, position: "relative" }}>
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={searchTerm || assignedTo || ""}
                                        onChange={(e) => { setSearchTerm(e.target.value); setIsUserDropdownOpen(true); }}
                                        onFocus={() => setIsUserDropdownOpen(true)}
                                        placeholder={usersLoading ? "Loading users..." : "Type to search or select user..."}
                                        className="lam-input"
                                        style={{
                                            width: "100%", height: "44px", padding: "0 16px",
                                            borderRadius: "10px",
                                            fontSize: "14px", fontFamily: "inherit", outline: "none",
                                        }}
                                        disabled={usersLoading}
                                    />
                                    {isUserDropdownOpen && !usersLoading && (
                                        <div ref={dropdownRef} className="lam-dropdown-box" style={{
                                            position: "absolute", top: "100%", left: 0, right: 0,
                                            borderRadius: "12px", marginTop: "6px", maxHeight: "300px",
                                            overflowY: "auto", zIndex: 100
                                        }}>
                                            <input
                                                type="text"
                                                placeholder="Search users..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="lam-input"
                                                style={{
                                                    margin: "8px", width: "calc(100% - 16px)", height: "38px",
                                                    padding: "0 12px",
                                                    borderRadius: "8px", fontSize: "13px", outline: "none"
                                                }}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                            {filteredUsers.length > 0 ? (
                                                filteredUsers.map(user => (
                                                    <div
                                                        key={user.id}
                                                        onClick={() => handleSelectUser(user)}
                                                        className="lam-dropdown-item"
                                                        style={{
                                                            padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                                                            transition: "background 0.15s"
                                                        }}
                                                    >
                                                        <div style={{ fontWeight: 500 }}>{user.email}</div>
                                                        <div className="lam-dropdown-item-meta" style={{ fontSize: "12px" }}>
                                                            {user.first_name} {user.last_name || ''}  {user.role || user.employee_type || 'User'}
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="lam-dropdown-item-meta" style={{ padding: "12px 16px", fontSize: "14px" }}>
                                                    No users found matching "{searchTerm}"
                                                </div>
                                            )}
                                            <div className="lam-divider" style={{ height: "1px", margin: "8px 0" }} />
                                            <div
                                                onClick={handleOpenCreateUser}
                                                style={{
                                                    padding: "12px 16px", cursor: "pointer", fontSize: "14px",
                                                    color: "var(--lp-accent-primary, #099268)", fontWeight: 600, transition: "background 0.15s"
                                                }}
                                                onMouseEnter={e => e.currentTarget.style.background = "var(--lp-bg-card-hover, #f8f9fa)"}
                                                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                            >
                                                + Create New User
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {selectedUser && selectedUser.id > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            sessionStorage.setItem('returnToLeadScreen', 'true');
                                            sessionStorage.setItem('activeTab', 'Activities');
                                            sessionStorage.setItem('eventModalWasOpen', 'true');
                                            sessionStorage.setItem('eventModalState', JSON.stringify({
                                                eventCategory,
                                                isPublic,
                                                assignedTo,
                                                summary,
                                                description,
                                                attachments,
                                                searchTerm,
                                                eventDate,
                                            }));
                                            navigate(`/users/${selectedUser.id}`);
                                        }}
                                        style={{
                                            height: "44px", width: "44px", padding: "0",
                                            border: "1.5px solid var(--lp-border, #dee2e6)", borderRadius: "10px",
                                            background: "var(--lp-bg-input, #fff)", color: "var(--lp-text-primary, #111827)", cursor: "pointer",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            flexShrink: 0,
                                        }}
                                        title={`View ${selectedUser.email} details`}
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                                            <path d="M12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4Z" />
                                            <path d="M12 12V16" />
                                            <path d="M12 8H12.01" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="lam-divider" style={{ height: "1px", margin: "24px 0" }} />

                        {/* Rich Text Editor */}
                        <div style={{ marginBottom: "24px" }}>
                            <label className="lam-label" style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "8px" }}>
                                Description
                            </label>
                            <div className="lam-editor-wrap" style={{ borderRadius: "12px", overflow: "hidden" }}>
                                <div className="lam-editor-toolbar" style={{
                                    display: "flex", alignItems: "center", gap: "4px",
                                    padding: "10px 14px",
                                    flexWrap: "wrap",
                                }}>
                                    <select
                                        onChange={e => { exec("formatBlock"); document.execCommand("formatBlock", false, e.target.value); }}
                                        className="lam-input"
                                        style={{
                                            height: "32px", padding: "0 10px",
                                            borderRadius: "6px", fontSize: "12px", cursor: "pointer"
                                        }}
                                    >
                                        <option value="p">Normal</option>
                                        <option value="h1">Heading 1</option>
                                        <option value="h2">Heading 2</option>
                                        <option value="h3">Heading 3</option>
                                    </select>
                                    <div className="lam-editor-sep" style={{ width: "1px", height: "24px", margin: "0 6px" }} />
                                    {toolbarActions.map(({ label, cmd }) => (
                                        <button
                                            key={cmd}
                                            onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                                            className="lam-editor-btn"
                                            style={{
                                                background: "none", border: "none", borderRadius: "6px",
                                                padding: "6px 10px", cursor: "pointer", fontSize: "13px",
                                                height: "32px", minWidth: "32px"
                                            }}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                                <div
                                    ref={editorRef}
                                    contentEditable
                                    suppressContentEditableWarning
                                    onInput={e => setDescription(e.currentTarget.innerHTML)}
                                    className="lam-editor-body"
                                    style={{
                                        minHeight: "220px",
                                        padding: "16px 18px",
                                        fontSize: "14px",
                                        fontFamily: "Inter, sans-serif",
                                        outline: "none",
                                        lineHeight: "1.6",
                                    }}
                                />
                            </div>
                        </div>

                        {/* Attachments */}
                        <div style={{ marginTop: "24px" }}>
                            <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "10px", display: 'flex', justifyContent: 'space-between' }}>
                                <span className="lam-label">Select Attachments</span>
                                {attachments.length > 0 && <span style={{ color: 'var(--lp-accent-primary, #099268)' }}>{attachments.length} selected</span>}
                            </div>
                            {attachments.length > 0 && (
                                <div style={{ marginBottom: "12px" }}>
                                    {attachments.map((name, i) => (
                                        <div key={i} className="lam-attachment-tag" style={{
                                            display: "inline-flex", alignItems: "center", gap: "8px",
                                            borderRadius: "8px",
                                            padding: "6px 12px", fontSize: "13px", marginRight: "10px", marginBottom: "8px"
                                        }}>
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                                            </svg>
                                            {name}
                                            <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--lp-text-secondary, #9ca3af)", display: "flex", alignItems: "center" }} onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}><X size={14} /></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <input type="file" ref={fileInputRef} multiple onChange={handleFileChange} style={{ display: "none" }} />
                            <button onClick={() => fileInputRef.current?.click()} style={{
                                display: "flex", alignItems: "center", gap: "8px",
                                background: "none", border: "none", cursor: "pointer",
                                color: "var(--lp-accent-primary, #099268)", fontSize: "14px", fontWeight: 500
                            }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                </svg>
                                Add Attachment
                            </button>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="lam-modal-footer" style={{
                        display: "flex", justifyContent: "flex-end",
                        padding: "20px 32px 28px",
                        position: "sticky", bottom: 0,
                    }}>
                        <button
                            onClick={handleSubmit}
                            className="lam-submit-btn"
                            style={{
                                padding: "12px 36px",
                                border: "none", borderRadius: "10px",
                                fontSize: "15px", fontWeight: 600, cursor: "pointer",
                                transition: "all 0.15s ease",
                            }}
                        >
                            Create Event
                        </button>
                    </div>
                </div>
            </div>

            {/* Create User Modal */}
            {showCreateUserModal && (
                <div className="modal-overlay" onClick={() => {
                    setShowCreateUserModal(false);
                    sessionStorage.removeItem('eventModalWasOpen');
                    sessionStorage.removeItem('eventModalState');
                }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300 }}>
                    <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '90%', padding: 0, overflow: 'hidden' }}>
                        <CreateUserModal
                            isOpen={showCreateUserModal}
                            onClose={() => {
                                setShowCreateUserModal(false);
                                sessionStorage.removeItem('eventModalWasOpen');
                                sessionStorage.removeItem('eventModalState');
                            }}
                            onSubmit={handleUserCreated}
                            isEditing={false}
                            initialData={null}
                        />
                    </div>
                </div>
            )}
        </>
    );
}


const INITIAL_LAYOUT = [
    {
        key: "main_info",
        label: "Main Information",
        fields: [
            { fieldname: "salutation", label: "Salutation", fieldtype: "Select", is_default: true },
            { fieldname: "firstName", label: "First Name", fieldtype: "Data", is_default: true },
            { fieldname: "middleName", label: "Middle Name", fieldtype: "Data", is_default: true },
            { fieldname: "lastName", label: "Last Name", fieldtype: "Data", is_default: true },
            { fieldname: "leadOwner", label: "Lead Owner", fieldtype: "Link", is_default: true },
            { fieldname: "jobTitle", label: "Job Title", fieldtype: "Data", is_default: true },
            { fieldname: "status", label: "Status", fieldtype: "Select", is_default: true },
            { fieldname: "gender", label: "Gender", fieldtype: "Select", is_default: true },
            { fieldname: "leadCategory", label: "Lead Category", fieldtype: "Select", is_default: true },
            { fieldname: "source", label: "Source", fieldtype: "Select", is_default: true },
            { fieldname: "requestType", label: "Request Type", fieldtype: "Select", is_default: true },
            { fieldname: "date", label: "Date", fieldtype: "Date", is_default: true },
            { fieldname: "nextFollowUp", label: "Next Follow-Up", fieldtype: "Date", is_default: true },
            { fieldname: "estimatedValue", label: "Estimated Value", fieldtype: "Currency", is_default: true }
        ]
    }, {
        key: "organization",
        label: "Organization",
        fields: [
            { fieldname: "organizationName", label: "Organization Name", fieldtype: "Data", is_default: true },
            { fieldname: "annualRevenue", label: "Annual Revenue", fieldtype: "Data", is_default: true },
            { fieldname: "territory", label: "Territory", fieldtype: "Select", is_default: true },
            { fieldname: "noOfEmployees", label: "No of Employees", fieldtype: "Select", is_default: true },
            { fieldname: "industry", label: "Industry", fieldtype: "Select", is_default: true },
            { fieldname: "marketSegment", label: "Market Segment", fieldtype: "Select", is_default: true },
            { fieldname: "currency", label: "Currency", fieldtype: "Select", is_default: true },
        ]
    }, {
        key: "address_contacts",
        label: "Address & Contacts",
        fields: [
            { fieldname: "addressLine1", label: "Address Line 1", fieldtype: "Data", is_default: true },
            { fieldname: "addressLine2", label: "Address Line 2", fieldtype: "Data", is_default: true },
            { fieldname: "landmark", label: "Landmark", fieldtype: "Data", is_default: true },
            { fieldname: "city", label: "City", fieldtype: "Data", is_default: true },
            { fieldname: "stateProvince", label: "State/Province", fieldtype: "Data", is_default: true },
            { fieldname: "postalCode", label: "Postal Code", fieldtype: "Data", is_default: true },
            { fieldname: "country", label: "Country", fieldtype: "Select", is_default: true },
            { fieldname: "addressType", label: "Address Type", fieldtype: "Select", is_default: true }
        ]
    },
    {
        key: "contact_info",
        label: "Contact Information",
        fields: [
            { fieldname: "email", label: "Email", fieldtype: "Data", is_default: true },
            { fieldname: "mobileNo", label: "Mobile No", fieldtype: "Data", is_default: true },
            { fieldname: "primaryContactNumber", label: "Primary Contact Number", fieldtype: "Data", is_default: true },
            { fieldname: "phone", label: "Phone", fieldtype: "Data", is_default: true },
            { fieldname: "website", label: "Website", fieldtype: "Data", is_default: true },
            { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", is_default: true },
            { fieldname: "phoneExt", label: "Phone Ext.", fieldtype: "Data", is_default: true }
        ]
    },
    // {
    //   key: "qualification",
    //   label: "Qualification",
    //   fields: [
    //     { fieldname: "qualificationStatus", label: "Qualification Status", fieldtype: "Select", is_default: true },
    //     { fieldname: "qualifiedBy", label: "Qualified By", fieldtype: "Data", is_default: true },
    //     { fieldname: "qualifiedOn", label: "Qualified On", fieldtype: "Date", is_default: true }
    //   ]
    // },
    {
        key: "additional_info",
        label: "Additional Information",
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

function LeadStageStepper({ status, form, onChange, opportunityCount = 0 }) {
    const stages = STATUS_OPTIONS;
    const actualStatusIdx = stages.findIndex(s => s.toLowerCase() === (status || "").toLowerCase());

    let visited = form?.custom_fields?.visited_stages;
    if (!visited) {
        visited = actualStatusIdx >= 0 ? stages.slice(0, actualStatusIdx + 1) : ["Lead"];
    }

    // If there's no opportunity, remove it from visited stages so it appears inactive
    if (opportunityCount === 0) {
        visited = visited.filter(s => s !== "Opportunity");
    }

    const getStageIcon = (stageName, size = 15) => {
        switch (stageName) {
            case "Lead":
                return <User size={size} />;
            case "Open":
                return <Folder size={size} />;
            case "Replied":
                return <Mail size={size} />;
            case "Opportunity":
                return <Briefcase size={size} />;
            case "Quotation":
                return <FileText size={size} />;
            case "Lost Quotation":
                return <FileText size={size} />;
            case "Interested":
                return <Star size={size} />;
            case "Converted":
                return <Award size={size} />;
            case "Do Not Contact":
                return <Ban size={size} />;
            default:
                return <Circle size={size} />;
        }
    };

    return (
        <div className="lifecycle-stepper-track" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            width: '100%',
            minWidth: 'min(590px, 100%)',
            padding: '2px 6px',
            boxSizing: 'border-box'
        }}>
            {/* Background connecting line */}
            <div style={{
                position: 'absolute',
                top: '16px',
                left: '26px',
                right: '26px',
                height: '2px',
                background: 'var(--lp-border, #e2e8f0)',
                zIndex: 1
            }} />

            {/* Active progress connecting line */}
            {actualStatusIdx > 0 && (
                <div style={{
                    position: 'absolute',
                    top: '16px',
                    left: '26px',
                    width: `${(actualStatusIdx / (stages.length - 1)) * 100}%`,
                    maxWidth: 'calc(100% - 52px)',
                    height: '2px',
                    background: 'var(--lp-accent-primary, #099268)',
                    zIndex: 1,
                    transition: 'width 0.3s ease'
                }} />
            )}

            {stages.map((s, i) => {
                const isVisited = visited.some(v => v.toLowerCase() === s.toLowerCase());
                const isCurrent = i === actualStatusIdx;

                let nodeBg = 'var(--lp-bg-card, #ffffff)';
                let nodeBorder = '1.5px solid var(--lp-border, #cbd5e1)';
                let nodeColor = 'var(--lp-text-muted, #94a3b8)';
                let nodeShadow = 'none';
                let labelColor = 'var(--lp-text-secondary, #64748b)';
                let labelWeight = 500;

                if (isCurrent) {
                    nodeBg = 'var(--lp-accent-primary, #099268)';
                    nodeBorder = '1.5px solid var(--lp-accent-primary, #099268)';
                    nodeColor = '#ffffff';
                    nodeShadow = '0 0 0 3px rgba(9, 146, 104, 0.22)';
                    labelColor = 'var(--lp-accent-primary, #099268)';
                    labelWeight = 700;
                } else if (isVisited) {
                    nodeBg = 'var(--lp-accent-soft, #ecfdf5)';
                    nodeBorder = '1.5px solid var(--lp-accent-primary, #099268)';
                    nodeColor = 'var(--lp-accent-soft-text, #047857)';
                    nodeShadow = 'none';
                    labelColor = 'var(--lp-accent-soft-text, #047857)';
                    labelWeight = 600;
                }

                return (
                    <div
                        key={s}
                        onClick={() => onChange && onChange(s)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            cursor: onChange ? 'pointer' : 'default',
                            position: 'relative',
                            zIndex: 2,
                            padding: '0 3px',
                            userSelect: 'none',
                            transition: 'transform 0.15s ease'
                        }}
                        title={`Lifecycle stage: ${s}`}
                    >
                        {/* Circle Node */}
                        <div style={{
                            width: '29px',
                            height: '29px',
                            borderRadius: '50%',
                            background: nodeBg,
                            border: nodeBorder,
                            color: nodeColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: nodeShadow,
                            transition: 'all 0.2s ease',
                            boxSizing: 'border-box'
                        }}>
                            {getStageIcon(s, 13)}
                        </div>

                        {/* Label below icon */}
                        <span style={{
                            fontSize: '11px',
                            fontWeight: labelWeight,
                            color: labelColor,
                            marginTop: '4px',
                            whiteSpace: 'nowrap',
                            textAlign: 'center',
                            letterSpacing: '-0.1px',
                            lineHeight: '1.2'
                        }}>
                            {s}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

const INITIAL_SIDEBAR_LAYOUT = [
    {
        key: "sidebarOverview",
        label: "Overview",
        fields: [
            { fieldname: "status", label: "Status" },
            { fieldname: "leadCategory", label: "Lead Category" },
            { fieldname: "source", label: "Source" },
            { fieldname: "salutation", label: "Salutation" },
            { fieldname: "firstName", label: "First Name" },
            { fieldname: "middleName", label: "Middle Name" },
            { fieldname: "lastName", label: "Last Name" },
            { fieldname: "jobTitle", label: "Job Title" },
            { fieldname: "gender", label: "Gender" },
        ]
    },
    {
        key: "sidebarTeam",
        label: "Team",
        fields: [
            { fieldname: "leadOwner", label: "Lead Owner" },
        ]
    },
    {
        key: "sidebarContact",
        label: "Contact & Address",
        fields: [
            { fieldname: "mobileNo", label: "Mobile No." },
            { fieldname: "primaryContactNumber", label: "Primary Contact Number" },
            { fieldname: "email", label: "Email" },
            { fieldname: "phone", label: "Phone" },
            { fieldname: "whatsapp", label: "WhatsApp" },
            { fieldname: "phoneExt", label: "Phone Ext." },
            { fieldname: "website", label: "Website" },
            { fieldname: "addressLine1", label: "Address Line 1" },
            { fieldname: "addressLine2", label: "Address Line 2" },
            { fieldname: "landmark", label: "Landmark" },
            { fieldname: "city", label: "City" },
            { fieldname: "stateProvince", label: "State/Province" },
            { fieldname: "postalCode", label: "Postal Code" },
            { fieldname: "country", label: "Country" },
            { fieldname: "addressType", label: "Address Type" },
        ]
    },
    {
        key: "sidebarOrg",
        label: "Organization",
        fields: [
            { fieldname: "organizationName", label: "Organization Name" },
            { fieldname: "annualRevenue", label: "Annual Revenue" },
            { fieldname: "territory", label: "Territory" },
            { fieldname: "noOfEmployees", label: "No of Employees" },
            { fieldname: "industry", label: "Industry" },
            { fieldname: "marketSegment", label: "Market Segment" },
            { fieldname: "currency", label: "Currency" },
        ]
    },
    // {
    //   key: "sidebarQualification",
    //   label: "Qualification",
    //   fields: [
    //     { fieldname: "qualificationStatus", label: "Qualification Status" },
    //     { fieldname: "qualifiedBy", label: "Qualified By" },
    //     { fieldname: "qualifiedOn", label: "Qualified On" },
    //   ]
    // },
    {
        key: "sidebarAdditional",
        label: "Additional Information",
        fields: [
            { fieldname: "requestType", label: "Request Type" },
            { fieldname: "campaignName", label: "Campaign Name" },
            { fieldname: "printLanguage", label: "Print Language" },
            { fieldname: "company", label: "Company" },
            { fieldname: "disabled", label: "Disabled" },
            { fieldname: "unsubscribed", label: "Unsubscribed" },
            { fieldname: "blogSubscriber", label: "Blog Subscriber" },
        ]
    }
];





const DEFAULT_SIDEBAR_FIELDS_SET = new Set(
    INITIAL_SIDEBAR_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
);
const isDefaultSidebarField = (fieldname) => DEFAULT_SIDEBAR_FIELDS_SET.has(fieldname);

function AddNoteModal({ onClose, onSave, initialContent = "" }) {
    const editorRef = useRef(null);
    const modalContentRef = useRef(null);

    useEffect(() => {
        if (editorRef.current) {
            editorRef.current.innerHTML = initialContent || "";
        }
    }, []);

    // Prevent click inside modal from closing
    const handleModalClick = (e) => {
        e.stopPropagation();
    };

    // Handle mouse down on overlay - only close if clicking directly on overlay
    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const exec = (cmd, value = null) => {
        editorRef.current?.focus();
        document.execCommand(cmd, false, value);
    };

    const handleAdd = () => {
        const content = editorRef.current?.innerHTML || "";
        if (!content.trim() || content === "<br>") {
            alert("Please enter a note");
            return;
        }
        onSave(content);
    };

    const insertTable = () => {
        const rows = 3, cols = 3;
        let html = '<table style="border-collapse:collapse;width:100%">';
        for (let r = 0; r < rows; r++) {
            html += '<tr>';
            for (let c = 0; c < cols; c++) {
                html += `<td style="border:1px solid #e2e8f0;padding:6px 10px;min-width:60px">&nbsp;<\/td>`;
            }
            html += '</tr>';
        }
        html += '</table><p><br></p>';
        document.execCommand('insertHTML', false, html);
    };

    return (
        <div
            onClick={handleOverlayClick}
            style={{
                position: "fixed", inset: 0,
                background: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 1300, backdropFilter: "blur(4px)"
            }}
        >
            <div
                ref={modalContentRef}
                onClick={handleModalClick}
                onMouseDown={(e) => e.stopPropagation()}
                onMouseUp={(e) => e.stopPropagation()}
                style={{
                    background: "white", borderRadius: "16px",
                    width: "1080px", maxWidth: "96vw",
                    boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
                    display: "flex", flexDirection: "column",
                    maxHeight: "92vh", overflow: "hidden"
                }}
            >
                {/* Header */}
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "22px 28px 18px",
                    borderBottom: "1px solid #f1f3f5"
                }}>
                    <span style={{ fontSize: "20px", fontWeight: 600, color: "#111827" }}>Add a Note</span>
                    <button
                        onClick={onClose}
                        style={{
                            background: "none", border: "none", cursor: "pointer",
                            color: "#6b7280", fontSize: "24px", lineHeight: 1,
                            width: "36px", height: "36px", borderRadius: "8px",
                            display: "flex", alignItems: "center", justifyContent: "center"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
                        onMouseLeave={e => e.currentTarget.style.background = "none"}
                    ><X size={18} /></button>
                </div>

                {/* Label */}
                <div style={{ padding: "18px 28px 10px" }}>
                    <label style={{ fontSize: "14px", fontWeight: 600, color: "#374151" }}>
                        Note <span style={{ color: "#ef4444" }}>*</span>
                    </label>
                </div>

                {/* Editor Box */}
                <div style={{
                    margin: "0 28px 20px",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: "10px",
                    overflow: "hidden",
                    flex: 1,
                    display: "flex",
                    flexDirection: "column"
                }}>

                    {/* Toolbar Row 1 */}
                    <div style={{
                        display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
                        borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
                    }}>

                        {/* Block format */}
                        <select
                            onChange={e => { exec("formatBlock", e.target.value); e.target.value = "p"; }}
                            style={{
                                height: "36px", padding: "0 10px", border: "1px solid #e2e8f0",
                                borderRadius: "7px", fontSize: "13px", background: "white",
                                cursor: "pointer", marginRight: "4px", fontFamily: "inherit",
                                color: "#374151"
                            }}
                        >
                            <option value="p">Normal</option>
                            <option value="h1">Heading 1</option>
                            <option value="h2">Heading 2</option>
                            <option value="h3">Heading 3</option>
                        </select>

                        {/* Divider */}
                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {/* Font size select */}
                        <select
                            onChange={e => { exec("fontSize", e.target.value); }}
                            style={{
                                height: "36px", padding: "0 8px", border: "1px solid #e2e8f0",
                                borderRadius: "7px", fontSize: "13px", background: "white",
                                cursor: "pointer", marginRight: "4px", color: "#374151"
                            }}
                        >
                            <option value="">---</option>
                            <option value="1">8</option>
                            <option value="2">10</option>
                            <option value="3">12</option>
                            <option value="4">14</option>
                            <option value="5">18</option>
                            <option value="6">24</option>
                        </select>

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {/* B I U S */}
                        {[
                            { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
                            { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
                            { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
                            { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
                        ].map(({ label, cmd, style: s }) => (
                            <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                                style={{
                                    ...s, background: "none", border: "none", borderRadius: "6px",
                                    padding: "0 10px", cursor: "pointer", fontSize: "15px",
                                    height: "36px", display: "flex", alignItems: "center",
                                    justifyContent: "center", color: "#374151", minWidth: "36px"
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                                onMouseLeave={e => e.currentTarget.style.background = "none"}
                            >{label}</button>
                        ))}

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {/* Font color */}
                        <label title="Text Color" style={{
                            width: "36px", height: "36px", display: "flex", alignItems: "center",
                            justifyContent: "center", borderRadius: "6px", cursor: "pointer",
                            position: "relative"
                        }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                        >
                            <span style={{ fontSize: "15px", fontWeight: 700, color: "#374151", borderBottom: "3px solid #ef4444" }}>A</span>
                            <input type="color" defaultValue="#000000"
                                onChange={e => exec("foreColor", e.target.value)}
                                style={{ position: "absolute", opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
                        </label>

                        {/* Highlight */}
                        <label title="Highlight" style={{
                            width: "36px", height: "36px", display: "flex", alignItems: "center",
                            justifyContent: "center", borderRadius: "6px", cursor: "pointer",
                            position: "relative"
                        }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                        >
                            <span style={{ fontSize: "13px", background: "#fbbf24", padding: "2px 5px", borderRadius: "3px", color: "#374151", fontWeight: 600 }}>ab</span>
                            <input type="color" defaultValue="#fbbf24"
                                onChange={e => exec("hiliteColor", e.target.value)}
                                style={{ position: "absolute", opacity: 0, width: "100%", height: "100%", cursor: "pointer" }} />
                        </label>

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {/* Quote */}
                        <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "blockquote"); }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                cursor: "pointer", fontSize: "20px", height: "36px", color: "#374151",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Blockquote"
                        >"</button>

                        {/* Code */}
                        <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "pre"); }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                cursor: "pointer", fontSize: "13px", height: "36px", color: "#374151",
                                fontFamily: "monospace", display: "flex", alignItems: "center", justifyContent: "center"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Code"
                        >&lt;/&gt;</button>

                        {/* Paragraph */}
                        <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "p"); }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                cursor: "pointer", height: "36px", color: "#374151", fontSize: "17px",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Paragraph"
                        >-—</button>
                    </div>

                    {/* Toolbar Row 2 */}
                    <div style={{
                        display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
                        borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
                    }}>

                        {/* Link */}
                        <button onMouseDown={e => {
                            e.preventDefault();
                            const url = prompt("Enter URL:");
                            if (url) exec("createLink", url);
                        }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                cursor: "pointer", height: "36px", color: "#374151",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Insert Link"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                            </svg>
                        </button>

                        {/* Image */}
                        <label style={{
                            background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                            cursor: "pointer", height: "36px", color: "#374151",
                            display: "flex", alignItems: "center", justifyContent: "center"
                        }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Insert Image"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <polyline points="21 15 16 10 5 21" />
                            </svg>
                            <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                                const file = e.target.files[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = ev => exec("insertImage", ev.target.result);
                                reader.readAsDataURL(file);
                            }} />
                        </label>

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {/* OL */}
                        <button onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                cursor: "pointer", height: "36px", color: "#374151",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Ordered List"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="10" y1="6" x2="21" y2="6" />
                                <line x1="10" y1="12" x2="21" y2="12" />
                                <line x1="10" y1="18" x2="21" y2="18" />
                                <path d="M4 6h1v4" /><path d="M4 10h2" />
                                <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
                            </svg>
                        </button>

                        {/* UL */}
                        <button onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                cursor: "pointer", height: "36px", color: "#374151",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Unordered List"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="9" y1="6" x2="20" y2="6" />
                                <line x1="9" y1="12" x2="20" y2="12" />
                                <line x1="9" y1="18" x2="20" y2="18" />
                                <circle cx="4" cy="6" r="1.5" fill="currentColor" />
                                <circle cx="4" cy="12" r="1.5" fill="currentColor" />
                                <circle cx="4" cy="18" r="1.5" fill="currentColor" />
                            </svg>
                        </button>

                        {/* Checklist */}
                        <button onMouseDown={e => {
                            e.preventDefault();
                            exec("insertHTML", '<ul style="list-style:none;padding-left:4px"><li><input type="checkbox" style="margin-right:6px">&nbsp;</li></ul>');
                        }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                cursor: "pointer", height: "36px", color: "#374151",
                                display: "flex", alignItems: "center", justifyContent: "center"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Checklist"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="9 11 12 14 22 4" />
                                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                            </svg>
                        </button>

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {/* Align Left, Center, Right */}
                        {[
                            {
                                title: "Align Left", cmd: "justifyLeft",
                                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="3" y1="6" x2="21" y2="6" />
                                    <line x1="3" y1="12" x2="15" y2="12" />
                                    <line x1="3" y1="18" x2="18" y2="18" />
                                </svg>
                            },
                            {
                                title: "Align Center", cmd: "justifyCenter",
                                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="3" y1="6" x2="21" y2="6" />
                                    <line x1="6" y1="12" x2="18" y2="12" />
                                    <line x1="4" y1="18" x2="20" y2="18" />
                                </svg>
                            },
                            {
                                title: "Align Right", cmd: "justifyRight",
                                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="3" y1="6" x2="21" y2="6" />
                                    <line x1="9" y1="12" x2="21" y2="12" />
                                    <line x1="6" y1="18" x2="21" y2="18" />
                                </svg>
                            },
                        ].map(({ title, cmd, icon }) => (
                            <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                                style={{
                                    background: "none", border: "none", borderRadius: "6px", padding: "0 10px",
                                    cursor: "pointer", height: "36px", color: "#374151",
                                    display: "flex", alignItems: "center", justifyContent: "center"
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                                onMouseLeave={e => e.currentTarget.style.background = "none"}
                                title={title}
                            >{icon}</button>
                        ))}

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {/* Table */}
                        <button onMouseDown={e => { e.preventDefault(); insertTable(); }}
                            style={{
                                background: "none", border: "none", borderRadius: "6px", padding: "0 12px",
                                cursor: "pointer", height: "36px", color: "#374151", fontSize: "14px",
                                fontWeight: 500, display: "flex", alignItems: "center", gap: "6px"
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Insert Table"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <line x1="3" y1="9" x2="21" y2="9" />
                                <line x1="3" y1="15" x2="21" y2="15" />
                                <line x1="9" y1="3" x2="9" y2="21" />
                                <line x1="15" y1="3" x2="15" y2="21" />
                            </svg>
                            Table
                        </button>
                    </div>

                    {/* Content Editable area */}
                    <div
                        ref={editorRef}
                        contentEditable
                        suppressContentEditableWarning
                        style={{
                            minHeight: "380px", maxHeight: "520px",
                            padding: "16px 20px", fontSize: "15px",
                            fontFamily: "Inter, sans-serif", color: "#111827",
                            outline: "none", lineHeight: "1.7", overflowY: "auto",
                            background: "white", flex: 1
                        }}
                    />
                </div>

                {/* Footer */}
                <div style={{
                    display: "flex", justifyContent: "flex-end",
                    padding: "12px 28px 24px"
                }}>
                    <button
                        onClick={handleAdd}
                        style={{
                            padding: "11px 48px",
                            background: "#111827", color: "white",
                            border: "none", borderRadius: "10px",
                            fontSize: "15px", fontWeight: 600,
                            cursor: "pointer", fontFamily: "inherit",
                            transition: "background 0.15s"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "#1f2937"}
                        onMouseLeave={e => e.currentTarget.style.background = "#111827"}
                    >Add</button>
                </div>
            </div>
        </div>
    );
}

function SendEmailModal({ onClose, onSend, defaultTo = "", defaultSubject = "" }) {
    const [to, setTo] = useState(defaultTo);
    const [subject, setSubject] = useState(defaultSubject);
    const [sending, setSending] = useState(false);
    const editorRef = useRef(null);
    const modalContentRef = useRef(null);

    const handleModalClick = (e) => e.stopPropagation();
    const handleOverlayClick = (e) => { if (e.target === e.currentTarget) onClose(); };

    const exec = (cmd, value = null) => {
        editorRef.current?.focus();
        document.execCommand(cmd, false, value);
    };

    const handleSend = async () => {
        if (!to.trim()) { alert("Please enter a recipient email"); return; }
        if (!subject.trim()) { alert("Please enter a subject"); return; }
        const content = editorRef.current?.innerHTML || "";
        if (!content.trim() || content === "<br>") { alert("Please write a message"); return; }

        setSending(true);
        const ok = await onSend({ to: to.trim(), subject: subject.trim(), body: content });
        setSending(false);
        if (ok) onClose();
    };

    return (
        <div
            onClick={handleOverlayClick}
            style={{
                position: "fixed", inset: 0,
                background: "rgba(0,0,0,0.45)",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 1300, backdropFilter: "blur(4px)"
            }}
        >
            <div
                ref={modalContentRef}
                onClick={handleModalClick}
                onMouseDown={(e) => e.stopPropagation()}
                onMouseUp={(e) => e.stopPropagation()}
                style={{
                    background: "white", borderRadius: "16px",
                    width: "900px", maxWidth: "95vw",
                    boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
                    display: "flex", flexDirection: "column",
                    maxHeight: "90vh", overflow: "hidden"
                }}
            >
                {/* Header */}
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "22px 28px 18px", borderBottom: "1px solid #f1f3f5"
                }}>
                    <span style={{ fontSize: "20px", fontWeight: 600, color: "#111827" }}>New Email</span>
                    <button
                        onClick={onClose}
                        style={{
                            background: "none", border: "none", cursor: "pointer",
                            color: "#6b7280", fontSize: "24px", lineHeight: 1,
                            width: "36px", height: "36px", borderRadius: "8px",
                            display: "flex", alignItems: "center", justifyContent: "center"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
                        onMouseLeave={e => e.currentTarget.style.background = "none"}
                    ><X size={18} /></button>
                </div>

                {/* To + Subject */}
                <div style={{ padding: "18px 28px 0" }}>
                    <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid #f1f3f5", padding: "10px 0" }}>
                        <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", width: "70px" }}>To</label>
                        <input
                            type="email"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            placeholder="recipient@example.com"
                            style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: "#111827", fontFamily: "inherit" }}
                        />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid #f1f3f5", padding: "10px 0" }}>
                        <label style={{ fontSize: "13px", fontWeight: 600, color: "#6b7280", width: "70px" }}>Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Email subject"
                            style={{ flex: 1, border: "none", outline: "none", fontSize: "14px", color: "#111827", fontFamily: "inherit" }}
                        />
                    </div>
                </div>

                {/* Editor Box */}
                <div style={{
                    margin: "18px 28px 20px",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: "10px",
                    overflow: "hidden",
                    flex: 1,
                    display: "flex",
                    flexDirection: "column"
                }}>
                    {/* Toolbar */}
                    <div style={{
                        display: "flex", alignItems: "center", gap: "4px", padding: "10px 14px",
                        borderBottom: "1px solid #e2e8f0", background: "#fafafa", flexWrap: "wrap"
                    }}>
                        <select
                            onChange={e => { exec("formatBlock", e.target.value); e.target.value = "p"; }}
                            style={{
                                height: "36px", padding: "0 10px", border: "1px solid #e2e8f0",
                                borderRadius: "7px", fontSize: "13px", background: "white",
                                cursor: "pointer", marginRight: "4px", fontFamily: "inherit", color: "#374151"
                            }}
                        >
                            <option value="p">Normal</option>
                            <option value="h1">Heading 1</option>
                            <option value="h2">Heading 2</option>
                            <option value="h3">Heading 3</option>
                        </select>

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        {[
                            { label: "B", cmd: "bold", style: { fontWeight: "bold" } },
                            { label: "I", cmd: "italic", style: { fontStyle: "italic" } },
                            { label: "U", cmd: "underline", style: { textDecoration: "underline" } },
                            { label: "S", cmd: "strikeThrough", style: { textDecoration: "line-through" } },
                        ].map(({ label, cmd, style: s }) => (
                            <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
                                style={{
                                    ...s, background: "none", border: "none", borderRadius: "6px",
                                    padding: "0 10px", cursor: "pointer", fontSize: "15px",
                                    height: "36px", display: "flex", alignItems: "center",
                                    justifyContent: "center", color: "#374151", minWidth: "36px"
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                                onMouseLeave={e => e.currentTarget.style.background = "none"}
                            >{label}</button>
                        ))}

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        <button onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
                            style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Bullet List"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
                                <circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />
                            </svg>
                        </button>
                        <button onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
                            style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Numbered List"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
                                <path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
                            </svg>
                        </button>

                        <div style={{ width: "1px", height: "28px", background: "#e2e8f0", margin: "0 6px" }} />

                        <button onMouseDown={e => {
                            e.preventDefault();
                            const url = prompt("Enter URL:");
                            if (url) exec("createLink", url);
                        }}
                            style={{ background: "none", border: "none", borderRadius: "6px", padding: "0 10px", cursor: "pointer", height: "36px", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center" }}
                            onMouseEnter={e => e.currentTarget.style.background = "#e9ecef"}
                            onMouseLeave={e => e.currentTarget.style.background = "none"}
                            title="Insert Link"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                            </svg>
                        </button>
                    </div>

                    {/* Editor */}
                    <div
                        ref={editorRef}
                        contentEditable
                        suppressContentEditableWarning
                        style={{
                            minHeight: "260px", maxHeight: "420px",
                            padding: "16px 20px", fontSize: "14px",
                            fontFamily: "Inter, sans-serif", color: "#111827",
                            outline: "none", lineHeight: "1.7", overflowY: "auto",
                            background: "white", flex: 1
                        }}
                    />
                </div>

                {/* Footer */}
                <div style={{
                    display: "flex", justifyContent: "flex-end",
                    padding: "12px 28px 24px"
                }}>
                    <button
                        onClick={handleSend}
                        disabled={sending}
                        style={{
                            padding: "11px 36px",
                            background: sending ? "#94a3b8" : "#111827", color: "white",
                            border: "none", borderRadius: "10px",
                            fontSize: "15px", fontWeight: 600,
                            cursor: sending ? "not-allowed" : "pointer", fontFamily: "inherit",
                            transition: "background 0.15s"
                        }}
                        onMouseEnter={e => { if (!sending) e.currentTarget.style.background = "#1f2937"; }}
                        onMouseLeave={e => { if (!sending) e.currentTarget.style.background = "#111827"; }}
                    >
                        {sending ? "Sending..." : "Send"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function InlineEditableField({
    value,
    onSave,
    fieldName,
    type = "text",
    options = null,
    placeholder = "-",
    isRequired = false
}) {
    const formatDateValue = (val) => {
        if (!val) return "";
        const d = new Date(val);
        if (isNaN(d.getTime())) return val;
        // Format using local time instead of UTC to avoid date shifting
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(type === 'date' ? formatDateValue(value) : (value || ""));
    const inputRef = useRef(null);

    useEffect(() => {
        if (!isEditing) {
            setTempValue(type === 'date' ? formatDateValue(value) : (value || ""));
        }
    }, [value, isEditing, type]);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            if (type === 'date' && inputRef.current.showPicker) {
                try {
                    inputRef.current.showPicker();
                } catch (err) {
                    // Ignore error if browser requires stricter user gesture
                }
            }
        }
    }, [isEditing, type]);

    const handleSave = () => {
        if (isRequired && !tempValue.trim()) {
            alert(`${fieldName} is required`);
            return;
        }
        onSave(fieldName, tempValue);
        setIsEditing(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSave();
        } else if (e.key === 'Escape') {
            setTempValue(value || "");
            setIsEditing(false);
        }
    };

    if (isEditing) {
        if (options) {
            return (
                <select
                    ref={inputRef}
                    value={tempValue}
                    onChange={e => setTempValue(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleKeyDown}
                    className="lp-ief lp-ief-select"
                    autoFocus
                >
                    <option value="">Select...</option>
                    {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
            );
        }

        return (
            <input
                ref={inputRef}
                type={type}
                value={tempValue}
                onChange={e => setTempValue(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                onClick={(e) => {
                    if (type === 'date' && e.target.showPicker) {
                        try {
                            e.target.showPicker();
                        } catch (err) { }
                    }
                }}
                className="lp-ief lp-ief-input"
                autoFocus
            />
        );
    }

    return (
        <div
            onClick={() => setIsEditing(true)}
            className="lp-ief lp-ief-view"
            onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--lp-accent-primary)';
                e.currentTarget.style.backgroundColor = 'var(--lp-bg-input-hover)';
                e.currentTarget.style.boxShadow = '0 0 0 1px var(--lp-accent-primary)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--lp-border-input)';
                e.currentTarget.style.backgroundColor = 'var(--lp-bg-input)';
                e.currentTarget.style.boxShadow = 'none';
            }}
        >
            <span style={{ color: value ? 'var(--lp-text-primary)' : 'var(--lp-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {(type === 'date' ? formatDateValue(value) : value) || <span style={{ fontStyle: 'italic', color: 'var(--lp-text-muted)' }}>{placeholder}</span>}
            </span>

            {type === 'date' && !options && (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--lp-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginLeft: '8px' }}>
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
            )}
        </div>
    );
}

function EditableField({ label, value, onChange, type = "text", options = null, placeholder = "Add...", className = "" }) {
    const [editing, setEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value || "");
    const inputRef = useRef(null);

    useEffect(() => {
        if (!editing) {
            setTempValue(value || "");
        }
    }, [value, editing]);

    useEffect(() => {
        if (editing && inputRef.current) inputRef.current.focus();
    }, [editing]);

    const commit = () => {
        setEditing(false);
        if (tempValue !== value) onChange(tempValue);
    };

    if (editing) {
        if (options) {
            return (
                <div className={`clp-summary-field-row ${className}`} style={{ minHeight: '30px' }}>
                    <span className="clp-summary-field-label">{label}</span>
                    <select
                        ref={inputRef}
                        value={tempValue}
                        onChange={e => setTempValue(e.target.value)}
                        onBlur={commit}
                        onKeyDown={e => e.key === "Enter" && commit()}
                        style={{
                            height: '28px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            padding: '0 6px',
                            border: '1.5px solid var(--clp-primary)',
                            borderRadius: '6px',
                            outline: 'none',
                            background: 'var(--clp-input-bg)',
                            color: 'var(--clp-text-primary)',
                            maxWidth: '160px',
                            width: 'auto',
                            textAlign: 'right'
                        }}
                    >
                        <option value="">Select...</option>
                        {options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                </div>
            );
        }
        return (
            <div className={`clp-summary-field-row ${className}`} style={{ minHeight: '30px' }}>
                <span className="clp-summary-field-label">{label}</span>
                <input
                    ref={inputRef}
                    type={type}
                    value={tempValue}
                    onChange={e => setTempValue(e.target.value)}
                    onBlur={commit}
                    onKeyDown={e => e.key === "Enter" && commit()}
                    style={{
                        height: '28px',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        padding: '0 8px',
                        border: '1.5px solid var(--clp-primary)',
                        borderRadius: '6px',
                        outline: 'none',
                        background: 'var(--clp-input-bg)',
                        color: 'var(--clp-text-primary)',
                        maxWidth: '160px',
                        width: 'auto',
                        textAlign: 'right'
                    }}
                />
            </div>
        );
    }

    return (
        <div
            className={`clp-summary-field-row ${className}`}
            onClick={() => { setTempValue(value || ""); setEditing(true); }}
            title="Click to edit"
            style={{ cursor: 'pointer', transition: 'background 0.15s ease', borderRadius: '5px', padding: '2px 4px', margin: '-2px -4px' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--clp-card-hover)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
            <span className="clp-summary-field-label">{label}</span>
            <span
                className={`clp-summary-field-val ${!value ? "empty-val" : ""}`}
                style={label === 'Status' ? {
                    color: 'var(--clp-primary)',
                    fontWeight: 700
                } : undefined}
            >
                {value || placeholder}
            </span>
        </div>
    );
}



function SidebarFormBuilderModal({ isOpen, onClose, initialLayout, onSave, customFieldsList, onAddCustomField, onDeleteCustomField }) {
    const [localLayout, setLocalLayout] = useState([]);
    const [draggedItem, setDraggedItem] = useState(null); // { sectionIdx, fieldIdx }
    const [editingLabel, setEditingLabel] = useState(null); // { sectionIdx, fieldIdx }
    const [tempLabel, setTempLabel] = useState("");
    const [addingToSection, setAddingToSection] = useState(null);
    const [newFieldName, setNewFieldName] = useState("");
    const [newFieldType, setNewFieldType] = useState("Data");
    const [newFieldOptions, setNewFieldOptions] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLocalLayout(JSON.parse(JSON.stringify(initialLayout)));
            setEditingLabel(null);
            setAddingToSection(null);
        }
    }, [isOpen, initialLayout]);

    if (!isOpen) return null;

    const handleDragStart = (sectionIdx, fieldIdx) => setDraggedItem({ sectionIdx, fieldIdx });

    const handleDropOnField = (targetSectionIdx, targetFieldIdx) => {
        if (!draggedItem) return;
        setLocalLayout(prev => {
            const layout = JSON.parse(JSON.stringify(prev));
            const { sectionIdx: srcSec, fieldIdx: srcFld } = draggedItem;
            if (srcSec === targetSectionIdx) {
                const fields = [...layout[srcSec].fields];
                const [moved] = fields.splice(srcFld, 1);
                fields.splice(targetFieldIdx, 0, moved);
                layout[srcSec].fields = fields;
            } else {
                const [moved] = layout[srcSec].fields.splice(srcFld, 1);
                layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, moved);
            }
            return layout;
        });
        setDraggedItem(null);
    };

    const handleDropOnSectionEnd = (targetSectionIdx) => {
        if (!draggedItem) return;
        setLocalLayout(prev => {
            const layout = JSON.parse(JSON.stringify(prev));
            const { sectionIdx: srcSec, fieldIdx: srcFld } = draggedItem;
            if (srcSec === targetSectionIdx) {
                const fields = [...layout[srcSec].fields];
                const [moved] = fields.splice(srcFld, 1);
                fields.push(moved);
                layout[srcSec].fields = fields;
            } else {
                const [moved] = layout[srcSec].fields.splice(srcFld, 1);
                layout[targetSectionIdx].fields.push(moved);
            }
            return layout;
        });
        setDraggedItem(null);
    };

    const startEditLabel = (sectionIdx, fieldIdx, currentLabel) => {
        setEditingLabel({ sectionIdx, fieldIdx });
        setTempLabel(currentLabel);
    };

    const commitLabelEdit = () => {
        if (!editingLabel || !tempLabel.trim()) { setEditingLabel(null); return; }
        setLocalLayout(prev => {
            const layout = JSON.parse(JSON.stringify(prev));
            layout[editingLabel.sectionIdx].fields[editingLabel.fieldIdx].label = tempLabel.trim();
            return layout;
        });
        setEditingLabel(null);
    };

    const handleDeleteField = async (sectionIdx, fieldIdx, field) => {
        if (!window.confirm(`Remove "${field.label}" from sidebar? ${field.is_custom ? "This will also delete the custom field everywhere." : ""}`)) return;
        if (field.is_custom && onDeleteCustomField) {
            await onDeleteCustomField(field.fieldname);
        }
        setLocalLayout(prev => {
            const layout = JSON.parse(JSON.stringify(prev));
            layout[sectionIdx].fields.splice(fieldIdx, 1);
            return layout;
        });
    };

    const handleAddField = async (sectionIdx) => {
        if (!newFieldName.trim()) return;
        const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
        const section = localLayout[sectionIdx];

        if (onAddCustomField) {
            await onAddCustomField({
                label: newFieldName.trim(),
                fieldname: slug,
                fieldtype: newFieldType,
                options: newFieldType === "Select" ? newFieldOptions : null,
                section: section.label,
            });
        }

        setLocalLayout(prev => {
            const layout = JSON.parse(JSON.stringify(prev));
            layout[sectionIdx].fields.push({
                fieldname: slug, label: newFieldName.trim(), is_custom: true,
                fieldtype: newFieldType, options: newFieldType === "Select" ? newFieldOptions : ""
            });
            return layout;
        });

        setNewFieldName(""); setNewFieldOptions(""); setNewFieldType("Data");
        setAddingToSection(null);
    };

    const handleSaveAll = async () => {
        setSaving(true);
        const ok = await onSave(localLayout);
        setSaving(false);
        if (ok) onClose();
    };

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 10001, backdropFilter: 'blur(4px)'
            }}
        >
            <div
                onClick={e => e.stopPropagation()}
                className="sf-modal-card"
                style={{
                    borderRadius: '20px', width: '640px', maxWidth: '95%',
                    maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
                    boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
                }}
            >
                {/* Header */}
                <div className="sf-modal-header" style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '22px 28px 18px'
                }}>
                    <div>
                        <h3 className="sf-modal-title" style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
                            Customize Sidebar Fields
                        </h3>
                        <p className="sf-modal-subtitle" style={{ margin: '4px 0 0', fontSize: '13px' }}>
                            Drag fields to reorder, rename, add, or remove them
                        </p>
                    </div>
                    <button onClick={onClose} className="sf-modal-close-btn" style={{
                        border: 'none', cursor: 'pointer',
                        fontSize: '22px', lineHeight: 1, width: '34px', height: '34px', borderRadius: '8px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s ease'
                    }}><X size={18} /></button>
                </div>

                {/* body */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px 28px' }}>
                    {localLayout.map((section, sectionIdx) => (
                        <div
                            key={section.key}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => { if (section.fields.length === 0) handleDropOnSectionEnd(sectionIdx); }}
                            style={{ marginBottom: '22px' }}
                        >
                            <div className="sf-modal-section-title" style={{
                                fontSize: '12px', fontWeight: 700, textTransform: 'uppercase',
                                letterSpacing: '0.5px', marginBottom: '10px', paddingBottom: '6px'
                            }}>
                                {section.label}
                            </div>

                            <div
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={() => { if (section.fields.length === 0) handleDropOnSectionEnd(sectionIdx); }}
                                style={{ display: 'flex', flexDirection: 'column', gap: '6px', minHeight: '8px' }}
                            >
                                {section.fields.map((field, fieldIdx) => {
                                    const isEditingThis = editingLabel &&
                                        editingLabel.sectionIdx === sectionIdx && editingLabel.fieldIdx === fieldIdx;
                                    const isDragging = draggedItem &&
                                        draggedItem.sectionIdx === sectionIdx && draggedItem.fieldIdx === fieldIdx;

                                    return (
                                        <div
                                            key={field.fieldname}
                                            draggable
                                            onDragStart={() => handleDragStart(sectionIdx, fieldIdx)}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => { e.stopPropagation(); handleDropOnField(sectionIdx, fieldIdx); }}
                                            onDragEnd={() => setDraggedItem(null)}
                                            className="sf-modal-field-item"
                                            style={{
                                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                padding: '10px 12px', borderRadius: '8px',
                                                cursor: 'grab', opacity: isDragging ? 0.4 : 1, transition: 'background 0.15s, border-color 0.15s'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                                                <span style={{ cursor: 'grab', display: 'flex', alignItems: 'center' }}><GripVertical size={14} color="var(--lp-text-muted)" /></span>
                                                {isEditingThis ? (
                                                    <input
                                                        type="text"
                                                        value={tempLabel}
                                                        onChange={(e) => setTempLabel(e.target.value)}
                                                        onBlur={commitLabelEdit}
                                                        onKeyDown={(e) => { if (e.key === 'Enter') commitLabelEdit(); }}
                                                        autoFocus
                                                        className="sf-modal-field-input"
                                                        style={{
                                                            height: '30px', fontSize: '13px', padding: '0 8px', flex: 1,
                                                            borderRadius: '6px', outline: 'none'
                                                        }}
                                                    />
                                                ) : (
                                                    <span className="sf-modal-field-label" style={{ fontSize: '14px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {field.label}
                                                    </span>
                                                )}
                                                {field.is_custom && (
                                                    <span className="sf-modal-custom-badge" style={{
                                                        fontSize: '10px', fontWeight: 700,
                                                        padding: '2px 6px', borderRadius: '6px', flexShrink: 0
                                                    }}>
                                                        Custom
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                                                {!isEditingThis && (
                                                    <button type="button" onClick={() => startEditLabel(sectionIdx, fieldIdx, field.label)}
                                                        className="sf-modal-icon-btn"
                                                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                                        title="Rename"><Pencil size={14} /></button>
                                                )}
                                                <button type="button" onClick={() => handleDeleteField(sectionIdx, fieldIdx, field)}
                                                    className="sf-modal-icon-btn"
                                                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                                                    title="Remove from sidebar"><Trash2 size={14} /></button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Add field row */}
                            {addingToSection === section.key ? (
                                <div className="sf-modal-add-box" style={{ marginTop: '10px', padding: '14px', borderRadius: '10px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '10px', marginBottom: '10px' }}>
                                        <input type="text" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)}
                                            placeholder="Field label" className="sf-modal-input" style={{ height: '36px', fontSize: '13px', padding: '0 10px', borderRadius: '8px', outline: 'none' }} />
                                        <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}
                                            className="sf-modal-select" style={{ height: '36px', fontSize: '13px', padding: '0 10px', borderRadius: '8px', outline: 'none' }}>
                                            <option value="Data">Data (Text)</option>
                                            <option value="Select">Select (Dropdown)</option>
                                            <option value="Check">Check (Checkbox)</option>
                                        </select>
                                    </div>
                                    {newFieldType === "Select" && (
                                        <input type="text" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)}
                                            placeholder="Option 1, Option 2" className="sf-modal-input" style={{ height: '36px', fontSize: '13px', padding: '0 10px', width: '100%', marginBottom: '10px', borderRadius: '8px', outline: 'none', boxSizing: 'border-box' }} />
                                    )}
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button type="button" onClick={() => setAddingToSection(null)}
                                            className="sf-modal-cancel-btn"
                                            style={{ padding: '6px 14px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer' }}>
                                            Cancel
                                        </button>
                                        <button type="button" onClick={() => handleAddField(sectionIdx)}
                                            className="sf-modal-save-btn"
                                            style={{ padding: '6px 14px', borderRadius: '7px', fontSize: '12px', cursor: 'pointer', border: 'none', fontWeight: 600 }}>
                                            Add
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button type="button" onClick={() => setAddingToSection(section.key)}
                                    className="sf-modal-add-trigger"
                                    style={{
                                        marginTop: '10px', width: '100%',
                                        padding: '8px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    + Add Field to {section.label}
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="sf-modal-footer" style={{
                    display: 'flex', justifyContent: 'flex-end', gap: '12px',
                    padding: '16px 28px 22px'
                }}>
                    <button onClick={onClose} className="sf-modal-cancel-btn" style={{
                        padding: '9px 22px', borderRadius: '8px',
                        cursor: 'pointer', fontSize: '14px', fontWeight: 500
                    }}>
                        Cancel
                    </button>
                    <button onClick={handleSaveAll} disabled={saving} className="sf-modal-save-btn" style={{
                        padding: '9px 22px', borderRadius: '8px', border: 'none',
                        cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 600,
                        opacity: saving ? 0.6 : 1
                    }}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}

const DEFAULT_FIELDS_SET = new Set(
    INITIAL_LAYOUT.flatMap(sec => sec.fields.map(f => f.fieldname))
);

const isDefaultField = (fieldname) => DEFAULT_FIELDS_SET.has(fieldname);

export default function LeadScreen() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const companySchema = searchParams.get("schema");

    const navigate = useNavigate();
    const location = useLocation();
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState("Details");
    const [saving, setSaving] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
    const [form, setForm] = useState(null);
    // Interactive Customization Mode States
    const [isCustomizeMode, setIsCustomizeMode] = useState(false);
    const [customLayout, setCustomLayout] = useState(null);
    const [draggedField, setDraggedField] = useState(null); // { sectionIdx, fieldIdx }
    const [editingLabelField, setEditingLabelField] = useState(null); // { sectionIdx, fieldIdx }
    const [tempLabelValue, setTempLabelValue] = useState("");

    // Inline Custom Field Addition States
    const [addingFieldToSection, setAddingFieldToSection] = useState(null); // section key
    const [newFieldName, setNewFieldName] = useState("");
    const [newFieldType, setNewFieldType] = useState("Data");
    const [newFieldOptions, setNewFieldOptions] = useState("");
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);

    const [sidebarCustomLayout, setSidebarCustomLayout] = useState(null);


    const [currencyOptions, setCurrencyOptions] = useState([]);
    const [currenciesLoading, setCurrenciesLoading] = useState(false);
    const [currencyIdMap, setCurrencyIdMap] = useState({});
    const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
    const [showAddNoteModal, setShowAddNoteModal] = useState(false);
    const [showDispositionDropdown, setShowDispositionDropdown] = useState(false);

    const [collapsed, setCollapsed] = useState({
        main: false,
        contact: false,
        organization: false,
        address: true,
        qualification: true,
        additional: false,
        sidebarOverview: false,
        sidebarContact: true,
        sidebarOrg: true,
        sidebarQualification: true,
        sidebarAdditional: true,
    });

    // Dropdown options state
    const [salutationOptions, setSalutationOptions] = useState(DEFAULT_SALUTATIONS);
    const [salutationsLoading, setSalutationsLoading] = useState(false);
    const [genderOptions, setGenderOptions] = useState(DEFAULT_GENDERS);
    const [gendersLoading, setGendersLoading] = useState(false);
    const [sourceOptions, setSourceOptions] = useState(DEFAULT_SOURCES);
    const [sourcesLoading, setSourcesLoading] = useState(false);
    const [showCreateGenderModal, setShowCreateGenderModal] = useState(false);
    const [showCreateSalutationModal, setShowCreateSalutationModal] = useState(false);
    const [showCreateSourceModal, setShowCreateSourceModal] = useState(false);

    // Add these states with your other states
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [showCreateUserModal, setShowCreateUserModal] = useState(false);
    const [showUserAdvSearch, setShowUserAdvSearch] = useState(false);
    const [userAdvSearch, setUserAdvSearch] = useState("");
    const [showAssignColleagueModal, setShowAssignColleagueModal] = useState(false);
    const [colleagueSearch, setColleagueSearch] = useState("");
    const [showGenderAdvSearch, setShowGenderAdvSearch] = useState(false);
    const [genderAdvSearch, setGenderAdvSearch] = useState("");
    const [showSalutationAdvSearch, setShowSalutationAdvSearch] = useState(false);
    const [salutationAdvSearch, setSalutationAdvSearch] = useState("");
    const [showSourceAdvSearch, setShowSourceAdvSearch] = useState(false);
    const [sourceAdvSearch, setSourceAdvSearch] = useState("");
    const [salutationIdMap, setSalutationIdMap] = useState({});
    const [genderIdMap, setGenderIdMap] = useState({});

    const [territoryOptions, setTerritoryOptions] = useState(DEFAULT_TERRITORIES);
    const [territoriesLoading, setTerritoriesLoading] = useState(false);
    const [showTerritoryAdvSearch, setShowTerritoryAdvSearch] = useState(false);
    const [territoryAdvSearch, setTerritoryAdvSearch] = useState("");
    const [showCreateTerritoryModal, setShowCreateTerritoryModal] = useState(false);
    const [territoryIdMap, setTerritoryIdMap] = useState({});

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [customFields, setCustomFields] = useState([]);
    const [propertySetters, setPropertySetters] = useState([]);
    const [activities, setActivities] = useState([]);
    const [isUploadingDocument, setIsUploadingDocument] = useState(false);
    const fileInputRef = useRef(null);
    const [showActionDropdown, setShowActionDropdown] = useState(false);
    const [showStatusDropdown, setShowStatusDropdown] = useState(false);
    const [isSmallScreen, setIsSmallScreen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 429 : false));
    const statusDropdownRef = useRef(null);
    const actionDropdownRef = useRef(null);
    const createDropdownRef = useRef(null);

    useEffect(() => {
        const handleResize = () => {
            setIsSmallScreen(window.innerWidth <= 429);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
                setShowStatusDropdown(false);
            }
            if (actionDropdownRef.current && !actionDropdownRef.current.contains(event.target)) {
                setShowActionDropdown(false);
            }
            if (createDropdownRef.current && !createDropdownRef.current.contains(event.target)) {
                setShowCreateDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const [showTeamRoleDropdown, setShowTeamRoleDropdown] = useState(null);
    const [showConnectionsDropdown, setShowConnectionsDropdown] = useState(false);
    const connectionsDropdownRef = useRef(null);

    const [marketSegmentOptions, setMarketSegmentOptions] = useState(DEFAULT_MARKET_SEGMENTS);
    const [marketSegmentIdMap, setMarketSegmentIdMap] = useState({});
    const [marketSegmentsLoading, setMarketSegmentsLoading] = useState(false);

    const [countryOptions, setCountryOptions] = useState(TOP_COUNTRIES);
    const [countriesLoading, setCountriesLoading] = useState(false);
    const [countriesRawData, setCountriesRawData] = useState([]);

    const [industryOptions, setIndustryOptions] = useState(DEFAULT_INDUSTRIES);
    const [industriesLoading, setIndustriesLoading] = useState(false);
    const [industryIdMap, setIndustryIdMap] = useState({});
    const [campaignOptions, setCampaignOptions] = useState(DEFAULT_CAMPAIGNS);
    const [campaignsLoading, setCampaignsLoading] = useState(false);
    const [campaignIdMap, setCampaignIdMap] = useState({});

    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [showAllActivity, setShowAllActivity] = useState(false);
    const [showNewTaskModal, setShowNewTaskModal] = useState(false);
    const [showNewEventModal, setShowNewEventModal] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [showNewEmailBox, setShowNewEmailBox] = useState(false);
    const [events, setEvents] = useState([]);
    const [eventsLoading, setEventsLoading] = useState(false);

    // Google Calendar state
    const [gcalEvents, setGcalEvents] = useState([]);
    const [gcalLoading, setGcalLoading] = useState(false);

    const [notes, setNotes] = useState([]);
    const [isAddingNote, setIsAddingNote] = useState(false);
    const [noteInput, setNoteInput] = useState("");
    const [editingNoteId, setEditingNoteId] = useState(null);

    const [currentUserEmail, setCurrentUserEmail] = useState("");
    const [activitiesLoading, setActivitiesLoading] = useState(false);
    const [attachments, setAttachments] = useState([]);
    const [attachmentsLoading, setAttachmentsLoading] = useState(false);

    const [stateOptions, setStateOptions] = useState(DEFAULT_STATES);
    const [statesLoading, setStatesLoading] = useState(false);
    const [showCreateStateModal, setShowCreateStateModal] = useState(false);
    const [showCreateOpportunityModal, setShowCreateOpportunityModal] = useState(false);
    const [showCreateDropdown, setShowCreateDropdown] = useState(false);
    const [convertModalData, setConvertModalData] = useState(null);
    const [opportunityCount, setOpportunityCount] = useState(0);
    const [quotationCount, setQuotationCount] = useState(0);
    const [recentOpportunities, setRecentOpportunities] = useState([]);
    const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
    const [showCreateMarketSegmentModal, setShowCreateMarketSegmentModal] = useState(false);
    const [showIndustryModal, setShowIndustryModal] = useState(false);

    const [showAddToDoModal, setShowAddToDoModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
    const [viewMode, setViewMode] = useState('view'); // 'view' or 'edit'

    const [showAttachmentsDropdown, setShowAttachmentsDropdown] = useState(false);
    const attachmentsDropdownRef = useRef(null);

    const [tags, setTags] = useState([]);
    const [tagsLoading, setTagsLoading] = useState(false);
    const [showTagsDropdown, setShowTagsDropdown] = useState(false);
    const [showAssignedToDropdown, setShowAssignedToDropdown] = useState(false);
    const [assignedToSearch, setAssignedToSearch] = useState('');
    const [newTagInput, setNewTagInput] = useState("");
    const tagsDropdownRef = useRef(null);
    const notesTagsDropdownRef = useRef(null);
    const assignedToDropdownRef = useRef(null);
    const [showSendEmailModal, setShowSendEmailModal] = useState(false);
    const [showSnapshotDrawer, setShowSnapshotDrawer] = useState(false);
    const [showEmailDrawer, setShowEmailDrawer] = useState(false);
    const [showDocumentsDrawer, setShowDocumentsDrawer] = useState(false);
    const [showConnectionsDrawer, setShowConnectionsDrawer] = useState(false);
    const [showCallLogDrawer, setShowCallLogDrawer] = useState(false);

    const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
    const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
    const [showQualificationInsteadOfContact, setShowQualificationInsteadOfContact] = useState(false);
    const [showAdditionalInsteadOfOrg, setShowAdditionalInsteadOfOrg] = useState(false);
    const [activeTopTab, setActiveTopTab] = useState("overview"); // "overview", "organization", "additional"
    const [activeBottomTab, setActiveBottomTab] = useState("contact"); // "contact", "address", "qualification"

    // ── CREATE LEAD DESIGN SYSTEM STEPPER & LIVE SUMMARY STATES ──
    const [activeStep, setActiveStep] = useState("main_info");
    const [openSummarySection, setOpenSummarySection] = useState("overview");
    const [isConnectionsExpanded, setIsConnectionsExpanded] = useState(false);
    const [isActivitiesExpanded, setIsActivitiesExpanded] = useState(false);
    const [isNotesTagsExpanded, setIsNotesTagsExpanded] = useState(false);
    const [customerCount, setCustomerCount] = useState(0);
    const [activityFilter, setActivityFilter] = useState('all'); // 'all', 'live_upcoming', 'past', 'tasks', 'events', 'emails'
    const [isLiveUpcomingExpanded, setIsLiveUpcomingExpanded] = useState(false);
    const [isPastExpanded, setIsPastExpanded] = useState(false);
    const [showAllPastModal, setShowAllPastModal] = useState(false);
    const [pastModalSearchQuery, setPastModalSearchQuery] = useState('');
    const [showAllLiveModal, setShowAllLiveModal] = useState(false);
    const [liveModalSearchQuery, setLiveModalSearchQuery] = useState('');
    const [showAiSummaryModal, setShowAiSummaryModal] = useState(false);
    const [isAssignUserOpen, setIsAssignUserOpen] = useState(false);
    const [userSearchQuery, setUserSearchQuery] = useState("");
    const [isAddingTagInline, setIsAddingTagInline] = useState(false);
    const [inlineTagInput, setInlineTagInput] = useState("");

    const [showFormBuilder, setShowFormBuilder] = useState(false);
    const [formBuilderMode, setFormBuilderMode] = useState('view'); // 'view', 'edit', 'add'
    const [editingFieldData, setEditingFieldData] = useState(null);
    const [formBuilderFields, setFormBuilderFields] = useState([]);
    const [newFieldData, setNewFieldData] = useState({
        label: '',
        fieldname: '',
        fieldtype: 'Data',
        options: '',
        section: 'main_info'
    });

    const handleDeleteLead = async () => {
        if (window.confirm("Are you sure you want to delete this lead?")) {
            try {
                const token = localStorage.getItem('access_token');
                let url = `${API_BASE_URL}/leads/${id}`;
                if (companySchema) url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
                const res = await fetch(url, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
                if (res.ok) {
                    alert('Lead deleted successfully');
                    navigate('/leadlist');
                } else {
                    const err = await res.json();
                    alert(err.detail || "Failed to delete lead");
                }
            } catch (err) {
                alert("Network error.");
            }
        }
    };

    const STEP_CONFIG = [
        { id: "main_info", num: "01", title: "Main Information", desc: "Basic identity" },
        { id: "organization", num: "02", title: "Organization", desc: "Company & industry" },
        { id: "address_contacts", num: "03", title: "Address", desc: "Location details" },
        { id: "contact_info", num: "04", title: "Contact", desc: "Phone & email" },
        { id: "additional_info", num: "05", title: "Additional", desc: "Marketing & flags" },
        { id: "review_save", num: "06", title: "Review & Save", desc: "Verify summary" },
    ];

    const currentStepIndex = STEP_CONFIG.findIndex(s => s.id === activeStep) !== -1
        ? STEP_CONFIG.findIndex(s => s.id === activeStep)
        : 0;
    const isFirstStep = currentStepIndex === 0;
    const isLastStep = currentStepIndex === STEP_CONFIG.length - 1;

    const handlePrevStep = () => {
        if (currentStepIndex > 0) {
            setActiveStep(STEP_CONFIG[currentStepIndex - 1].id);
        }
    };

    const handleNextStep = () => {
        if (currentStepIndex < STEP_CONFIG.length - 1) {
            setActiveStep(STEP_CONFIG[currentStepIndex + 1].id);
        }
    };

    const isSectionComplete = (key) => {
        if (!form) return false;
        switch (key) {
            case "main_info":
                return Boolean(form.firstName?.trim());
            case "organization":
                return Boolean(form.organizationName?.trim());
            case "address_contacts":
                return Boolean(form.city?.trim() || form.addressLine1?.trim() || form.country?.trim() || form.stateProvince?.trim() || form.postalCode?.trim());
            case "contact_info":
                return Boolean(form.mobileNo?.trim());
            case "additional_info":
                return Boolean(form.campaignName || form.company?.trim() || form.disabled || form.unsubscribed || form.blogSubscriber);
            case "review_save":
                return Boolean(form.firstName?.trim() && form.organizationName?.trim() && form.mobileNo?.trim());
            default:
                return false;
        }
    };

    const getSectionFilledCount = (sectionKey) => {
        if (!form) return 0;
        switch (sectionKey) {
            case "main_info": {
                let cnt = 0;
                if (form.firstName?.trim()) cnt++;
                if (form.jobTitle?.trim()) cnt++;
                if (form.leadOwner) cnt++;
                if (form.status) cnt++;
                if (form.source) cnt++;
                return cnt;
            }
            case "organization": {
                let cnt = 0;
                if (form.organizationName?.trim()) cnt++;
                if (form.industry) cnt++;
                if (form.territory) cnt++;
                if (form.annualRevenue) cnt++;
                if (form.currency) cnt++;
                return cnt;
            }
            case "address_contacts": {
                let cnt = 0;
                if (form.addressLine1?.trim()) cnt++;
                if (form.city?.trim()) cnt++;
                if (form.stateProvince?.trim()) cnt++;
                if (form.country) cnt++;
                if (form.postalCode?.trim()) cnt++;
                return cnt;
            }
            case "contact_info": {
                let cnt = 0;
                if (form.mobileNo?.trim()) cnt++;
                if (form.email?.trim()) cnt++;
                if (form.whatsapp?.trim()) cnt++;
                if (form.website?.trim()) cnt++;
                return cnt;
            }
            case "additional_info": {
                let cnt = 0;
                if (form.campaignName) cnt++;
                if (form.company?.trim()) cnt++;
                if (form.blogSubscriber) cnt++;
                return cnt;
            }
            default:
                return 0;
        }
    };






    const getUserTimezone = () => {
        // Get from localStorage if stored
        const storedTimezone = localStorage.getItem('user_timezone');
        if (storedTimezone) return storedTimezone;

        // Fallback to browser timezone
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
    };

    const fetchCurrentUser = async () => {
        try {
            const token = localStorage.getItem('access_token');
            if (!token) return;
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const decoded = JSON.parse(atob(base64));
            const userEmail = decoded.sub;

            setCurrentUserEmail(userEmail);
            localStorage.setItem("user_email", userEmail);

        } catch (error) {
            console.error("Failed to get user from token:", error);
            const storedEmail = localStorage.getItem("user_email");
            if (storedEmail) setCurrentUserEmail(storedEmail);
        }
    };

    const fetchOpportunityCount = async () => {
        if (!id || id === 'new') return;
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/opportunities?lead_id=${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setOpportunityCount(Array.isArray(data) ? data.length : 0);
            }
        } catch (error) {
            console.error("Failed to fetch opportunity count:", error);
        }
    };

    // REMOVE the sessionStorage.setItem lines from fetchQuotationCount:
    const fetchQuotationCount = async () => {
        if (!id || id === 'new') return;
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/quotations/?lead_id=${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setQuotationCount(Array.isArray(data) ? data.length : 0);
            }
        } catch (error) {
            console.error("Failed to fetch quotation count:", error);
        }
    };

    const fetchCustomerCount = async () => {
        if (!id || id === 'new') return;
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/customers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                const leadPartyName = (form?.organizationName || fullName || form?.firstName || '').trim().toLowerCase();
                const leadEmail = (form?.email || '').trim().toLowerCase();
                const leadPhone = (form?.mobileNo || form?.phone || '').replace(/[^\d]/g, '');

                const matches = list.filter(cust => {
                    const custName = (cust.customer_name || cust.name || '').trim().toLowerCase();
                    const custEmail = (cust.email_id || cust.email || '').trim().toLowerCase();
                    const custPhone = (cust.mobile_no || cust.phone_no || cust.primary_contact_number || '').replace(/[^\d]/g, '');

                    if (leadPartyName && custName && custName === leadPartyName) return true;
                    if (leadEmail && custEmail && custEmail === leadEmail) return true;
                    if (leadPhone && custPhone && leadPhone.length >= 7 && (custPhone.includes(leadPhone) || leadPhone.includes(custPhone))) return true;
                    return false;
                });
                setCustomerCount(matches.length);
            }
        } catch (error) {
            console.error("Failed to fetch customer count:", error);
        }
    };

    const fetchAttachments = async () => {
        if (!id || id === 'new') return;
        setAttachmentsLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/leads/${id}/attachments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                console.log('Fetched attachments:', data);

                // Fix the URLs - remove /api prefix if present
                const fixedAttachments = data.map(att => ({
                    ...att,
                    url: att.url.replace('/api', '') // Remove /api from URL
                }));

                setAttachments(fixedAttachments);
            } else {
                console.error('Failed to fetch attachments:', response.status);
                setAttachments([]);
            }
        } catch (error) {
            console.error("Failed to fetch attachments:", error);
            setAttachments([]);
        } finally {
            setAttachmentsLoading(false);
        }
    };

    const getFileIcon = (fileName = '') => {
        const ext = fileName.split('.').pop()?.toLowerCase();
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return <ImageIcon size={14} color="#3b82f6" strokeWidth={1.75} />;
        if (['pdf'].includes(ext)) return <FileText size={14} color="#ef4444" strokeWidth={1.75} />;
        if (['doc', 'docx'].includes(ext)) return <File size={14} color="#3b82f6" strokeWidth={1.75} />;
        if (['xls', 'xlsx'].includes(ext)) return <FileSpreadsheet size={14} color="#10b981" strokeWidth={1.75} />;
        return <Paperclip size={14} color="#94a3b8" strokeWidth={1.75} />;
    };

    const fetchTags = async () => {
        if (!id || id === 'new') return;
        setTagsLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/leads/${id}/tags`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setTags(await res.json());
            }
        } catch (e) {
            console.error("Failed to fetch tags", e);
        } finally {
            setTagsLoading(false);
        }
    };

    const handleAddTag = async (tagToAdd) => {
        const tagName = typeof tagToAdd === 'string' ? tagToAdd : newTagInput;
        if (!tagName || !tagName.trim()) return;
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/leads/${id}/tags`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ tag_name: tagName.trim() })
            });
            if (res.ok) {
                const newTag = await res.json();
                setTags(prev => {
                    if (prev.some(t => t.id === newTag.id || (t.tag_name || t.name) === newTag.tag_name)) {
                        return prev;
                    }
                    return [...prev, newTag];
                });
                setNewTagInput("");
                fetchActivities();
            } else {
                const err = await res.json();
                alert(err.detail || "Failed to add tag");
            }
        } catch (e) {
            console.error("Failed to add tag", e);
            alert("Network error while adding tag");
        }
    };

    const handleDeleteTag = async (tagIdentifier) => {
        try {
            let targetTag = null;
            if (typeof tagIdentifier === 'number') {
                targetTag = tags.find(t => t.id === tagIdentifier);
            } else if (typeof tagIdentifier === 'string') {
                targetTag = tags.find(t => (t.tag_name || t.name || t) === tagIdentifier || String(t.id) === tagIdentifier);
            } else if (tagIdentifier && typeof tagIdentifier === 'object') {
                targetTag = tagIdentifier;
            }

            const tagId = targetTag?.id || tagIdentifier;
            if (!tagId) return;

            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/leads/${id}/tags/${tagId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setTags(prev => prev.filter(t => t.id !== tagId && (t.tag_name || t.name) !== (targetTag?.tag_name || targetTag?.name || tagIdentifier)));
                fetchActivities();
            }
        } catch (e) {
            console.error("Failed to delete tag", e);
        }
    };

    const handleRemoveTag = handleDeleteTag;

    const handleSaveTags = async (tagsInput) => {
        if (!tagsInput) return;
        try {
            let tagList = [];
            if (Array.isArray(tagsInput)) {
                tagList = tagsInput;
            } else if (typeof tagsInput === 'string') {
                tagList = tagsInput.split(',').map(s => s.trim()).filter(Boolean);
            }
            for (const t of tagList) {
                const tagName = typeof t === 'string' ? t : (t.tag_name || t.name);
                if (tagName && !tags.some(existing => (existing.tag_name || existing.name) === tagName)) {
                    await handleAddTag(tagName);
                }
            }
            fetchTags();
        } catch (err) {
            console.error("Failed to save tags:", err);
        }
    };

    const handleFileUpload = async (event) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const token = localStorage.getItem('access_token');
        const formData = new FormData();
        formData.append('file', files[0]);

        setAttachmentsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/leads/${id}/attachments`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (response.ok) {
                const newAttachment = await response.json();
                console.log('Upload response:', newAttachment);

                // Fix the URL - remove /api prefix
                const fixedAttachment = {
                    ...newAttachment,
                    url: newAttachment.url.replace('/api', '')
                };

                // Add to attachments list
                setAttachments(prev => [...prev, fixedAttachment]);

                // Refresh activities
                fetchActivities();

                // Add local synthetic activity to display immediately
                const uploadActivity = {
                    action: 'DOCUMENT_UPLOAD',
                    created_at: new Date().toISOString(),
                    user_email: currentUserEmail || localStorage.getItem('user_email') || 'You',
                    details: files[0].name
                };
                setActivities(prev => [uploadActivity, ...prev]);

                // Clear the file input
                event.target.value = '';

                alert('File uploaded successfully!');
            } else {
                const error = await response.json();
                console.error('Upload failed:', error);
                alert(error.detail || "Upload failed");
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("Network error during upload");
        } finally {
            setAttachmentsLoading(false);
        }
    };

    const handleDeleteAttachment = async (attachmentId) => {
        console.log('Deleting attachment with ID:', attachmentId);

        if (!window.confirm("Are you sure you want to delete this attachment?")) return;

        try {
            const token = localStorage.getItem('access_token');

            // Use the correct endpoint (without lead_id in path for now)
            const response = await fetch(`${API_BASE_URL}/leads/attachments/${attachmentId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            console.log('Delete response status:', response.status);

            if (response.ok) {
                const result = await response.json();
                console.log('Delete successful:', result);

                // Remove the attachment from the list
                setAttachments(prev => prev.filter(a => a.id !== attachmentId));

                // Also refresh activities to show delete activity
                fetchActivities();

                alert('Attachment deleted successfully');
            } else {
                const error = await response.json();
                console.error('Delete failed:', error);
                alert(error.detail || "Failed to delete attachment");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("Network error during delete");
        }
    };

    const fetchNotes = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/notes/Lead/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotes(data);
            }
        } catch (e) { console.error("Error fetching notes", e); }
    };

    const handleSaveNote = async () => {
        if (!noteInput.trim()) return;

        try {
            const token = localStorage.getItem('access_token');
            // If editingNoteId exists, we update; otherwise, we create new.
            const method = editingNoteId ? "PUT" : "POST";
            const url = editingNoteId
                ? `${API_BASE_URL}/notes/${editingNoteId}`
                : `${API_BASE_URL}/notes/Lead/${id}`;

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ content: noteInput })
            });

            if (res.ok) {
                setNoteInput("");
                setIsAddingNote(false);
                setEditingNoteId(null);
                fetchNotes(); // Refresh the list from backend
                fetchActivities();  // G—— ADD THIS
            } else {
                const errorData = await res.json();
                alert(`Error: ${errorData.detail || "Failed to save note"}`);
            }
        } catch (e) {
            console.error("Note save error:", e);
            alert("Network error: Could not save note");
        }
    };

    useEffect(() => {
        if (form?.country) {
            fetchStatesForCountry(form.country);
        }
    }, [form?.country]);

    const handleNavigateToState = async () => {
        if (!form?.stateProvince) {
            alert("Please select a state first");
            return;
        }
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(form.country)}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const foundState = data.find(s => (s.state_name || s.name) === form.stateProvince);
                if (foundState && foundState.id) {
                    saveCurrentState();
                    navigate(`/states/${foundState.id}`);
                } else {
                    alert("State details not found in database.");
                }
            }
        } catch (err) {
            console.error("Navigation error", err);
        }
    };

    const startEditNote = (note) => {
        setEditingNoteId(note.id);
        setNoteInput(note.content);
        setShowAddNoteModal(true);
    };

    const deleteNote = async (noteId) => {
        if (!window.confirm("Are you sure you want to delete this note?")) return;

        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setNotes(notes.filter(n => n.id !== noteId));
                fetchActivities();
            }
        } catch (e) {
            alert("Delete failed");
        }
    };

    // Fetch tasks from backend
    const fetchTasks = async () => {
        if (!id || id === 'new') return;
        setTasksLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                console.log('Tasks fetched:', data);
                setTasks(data);
            }
        } catch (error) {
            console.error("Failed to fetch tasks:", error);
        } finally {
            setTasksLoading(false);
        }
    };

    // Create task in backend
    const createTask = async (taskData) => {
        try {
            const token = localStorage.getItem('access_token');
            const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

            // Always use browser timezone directly, same as createEvent
            const timezoneToSend = browserTimezone;
            const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: taskData.title,
                    description: taskData.description,
                    due_date: taskData.due || null,
                    assigned_to: taskData.assignedTo || null,
                    status: "Pending",
                    timezone: timezoneToSend   // G—— always use browserTimezone directly
                })
            });
            if (response.ok) {
                const newTask = await response.json();
                setTasks(prev => [newTask, ...prev]);
                return true;
            } else {
                const error = await response.json();
                console.error("Failed to create task:", error);
                alert(error.detail || "Failed to create task");
                return false;
            }
        } catch (error) {
            console.error("Error creating task:", error);
            alert("Network error. Please try again.");
            return false;
        }
    };



    // Update task status
    const updateTaskStatus = async (taskId, newStatus) => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/tasks/${taskId}status?status=${newStatus}`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setTasks(prev => prev.map(task =>
                    task.id === taskId ? { ...task, status: newStatus } : task
                ));
                return true;
            }
        } catch (error) {
            console.error("Failed to update task status:", error);
        }
        return false;
    };

    // Delete task
    const deleteTask = async (taskId) => {
        if (!confirm("Are you sure you want to delete this task?")) return false;

        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/leads/${id}/tasks/${taskId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setTasks(prev => prev.filter(task => task.id !== taskId));
                return true;
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to delete task");
                return false;
            }
        } catch (error) {
            console.error("Failed to delete task:", error);
            alert("Network error. Please try again.");
            return false;
        }
    };

    const handleSendEmail = async ({ to, subject, body }) => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/leads/${id}/send-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ to, subject, body })
            });

            if (response.ok) {
                fetchActivities();
                alert("Email sent successfully!");
                return true;
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to send email");
                return false;
            }
        } catch (err) {
            console.error("Error sending email:", err);
            alert("Network error. Please try again.");
            return false;
        }
    };

    // ---------------------------------------------------------
    const [gcalStatus, setGcalStatus] = useState({ is_connected: false, gcal_email: '' });

    // Check GCal connection status from backend
    const checkGCalStatus = async () => {
        try {
            const token = localStorage.getItem('access_token');
            if (!token) return;
            const res = await fetch(`${API_BASE_URL}/gcal/status`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                console.log("[LeadScreen] Received GCal status from backend:", data);
                setGcalStatus(data);
            }
        } catch (err) {
            console.error("Error checking GCal status:", err);
        }
    };

    const googleLogin = useGoogleLogin({
        flow: "auth-code",
        scope: "https://www.googleapis.com/auth/calendar.events",
        onSuccess: async (codeResponse) => {
            try {
                const token = localStorage.getItem('access_token');
                const res = await fetch(`${API_BASE_URL}/gcal/connect`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ code: codeResponse.code })
                });
                if (res.ok) {
                    await checkGCalStatus();
                } else {
                    alert("Failed to connect Google Calendar.");
                }
            } catch (err) {
                console.error("GCal connect error:", err);
            }
        },
        onError: () => alert("Google sign-in failed. Please try again."),
    });

    useEffect(() => {
        checkGCalStatus();
    }, []);


    // Fetch events from backend
    const fetchEvents = async () => {
        if (!id || id === 'new') {
            console.log("No lead ID, skipping fetchEvents");
            return;
        }

        console.log("Fetching events for lead:", id);
        setEventsLoading(true);

        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/leads/${id}/events`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log("Fetch events response status:", response.status);

            if (response.ok) {
                const data = await response.json();
                console.log("Fetched events:", data);
                setEvents(data);
            } else {
                const error = await response.text();
                console.error("Failed to fetch events:", error);
            }
        } catch (error) {
            console.error("Error fetching events:", error);
        } finally {
            setEventsLoading(false);
        }
    };

    // Create event in backend
    const createEvent = async (eventData) => {
        console.log("Sending event data:", eventData);

        try {
            const token = localStorage.getItem('access_token');

            // G—— Get the browser's actual timezone
            const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            console.log("Sending with timezone:", browserTimezone); // Should show "Asia/Dubai"

            const payload = {
                category: eventData.category || "Event",
                summary: eventData.summary,
                date: eventData.date,
                timezone: browserTimezone, // G—— ADD THIS LINE
                assigned_to: eventData.assignedTo || null,
                description: eventData.description || null,
                attachments: eventData.attachments && eventData.attachments.length > 0 ? eventData.attachments : null,
                is_public: eventData.isPublic || false
            };

            // Remove null/undefined values
            Object.keys(payload).forEach(key => {
                if (payload[key] === null || payload[key] === undefined) {
                    delete payload[key];
                }
            });

            console.log("Final payload:", payload);

            const response = await fetch(`${API_BASE_URL}/leads/${id}/events`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            console.log("Response status:", response.status);

            if (response.ok) {
                const newEvent = await response.json();
                console.log("Created event in CRM:", newEvent);

                // PUSH TO GOOGLE CALENDAR via backend API if Google Calendar is connected
                if (gcalStatus.is_connected) {
                    try {
                        console.log("=== GCAL SYNC RUNTIME TRACE (LeadScreen) ===");
                        console.log("1. Raw payload:", payload);
                        console.log("2. payload.date:", payload.date);

                        const parsed = new Date(payload.date);
                        console.log("3. Parsed Date object:", parsed);
                        console.log("4. parsed.toString():", parsed.toString());

                        const isInvalid = Number.isNaN(parsed.getTime());
                        console.log("5. Number.isNaN(parsed.getTime()):", isInvalid);

                        if (!isInvalid) {
                            console.log("6. ISO String:", parsed.toISOString());
                        } else {
                            console.error("CRITICAL: Date parsing failed. ISO conversion aborted.");
                        }

                        const requestbody = {
                            summary: payload.summary,
                            description: `CRM Lead Event: ${payload.description || ''}\nLead ID: ${id}`,
                            start_time: !isInvalid ? parsed.toISOString() : payload.date,
                            end_time: !isInvalid ? new Date(parsed.getTime() + 3600000).toISOString() : payload.date,
                            timezone: browserTimezone
                        };

                        console.log("7. Calling Google Calendar API. Request body:", requestbody);

                        const gcalResponse = await fetch(`${API_BASE_URL}/gcal/events`, {
                            method: 'POST',
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(requestbody)
                        });

                        console.log("8. Response Status:", gcalResponse.status);
                        const gcalData = await gcalResponse.json();
                        console.log("8. Response body:", gcalData);

                        if (gcalResponse.ok) {
                            console.log("Successfully synced to Google Calendar!", gcalData);
                            const gcalEventId = gcalData.event?.id;
                            const hangoutLink = gcalData.hangoutLink;

                            const updatePayload = {};
                            if (hangoutLink) {
                                newEvent.hangoutLink = hangoutLink;
                                newEvent.description = (newEvent.description || '') + `\n\nGoogle Meet: ${hangoutLink}`;
                                updatePayload.description = newEvent.description;
                            }
                            if (gcalEventId) {
                                newEvent.google_event_id = gcalEventId;
                                updatePayload.google_event_id = gcalEventId;
                            }

                            if (Object.keys(updatePayload).length > 0) {
                                await fetch(`${API_BASE_URL}/events/${newEvent.id}`, {
                                    method: 'PUT',
                                    headers: {
                                        'Authorization': `Bearer ${token}`,
                                        'Content-Type': 'application/json'
                                    },
                                    body: JSON.stringify(updatePayload)
                                });
                            }
                        }
                    } catch (gcalErr) {
                        console.error("=== GCAL SYNC ERROR & STACK TRACE ===");
                        console.error("Error Message:", gcalErr.message);
                        console.error("Full Error Object:", gcalErr);
                        console.error("Stack Trace:", gcalErr.stack);
                    }
                }

                setEvents(prev => [newEvent, ...prev]);
                return true;
            } else {
                const error = await response.json();
                console.error("Failed to create event - full error:", error);
                alert(error.detail || "Failed to create event");
                return false;
            }
        } catch (error) {
            console.error("Error creating event:", error);
            alert("Network error. Please try again.");
            return false;
        }
    };

    // Delete event (CRM or Google)
    const deleteEvent = async (event) => {
        if (!confirm("Are you sure you want to delete this event?")) return false;

        // Handle Google Calendar Event deletion via backend proxy
        if (event.type === 'gcal') {
            const token = localStorage.getItem('access_token');
            try {
                const response = await fetch(`${API_BASE_URL}/gcal/events/${event.id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    setGcalEvents(prev => prev.filter(e => e.id !== event.id));
                    return true;
                } else {
                    const err = await response.json();
                    alert(err.detail || "Failed to delete Google event");
                }
            } catch (error) {
                console.error("Failed to delete Google event:", error);
                alert("Network error while deleting Google event");
            }
            return false;
        }

        // Handle CRM Event deletion
        const eventId = typeof event === 'object' ? event.id : event;
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setEvents(prev => prev.filter(e => e.id !== eventId));
                return true;
            }
        } catch (error) {
            console.error("Failed to delete event:", error);
            alert("Failed to delete event");
        }
        return false;
    };

    // Fetch tasks when lead loads
    useEffect(() => {
        if (id && id !== 'new') {
            fetchOpportunityCount();
            fetchQuotationCount();
            fetchTasks();
            fetchAttachments();
            fetchEvents();
        }
    }, [id]);

    // Fetch events when lead loads
    useEffect(() => {
        if (id && id !== 'new') {
            fetchEvents();
        }
    }, [id]);





    const handleNavigateToIndustry = () => {
        const selected = form?.industry;
        if (selected && industryIdMap[selected]) {
            saveCurrentState();
            navigate(`/industries/${industryIdMap[selected]}`);
        } else {
            alert("Please select valid industry");
        }
    };

    const handleNavigateToCampaign = () => {
        const selected = form?.campaignName;
        if (selected && campaignIdMap[selected]) {
            navigate(`/campaigns/${campaignIdMap[selected]}`);
        }
    };

    const fetchStatesForCountry = async (countryName) => {
        const cName = countryName || form?.country || "India";
        setStatesLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(cName)}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data.map(s => (typeof s === "string" ? s : s.state_name || s.name)).filter(Boolean) : [];
                setStateOptions(list.length > 0 ? list : DEFAULT_STATES);
            } else {
                setStateOptions(DEFAULT_STATES);
            }
        } catch (err) {
            console.error("State fetch error", err);
            setStateOptions(DEFAULT_STATES);
        } finally {
            setStatesLoading(false);
        }
    };

    const session_storage_logic = () => {
        sessionStorage.setItem('returnToLeadScreen', 'true');
        sessionStorage.setItem('activeTab', activeTab);
        sessionStorage.setItem('leadFormData', JSON.stringify(form));
        sessionStorage.setItem('leadId', id);
    };

    const fetchCountryOptions = async () => {
        setCountriesLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/countries`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const rawData = await res.json();
                const data = Array.isArray(rawData) ? (Array.isArray(rawData[0]) ? rawData.flat() : rawData) : [];
                setCountriesRawData(data);
                const names = data.map(c => typeof c === "string" ? c : c.country_name || c.name).filter(Boolean);
                setCountryOptions(names.length > 0 ? names : TOP_COUNTRIES);
            } else {
                setCountryOptions(TOP_COUNTRIES);
            }
        } catch (err) {
            console.error("Country fetch error", err);
            setCountryOptions(TOP_COUNTRIES);
        } finally {
            setCountriesLoading(false);
        }
    };

    useEffect(() => {
        if (form?.country && countriesRawData.length > 0) {
            const selectedCountry = countriesRawData.find(
                c => c.country_name && c.country_name.toLowerCase() === form.country.toLowerCase()
            );

            if (selectedCountry?.date_format && form.countryDateFormat !== selectedCountry.date_format) {
                setForm(prev => ({ ...prev, countryDateFormat: selectedCountry.date_format }));
            }
        }
    }, [form?.country, countriesRawData]);

    const handleNavigateToCountry = () => {
        const selectedCountryName = form?.country;
        if (!selectedCountryName) {
            alert("Please select a country first");
            return;
        }
        const foundCountry = countriesRawData.find(
            c => c.country_name && c.country_name.toLowerCase() === selectedCountryName.toLowerCase()
        );
        if (foundCountry && foundCountry.id) {
            saveCurrentState();
            navigate(`/countries/${foundCountry.id}`);
        } else {
            alert("This country is not registered in the system. Please add it first.");
        }
    };

    const fetchIndustryOptions = async () => {
        setIndustriesLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/industries`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data.map(i => (typeof i === "string" ? i : i.industry_name || i.name || i.industry)).filter(Boolean) : [];
                setIndustryOptions(list.length > 0 ? list : DEFAULT_INDUSTRIES);
                const idMap = {};
                if (Array.isArray(data)) {
                    data.forEach(i => {
                        if (i && typeof i === 'object') {
                            const name = i.industry_name || i.name || i.industry;
                            if (name && i.id) idMap[name] = i.id;
                        }
                    });
                }
                setIndustryIdMap(idMap);
            } else {
                setIndustryOptions(DEFAULT_INDUSTRIES);
            }
        } catch (err) {
            console.error("Industry fetch error", err);
            setIndustryOptions(DEFAULT_INDUSTRIES);
        } finally {
            setIndustriesLoading(false);
        }
    };

    const fetchCampaignOptions = async () => {
        setCampaignsLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/campaigns`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data.map(c => (typeof c === "string" ? c : c.campaign_name || c.name || c.campaign)).filter(Boolean) : [];
                setCampaignOptions(list.length > 0 ? list : DEFAULT_CAMPAIGNS);
                const idMap = {};
                if (Array.isArray(data)) {
                    data.forEach(c => {
                        if (c && typeof c === 'object') {
                            const name = c.campaign_name || c.name || c.campaign;
                            if (name && c.id) idMap[name] = c.id;
                        }
                    });
                }
                setCampaignIdMap(idMap);
            } else {
                setCampaignOptions(DEFAULT_CAMPAIGNS);
            }
        } catch (err) {
            console.error("Campaign fetch error", err);
            setCampaignOptions(DEFAULT_CAMPAIGNS);
        } finally {
            setCampaignsLoading(false);
        }
    };

    const fetchCurrencyOptions = async () => {
        setCurrenciesLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/currencies`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const rawList = Array.isArray(data) ? data : (data.data || data.currencies || []);
                const currencyNames = rawList.map(c => typeof c === 'string' ? c : (c.currency_name || c.name || c.currency)).filter(Boolean);
                const combined = Array.from(new Set([...TOP_CURRENCIES, ...currencyNames]));
                setCurrencyOptions(combined.length > 0 ? combined : TOP_CURRENCIES);

                const idMap = {};
                rawList.forEach(c => {
                    if (c && typeof c === 'object') {
                        const name = c.currency_name || c.name || c.currency;
                        if (name && c.id) idMap[name] = c.id;
                    }
                });
                setCurrencyIdMap(idMap);
            } else {
                setCurrencyOptions(TOP_CURRENCIES);
            }
        } catch (err) {
            console.error("Currency fetch error", err);
            setCurrencyOptions(TOP_CURRENCIES);
        } finally {
            setCurrenciesLoading(false);
        }
    };

    const saveCurrentState = () => {
        sessionStorage.setItem('returnToLeadScreen', 'true');
        sessionStorage.setItem('activeTab', activeTab);
        sessionStorage.setItem('leadFormData', JSON.stringify(form));
        sessionStorage.setItem('leadId', id);
    };

    const fetchMarketSegmentOptions = async () => {
        setMarketSegmentsLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/market-segments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const list = Array.isArray(data) ? data.map(m => (typeof m === "string" ? m : m.market_segment_name || m.name || m.market_segment)).filter(Boolean) : [];
                setMarketSegmentOptions(list.length > 0 ? list : DEFAULT_MARKET_SEGMENTS);
                const idMap = {};
                if (Array.isArray(data)) {
                    data.forEach(item => {
                        if (item && typeof item === 'object') {
                            const name = item.market_segment_name || item.name || item.market_segment;
                            if (name && item.id) idMap[name] = item.id;
                        }
                    });
                }
                setMarketSegmentIdMap(idMap);
            } else {
                setMarketSegmentOptions(DEFAULT_MARKET_SEGMENTS);
            }
        } catch (err) {
            console.error(err);
            setMarketSegmentOptions(DEFAULT_MARKET_SEGMENTS);
        } finally {
            setMarketSegmentsLoading(false);
        }
    };

    const fetchTerritoryOptions = async () => {
        setTerritoriesLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/territories`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const list = Array.isArray(data) ? data.map(t => (typeof t === "string" ? t : t.territory_name || t.name || t.territory)).filter(Boolean) : [];
                setTerritoryOptions(list.length > 0 ? list : DEFAULT_TERRITORIES);

                // Create mapping from name to ID
                const idMap = {};
                if (Array.isArray(data)) {
                    data.forEach(item => {
                        if (item && typeof item === 'object') {
                            const name = item.territory_name || item.name || item.territory;
                            if (name && item.id) idMap[name] = item.id;
                        }
                    });
                }
                setTerritoryIdMap(idMap);
            } else {
                setTerritoryOptions(DEFAULT_TERRITORIES);
            }
        } catch (err) {
            console.error("Territory fetch error:", err);
            setTerritoryOptions(DEFAULT_TERRITORIES);
        } finally {
            setTerritoriesLoading(false);
        }
    };

    const handleNavigateToTerritory = () => {
        const selectedTerritory = form?.territory;
        if (selectedTerritory && territoryIdMap[selectedTerritory]) {
            saveCurrentState();
            navigate(`/territories/${territoryIdMap[selectedTerritory]}`);
        } else {
            alert("Please select a valid territory first");
        }
    };

    const handleOpenTerritoryModal = () => {
        sessionStorage.setItem('leadModalOpen', 'true');
        sessionStorage.setItem('navigatingFromModal', 'true');
        sessionStorage.setItem('leadFormData', JSON.stringify(form));
        sessionStorage.setItem('leadId', id);
        navigate('/territories/new');
    };

    const handleAdvancedTerritorySearch = () => {
        setShowTerritoryAdvSearch(true);
        setTerritoryAdvSearch("");
    };

    const fetchUsers = async () => {
        setUsersLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                if (data.users) {
                    setUsers(data.users);
                }
            }
        } catch (err) {
            console.error("Failed to fetch users:", err);
        } finally {
            setUsersLoading(false);
        }
    };

    // Fetch dropdown options
    const fetchSalutationOptions = async () => {
        setSalutationsLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/salutations`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const list = Array.isArray(data) ? data.map(s => (typeof s === "string" ? s : s.salutation || s.name || s.salutation_name)).filter(Boolean) : [];
                setSalutationOptions(list.length > 0 ? list : DEFAULT_SALUTATIONS);

                // Create mapping from name to ID
                const idMap = {};
                if (Array.isArray(data)) {
                    data.forEach(item => {
                        if (item && typeof item === 'object') {
                            const name = item.salutation || item.name || item.salutation_name;
                            if (name && item.id) idMap[name] = item.id;
                        }
                    });
                }
                setSalutationIdMap(idMap);
            } else {
                setSalutationOptions(DEFAULT_SALUTATIONS);
            }
        } catch (err) {
            console.error(err);
            setSalutationOptions(DEFAULT_SALUTATIONS);
        } finally {
            setSalutationsLoading(false);
        }
    };

    const fetchGenderOptions = async () => {
        setGendersLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/genders`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const list = Array.isArray(data) ? data.map(g => (typeof g === "string" ? g : g.name || g.gender || g.gender_name)).filter(Boolean) : [];
                setGenderOptions(list.length > 0 ? list : DEFAULT_GENDERS);

                // Create mapping from name to ID
                const idMap = {};
                if (Array.isArray(data)) {
                    data.forEach(item => {
                        if (item && typeof item === 'object') {
                            const name = item.name || item.gender || item.gender_name;
                            if (name && item.id) idMap[name] = item.id;
                        }
                    });
                }
                setGenderIdMap(idMap);
            } else {
                setGenderOptions(DEFAULT_GENDERS);
            }
        } catch (err) {
            console.error(err);
            setGenderOptions(DEFAULT_GENDERS);
        } finally {
            setGendersLoading(false);
        }
    };


    const fetchSourceOptions = async () => {
        setSourcesLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/sources`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const list = Array.isArray(data) ? data.map(s => (typeof s === "string" ? s : s.source_name || s.name || s.source)).filter(Boolean) : [];
                setSourceOptions(list.length > 0 ? list : DEFAULT_SOURCES);
            } else {
                setSourceOptions(DEFAULT_SOURCES);
            }
        } catch (err) {
            console.error(err);
            setSourceOptions(DEFAULT_SOURCES);
        } finally {
            setSourcesLoading(false);
        }
    };

    const handleNavigateToUser = () => {
        const selectedUser = users.find(u => u.email === form?.leadOwner);
        if (selectedUser && selectedUser.id && selectedUser.id > 0) {
            saveCurrentState(); // Use this instead of manual sessionStorage
            navigate(`/users/${selectedUser.id}`);
        } else {
            alert("Please select a valid user first");
        }
    };

    const handleNavigateToSalutation = () => {
        const selectedSalutation = form?.salutation;
        if (selectedSalutation && salutationIdMap[selectedSalutation]) {
            saveCurrentState();
            navigate(`/salutations/${salutationIdMap[selectedSalutation]}`);
        } else {
            alert("Please select a valid salutation first");
        }
    };

    const handleNavigateToGender = () => {
        const selectedGender = form?.gender;
        if (selectedGender && genderIdMap[selectedGender]) {
            saveCurrentState();
            navigate(`/genders/${genderIdMap[selectedGender]}`);
        } else {
            alert("Please select a valid gender first");
        }
    };

    const handleNavigateToSource = () => {
        const selectedSource = form?.source;
        if (selectedSource) {
            saveCurrentState();
            navigate(`/sources/${encodeURIComponent(selectedSource)}`);
        } else {
            alert("Please select a valid source first");
        }
    };

    const getActiveSidebarLayout = () => {
        const layout = sidebarCustomLayout || INITIAL_SIDEBAR_LAYOUT;
        const dbCustomFields = customFields.filter(f => f.doctype === "Lead");

        const represented = new Set();
        const updatedLayout = layout.map(sec => {
            const secFields = sec.fields.map(f => {
                represented.add(f.fieldname);
                const foundDb = dbCustomFields.find(db => db.fieldname === f.fieldname);
                if (foundDb) {
                    return {
                        fieldname: f.fieldname,
                        label: f.label || foundDb.label,
                        is_custom: true,
                        fieldtype: foundDb.fieldtype,
                        options: foundDb.options
                    };
                }
                return { ...f, is_custom: isDefaultSidebarField(f.fieldname) ? false : true };
            });
            return { ...sec, fields: secFields };
        });

        const gapFields = dbCustomFields.filter(f => !represented.has(f.fieldname));
        if (gapFields.length > 0) {
            updatedLayout[0].fields = [...updatedLayout[0].fields, ...gapFields.map(f => ({
                fieldname: f.fieldname, label: f.label, is_custom: true, fieldtype: f.fieldtype, options: f.options
            }))];
        }

        return updatedLayout;
    };


    useEffect(() => {
        const shouldReturn = sessionStorage.getItem('returnToLeadScreen');
        if (shouldReturn === 'true') {
            sessionStorage.removeItem('returnToLeadScreen');

            // Restore active tab
            const savedTab = sessionStorage.getItem('activeTab');
            if (savedTab) {
                setActiveTab(savedTab);
                sessionStorage.removeItem('activeTab');
            }

            // Restore lead form data
            const savedFormData = sessionStorage.getItem('leadFormData');
            const savedLeadId = sessionStorage.getItem('leadId');
            if (savedFormData && savedLeadId === id) {
                setForm(JSON.parse(savedFormData));
                sessionStorage.removeItem('leadFormData');
                sessionStorage.removeItem('leadId');
            }

            // Restore task modal
            const taskModalWasOpen = sessionStorage.getItem('taskModalWasOpen');
            if (taskModalWasOpen === 'true') {
                sessionStorage.removeItem('taskModalWasOpen');
                const savedState = sessionStorage.getItem('taskModalState');
                if (savedState) {
                    sessionStorage.setItem('restoreTaskModal', savedState);
                    sessionStorage.removeItem('taskModalState');
                }
                setShowNewTaskModal(true);
            }

            // Restore event modal
            const eventModalWasOpen = sessionStorage.getItem('eventModalWasOpen');
            if (eventModalWasOpen === 'true') {
                sessionStorage.removeItem('eventModalWasOpen');
                const savedState = sessionStorage.getItem('eventModalState');
                if (savedState) {
                    sessionStorage.setItem('restoreEventModal', savedState);
                    sessionStorage.removeItem('eventModalState');
                }
                setShowNewEventModal(true);
            }

            // Restore opportunity modal
            const opportunityModalWasOpen = sessionStorage.getItem('opportunityModalWasOpen');
            if (opportunityModalWasOpen === 'true') {
                sessionStorage.removeItem('opportunityModalWasOpen');
                setIsConvertModalOpen(true);
            }

            // Refetch counts when returning
            fetchOpportunityCount();
            fetchQuotationCount();
            fetchCustomerCount();

            fetchLead();
            fetchSalutationOptions();
            fetchGenderOptions();
            fetchSourceOptions();
            fetchUsers();
            fetchTerritoryOptions();
            fetchMarketSegmentOptions();
            fetchCountryOptions();
            fetchIndustryOptions();
            fetchCampaignOptions();
            fetchCurrencyOptions();
            fetchStatesForCountry(form?.country || "India");
        }
    }, [location?.pathname]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            const clickedInHeader = tagsDropdownRef.current && tagsDropdownRef.current.contains(event.target);
            const clickedInNotes = notesTagsDropdownRef.current && notesTagsDropdownRef.current.contains(event.target);
            if (!clickedInHeader && !clickedInNotes) {
                setShowTagsDropdown(false);
            }
            if (assignedToDropdownRef.current && !assignedToDropdownRef.current.contains(event.target)) {
                setShowAssignedToDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (connectionsDropdownRef.current && !connectionsDropdownRef.current.contains(event.target)) {
                setShowConnectionsDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        fetchLead();
        fetchSalutationOptions();
        fetchGenderOptions();
        fetchSourceOptions();
        fetchUsers();
        fetchTerritoryOptions();
        fetchMarketSegmentOptions();
        fetchCustomFields();
        fetchPropertySetters();
        fetchCustomLayout();
        fetchCountryOptions();
        fetchIndustryOptions();
        fetchCampaignOptions();
        fetchCurrencyOptions();
        fetchStatesForCountry(form?.country || "India");
        fetchNotes();
        fetchCurrentUser();
        fetchActivities();
        fetchTags();
        fetchSidebarLayout();
        fetchOpportunityCount();
        fetchQuotationCount();
        fetchCustomerCount();
    }, [id]);




    useEffect(() => {
        if (!showNewTaskModal && !showNewEventModal && !showCreateUserModal &&
            !showCreateGenderModal && !showCreateSalutationModal && !showCreateSourceModal &&
            !showCreateTerritoryModal && !showCreateCountryModal && !showCreateCurrencyModal &&
            !showIndustryModal && !isConvertModalOpen && !showShareModal && !showAddToDoModal &&
            !showCreateCustomerModal) {

            // When all modals are closed, replace the current history state
            // This removes the modal's pushState from history
            const currentPath = window.location.pathname + window.location.search;
            window.history.replaceState(null, '', currentPath);
        }
    }, [showNewTaskModal, showNewEventModal, showCreateUserModal, showCreateGenderModal,
        showCreateSalutationModal, showCreateSourceModal, showCreateTerritoryModal,
        showCreateCountryModal, showCreateCurrencyModal, showIndustryModal,
        isConvertModalOpen, showShareModal, showAddToDoModal, showCreateCustomerModal]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (attachmentsDropdownRef.current && !attachmentsDropdownRef.current.contains(event.target)) {
                setShowAttachmentsDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);



    const fetchLead = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('access_token');

            let url = `${API_BASE_URL}/leads/${id}`;
            if (companySchema) {
                url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
            }

            const res = await fetch(url, {
                headers: { 'Authorization': token ? `Bearer ${token}` : {} }
            });
            if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
            const raw = await res.json();
            setLead(raw);

            // Improved phone number parsing using country code
            const parsePhone = (phoneStr, knownCode) => {
                if (!phoneStr || typeof phoneStr !== 'string') return { code: "", number: "" };
                phoneStr = phoneStr.replace(/(\+\d{1,4})+/, (match) => {
                    const matches = match.match(/\+(\d{1,4})/g);
                    return matches ? matches[0] : match;
                });

                if (phoneStr.includes(" ")) {
                    const parts = phoneStr.split(" ");
                    return { code: parts[0], number: parts.slice(1).join("").replace(/[^\d\s]/g, '') };
                }
                if (knownCode && phoneStr.startsWith(knownCode)) {
                    return { code: knownCode, number: phoneStr.substring(knownCode.length).replace(/[^\d\s]/g, '') };
                }
                if (phoneStr.startsWith('+')) {
                    const match = phoneStr.match(/^\+(\d{1,4})/);
                    if (match) {
                        return { code: match[0], number: phoneStr.substring(match[0].length).replace(/[^\d\s]/g, '') };
                    }
                }
                return { code: "", number: phoneStr.replace(/[^\d\s]/g, '') };
            };

            const mobParsed = parsePhone(raw.mobile_no, raw.country_code);
            const waParsed = parsePhone(raw.whatsapp, raw.country_code);
            const pcParsed = parsePhone(raw.custom_fields?.primary_contact_number, raw.country_code);

            setForm({
                image: raw.image || "",
                series: raw.series || "",
                salutation: raw.salutation || "",
                firstName: raw.first_name || "",
                middleName: raw.middle_name || "",
                lastName: raw.last_name || "",
                gender: raw.gender || "",
                status: raw.status || "Lead",
                nextFollowUp: (raw.custom_fields && raw.custom_fields.next_follow_up) || raw.next_follow_up || "",
                jobTitle: raw.job_title || "",
                leadOwner: raw.lead_owner || "",
                assigned_to: raw.assigned_to || "",
                leadCategory: raw.lead_category || "",
                leadType: raw.lead_type || "",
                requestType: raw.request_type || "",
                source: raw.source || "",
                email: raw.email || "",
                phone: raw.phone || "",
                website: raw.website || "",
                whatsappCode: waParsed.code || "",
                whatsapp: waParsed.number,
                phoneExt: raw.phone_ext || "",
                organizationName: raw.organization_name || raw.company || "",
                company: raw.company || "",
                annualRevenue: raw.annual_revenue || "",
                territory: raw.territory || "",
                noOfEmployees: raw.employee_count || raw.no_of_employees || "1-10",
                industry: raw.industry || "",
                fax: raw.fax || "",
                marketSegment: raw.market_segment || "",
                currency: raw.currency || "",
                city: raw.city || "",
                stateProvince: raw.state_province || "",
                country: raw.country || "India",
                qualificationStatus: raw.qualification_status || "Unqualified",
                qualifiedBy: raw.qualified_by || "",
                qualifiedOn: raw.qualified_on || "",
                campaignName: raw.campaign_name || "",
                printLanguage: raw.print_language || "English",
                disabled: raw.disabled || false,
                unsubscribed: raw.unsubscribed || false,
                blogSubscriber: raw.blog_subscriber || false,
                custom_fields: raw.custom_fields || {},
                estimatedValue: (raw.custom_fields && raw.custom_fields.estimated_value) || raw.estimated_value || "",
                date: (raw.custom_fields && raw.custom_fields.date) || raw.date || "",
                mobileNo: mobParsed.number,
                countryCode: raw.country_code || mobParsed.code || "",
                primaryContactNumber: pcParsed.number,
                primaryContactCode: pcParsed.code || "",
                addressLine1: raw.address_line_1 || "",
                addressLine2: raw.address_line_2 || "",
                landmark: raw.landmark || "",
                postalCode: raw.postal_code || "",
                addressType: raw.address_type || "Office",
                countryDateFormat: "dd-mm-yyyy",
                disposition: raw.disposition || "",
            });
            setIsDirty(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomFields = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/custom-fields/Lead`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setCustomFields(await res.json());
        } catch (e) { console.error("Error fetching custom fields", e); }
    };

    const fetchPropertySetters = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/property-setters/Lead`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) setPropertySetters(await res.json());
        } catch (e) {
            console.error(e);
        }
    };

    const fetchActivities = async () => {
        if (id === 'new') return;
        setActivitiesLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/activities/Lead/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setActivities(data);
            }
        } catch (e) {
            console.error("Error fetching activities", e);
        } finally {
            setActivitiesLoading(false);
        }
    };

    const handleCustomChange = (fieldname, value) => {
        setForm(prev => ({
            ...prev,
            custom_fields: { ...prev.custom_fields, [fieldname]: value }
        }));
        setIsDirty(true);
    };

    const formatIndianNumber = (value) => {
        if (!value) return '';
        const numericValue = value.toString().replace(/[^0-9]/g, '');
        if (!numericValue) return '';
        return new Intl.NumberFormat('en-IN').format(numericValue);
    };

    const getStateFieldLabel = (country) => {
        return country === "United Arab Emirates" ? "Emirate" : "State/Province";
    };

    const handleChange = (field, value) => {
        setForm(prev => {
            let updated = { ...prev, [field]: value };

            // Clean mobile number if it's being updated
            if (field === "mobileNo" && value) {
                const valStr = value.toString().trim();
                if (valStr.startsWith('+')) {
                    if (valStr.includes(" ")) {
                        const parts = valStr.split(" ");
                        updated.countryCode = parts[0];
                        updated.mobileNo = parts.slice(1).join(" ").replace(/[^\d\s]/g, "");
                    } else {
                        if (valStr.startsWith('')) {
                            updated.countryCode = '';
                            updated.mobileNo = valStr.substring(3).replace(/[^\d\s]/g, "");
                        } else {
                            const match = valStr.match(/^\+(\d{1,4})(.*)$/);
                            if (match) {
                                updated.countryCode = '+' + match[1];
                                updated.mobileNo = match[2].replace(/[^\d\s]/g, "");
                            } else {
                                updated.mobileNo = valStr.replace(/[^\d\s]/g, "");
                            }
                        }
                    }
                } else {
                    updated.mobileNo = valStr.replace(/[^\d\s]/g, "");
                }
            }

            if (field === "gender" && value) {
                const valLower = value.toLowerCase();
                if (valLower === "female") {
                    updated.salutation = "Miss";
                } else if (valLower === "male") {
                    updated.salutation = "Mr.";
                }
            }
            if (field === "status") {
                const stages = ["Lead", "Open", "Replied", "Opportunity", "Quotation", "Lost Quotation", "Interested", "Converted", "Do Not Contact"];
                let visited = updated.custom_fields?.visited_stages;
                if (!visited) {
                    // If no history, assume they reached prev.status legally
                    const prevIdx = stages.findIndex(s => s.toLowerCase() === (prev.status || "").toLowerCase());
                    visited = prevIdx >= 0 ? stages.slice(0, prevIdx + 1) : ["Lead"];
                }
                if (!visited.includes(value)) {
                    visited = [...visited, value];
                }
                updated.custom_fields = { ...(updated.custom_fields || {}), visited_stages: visited };
            }

            return updated;
        });
        setIsDirty(true);
    };


    const handleSave = async () => {
        setSaving(true);
        let changedFields = [];
        if (lead) {
            if ((form.firstName || "") !== (lead.first_name || "") || (form.lastName || "") !== (lead.last_name || "")) changedFields.push('name');
            if ((form.jobTitle || "") !== (lead.job_title || "")) changedFields.push('job title');
            const formStatus = form.status || "Lead";
            const leadStatus = lead.status || "Lead";
            if (formStatus.toLowerCase() !== leadStatus.toLowerCase()) changedFields.push('status');

            if ((form.email || "") !== (lead.email || "")) changedFields.push('email');

            const formMobileStr = form.mobileNo ? (form.countryCode || "") + " " + form.mobileNo : "";
            const formMobileDigits = formMobileStr.replace(/\D/g, '');
            const leadMobileDigits = (lead.mobile_no || "").replace(/\D/g, '');

            if ((form.phone || "") !== (lead.phone || "") || formMobileDigits !== leadMobileDigits) changedFields.push('phone');
            if ((form.organizationName || "") !== (lead.organization_name || "")) changedFields.push('organization');
            if ((form.leadOwner || "") !== (lead.lead_owner || "")) changedFields.push('lead owner');
        }

        try {
            const leadData = {
                series: form.series,
                salutation: form.salutation,
                first_name: form.firstName,
                middle_name: form.middleName || null,
                last_name: form.lastName || null,
                gender: form.gender,
                status: form.status,
                job_title: form.jobTitle,
                lead_owner: form.leadOwner,
                assigned_to: form.assigned_to || null,
                lead_category: form.leadCategory || null,
                request_type: form.requestType,
                source: form.source,
                email: form.email || null,
                phone: form.phone || null,
                website: form.website || null,
                whatsapp: form.whatsapp ? (form.whatsappCode || "") + " " + form.whatsapp : null,
                whatsapp_code: form.whatsappCode || "",
                phone_ext: form.phoneExt || null,
                currency: form.currency || null,
                organization_name: form.organizationName,
                company: form.company || null,
                annual_revenue: form.annualRevenue || null,
                territory: form.territory || null,
                employee_count: form.noOfEmployees,
                industry: form.industry || null,
                fax: form.fax || null,
                market_segment: form.marketSegment || null,
                city: form.city || null,
                state_province: form.stateProvince || null,
                country: form.country,
                qualification_status: form.qualificationStatus,
                qualified_by: form.qualifiedBy || null,
                qualified_on: form.qualifiedOn || null,
                campaign_name: form.campaignName || null,
                print_language: form.printLanguage,
                disabled: form.disabled,
                unsubscribed: form.unsubscribed,
                blog_subscriber: form.blogSubscriber,
                image: form.image || null,
                custom_fields: {
                    ...form.custom_fields,
                    estimated_value: form.estimatedValue ? parseFloat(form.estimatedValue) : null,
                    next_follow_up: form.nextFollowUp || null,
                    date: form.date || null,
                    primary_contact_number: form.primaryContactNumber
                        ? (form.primaryContactCode || "") + " " + form.primaryContactNumber
                        : null,
                },
                primary_contact_number: form.primaryContactNumber
                    ? (form.primaryContactCode || "") + " " + form.primaryContactNumber
                    : null,
                primary_contact_code: form.primaryContactCode || "",

                // FIX: Just use form.mobileNo directly since it's already clean
                mobile_no: form.mobileNo
                    ? (form.countryCode || "") + " " + form.mobileNo
                    : null,
                country_code: form.countryCode || null,

                address_line_1: form.addressLine1 || null,
                address_line_2: form.addressLine2 || null,
                landmark: form.landmark || null,
                postal_code: form.postalCode || null,
                address_type: form.addressType || "Office",
                disposition: form.disposition || null,
            };

            const token = localStorage.getItem('access_token');

            let url = `${API_BASE_URL}/leads/${id}`;
            if (companySchema) {
                url = `${API_BASE_URL}/admin/master/leads/${id}?company_schema=${companySchema}`;
            }

            const res = await fetch(url, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': token ? `Bearer ${token}` : {}
                },
                body: JSON.stringify(leadData),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Failed to save");
            }

            // Fetch updated lead data
            await fetchLead();
            fetchTags();
            setIsDirty(false);

            // Add local synthetic activity to display immediately
            const updateDetails = changedFields.length > 0 ? changedFields.join(', ') : 'details';
            const updateActivity = {
                action: 'UPDATE',
                created_at: new Date().toISOString(),
                user_email: currentUserEmail || localStorage.getItem('user_email') || 'You',
                details: updateDetails
            };
            setActivities(prev => [updateActivity, ...prev]);


            // Switch back to view mode after successful save
            setViewMode('view');

        } catch (err) {
            alert("Save failed: " + err.message);
        } finally {
            setSaving(false);
        }
    };

    const SIDEBAR_FIELD_CONFIG = {
        leadOwner: { options: users.map(u => u.email) },
        status: { options: STATUS_OPTIONS },
        leadCategory: { options: LEAD_CATEGORY_OPTIONS },
        source: { options: sourceOptions },
        salutation: { options: salutationOptions },
        gender: { options: genderOptions },
        stateProvince: { options: stateOptions },
        country: { options: countryOptions },
        addressType: { options: ["Office", "Home", "Business", "Other"] },
        noOfEmployees: { options: EMPLOYEE_COUNT_OPTIONS },
        industry: { options: industryOptions },
        marketSegment: { options: ["Lower Income", "Middle Income", "Upper Income"] },
        currency: { options: TOP_CURRENCIES },
        qualificationStatus: { options: QUALIFICATION_OPTIONS },
        qualifiedOn: { type: "date" },
        requestType: { options: REQUEST_TYPE_OPTIONS.filter(Boolean) },
        campaignName: { options: campaignOptions },
        territory: { options: territoryOptions },
        annualRevenue: { transform: formatIndianNumber },
        disabled: { boolField: true },
        unsubscribed: { boolField: true },
        blogSubscriber: { boolField: true },
    };

    const fetchSidebarLayout = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/custom-fields/Lead_sidebar_layout`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const layoutRecord = data.find(f => f.fieldname === "lead_sidebar_layout");
                if (layoutRecord && layoutRecord.options) {
                    try {
                        const parsed = JSON.parse(layoutRecord.options);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            setSidebarCustomLayout(parsed);
                            return;
                        }
                    } catch (e) { console.error("Failed to parse sidebar layout JSON", e); }
                }
            }
            setSidebarCustomLayout(null);
        } catch (e) { console.error("Failed to fetch sidebar layout", e); }
    };

    const saveSidebarLayout = async (layoutToSave) => {
        try {
            const token = localStorage.getItem('access_token');
            const checkRes = await fetch(`${API_BASE_URL}/custom-fields/Lead_sidebar_layout`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            let existingRecord = null;
            if (checkRes.ok) {
                const data = await checkRes.json();
                existingRecord = data.find(f => f.fieldname === "lead_sidebar_layout");
            }

            const payload = {
                doctype: "Lead_sidebar_layout",
                section: "Layout",
                label: "Lead Sidebar Layout",
                fieldname: "lead_sidebar_layout",
                fieldtype: "Text",
                options: JSON.stringify(layoutToSave)
            };

            let res;
            if (existingRecord && existingRecord.id) {
                res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                    body: JSON.stringify(payload)
                });
            } else {
                res = await fetch(`${API_BASE_URL}/custom-fields`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                    body: JSON.stringify(payload)
                });
            }

            if (res.ok) {
                setSidebarCustomLayout(layoutToSave);
                return true;
            }
            console.error("Failed to persist sidebar layout");
            return false;
        } catch (e) {
            console.error("Error saving sidebar layout", e);
            return false;
        }
    };



    const handleConvertToOpportunity = () => {
        window.history.pushState({ modal: 'opportunity' }, '');
        // Save current lead data to session storage for restoration
        sessionStorage.setItem('leadModalFormData', JSON.stringify(form));
        sessionStorage.setItem('leadModalOpen', 'true');
        sessionStorage.setItem('navigatingFromModal', 'true');

        const partyName = form?.organizationName || fullName || form?.firstName;

        // Prepare the data for the opportunity modal
        const opportunityData = {
            title: "",
            party: partyName,  // This should be the lead's name
            leadName: partyName,
            party_id: id,  // Store the lead ID
            company: form?.organizationName || form?.company,  // This will use organizationName
            source: form?.source,
            leadSource: form?.source,
            opportunityOwner: form?.leadOwner,
            assignedTo: "",
            assigned_to: "",
            tags: "",
            lead_id: id,
            industry: form?.industry,
            marketSegment: form?.marketSegment,  // Make sure this is correctly mapped
            territory: form?.territory,
            country: form?.country,
            stateProvince: form?.stateProvince,
            city: form?.city,
            website: form?.website,
            annualRevenue: form?.annualRevenue,
            noOfEmployees: form?.noOfEmployees,
            currency: form?.currency, // Pass the Lead's currency
            jobTitle: form?.jobTitle, // Pass the Lead's Job Title
            opportunity_from: "Lead",
            status: "Open",
            probability: 50,
            email: form?.email,
            contactEmail: form?.email,
            contactPhone: form?.mobileNo,
            contactPhoneCode: form?.countryCode,
            primaryContactNumber: form?.primaryContactNumber,
            primaryContactCode: form?.primaryContactCode,
            whatsapp: form?.whatsapp,
            whatsappCode: form?.whatsappCode,
            alternativeNumber: form?.phone,
            phoneExt: form?.phoneExt,
            contactPerson: fullName || form?.firstName || "",
            // Add these for better mapping
            market_segment: form?.marketSegment,  // Alternative field name
            organization_name: form?.organizationName,  // For company fallback
            // Address fields from Lead
            addressLine1: form?.addressLine1,
            addressLine2: form?.addressLine2,
            addressType: form?.addressType || "Office",
            city: form?.city,
            stateProvince: form?.stateProvince,
            country: form?.country,
            postalCode: form?.postalCode,
        };

        console.log("Converting lead with data:", opportunityData);

        // Clear any stale opportunity form data from previous drafts
        // to ensure the new opportunity starts fresh with this Lead's data.
        sessionStorage.removeItem('oppFormData');
        sessionStorage.removeItem('oppItemsData');
        sessionStorage.removeItem('oppAddressesData');
        navigate('/opportunities/new', { state: { initialData: opportunityData } });
    };

    useEffect(() => {
        if (activeTab === 'Activities') {
            fetchActivities();
        }
    }, [activeTab]);

    const toggleSection = (key) => {
        setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const createdTime = lead?.created_at ? timeAgo(lead.created_at) : '';
    const updatedTime = lead?.updated_at ? timeAgo(lead.updated_at) : '';
    const userEmail = currentUserEmail || localStorage.getItem("user_email") || "Loading...";

    const fullName = form ? [form.salutation, form.firstName, form.middleName, form.lastName].filter(Boolean).join(' ') : '';
    const initials = form ? ((form.firstName?.[0] || '') + (form.lastName?.[0] || '')).toUpperCase() : '?';


    const fetchCustomLayout = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const layoutRecord = data.find(f => f.fieldname === "lead_form_layout");
                if (layoutRecord && layoutRecord.options) {
                    try {
                        const parsed = JSON.parse(layoutRecord.options);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            // Ensure Date, Next Follow-Up, and Estimated Value are present in custom layouts
                            const mainInfoSection = parsed.find(s => s.key === 'main_info');
                            if (mainInfoSection) {
                                const requestTypeIndex = mainInfoSection.fields.findIndex(f => f.fieldname === 'requestType');
                                let currIndex = requestTypeIndex !== -1 ? requestTypeIndex + 1 : mainInfoSection.fields.length;

                                if (!mainInfoSection.fields.some(f => f.fieldname === 'date')) {
                                    mainInfoSection.fields.splice(currIndex++, 0, { fieldname: 'date', label: 'Date', fieldtype: 'Date' });
                                }
                                if (!mainInfoSection.fields.some(f => f.fieldname === 'nextFollowUp')) {
                                    mainInfoSection.fields.splice(currIndex++, 0, { fieldname: 'nextFollowUp', label: 'Next Follow-Up', fieldtype: 'Date' });
                                }
                                if (!mainInfoSection.fields.some(f => f.fieldname === 'estimatedValue')) {
                                    mainInfoSection.fields.splice(currIndex++, 0, { fieldname: 'estimatedValue', label: 'Estimated Value', fieldtype: 'Currency' });
                                }
                            }
                            setCustomLayout(parsed);
                            return;
                        }
                    } catch (e) {
                        console.error("Failed to parse saved layout options JSON", e);
                    }
                }
            }
            setCustomLayout(null);
        } catch (e) {
            console.error("Failed to fetch custom layout", e);
        }
    };

    const saveCustomLayout = async (layoutToSave) => {
        try {
            const token = localStorage.getItem('access_token');
            const checkRes = await fetch(`${API_BASE_URL}/custom-fields/Lead_form_layout`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            let existingRecord = null;
            if (checkRes.ok) {
                const data = await checkRes.json();
                existingRecord = data.find(f => f.fieldname === "lead_form_layout");
            }

            const payload = {
                doctype: "Lead_form_layout",
                section: "Layout",
                label: "Lead Form Layout",
                fieldname: "lead_form_layout",
                fieldtype: "Text",
                options: JSON.stringify(layoutToSave)
            };

            let res;
            if (existingRecord && existingRecord.id) {
                res = await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });
            } else {
                res = await fetch(`${API_BASE_URL}/custom-fields`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });
            }

            if (res.ok) {
                setCustomLayout(layoutToSave);
            } else {
                console.error("Failed to persist custom layout to database");
            }
        } catch (e) {
            console.error("Error saving custom layout", e);
        }
    };

    const getActiveLayout = () => {
        return mergeMetadata(INITIAL_LAYOUT, customFields, propertySetters);
    };



    const handleDragStart = (e, sectionIdx, fieldIdx) => {
        setDraggedField({ sectionIdx, fieldIdx });
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", "");
        }
    };

    const handleDragOver = (e, sectionIdx, fieldIdx) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDropOnSection = async (e, targetSectionIdx) => {
        e.preventDefault();
        e.stopPropagation();
        if (!draggedField) return;

        const sourceSecIdx = draggedField.sectionIdx;
        const sourceFldIdx = draggedField.fieldIdx;

        const layout = JSON.parse(JSON.stringify(getActiveLayout()));

        if (sourceSecIdx === targetSectionIdx) {
            // Reordering to the end of the same section
            const fields = [...layout[sourceSecIdx].fields];
            const [movedField] = fields.splice(sourceFldIdx, 1);
            fields.push(movedField);
            layout[sourceSecIdx].fields = fields;
        } else {
            // Moving to the end of another section
            const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
            layout[targetSectionIdx].fields.push(movedField);
        }

        setDraggedField(null);
        await saveCustomLayout(layout);
    };

    const handleDrop = async (e, targetSectionIdx, targetFieldIdx) => {
        e.preventDefault();
        e.stopPropagation();
        if (!draggedField) return;

        const sourceSecIdx = draggedField.sectionIdx;
        const sourceFldIdx = draggedField.fieldIdx;

        const layout = JSON.parse(JSON.stringify(getActiveLayout()));

        if (sourceSecIdx === targetSectionIdx) {
            // Reordering within the same section
            const fields = [...layout[sourceSecIdx].fields];
            const [movedField] = fields.splice(sourceFldIdx, 1);
            fields.splice(targetFieldIdx, 0, movedField);
            layout[sourceSecIdx].fields = fields;
        } else {
            // Moving from one section to another
            const [movedField] = layout[sourceSecIdx].fields.splice(sourceFldIdx, 1);
            layout[targetSectionIdx].fields.splice(targetFieldIdx, 0, movedField);
        }

        setDraggedField(null);
        await saveCustomLayout(layout);
    };

    const startEditingLabel = (sectionIdx, fieldIdx, currentLabel) => {
        setEditingLabelField({ sectionIdx, fieldIdx });
        setTempLabelValue(currentLabel);
    };

    const saveLabelEdit = async () => {
        if (!editingLabelField || !tempLabelValue.trim()) {
            setEditingLabelField(null);
            return;
        }

        const { sectionIdx, fieldIdx } = editingLabelField;
        const layout = JSON.parse(JSON.stringify(getActiveLayout()));
        layout[sectionIdx].fields[fieldIdx].label = tempLabelValue.trim();

        setEditingLabelField(null);
        await saveCustomLayout(layout);
    };

    const renderCustomField = (cf) => {
        const value = form.custom_fields?.[cf.fieldname] || "";
        const setValue = (v) => handleCustomChange(cf.fieldname, v);

        if (cf.fieldtype === "Select") {
            return (
                <div className="form-group" key={cf.fieldname}>
                    <div className="field-label">{cf.label}</div>
                    <select className="field-select" value={value} onChange={e => setValue(e.target.value)}>
                        <option value="">Select...</option>
                        {(cf.options || "").split("\n").filter(Boolean).map(opt => (
                            <option key={opt.trim()}>{opt.trim()}</option>
                        ))}
                    </select>
                </div>
            );
        }
        if (cf.fieldtype === "Check") {
            return (
                <div className="form-group" key={cf.fieldname} style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
                    <label className="field-checkbox-row" style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: "pointer" }}>
                        <input type="checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} style={{ width: 16, height: 16, accentColor: "#099268" }} />
                        {cf.label}
                    </label>
                </div>
            );
        }
        if (cf.fieldtype === "Date") {
            return (
                <div className="clp-form-group" key={cf.fieldname}>
                    <label className="clp-label">{cf.label}</label>
                    <input type="date" className="clp-input" value={value} onChange={e => setValue(e.target.value)} />
                </div>
            );
        }
        if (cf.fieldtype === "Text") {
            return (
                <div className="clp-form-group" key={cf.fieldname}>
                    <label className="clp-label">{cf.label}</label>
                    <textarea className="clp-input" value={value} onChange={e => setValue(e.target.value)} rows={3}
                        style={{ resize: "vertical" }} />
                </div>
            );
        }
        return (
            <div className="clp-form-group" key={cf.fieldname}>
                <label className="clp-label">{cf.label}</label>
                <input
                    className="clp-input"
                    type={cf.fieldtype === "Int" || cf.fieldtype === "Float" ? "number" : "text"}
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    placeholder={cf.label}
                />
            </div>
        );
    };

    const renderDefaultField = (fieldname, label, required = false) => {
        switch (fieldname) {
            case 'salutation':
                return (
                    <div className="clp-form-group clp-field-compact" key="salutation">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={salutationOptions}
                            value={form.salutation}
                            onChange={(val) => handleChange('salutation', val)}
                            placeholder="Select salutation..."
                            entityName="Salutation"
                            onCreateNew={() => {
                                window.history.pushState({ modal: 'salutation' }, '');
                                setShowCreateSalutationModal(true);
                            }}
                            onAdvancedSearch={() => setActiveAdvSearch("salutation")}
                            onNavigateToDetail={handleNavigateToSalutation}
                            canNavigate={true}
                            loading={salutationsLoading}
                        />
                    </div>
                );
            case 'firstName':
                return (
                    <div className="clp-form-group clp-field-compact" key="firstName">
                        <label className="clp-label">
                            <span>{label} <span className="clp-required-star">*</span></span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.firstName || ""}
                            onChange={e => handleChange('firstName', e.target.value)}
                            placeholder="First name"
                        />
                    </div>
                );
            case 'middleName':
                return (
                    <div className="clp-form-group clp-field-compact" key="middleName">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.middleName || ""}
                            onChange={e => handleChange('middleName', e.target.value)}
                            placeholder="Middle name"
                        />
                    </div>
                );
            case 'lastName':
                return (
                    <div className="clp-form-group clp-field-compact" key="lastName">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.lastName || ""}
                            onChange={e => handleChange('lastName', e.target.value)}
                            placeholder="Last name"
                        />
                    </div>
                );
            case 'leadOwner':
                return (
                    <div className="clp-form-group clp-field-full" key="leadOwner">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={users.map(u => u.email)}
                            value={form.leadOwner}
                            onChange={(val) => handleChange('leadOwner', val)}
                            placeholder="Select lead owner..."
                            entityName="User"
                            onCreateNew={() => {
                                setShowCreateUserModal(true);
                                window.history.pushState({ modal: 'user' }, '');
                            }}
                            onAdvancedSearch={() => setActiveAdvSearch("leadOwner")}
                            onNavigateToDetail={handleNavigateToUser}
                            canNavigate={true}
                            loading={usersLoading}
                        />
                    </div>
                );
            case 'leadCategory':
                return (
                    <div className="clp-form-group clp-field-compact" key="leadCategory">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <select
                            className="clp-select"
                            value={form.leadCategory || ""}
                            onChange={e => handleChange('leadCategory', e.target.value)}
                        >
                            <option value="">Select Category</option>
                            {LEAD_CATEGORY_OPTIONS.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>
                );
            case 'jobTitle':
                return (
                    <div className="clp-form-group clp-field-compact" key="jobTitle">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.jobTitle || ""}
                            onChange={e => handleChange('jobTitle', e.target.value)}
                            placeholder="e.g. Sales Director, CEO"
                        />
                    </div>
                );
            case 'status':
                return (
                    <div className="clp-form-group clp-field-compact" key="status">
                        <label className="clp-label">
                            <span>{label} <span className="clp-required-star">*</span></span>
                        </label>
                        <select
                            className="clp-select"
                            value={form.status}
                            onChange={e => handleChange('status', e.target.value)}
                        >
                            {STATUS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                );
            case 'gender':
                return (
                    <div className="clp-form-group clp-field-compact" key="gender">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={genderOptions}
                            value={form.gender}
                            onChange={(val) => handleChange('gender', val)}
                            placeholder="Select gender..."
                            entityName="Gender"
                            onCreateNew={() => {
                                window.history.pushState({ modal: 'gender' }, '');
                                setShowCreateGenderModal(true);
                            }}
                            onAdvancedSearch={() => setActiveAdvSearch("gender")}
                            onNavigateToDetail={handleNavigateToGender}
                            canNavigate={true}
                            loading={gendersLoading}
                        />
                    </div>
                );
            case 'source':
                return (
                    <div className="clp-form-group clp-field-compact" key="source">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={sourceOptions}
                            value={form.source}
                            onChange={(val) => handleChange('source', val)}
                            placeholder="Select source..."
                            entityName="Source"
                            onCreateNew={() => {
                                window.history.pushState({ modal: 'source' }, '');
                                setShowCreateSourceModal(true);
                            }}
                            onAdvancedSearch={() => setActiveAdvSearch("source")}
                            onNavigateToDetail={handleNavigateToSource}
                            canNavigate={true}
                            loading={sourcesLoading}
                        />
                    </div>
                );
            case 'requestType':
                return (
                    <div className="clp-form-group clp-field-compact" key="requestType">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <select
                            className="clp-select"
                            value={form.requestType}
                            onChange={e => handleChange('requestType', e.target.value)}
                        >
                            <option value="">Select Request Type</option>
                            {REQUEST_TYPE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                );
            case 'date':
                return (
                    <div className="clp-form-group clp-field-compact" key="date">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="date"
                            className="clp-input"
                            value={form.date || ""}
                            onChange={e => handleChange('date', e.target.value)}
                        />
                    </div>
                );
            case 'nextFollowUp':
                return (
                    <div className="clp-form-group clp-field-compact" key="nextFollowUp">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="date"
                            className="clp-input"
                            value={form.nextFollowUp || ""}
                            onChange={e => handleChange('nextFollowUp', e.target.value)}
                        />
                    </div>
                );
            case 'estimatedValue':
                return (
                    <div className="clp-form-group clp-field-compact" key="estimatedValue">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <div className="clp-currency-input-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <span style={{ position: 'absolute', left: '12px', color: 'var(--lp-text-muted)', fontSize: '13px', fontWeight: 600 }}>$</span>
                            <input
                                type="number"
                                className="clp-input"
                                style={{ paddingLeft: '28px' }}
                                value={form.estimatedValue || ""}
                                onChange={e => handleChange('estimatedValue', e.target.value)}
                                placeholder="0"
                            />
                        </div>
                    </div>
                );
            case 'email':
                return (
                    <div className="clp-form-group clp-field-full" key="email">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="email"
                            className="clp-input"
                            value={form.email || ""}
                            onChange={e => handleChange('email', e.target.value)}
                            placeholder="name@company.com"
                        />
                    </div>
                );
            case 'mobileNo':
                return (
                    <div className="clp-form-group clp-field-full" key="mobileNo">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <div style={{ display: "flex", width: "100%", alignItems: "center" }}>
                            <SearchableCountryCodeDropdown
                                options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
                                value={form.countryCode || ""}
                                onChange={(val) => handleChange("countryCode", val)}
                            />
                            <input
                                className="clp-input"
                                type="tel"
                                value={form.mobileNo || ""}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "");
                                    if (val.length <= 15) {
                                        handleChange("mobileNo", val);
                                    }
                                }}
                                placeholder="98765 43210"
                                style={{
                                    flex: 1,
                                    borderRadius: "0 8px 8px 0"
                                }}
                            />
                        </div>
                    </div>
                );
            case 'primaryContactNumber':
                return (
                    <div className="clp-form-group clp-field-full" key="primaryContactNumber">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <div style={{ display: "flex", width: "100%", alignItems: "center" }}>
                            <SearchableCountryCodeDropdown
                                options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
                                value={form.primaryContactCode || ""}
                                onChange={(val) => handleChange("primaryContactCode", val)}
                            />
                            <input
                                className="clp-input"
                                type="tel"
                                value={form.primaryContactNumber || ""}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "");
                                    if (val.length <= 15) {
                                        handleChange("primaryContactNumber", val);
                                    }
                                }}
                                placeholder="Alternative phone"
                                style={{
                                    flex: 1,
                                    borderRadius: "0 8px 8px 0"
                                }}
                            />
                        </div>
                    </div>
                );
            case 'phone':
                return (
                    <div className="clp-form-group clp-field-full" key="phone">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.phone || ""}
                            onChange={(e) => {
                                console.log("Phone input changed:", e.target.value);
                                handleChange('phone', e.target.value);
                            }}
                            placeholder="Landline number"
                            onFocus={() => console.log("Phone field focused")}
                        />
                    </div>
                );
            case 'website':
                return (
                    <div className="clp-form-group clp-field-compact" key="website">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.website || ""}
                            onChange={e => handleChange('website', e.target.value)}
                            placeholder="https://example.com"
                        />
                    </div>
                );
            case 'whatsapp':
                return (
                    <div className="clp-form-group clp-field-full" key="whatsapp">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <div style={{ display: "flex", width: "100%", alignItems: "center" }}>
                            <SearchableCountryCodeDropdown
                                options={countriesRawData && countriesRawData.length > 0 ? [...new Set(countriesRawData.map(c => c.phone_code).filter(Boolean))] : []}
                                value={form.whatsappCode || ""}
                                onChange={(val) => handleChange("whatsappCode", val)}
                            />
                            <input
                                className="clp-input"
                                type="tel"
                                value={form.whatsapp || ""}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "");
                                    handleChange("whatsapp", val);
                                }}
                                placeholder="WhatsApp number"
                                style={{
                                    flex: 1,
                                    borderRadius: "0 8px 8px 0"
                                }}
                            />
                        </div>
                    </div>
                );
            case 'phoneExt':
                return (
                    <div className="clp-form-group clp-field-compact" key="phoneExt">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.phoneExt || ""}
                            onChange={e => handleChange('phoneExt', e.target.value)}
                            placeholder="e.g. 104"
                        />
                    </div>
                );
            case 'organizationName':
                return (
                    <div className="clp-form-group clp-field-full" key="organizationName">
                        <label className="clp-label">
                            <span>{label} <span className="clp-required-star">*</span></span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.organizationName || ""}
                            onChange={e => handleChange('organizationName', e.target.value)}
                            placeholder="Company or Organization"
                        />
                    </div>
                );
            case 'annualRevenue':
                return (
                    <div className="clp-form-group clp-field-full" key="annualRevenue">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.annualRevenue || ""}
                            onChange={e => handleChange('annualRevenue', formatIndianNumber(e.target.value))}
                            placeholder="e.g. $1,000,000"
                        />
                    </div>
                );
            case 'territory':
                return (
                    <div className="clp-form-group clp-field-full" key="territory">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={territoryOptions}
                            value={form.territory}
                            onChange={(val) => handleChange('territory', val)}
                            placeholder="Select territory..."
                            entityName="Territory"
                            onCreateNew={() => {
                                window.history.pushState({ modal: 'territory' }, '');
                                setShowCreateTerritoryModal(true);
                            }}
                            onAdvancedSearch={() => setActiveAdvSearch("territory")}
                            onNavigateToDetail={handleNavigateToTerritory}
                            canNavigate={true}
                            loading={territoriesLoading}
                        />
                    </div>
                );
            case 'noOfEmployees':
                return (
                    <div className="clp-form-group clp-field-full" key="noOfEmployees">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <select
                            className="clp-select"
                            value={form.noOfEmployees}
                            onChange={e => handleChange('noOfEmployees', e.target.value)}
                        >
                            {EMPLOYEE_COUNT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                );
            case 'industry':
                return (
                    <div className="clp-form-group clp-field-full" key="industry">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={industryOptions}
                            value={form.industry}
                            onChange={(val) => handleChange('industry', val)}
                            placeholder="Select industry..."
                            entityName="Industry"
                            loading={industriesLoading}
                            onCreateNew={() => {
                                window.history.pushState({ modal: 'industry' }, '');
                                setShowIndustryModal(true);
                            }}
                            onAdvancedSearch={() => setActiveAdvSearch("industry")}
                            onNavigateToDetail={handleNavigateToIndustry}
                            canNavigate={true}
                        />
                    </div>
                );
            case "currency":
                return (
                    <div className="clp-form-group clp-field-full" key="currency">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={currencyOptions}
                            value={form.currency}
                            onChange={(val) => handleChange("currency", val)}
                            placeholder="Select currency..."
                            entityName="Currency"
                            onAdvancedSearch={() => setActiveAdvSearch("currency")}
                            canNavigate={!!form.currency && !!currencyIdMap[form.currency]}
                            onNavigateToDetail={() => {
                                const cid = currencyIdMap[form.currency];
                                if (cid) {
                                    session_storage_logic();
                                    navigate(`/currencies/${cid}`);
                                }
                            }}
                            loading={currenciesLoading}
                        />
                    </div>
                );
            case 'fax':
                return (
                    <div className="clp-form-group clp-field-compact" key="fax">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.fax || ""}
                            onChange={e => handleChange('fax', e.target.value)}
                            placeholder="Fax number"
                        />
                    </div>
                );
            case 'marketSegment':
                return (
                    <div className="clp-form-group clp-field-full" key="marketSegment">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={marketSegmentOptions}
                            value={form.marketSegment}
                            onChange={(val) => handleChange('marketSegment', val)}
                            placeholder="Select market segment..."
                            entityName="Market Segment"
                            loading={marketSegmentsLoading}
                            onCreateNew={() => {
                                window.history.pushState({ modal: 'marketSegment' }, '');
                                setShowCreateMarketSegmentModal(true);
                            }}
                            onAdvancedSearch={() => setActiveAdvSearch("marketSegment")}
                            canNavigate={!!form.marketSegment && !!marketSegmentIdMap[form.marketSegment]}
                            onNavigateToDetail={() => {
                                const msId = marketSegmentIdMap[form.marketSegment];
                                if (msId) {
                                    session_storage_logic();
                                    navigate(`/market-segments/${msId}`);
                                }
                            }}
                        />
                    </div>
                );
            case 'addressLine1':
                return (
                    <div className="clp-form-group col-span-2 clp-field-full" key="addressLine1">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.addressLine1 || ""}
                            onChange={e => handleChange('addressLine1', e.target.value)}
                            placeholder="House Name/Building, Street address"
                        />
                    </div>
                );
            case 'addressLine2':
                return (
                    <div className="clp-form-group col-span-2 clp-field-full" key="addressLine2">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.addressLine2 || ""}
                            onChange={e => handleChange('addressLine2', e.target.value)}
                            placeholder="Apartment, unit, floor, area"
                        />
                    </div>
                );
            case 'landmark':
                return (
                    <div className="clp-form-group clp-field-compact" key="landmark">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.landmark || ""}
                            onChange={e => handleChange('landmark', e.target.value)}
                            placeholder="Nearby landmark"
                        />
                    </div>
                );
            case 'city':
                return (
                    <div className="clp-form-group clp-field-compact" key="city">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.city || ""}
                            onChange={e => handleChange('city', e.target.value)}
                            placeholder="City"
                        />
                    </div>
                );
            case 'stateProvince':
                const stateLabel = getStateFieldLabel(form.country);
                return (
                    <div className="clp-form-group clp-field-compact" key="stateProvince">
                        <label className="clp-label">
                            <span>{stateLabel}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={stateOptions}
                            value={form.stateProvince}
                            onChange={(val) => handleChange('stateProvince', val)}
                            placeholder={form.country ? `Select ${stateLabel.toLowerCase()}...` : "Select country first"}
                            entityName={stateLabel}
                            loading={statesLoading}
                            onCreateNew={() => {
                                if (!form.country) return alert("Select country first");
                                setShowCreateStateModal(true);
                                window.history.pushState({ modal: 'state' }, '');
                            }}
                            onAdvancedSearch={() => alert("Advanced search for state")}
                            canNavigate={true}
                            onNavigateToDetail={handleNavigateToState}
                        />
                    </div>
                );
            case 'postalCode':
                return (
                    <div className="clp-form-group clp-field-compact" key="postalCode">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.postalCode || ""}
                            onChange={e => handleChange('postalCode', e.target.value)}
                            placeholder="ZIP / Postal Code"
                        />
                    </div>
                );
            case 'country':
                return (
                    <div className="clp-form-group clp-field-full" key="country">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <AdvancedSearchableDropdown
                            options={countryOptions}
                            value={form.country}
                            onChange={(val) => {
                                setForm(prev => ({
                                    ...prev,
                                    country: val,
                                    stateProvince: ""
                                }));
                                setIsDirty(true);
                                if (countriesRawData) {
                                    const selected = countriesRawData.find(c => c.country_name === val);
                                    if (selected?.phone_code) handleChange("countryCode", selected.phone_code);
                                    if (selected?.date_format) {
                                        handleChange("countryDateFormat", selected.date_format);
                                    }
                                }
                            }}
                            placeholder="Select country..."
                            entityName="Country"
                            loading={countriesLoading}
                            onAdvancedSearch={() => setActiveAdvSearch("country")}
                            canNavigate={true}
                            onNavigateToDetail={handleNavigateToCountry}
                        />
                    </div>
                );
            case 'addressType':
                return (
                    <div className="clp-form-group clp-field-compact" key="addressType">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <select
                            className="clp-select"
                            value={form.addressType}
                            onChange={e => handleChange('addressType', e.target.value)}
                        >
                            <option value="Office">Office</option>
                            <option value="Home">Home</option>
                            <option value="Business">Business</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                );
            case 'qualificationStatus':
                return (
                    <div className="clp-form-group clp-field-compact" key="qualificationStatus">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <select
                            className="clp-select"
                            value={form.qualificationStatus}
                            onChange={e => handleChange('qualificationStatus', e.target.value)}
                        >
                            {QUALIFICATION_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                );
            case 'qualifiedBy':
                return (
                    <div className="clp-form-group clp-field-compact" key="qualifiedBy">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.qualifiedBy || ""}
                            onChange={e => handleChange('qualifiedBy', e.target.value)}
                            placeholder="Qualified by"
                        />
                    </div>
                );
            case 'qualifiedOn':
                return (
                    <div className="clp-form-group clp-field-compact" key="qualifiedOn">
                        <label className="clp-label">
                            <span>{label}{required && <span className="clp-required-star">*</span>}</span>
                        </label>
                        <input
                            type="date"
                            className="clp-input"
                            value={form.qualifiedOn || ""}
                            onChange={e => handleChange('qualifiedOn', e.target.value)}
                        />
                    </div>
                );
            case 'campaignName':
                return (
                    <div className="clp-form-group clp-field-full" key="campaignName">
                        <label className="clp-label">{label}</label>
                        <AdvancedSearchableDropdown
                            options={campaignOptions}
                            value={form.campaignName}
                            onChange={(val) => handleChange('campaignName', val)}
                            placeholder="Select campaign..."
                            entityName="Campaign"
                            loading={campaignsLoading}
                            onCreateNew={() => navigate('/campaigns/new')}
                            onAdvancedSearch={() => setActiveAdvSearch("campaign")}
                            canNavigate={true}
                            onNavigateToDetail={() => {
                                const selected = form.campaignName;
                                if (selected && campaignIdMap[selected]) {
                                    navigate(`/campaigns/${campaignIdMap[selected]}`);
                                }
                            }}
                        />
                    </div>
                );
            case 'printLanguage':
                return (
                    <div className="clp-form-group clp-field-compact" key="printLanguage">
                        <label className="clp-label">{label}</label>
                        <input className="clp-input" value={form.printLanguage} onChange={e => handleChange('printLanguage', e.target.value)} />
                    </div>
                );
            case 'company':
                return (
                    <div className="clp-form-group clp-field-full" key="company">
                        <label className="clp-label">{label}</label>
                        <input
                            type="text"
                            className="clp-input"
                            value={form.company || ""}
                            onChange={e => handleChange('company', e.target.value)}
                            placeholder="Internal Company entity"
                        />
                    </div>
                );
            case 'disabled':
                return (
                    <div className="clp-form-group clp-field-full" key="disabled">
                        <label className="clp-label">{label}</label>
                        <div
                            className="clp-toggle-box"
                            onClick={() => handleChange('disabled', !form.disabled)}
                        >
                            <span className="clp-toggle-desc">Deactivate this lead</span>
                            <div className={`clp-switch ${form.disabled ? "checked" : ""}`}>
                                <div className="clp-switch-handle" />
                            </div>
                        </div>
                    </div>
                );
            case 'unsubscribed':
                return (
                    <div className="clp-form-group clp-field-full" key="unsubscribed">
                        <label className="clp-label">{label}</label>
                        <div
                            className="clp-toggle-box"
                            onClick={() => handleChange('unsubscribed', !form.unsubscribed)}
                        >
                            <span className="clp-toggle-desc">Opt-out from marketing</span>
                            <div className={`clp-switch ${form.unsubscribed ? "checked" : ""}`}>
                                <div className="clp-switch-handle" />
                            </div>
                        </div>
                    </div>
                );
            case 'blogSubscriber':
                return (
                    <div className="clp-form-group clp-field-full" key="blogSubscriber">
                        <label className="clp-label">{label}</label>
                        <div
                            className="clp-toggle-box"
                            onClick={() => handleChange('blogSubscriber', !form.blogSubscriber)}
                        >
                            <span className="clp-toggle-desc">Subscribe to newsletter/blog</span>
                            <div className={`clp-switch ${form.blogSubscriber ? "checked" : ""}`}>
                                <div className="clp-switch-handle" />
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };


    // Add this helper function to render grouped checkboxes
    const renderCheckboxGroup = (section, sectionIdx) => {
        if (section.key !== "additional_info") return null;

        const checkboxFields = section.fields.filter(f =>
            ['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
        );

        if (checkboxFields.length === 0) return null;

        // Get the values and handlers for each checkbox
        const getCheckboxProps = (fieldname) => {
            switch (fieldname) {
                case 'disabled':
                    return { checked: form.disabled, onChange: (e) => handleChange('disabled', e.target.checked) };
                case 'unsubscribed':
                    return { checked: form.unsubscribed, onChange: (e) => handleChange('unsubscribed', e.target.checked) };
                case 'blogSubscriber':
                    return { checked: form.blogSubscriber, onChange: (e) => handleChange('blogSubscriber', e.target.checked) };
                default:
                    return { checked: false, onChange: () => { } };
            }
        };

        return (
            <div className="form-group" style={{ gridColumn: "span 2", marginTop: "8px" }}>
                <div className="field-label" style={{ marginBottom: "12px" }}>Status Settings</div>
                <div style={{
                    display: "flex",
                    gap: "24px",
                    flexWrap: "wrap",
                    padding: "12px 0",
                    borderTop: "1px solid #e2e8f0",
                    marginTop: "4px"
                }}>
                    {checkboxFields.map(field => {
                        const { checked, onChange } = getCheckboxProps(field.fieldname);
                        return (
                            <label key={field.fieldname} className="field-checkbox-row" style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "pointer",
                                padding: "8px 16px",
                                background: "#f8fafc",
                                borderRadius: "8px",
                                border: "1px solid #e2e8f0"
                            }}>
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={onChange}
                                    style={{ width: "16px", height: "16px", accentColor: "#099268", cursor: "pointer" }}
                                />
                                <span style={{ fontSize: "13px", fontWeight: "500", color: "#374151" }}>{field.label}</span>
                            </label>
                        );
                    })}
                </div>
            </div>
        );
    };

    const renderViewDetails = () => {
        if (!form) return null;

        const renderField = (fieldname, label, value, type = "text", options = null, isRequired = false) => {
            return (
                <div className="details-field" key={fieldname}>
                    <div className="details-field-label">
                        {label}
                        {isRequired && <span style={{ color: '#ef4444', marginLeft: '2px' }}>*</span>}
                    </div>
                    <InlineEditableField
                        fieldName={fieldname}
                        value={value || ''}
                        onSave={(field, val) => handleChange(field, val)}
                        type={type}
                        options={options}
                        placeholder="-"
                        isRequired={isRequired}
                    />
                </div>
            );
        };

        // Helper for custom fields
        const renderCustomField = (fieldname, label, fieldtype, options) => {
            const value = form.custom_fields?.[fieldname];
            return (
                <div className="details-field" key={fieldname}>
                    <div className="details-field-label">{label}</div>
                    <InlineEditableField
                        fieldName={fieldname}
                        value={value !== undefined && value !== null && value !== '' ?
                            (typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value) :
                            ''}
                        onSave={(field, val) => handleCustomChange(field, val)}
                        type={fieldtype === 'Select' ? 'select' : fieldtype === 'Date' ? 'date' : 'text'}
                        options={fieldtype === 'Select' ? (options ? options.split(',').map(o => o.trim()) : null) : null}
                        placeholder="-"
                    />
                </div>
            );
        };

        // Helper for checkbox fields - LABEL FIRST, then Yes/No
        const renderCheckboxField = (fieldname, label, value) => {
            return (
                <div className="checkbox-field-row" key={fieldname}>
                    <span className="checkbox-field-label">{label}</span>
                    <div className="checkbox-field-value">
                        <InlineEditableField
                            fieldName={fieldname}
                            value={value ? 'Yes' : 'No'}
                            onSave={(field, val) => handleChange(field, val === 'Yes')}
                            type="select"
                            options={['Yes', 'No']}
                            placeholder="-"
                        />
                    </div>
                </div>
            );
        };

        return (
            <div style={{ padding: '4px 0 20px', display: 'flex', flexDirection: 'column', gap: '0' }} onFocus={() => setIsDirty(true)}>
                {/* Sub-Tabs & Fields Container */}
                <div className="details-section">
                    {/* Internal Horizontal Sub-Tabs */}
                    <div className="premium-subtabs-bar">
                        {[
                            { id: 'overview', label: 'Overview' },
                            { id: 'contact', label: 'Contact Info' },
                            { id: 'address', label: 'Address' },
                            { id: 'organization', label: 'Organization' },
                            { id: 'additional', label: 'Additional Info' },
                            { id: 'qualification', label: 'Qualification' },
                            { id: 'team', label: 'Team & Collaboration' },
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTopTab(tab.id)}
                                className={`premium-subtab-btn ${activeTopTab === tab.id ? 'active' : ''}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    {(activeTopTab === 'overview' || activeTopTab === 'connections') && (
                        <div className="details-grid">
                            {renderField('leadOwner', 'Lead Owner', form.leadOwner)}
                            {renderField('status', 'Lead Status', form.status, 'select', STATUS_OPTIONS, true)}
                            {renderField('leadCategory', 'Lead Category', form.leadCategory, 'select', LEAD_CATEGORY_OPTIONS)}
                            {renderField('salutation', 'Salutation', form.salutation, 'select', salutationOptions)}
                            {renderField('firstName', 'First Name', form.firstName, 'text', null, true)}
                            {renderField('middleName', 'Middle Name', form.middleName)}
                            {renderField('lastName', 'Last Name', form.lastName)}
                            {renderField('jobTitle', 'Job Title', form.jobTitle)}
                            {renderField('gender', 'Gender', form.gender, 'select', genderOptions)}
                            {renderField('source', 'Source', form.source, 'select', sourceOptions)}
                            {renderField('date', 'Date', form.date, 'date')}
                            {renderField('nextFollowUp', 'Next Follow-Up', form.nextFollowUp, 'date')}
                            {renderField('estimatedValue', 'Estimated Value', form.estimatedValue, 'number')}
                        </div>
                    )}

                    {activeTopTab === 'organization' && (
                        <div>
                            <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid var(--lp-border)', marginBottom: '24px', paddingBottom: '0' }}>
                                <button
                                    style={{
                                        background: 'none', border: 'none', cursor: 'default', fontSize: '14px', fontWeight: 600,
                                        padding: '0 0 12px 0', borderBottom: '2px solid var(--lp-accent-primary)', color: 'var(--lp-accent-primary)'
                                    }}
                                >
                                    Organization Info
                                </button>
                            </div>
                            <div className="details-grid">
                                {renderField('organizationName', 'Organization Name', form.organizationName || form.company, 'text', null, true)}
                                {renderField('annualRevenue', 'Annual Revenue', form.annualRevenue)}
                                {renderField('territory', 'Territory', form.territory, 'select', territoryOptions)}
                                {renderField('noOfEmployees', 'No of Employees', form.noOfEmployees, 'select', EMPLOYEE_COUNT_OPTIONS)}
                                {renderField('industry', 'Industry', form.industry, 'select', industryOptions)}
                                {renderField('marketSegment', 'Market Segment', form.marketSegment, 'select', marketSegmentOptions)}
                                {renderField('currency', 'Currency', form.currency, 'select', currencyOptions)}
                            </div>
                        </div>
                    )}

                    {['additional', 'qualification'].includes(activeTopTab) && (
                        <div>
                            <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid var(--lp-border)', marginBottom: '24px', paddingBottom: '0' }}>
                                <button
                                    onClick={() => setActiveTopTab('additional')}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                                        padding: '0 0 12px 0', borderBottom: activeTopTab === 'additional' ? '2px solid var(--lp-accent-primary)' : '2px solid transparent',
                                        color: activeTopTab === 'additional' ? 'var(--lp-accent-primary)' : 'var(--lp-text-secondary)', transition: 'all 0.2s'
                                    }}
                                >
                                    Additional Info
                                </button>
                                <button
                                    onClick={() => setActiveTopTab('qualification')}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 600,
                                        padding: '0 0 12px 0', borderBottom: activeTopTab === 'qualification' ? '2px solid var(--lp-accent-primary)' : '2px solid transparent',
                                        color: activeTopTab === 'qualification' ? 'var(--lp-accent-primary)' : 'var(--lp-text-secondary)', transition: 'all 0.2s'
                                    }}
                                >
                                    Qualification
                                </button>
                            </div>

                            {activeTopTab === 'additional' && (
                                <>
                                    <div className="details-grid">
                                        {renderField('requestType', 'Request Type', form.requestType, 'select', REQUEST_TYPE_OPTIONS)}
                                        {renderField('campaignName', 'Campaign Name', form.campaignName, 'select', campaignOptions)}
                                        {renderField('printLanguage', 'Print Language', form.printLanguage)}
                                        {renderField('company', 'Company', form.company)}
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))', gap: '8px', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--lp-border)' }}>
                                        {renderCheckboxField('disabled', 'Disabled', form.disabled)}
                                        {renderCheckboxField('unsubscribed', 'Unsubscribed', form.unsubscribed)}
                                        {renderCheckboxField('blogSubscriber', 'Blog Subscriber', form.blogSubscriber)}
                                    </div>
                                </>
                            )}

                            {activeTopTab === 'qualification' && (
                                <div className="details-grid">
                                    {renderField('qualificationStatus', 'Qualification Status', form.qualificationStatus, 'select', QUALIFICATION_OPTIONS)}
                                    {renderField('qualifiedBy', 'Qualified By', form.qualifiedBy)}
                                    {renderField('qualifiedOn', 'Qualified On', form.qualifiedOn, 'date')}
                                </div>
                            )}
                        </div>
                    )}
                    {activeTopTab === 'contact' && (
                        <div className="details-grid">
                            {showQualificationInsteadOfContact ? (
                                <>
                                    {renderField('qualificationStatus', 'Qualification Status', form.qualificationStatus, 'select', QUALIFICATION_OPTIONS)}
                                    {renderField('qualifiedBy', 'Qualified By', form.qualifiedBy)}
                                    {renderField('qualifiedOn', 'Qualified On', form.qualifiedOn, 'date')}
                                </>
                            ) : (
                                <>
                                    {renderField('mobileNo', 'Mobile No', form.mobileNo ? `${form.countryCode || ''} ${form.mobileNo}` : '')}
                                    {renderField('primaryContactNumber', 'Primary Contact Number', form.primaryContactNumber ? `${form.primaryContactCode || ''} ${form.primaryContactNumber}` : '')}
                                    {renderField('email', 'Email', form.email, 'email')}
                                    {renderField('phone', 'Phone', form.phone)}
                                    {renderField('whatsapp', 'WhatsApp', form.whatsapp ? `${form.whatsappCode || ''} ${form.whatsapp}` : '')}
                                    {renderField('phoneExt', 'Phone Ext.', form.phoneExt)}
                                    {renderField('website', 'Website', form.website)}
                                </>
                            )}
                        </div>
                    )}

                    {activeTopTab === 'address' && (
                        <div className="details-grid">
                            {!showQualificationInsteadOfContact && (
                                <>
                                    {renderField('addressLine1', 'Address Line 1', form.addressLine1)}
                                    {renderField('addressLine2', 'Address Line 2', form.addressLine2)}
                                    {renderField('landmark', 'Landmark', form.landmark)}
                                    {renderField('city', 'City', form.city)}
                                    {renderField('stateProvince', getStateFieldLabel(form.country), form.stateProvince, 'select', stateOptions)}
                                    {renderField('postalCode', 'Postal Code', form.postalCode)}
                                    {renderField('country', 'Country', form.country, 'select', countryOptions)}
                                    {renderField('addressType', 'Address Type', form.addressType, 'select', ["Office", "Home", "Business", "Other"])}
                                </>
                            )}
                        </div>
                    )}

                    {activeTopTab === 'team' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '100%' }}>

                            {/* Team on this lead section */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                    <div>
                                        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--lp-text-primary)', marginBottom: '4px' }}>Team on this lead</h2>
                                        <p style={{ fontSize: '13px', color: 'var(--lp-text-secondary)', margin: 0 }}>Assign colleagues for follow-up.</p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        {/* Share Modal Trigger */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginRight: '8px' }} onClick={() => setShowShareModal(true)}>
                                            <Share2 size={16} color="var(--lp-text-secondary)" />
                                            <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--lp-text-secondary)' }}>Share</span>
                                        </div>
                                        <button
                                            onClick={() => { setShowAssignColleagueModal(true); }}
                                            style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: 'var(--lp-accent-primary)', color: '#fff', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                            <Plus size={14} /> Assign colleague
                                        </button>
                                    </div>
                                </div>

                                <div style={{ border: '1px solid var(--lp-border)', borderRadius: '12px', background: 'var(--lp-bg-card)', overflow: 'visible' }}>
                                    {(() => {
                                        const teamList = [];
                                        if (form?.leadOwner) {
                                            teamList.push({ email: form.leadOwner, role: 'Owner' });
                                        }
                                        if (Array.isArray(form?.custom_fields?.team)) {
                                            form.custom_fields.team.forEach(t => {
                                                if (t.email !== form.leadOwner) teamList.push(t);
                                            });
                                        }

                                        if (teamList.length === 0) {
                                            return (
                                                <div style={{ padding: '16px', color: 'var(--lp-text-secondary)', fontSize: '13px', textAlign: 'center' }}>
                                                    No colleagues assigned.
                                                </div>
                                            );
                                        }

                                        return teamList.map((tm, idx) => {
                                            const ownerUser = users.find(u => u.email === tm.email) || { email: tm.email, first_name: tm.email.split('@')[0], last_name: '' };
                                            const isOwner = tm.role === 'Owner';
                                            return (
                                                <div key={tm.email + idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderBottom: idx === teamList.length - 1 ? 'none' : '1px solid var(--lp-border)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
                                                            {ownerUser.first_name?.[0] || 'U'}{ownerUser.last_name?.[0] || ''}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>{ownerUser.first_name} {ownerUser.last_name}</div>
                                                            <div style={{ fontSize: '12px', color: 'var(--lp-text-secondary)' }}>{isOwner ? 'Lead owner' : 'Team member'} · {ownerUser.email}</div>
                                                        </div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
                                                        <button
                                                            onClick={() => setShowTeamRoleDropdown(showTeamRoleDropdown === tm.email ? null : tm.email)}
                                                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--lp-border)', background: 'var(--lp-btn-secondary-bg)', fontSize: '12px', fontWeight: 500, color: 'var(--lp-btn-secondary-text)', cursor: 'pointer' }}>
                                                            {tm.role} <ChevronDown size={14} />
                                                        </button>

                                                        {showTeamRoleDropdown === tm.email && (
                                                            <div style={{
                                                                position: 'absolute', top: '100%', right: '32px', width: '160px', zIndex: 50,
                                                                background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '8px',
                                                                marginTop: '8px', boxShadow: 'var(--lp-card-shadow)',
                                                                padding: '8px 0'
                                                            }}>
                                                                <div style={{ padding: '8px 16px', fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase' }}>Change Role</div>
                                                                {['Editor', 'Viewer'].map(roleOption => (
                                                                    <div
                                                                        key={roleOption}
                                                                        onClick={() => {
                                                                            if (!isOwner) {
                                                                                const newTeam = [...(form.custom_fields?.team || [])];
                                                                                const memberIndex = newTeam.findIndex(t => t.email === tm.email);
                                                                                if (memberIndex > -1) {
                                                                                    newTeam[memberIndex].role = roleOption;
                                                                                    handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
                                                                                }
                                                                            } else {
                                                                                alert('Cannot change role of Lead Owner here. Change Lead Owner first.');
                                                                            }
                                                                            setShowTeamRoleDropdown(null);
                                                                        }}
                                                                        style={{ padding: '8px 16px', fontSize: '13px', color: tm.role === roleOption ? 'var(--lp-accent-primary)' : 'var(--lp-dropdown-text)', background: tm.role === roleOption ? 'var(--lp-dropdown-hover)' : 'transparent', cursor: 'pointer' }}
                                                                    >
                                                                        {roleOption}
                                                                    </div>
                                                                ))}
                                                                {!isOwner && (
                                                                    <>
                                                                        <div style={{ borderTop: '1px solid var(--lp-border)', margin: '4px 0' }} />
                                                                        <div
                                                                            onClick={() => {
                                                                                const newTeam = (form.custom_fields?.team || []).filter(t => t.email !== tm.email);
                                                                                handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
                                                                                setShowTeamRoleDropdown(null);
                                                                            }}
                                                                            style={{ padding: '8px 16px', fontSize: '13px', color: '#ef4444', cursor: 'pointer' }}
                                                                        >
                                                                            Remove access
                                                                        </div>
                                                                    </>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                            </div>

                            {/* Primary customer contact */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                    <div>
                                        <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--lp-text-primary)', marginBottom: '4px' }}>Primary contact</h2>
                                        <p style={{ fontSize: '13px', color: 'var(--lp-text-secondary)', margin: 0 }}>The main contact person for this lead.</p>
                                    </div>
                                    <button
                                        onClick={() => alert('Contact creation coming soon')}
                                        style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--lp-border)', background: 'var(--lp-btn-secondary-bg)', fontSize: '12px', fontWeight: 600, color: 'var(--lp-btn-secondary-text)', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                                        <Plus size={14} /> Add contact
                                    </button>
                                </div>

                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                                    {form?.firstName ? (
                                        <div style={{ flex: '1 1 calc(50% - 8px)', minWidth: 'min(280px, 100%)', border: '1px solid var(--lp-border)', borderRadius: '12px', padding: '16px', background: 'var(--lp-bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
                                                    {form.firstName?.[0]}{form.lastName?.[0]}
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>{form.firstName} {form.lastName}</div>
                                                    {form.jobTitle && <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', marginBottom: '2px' }}>{form.jobTitle}</div>}
                                                    {form.email && <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)' }}>{form.email}</div>}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px', color: 'var(--lp-text-secondary)' }}>
                                                {form.email && <Mail size={16} cursor="pointer" onClick={() => window.open(`mailto:${form.email}`)} />}
                                                {form.mobileNo && <Phone size={16} cursor="pointer" onClick={() => window.open(`tel:${form.mobileNo}`)} />}
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{ width: '100%', padding: '16px', color: 'var(--lp-text-secondary)', fontSize: '13px', textAlign: 'center', border: '1px solid var(--lp-border)', borderRadius: '12px', background: 'var(--lp-bg-card)' }}>
                                            No contact details provided yet.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTopTab === 'email' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '100%' }}>
                            <div style={{ padding: '24px', border: '1px solid var(--lp-border)', borderRadius: '12px', background: 'var(--lp-bg-card)', textAlign: 'center' }}>
                                <Mail size={32} color="var(--lp-text-muted)" style={{ marginBottom: '12px' }} />
                                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--lp-text-primary)', marginBottom: '8px' }}>No emails yet</h3>
                                <p style={{ fontSize: '13px', color: 'var(--lp-text-secondary)', marginBottom: '16px' }}>Connect your inbox or send an email directly from here.</p>
                                <button
                                    onClick={() => setShowSendEmailModal(true)}
                                    style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: 'var(--lp-accent-primary)', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                                    Compose Email
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTopTab === 'documents' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />

                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--lp-text-primary)', margin: 0 }}>Documents</h2>
                                    <p style={{ fontSize: '13px', color: 'var(--lp-text-secondary)', margin: 0 }}>Anything shared with or received from this lead.</p>
                                </div>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploadingDocument}
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: isUploadingDocument ? 'var(--lp-text-muted)' : 'var(--lp-accent-primary)', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, color: '#fff', cursor: isUploadingDocument ? 'not-allowed' : 'pointer' }}
                                >
                                    {isUploadingDocument ? <span style={{ fontSize: '14px' }}>Uploading...</span> : <><UploadCloud size={16} /> Upload</>}
                                </button>
                            </div>

                            {/* Drag and Drop Zone */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                style={{ border: '2px dashed var(--lp-border)', borderRadius: '12px', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', background: 'var(--lp-bg-input)', cursor: isUploadingDocument ? 'not-allowed' : 'pointer', transition: 'background 0.2s', opacity: isUploadingDocument ? 0.7 : 1 }}
                                onMouseEnter={e => !isUploadingDocument && (e.currentTarget.style.background = 'var(--lp-bg-card-hover)')}
                                onMouseLeave={e => !isUploadingDocument && (e.currentTarget.style.background = 'var(--lp-bg-input)')}
                            >
                                <UploadCloud size={28} color="var(--lp-text-muted)" />
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                    <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>{isUploadingDocument ? "Uploading your file..." : "Drop files here or click to upload"}</span>
                                    <span style={{ fontSize: '12px', color: 'var(--lp-text-secondary)' }}>PDF, DOCX, XLSX, PNG — up to 25 MB each</span>
                                </div>
                            </div>

                            {/* Documents Table */}
                            {Array.isArray(attachments) && attachments.length > 0 ? (
                                <div style={{ border: '1px solid var(--lp-border)', borderRadius: '12px', background: 'var(--lp-bg-card)', overflow: 'hidden' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid var(--lp-border)', background: 'var(--lp-bg-input)' }}>
                                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-muted)', letterSpacing: '0.5px' }}>NAME</th>
                                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-muted)', letterSpacing: '0.5px' }}>TYPE</th>
                                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-muted)', letterSpacing: '0.5px' }}>UPLOADED BY</th>
                                                <th style={{ padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-muted)', letterSpacing: '0.5px' }}>WHEN</th>
                                                <th style={{ padding: '12px 16px', width: '40px' }}></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Array.isArray(attachments) && attachments.map((att) => {
                                                if (!att) return null;
                                                const fileName = att.file_name || 'Unknown File';
                                                const fileExt = fileName.includes('.') ? fileName.split('.').pop().toUpperCase() : '';
                                                let typePillColor = 'var(--lp-bg-input)';
                                                let typePillText = 'var(--lp-text-secondary)';
                                                let typeLabel = 'File';

                                                if (['PDF'].includes(fileExt)) {
                                                    typeLabel = 'Document';
                                                    typePillColor = 'rgba(239, 68, 68, 0.15)';
                                                    typePillText = '#ef4444';
                                                } else if (['PNG', 'JPG', 'JPEG', 'GIF'].includes(fileExt)) {
                                                    typeLabel = 'Image';
                                                    typePillColor = 'rgba(59, 130, 246, 0.15)';
                                                    typePillText = '#60a5fa';
                                                } else if (['XLS', 'XLSX', 'CSV'].includes(fileExt)) {
                                                    typeLabel = 'Data';
                                                    typePillColor = 'var(--lp-accent-soft)';
                                                    typePillText = 'var(--lp-accent-soft-text)';
                                                }

                                                const uploaderInitial = att.uploaded_by ? att.uploaded_by.charAt(0).toUpperCase() : '?';
                                                const uploaderName = att.uploaded_by ? att.uploaded_by.split('@')[0] : 'Unknown';

                                                const fileSize = att.file_size ? (att.file_size / 1024 > 1024 ? (att.file_size / 1024 / 1024).toFixed(1) + ' MB' : (att.file_size / 1024).toFixed(0) + ' KB') : 'Unknown size';

                                                return (
                                                    <tr key={att.id} style={{ borderBottom: '1px solid var(--lp-border)' }}>
                                                        <td style={{ padding: '16px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                <div style={{ width: '36px', height: '36px', background: 'var(--lp-metric-icon-bg-slate)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--lp-accent-primary)' }}>
                                                                    <FileText size={18} />
                                                                </div>
                                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                                    <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>{fileName}</span>
                                                                    <span style={{ fontSize: '12px', color: 'var(--lp-text-secondary)' }}>{fileSize}</span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td style={{ padding: '16px' }}>
                                                            <span style={{ padding: '4px 10px', background: typePillColor, color: typePillText, borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>{typeLabel}</span>
                                                        </td>
                                                        <td style={{ padding: '16px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--lp-text-primary)', fontWeight: 500 }}>
                                                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--lp-bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: 'var(--lp-text-secondary)' }}>
                                                                    {uploaderInitial}
                                                                </div>
                                                                {uploaderName}
                                                            </div>
                                                        </td>
                                                        <td style={{ padding: '16px', fontSize: '13px', color: 'var(--lp-text-secondary)' }}>
                                                            {new Date(att.created_at).toLocaleDateString()}
                                                        </td>
                                                        <td style={{ padding: '16px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                <a href={`${API_BASE_URL}${att.url || ''}`} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>
                                                                    <Download size={16} color="var(--lp-text-secondary)" style={{ cursor: 'pointer' }} />
                                                                </a>
                                                                <button
                                                                    onClick={() => handleDeleteAttachment(att.id)}
                                                                    style={{
                                                                        background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                                                                        display: 'flex', alignItems: 'center', color: 'var(--lp-text-muted)', transition: 'color 0.2s'
                                                                    }}
                                                                    onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                                                                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--lp-text-muted)'}
                                                                    title="Delete Document"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div style={{ padding: '40px', border: '1px solid var(--lp-border)', borderRadius: '12px', textAlign: 'center', color: 'var(--lp-text-secondary)', fontSize: '14px', background: 'var(--lp-bg-card)' }}>
                                    No documents have been uploaded for this lead yet.
                                </div>
                            )}
                        </div>
                    )}

                </div>

                {/* G——G—— ADD THIS BLOCK RIGHT HERE G——G—— */}
                {(() => {
                    const layout = getActiveLayout() || [];

                    // Group custom fields by their section
                    const customFieldsBySection = {};
                    layout.forEach(section => {
                        const sectionCustomFields = (section.fields || []).filter(f => f.is_custom);
                        if (sectionCustomFields.length > 0) {
                            customFieldsBySection[section.key] = {
                                label: section.label,
                                fields: sectionCustomFields
                            };
                        }
                    });

                    if (Object.keys(customFieldsBySection).length === 0) return null;

                    return Object.entries(customFieldsBySection).map(([sectionKey, sectionData]) => (
                        <ErrorBoundary key={`custom-${sectionKey}`}>
                            <div className="details-section">
                                <div className="details-section-title">
                                    <Tag size={18} /> {sectionData.label} - Custom Fields
                                </div>
                                <div className="details-grid">
                                    {sectionData.fields.map(cf => {
                                        const value = form.custom_fields?.[cf.fieldname];

                                        if (cf.fieldtype === 'Check') {
                                            return (
                                                <div className="checkbox-field-row" key={cf.fieldname}>
                                                    <span className="checkbox-field-label">{cf.label}</span>
                                                    <div className="checkbox-field-value">
                                                        <InlineEditableField
                                                            fieldName={cf.fieldname}
                                                            value={value ? 'Yes' : 'No'}
                                                            onSave={(field, val) => handleCustomChange(field, val === 'Yes')}
                                                            type="select"
                                                            options={['Yes', 'No']}
                                                            placeholder="-"
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div className="details-field" key={cf.fieldname}>
                                                <div className="details-field-label">{cf.label}</div>
                                                <InlineEditableField
                                                    fieldName={cf.fieldname}
                                                    value={value !== undefined && value !== null && value !== '' ? String(value) : ''}
                                                    onSave={(field, val) => handleCustomChange(field, val)}
                                                    type={
                                                        cf.fieldtype === 'Select' ? 'select' :
                                                            cf.fieldtype === 'Date' ? 'date' : 'text'
                                                    }
                                                    options={
                                                        cf.fieldtype === 'Select' && cf.options
                                                            ? cf.options.split(',').map(o => o.trim()).filter(Boolean)
                                                            : null
                                                    }
                                                    placeholder="-"
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </ErrorBoundary>
                    ));
                })()}
                <div style={{ flex: 1 }} />
            </div>
        );
    };

    const renderSectionCard = (section, sectionIdx) => {
        const collapseKey = section.label.toLowerCase().includes("main") ? "main" :
            section.label.toLowerCase().includes("contact") ? "contact" :
                section.label.toLowerCase().includes("organization") ? "organization" :
                    section.label.toLowerCase().includes("address") ? "address" :
                        section.label.toLowerCase().includes("qualification") ? "qualification" :
                            section.label.toLowerCase().includes("additional") ? "additional" : section.label;
        const isCollapsed = !isCustomizeMode && collapsed[collapseKey];



        // Filter out checkbox fields from main grid for additional section
        let fieldsToRender = section.fields || [];
        if (section.key === "additional_info") {
            fieldsToRender = (section.fields || []).filter(f =>
                !['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
            );
        }

        // Helper to render checkbox group for additional section
        const renderCheckboxGroup = () => {
            if (section.key !== "additional_info") return null;

            const checkboxFields = (section.fields || []).filter(f =>
                ['disabled', 'unsubscribed', 'blogSubscriber'].includes(f.fieldname)
            );

            if (checkboxFields.length === 0) return null;

            const getCheckboxProps = (fieldname) => {
                switch (fieldname) {
                    case 'disabled':
                        return { checked: form.disabled, onChange: (e) => handleChange('disabled', e.target.checked) };
                    case 'unsubscribed':
                        return { checked: form.unsubscribed, onChange: (e) => handleChange('unsubscribed', e.target.checked) };
                    case 'blogSubscriber':
                        return { checked: form.blogSubscriber, onChange: (e) => handleChange('blogSubscriber', e.target.checked) };
                    default:
                        return { checked: false, onChange: () => { } };
                }
            };

            return (
                <div className="form-group" style={{ gridColumn: "span 2", marginTop: "16px" }}>
                    <div className="field-label" style={{ marginBottom: "12px" }}>Status Settings</div>
                    <div style={{
                        display: "flex",
                        gap: "16px",
                        flexWrap: "wrap",
                        padding: "12px 0"
                    }}>
                        {checkboxFields.map(field => {
                            const { checked, onChange } = getCheckboxProps(field.fieldname);
                            return (
                                <label key={field.fieldname} className="field-checkbox-row" style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    cursor: "pointer",
                                    padding: "8px 16px",
                                    background: "#f8fafc",
                                    borderRadius: "8px",
                                    border: "1px solid #e2e8f0",
                                    margin: 0
                                }}>
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={onChange}
                                        style={{ width: "16px", height: "16px", accentColor: "#099268", cursor: "pointer" }}
                                    />
                                    <span style={{ fontSize: "13px", fontWeight: "500", color: "#374151" }}>{field.label}</span>
                                </label>
                            );
                        })}
                    </div>
                </div>
            );
        };

        return (
            <div
                className="form-section-card"
                key={section.key || section.label}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                    if (section.fields.length === 0) {
                        handleDropOnSection(e, sectionIdx);
                    }
                }}
                style={isCustomizeMode ? {
                    border: "1.5px dashed #099268",
                    padding: "20px",
                    background: "#ebfbee",
                    marginBottom: "24px"
                } : {}}
            >
                {isCustomizeMode ? (
                    <div className="section-title-wrapper" style={{ marginBottom: "20px" }}>
                        <div className="section-title-left" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="step-number" style={{ background: "#adb5bd", width: '24px', height: '24px', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600 }}>
                                {sectionIdx + 1}
                            </div>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#343a40' }}>{section.label}</h3>
                        </div>
                    </div>
                ) : (
                    <div className="section-header-row" onClick={() => toggleSection(collapseKey)} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                        <div className="section-step-number" style={{
                            background: "#099268", color: "#ffffff", width: "28px", height: "28px",
                            borderRadius: "50%", fontSize: "13px", fontWeight: "bold",
                            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                        }}>
                            {sectionIdx + 1}
                        </div>
                        <span className="section-title" style={{ fontSize: "15px", fontWeight: "600", color: "#1e293b", flex: 1 }}>{section.label}</span>
                        <span className={`section-chevron ${!isCollapsed ? 'open' : ''}`}><ChevronDown /></span>
                    </div>
                )}

                {!isCollapsed && (
                    <div className="section-body" style={{ marginTop: isCustomizeMode ? "0" : "24px" }}>
                        <div className="four-col-grid" style={{ minHeight: isCustomizeMode ? "50px" : "auto" }}>
                            {(fieldsToRender || []).map((field, fieldIdx) => renderFieldContainer(field, sectionIdx, fieldIdx))}
                        </div>

                        {/* ADD THIS LINE BACK - Render grouped checkboxes for additional info section */}
                        {renderCheckboxGroup()}

                        {isCustomizeMode && (
                            <div style={{ marginTop: "20px", borderTop: "1px dashed #dee2e6", paddingTop: "15px" }}>
                                {addingFieldToSection === section.key ? (
                                    <div style={{ background: "#fff", padding: "15px", borderRadius: "8px", border: "1px solid #dee2e6" }}>
                                        <h4 style={{ fontSize: "14px", fontWeight: 600, color: "#212529", marginBottom: "12px" }}>
                                            Add Custom Field to {section.label}
                                        </h4>
                                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "12px", marginBottom: "12px" }}>
                                            <div>
                                                <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Label</label>
                                                <input type="text" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)}
                                                    placeholder="e.g. Spouse Name" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
                                            </div>
                                            <div>
                                                <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Field Type</label>
                                                <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}
                                                    style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }}>
                                                    <option value="Data">Data (Text)</option>
                                                    <option value="Select">Select (Dropdown)</option>
                                                    <option value="Check">Check (Checkbox)</option>
                                                </select>
                                            </div>
                                        </div>
                                        {newFieldType === "Select" && (
                                            <div style={{ marginBottom: "12px" }}>
                                                <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "#495057", marginBottom: "4px" }}>Options (comma separated)</label>
                                                <input type="text" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)}
                                                    placeholder="Option 1, Option 2" style={{ height: "38px", fontSize: "13px", padding: "0 10px", width: "100%", boxSizing: "border-box" }} />
                                            </div>
                                        )}
                                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                            <button type="button" onClick={() => setAddingFieldToSection(null)}
                                                style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#f1f3f5", border: "1px solid #dee2e6" }}>
                                                Cancel
                                            </button>
                                            <button type="button" onClick={async () => {
                                                if (!newFieldName.trim()) return;
                                                const token = localStorage.getItem('access_token');
                                                const slug = "custom_" + newFieldName.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
                                                const payload = {
                                                    doctype: "Lead", section: section.label, label: newFieldName.trim(),
                                                    fieldname: slug, fieldtype: newFieldType,
                                                    options: newFieldType === "Select" ? newFieldOptions : null, idx: section.fields.length
                                                };
                                                const res = await fetch(`${API_BASE_URL}/custom-fields`, {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                                                    body: JSON.stringify(payload)
                                                });
                                                if (res.ok) {
                                                    const layout = JSON.parse(JSON.stringify(getActiveLayout()));
                                                    layout[sectionIdx].fields.push({ fieldname: slug, label: newFieldName.trim(), is_custom: true, fieldtype: newFieldType, options: newFieldType === "Select" ? newFieldOptions : "" });
                                                    await saveCustomLayout(layout);
                                                    setNewFieldName(""); setNewFieldOptions(""); setNewFieldType("Data");
                                                    setAddingFieldToSection(null);
                                                    await fetchCustomFields();
                                                    fetchPropertySetters();
                                                }
                                            }} style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", cursor: "pointer", background: "#099268", color: "#fff", border: "none" }}>
                                                Save Field
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ display: "flex", justifyContent: "center" }}>
                                        <button type="button" onClick={() => setAddingFieldToSection(section.key)}
                                            style={{ border: "1.5px dashed #099268", background: "#ebfbee", color: "#099268", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
                                            GP— Add Custom Field to {section.label}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const renderFieldContainer = (field, sectionIdx, fieldIdx) => {
        const isEditingThisLabel = editingLabelField && editingLabelField.sectionIdx === sectionIdx && editingLabelField.fieldIdx === fieldIdx;

        return (
            <div
                key={field.fieldname}
                className={isCustomizeMode ? "draggable-field-container" : ""}
                draggable={isCustomizeMode}
                onDragStart={(e) => handleDragStart(e, sectionIdx, fieldIdx)}
                onDragOver={(e) => handleDragOver(e, sectionIdx, fieldIdx)}
                onDrop={(e) => handleDrop(e, sectionIdx, fieldIdx)}
                onDragEnd={() => setDraggedField(null)}
                style={{
                    border: isCustomizeMode ? "1.5px dashed #099268" : "none",
                    padding: isCustomizeMode ? "8px" : "0",
                    borderRadius: "8px",
                    position: "relative",
                    background: isCustomizeMode ? "#f8f9fa" : "transparent",
                    gridColumn: (field.fieldname === "addressLine1" || field.fieldname === "addressLine2") ? "span 4" : "span 1",
                    cursor: isCustomizeMode ? "grab" : "default",
                    userSelect: isCustomizeMode ? "none" : "auto",
                    transition: "all 0.2s ease",
                    opacity: draggedField && draggedField.sectionIdx === sectionIdx && draggedField.fieldIdx === fieldIdx ? 0.4 : 1,
                }}
            >
                {isCustomizeMode && (
                    <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "6px",
                        borderBottom: "1px solid #dee2e6",
                        paddingBottom: "4px"
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span style={{ cursor: "grab", display: "flex", alignItems: "center" }}><GripVertical size={12} color="#adb5bd" /></span>
                            <span style={{ fontSize: "10px", fontWeight: 600, color: "#868e96" }}>
                                {field.is_custom ? "Custom Field" : "Core Field"}
                            </span>
                        </div>
                        <div style={{ display: "flex", gap: "6px" }}>
                            {isEditingThisLabel ? (
                                <button
                                    type="button"
                                    onClick={saveLabelEdit}
                                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                                >
                                    <Check size={14} color="#099268" />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => startEditingLabel(sectionIdx, fieldIdx, field.label)}
                                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                                    title="Rename field label"
                                >
                                    <Pencil size={14} color="#495057" />
                                </button>
                            )}
                            {field.is_custom && (
                                <button
                                    type="button"
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        if (window.confirm(`Are you sure you want to delete custom field "${field.label}"? This will delete all saved data for this field.`)) {
                                            const token = localStorage.getItem('access_token');
                                            const cfRecord = customFields.find(cf => cf.fieldname === field.fieldname);
                                            if (cfRecord && cfRecord.id) {
                                                const res = await fetch(`${API_BASE_URL}/custom-fields/${cfRecord.id}`, {
                                                    method: "DELETE",
                                                    headers: { 'Authorization': 'Bearer ' + token }
                                                });
                                                if (res.ok) {
                                                    const updatedLayout = getActiveLayout().map(sec => {
                                                        return {
                                                            ...sec,
                                                            fields: sec.fields.filter(f => f.fieldname !== field.fieldname)
                                                        };
                                                    });
                                                    await saveCustomLayout(updatedLayout);
                                                    await fetchCustomFields();
                                                    fetchPropertySetters();
                                                }
                                            }
                                        }
                                    }}
                                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px" }}
                                    title="Delete custom field"
                                >
                                    <Trash2 size={14} color="#495057" />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {isEditingThisLabel ? (
                    <div className="form-group" style={{ margin: 0 }}>
                        <label style={{ fontSize: "11px", fontWeight: 600, color: "#495057", marginBottom: "4px" }}>Edit Label</label>
                        <input
                            type="text"
                            value={tempLabelValue}
                            onChange={(e) => setTempLabelValue(e.target.value)}
                            onBlur={saveLabelEdit}
                            onKeyDown={(e) => { if (e.key === 'Enter') saveLabelEdit(); }}
                            autoFocus
                            style={{
                                height: "36px",
                                fontSize: "13px",
                                padding: "0 10px",
                                border: "1.5px solid #099268",
                                borderRadius: "8px",
                                outline: "none"
                            }}
                        />
                    </div>
                ) : (
                    isDefaultField(field.fieldname) ? renderDefaultField(field.fieldname, field.label) : renderCustomField({ fieldname: field.fieldname, label: field.label, fieldtype: field.fieldtype, options: field.options })
                )}
            </div>
        );
    };

    /* Inline Click-to-Edit Summary Field for Live Summary sidebar */
    const EditableSummaryField = ({ label, value, fieldName, type = 'text', options = null, placeholder = '—', isCustom = false }) => {
        const [isEditing, setIsEditing] = useState(false);
        const [tempValue, setTempValue] = useState(value || '');

        useEffect(() => {
            setTempValue(value || '');
        }, [value]);

        const handleCommit = () => {
            setIsEditing(false);
            if (tempValue !== (value || '')) {
                if (isCustom) {
                    handleCustomChange(fieldName, tempValue);
                } else {
                    handleChange(fieldName, tempValue);
                }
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
                    options && Array.isArray(options) ? (
                        <select
                            value={tempValue}
                            onChange={(e) => {
                                const newVal = e.target.value;
                                setTempValue(newVal);
                                setIsEditing(false);
                                if (isCustom) {
                                    handleCustomChange(fieldName, newVal);
                                } else {
                                    handleChange(fieldName, newVal);
                                }
                            }}
                            onBlur={() => setIsEditing(false)}
                            autoFocus
                            style={{
                                fontSize: '11.5px',
                                padding: '2px 6px',
                                borderRadius: '5px',
                                border: '1px solid var(--clp-primary)',
                                background: 'var(--clp-input-bg, #ffffff)',
                                color: 'var(--clp-text-primary)',
                                outline: 'none',
                                maxWidth: '160px',
                                fontFamily: 'inherit'
                            }}
                        >
                            <option value="">Select...</option>
                            {options.map((opt) => {
                                const val = typeof opt === 'string' ? opt : (opt.name || opt.value || opt.label);
                                const lbl = typeof opt === 'string' ? opt : (opt.label || opt.name || opt.value);
                                return <option key={val} value={val}>{lbl}</option>;
                            })}
                        </select>
                    ) : (
                        <input
                            type={type}
                            value={tempValue}
                            onChange={(e) => setTempValue(e.target.value)}
                            onBlur={handleCommit}
                            onKeyDown={handleKeyDown}
                            autoFocus
                            placeholder={placeholder}
                            style={{
                                fontSize: '11.5px',
                                padding: '2px 6px',
                                borderRadius: '5px',
                                border: '1px solid var(--clp-primary)',
                                background: 'var(--clp-input-bg, #ffffff)',
                                color: 'var(--clp-text-primary)',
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
                            borderRadius: '3px'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.borderBottomColor = 'var(--clp-primary)';
                            e.currentTarget.style.backgroundColor = 'var(--clp-primary-tint, rgba(0,168,120,0.08))';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.borderBottomColor = 'transparent';
                            e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                    >
                        {value || placeholder}
                    </span>
                )}
            </div>
        );
    };

    if (loading) return (
        <><style>{css}</style>
            <div className="center"><div className="spinner" /></div></>
    );

    if (error) return (
        <><style>{css}</style>
            <div className="center">
                <div className="error-box">
                    <p>{error}</p>
                    <button className="retry-btn" onClick={fetchLead}>Retry</button>
                </div>
            </div></>
    );

    if (!form) return (
        <><style>{css}</style>
            <div className="center"><div className="spinner" /></div></>
    );

    return (
        <>
            <style>{css}</style>
            <div className="lead-page" style={{ background: 'var(--lp-bg-main)', color: 'var(--lp-text-primary)', height: '100%', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                {/* ── 1. PREMIUM COMPACT TOP HEADER ── */}
                <div className="clp-header">
                    {/* Header Left */}
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate('/leadlist')}
                            title="Go Back"
                        >
                            <div className="green-box" style={{ background: 'var(--lp-accent-primary)' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div className="clp-header-avatar" style={{
                            width: '32px', height: '32px', borderRadius: '8px',
                            background: 'linear-gradient(135deg, var(--lp-accent-primary) 0%, var(--lp-accent-hover) 100%)',
                            color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: '13px', boxShadow: '0 2px 6px rgba(0,168,120,0.2)', flexShrink: 0
                        }}>
                            {initials || "LD"}
                        </div>

                        <div className="clp-lead-name-col" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <div className="clp-lead-name-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className="clp-lead-name" style={{ fontSize: '15px', fontWeight: 650, lineHeight: '18px', color: 'var(--lp-text-primary)', letterSpacing: '-0.01em' }}>
                                    {form?.organizationName || form?.companyName || fullName || "Lead"}
                                </span>
                                {isDirty && (
                                    <span className="clp-unsaved-badge" style={{ height: '20px', padding: '1px 7px', background: '#fef3c7', color: '#92400e', borderRadius: '10px', fontSize: '10.5px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                                        Unsaved changes
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Header Right Actions */}
                    <div className="clp-header-actions">

                        {/* Status Dropdown */}
                        <div style={{ position: 'relative' }} ref={statusDropdownRef}>
                            <button
                                type="button"
                                className="clp-header-status-btn"
                                onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                                style={{
                                    height: '32px', minWidth: '92px', padding: '0 12px',
                                    background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-btn-secondary-border)', borderRadius: '8px',
                                    fontSize: '12px', fontWeight: 600, color: 'var(--lp-btn-secondary-text)', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px',
                                    transition: 'all 0.15s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-btn-secondary-hover)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'var(--lp-btn-secondary-bg)'}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <div style={{
                                        width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0,
                                        background: form.status === 'Lead' ? 'var(--lp-accent-primary)' : form.status === 'Open' ? '#3b82f6' : form.status === 'Converted' ? '#10b981' : form.status === 'Do Not Contact' ? '#ef4444' : '#f59e0b'
                                    }} />
                                    <span className="clp-status-btn-text">{form.status || "Lead"}</span>
                                </div>
                                <ChevronDown size={13} color="var(--lp-text-secondary)" className="clp-status-btn-chevron" />
                            </button>
                            {showStatusDropdown && (
                                <div style={{
                                    position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                                    background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                                    boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                                    minWidth: '170px', padding: '6px'
                                }}>
                                    {STATUS_OPTIONS.map((st) => (
                                        <div
                                            key={st}
                                            onClick={() => { handleChange('status', st); setShowStatusDropdown(false); }}
                                            style={{
                                                padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px',
                                                background: form.status === st ? 'var(--lp-dropdown-hover)' : 'transparent',
                                                color: 'var(--lp-dropdown-text)', fontWeight: form.status === st ? 600 : 500,
                                                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                            }}
                                        >
                                            {st}
                                            {form.status === st && <CheckCircle size={14} color="var(--lp-accent-primary)" />}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* More Menu (3 dots) */}
                        <div style={{ position: 'relative' }} ref={actionDropdownRef}>
                            <button
                                type="button"
                                className="clp-header-more-btn"
                                onClick={() => setShowActionDropdown(!showActionDropdown)}
                                style={{
                                    width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--lp-btn-secondary-border)',
                                    background: 'var(--lp-btn-secondary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', color: 'var(--lp-text-secondary)', transition: 'all 0.15s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-btn-secondary-hover)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'var(--lp-btn-secondary-bg)'}
                                title="More Options"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {showActionDropdown && (
                                <div style={{
                                    position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                                    background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                                    boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                                    minWidth: '170px', padding: '6px'
                                }}>
                                    <div
                                        onClick={() => { setShowActionDropdown(false); setViewMode(viewMode === 'edit' ? 'view' : 'edit'); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                    >
                                        <Pencil size={14} /> {viewMode === 'edit' ? 'View Mode' : 'Edit Lead'}
                                    </div>
                                    <div
                                        onClick={() => { setShowActionDropdown(false); setShowCustomizeModal(true); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                    >
                                        <Settings size={14} /> Customize Form
                                    </div>
                                    <div
                                        onClick={() => { setShowActionDropdown(false); setShowShareModal(true); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                    >
                                        <Share2 size={14} /> Share Lead
                                    </div>
                                    <div
                                        onClick={() => { setShowActionDropdown(false); setShowCallLogDrawer(true); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                    >
                                        <Phone size={14} color="var(--lp-accent-primary)" /> Call Log
                                    </div>
                                    <div
                                        onClick={() => { setShowActionDropdown(false); window.print(); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                    >
                                        <Printer size={14} /> Print
                                    </div>
                                    <div style={{ borderTop: '1px solid var(--lp-border)', margin: '4px 0' }} />
                                    <div
                                        onClick={async () => {
                                            setShowActionDropdown(false);
                                            await handleDeleteLead();
                                        }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px' }}
                                    >
                                        <Trash2 size={14} color="#ef4444" /> Delete Lead
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Save / Create Action */}
                        {isDirty ? (
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <Check size={13} strokeWidth={2.5} />
                                            {saving ? "Saving..." : isSmallScreen ? "Save" : "Save Changes"}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        ) : (
                            <div style={{ position: 'relative' }} ref={createDropdownRef}>
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={() => setShowCreateDropdown(!showCreateDropdown)}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <Plus size={13} strokeWidth={2.5} />
                                                {isSmallScreen ? "Save" : "Save Changes"}
                                                <ChevronDown size={13} className="clp-save-chevron" />
                                            </span>
                                        </div>
                                    </div>
                                </button>
                                {showCreateDropdown && (
                                    <div style={{
                                        position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                                        background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                                        boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                                        minWidth: '190px', padding: '6px'
                                    }}>
                                        <div
                                            onClick={() => { setShowCreateDropdown(false); handleConvertToOpportunity(); }}
                                            style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                        >
                                            <Briefcase size={14} color="#3b82f6" /> Opportunity
                                        </div>
                                        <div
                                            onClick={() => { setShowCreateDropdown(false); const quotationData = { lead_id: id, party: fullName || form?.organizationName || form?.firstName, customer_name: fullName || form?.organizationName || form?.firstName, company: form?.organizationName || form?.company, email: form?.email, phone: form?.phone || form?.mobileNo, mobile: form?.mobileNo, address: form?.addressLine1 ? `${form.addressLine1}${form.city ? ', ' + form.city : ''}${form.stateProvince ? ', ' + form.stateProvince : ''}` : '', address_line_1: form?.addressLine1 || '', address_line_2: form?.addressLine2 || '', city: form?.city || '', state: form?.stateProvince || '', country: form?.country || '', postal_code: form?.postalCode || '', currency: form?.currency || 'USD', source: form?.source || '', sales_person: form?.leadOwner || '', territory: form?.territory || '', industry: form?.industry || '', website: form?.website || '', notes: form?.notes || '' }; sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData)); saveCurrentState(); navigate(`/quotations/new?lead_id=${id}`); }}
                                            style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                        >
                                            <FileText size={14} color="var(--lp-accent-primary)" /> Quotation
                                        </div>
                                        <div
                                            onClick={() => { setShowCreateDropdown(false); setShowCreateCustomerModal(true); }}
                                            style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                        >
                                            <User size={14} color="#8b5cf6" /> Customer
                                        </div>
                                        <div style={{ borderTop: '1px solid var(--lp-border)', margin: '4px 0' }} />
                                        <div
                                            onClick={() => { setShowCreateDropdown(false); setShowNewTaskModal(true); }}
                                            style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                        >
                                            <CheckCircle size={14} color="#f59e0b" /> Add Task
                                        </div>
                                        <div
                                            onClick={() => { setShowCreateDropdown(false); setActiveStep('review_save'); setIsNotesTagsExpanded(true); setIsAddingNote(true); }}
                                            style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                        >
                                            <MessageSquare size={14} color="#06b6d4" /> Add Note
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── 2. METRIC CARDS STRIP ── */}
                <div className="clp-metric-strip">
                    {/* Card 1: Lead ID */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <FileText size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>LEAD ID</div>
                            <div className="clp-metric-value" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-text-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {form?.series || (id !== 'new' ? id : 'LD-NEW')}
                                </span>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const textToCopy = form?.series || (id !== 'new' ? id : '');
                                        if (textToCopy) {
                                            navigator.clipboard.writeText(textToCopy);
                                        }
                                    }}
                                    title="Copy Lead ID"
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: 'var(--lp-text-muted)',
                                        padding: '2px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderRadius: '4px',
                                        transition: 'color 0.15s'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.color = 'var(--lp-accent-primary)'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'var(--lp-text-muted)'}
                                >
                                    <Copy size={13} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Estimated Value */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            fontSize: '16px', fontWeight: 700
                        }}>
                            $
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <div className="clp-metric-label" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>ESTIMATED VALUE</div>
                            <div className="clp-metric-value" style={{ fontSize: '13px', fontWeight: 700, color: form.estimatedValue ? 'var(--lp-accent-primary)' : 'var(--lp-text-muted)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {form.estimatedValue ? new Intl.NumberFormat('en-US', { style: 'currency', currency: form.currency || 'USD', maximumFractionDigits: 0 }).format(form.estimatedValue) : '--'}
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Source */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <Globe size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <div className="clp-metric-label" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>SOURCE</div>
                            <div className="clp-metric-value" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-text-primary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {form.source || '--'}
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
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <div className="clp-metric-label" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>ASSIGNED TO</div>
                            <div className="clp-metric-value" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-text-primary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {form.assigned_to ? form.assigned_to.split('@')[0] : '--'}
                            </div>
                        </div>
                    </div>

                    {/* Card 5: Tags */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <Tag size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <div className="clp-metric-label" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>TAGS</div>
                            <div className="clp-metric-value" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--lp-text-secondary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                {tags && tags.length > 0 ? (
                                    <>
                                        <span style={{ padding: '1px 7px', background: 'var(--lp-tag-bg)', color: 'var(--lp-tag-color)', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>
                                            {tags[0].tag_name || tags[0].name || tags[0]}
                                        </span>
                                        {tags.length > 1 && (
                                            <span style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', fontWeight: 600 }}>+{tags.length - 1}</span>
                                        )}
                                    </>
                                ) : (
                                    <span style={{ color: 'var(--lp-text-muted)', fontWeight: 500 }}>No tags</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── 4. MAIN WORKSPACE CONTENT AREA WITH 2-COLUMN CLP LAYOUT ── */}
                <div className="clp-workspace">
                    <div className="clp-workspace-inner">
                        <div className="clp-main-content-layout">

                            {/* ── LEFT COLUMN: STEPPER + ACTIVE CARD + ACCORDIONS ── */}
                            <div className="clp-form-column">

                                {/* Stepper Bar */}
                                <div className="clp-stepper-bar">
                                    {STEP_CONFIG.map(step => {
                                        const isActive = activeStep === step.id;
                                        return (
                                            <div
                                                key={step.id}
                                                className={`clp-step-item ${isActive ? "active" : ""}`}
                                                onClick={() => setActiveStep(step.id)}
                                            >
                                                <div className="clp-step-badge">
                                                    {step.num}
                                                </div>
                                                <div className="clp-step-info">
                                                    <span className="clp-step-title">{step.title}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Active Step Section Card */}
                                {activeStep === "review_save" ? (
                                    /* REVIEW & SAVE STEP */
                                    <section id="sec-review_save" className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">06</div>
                                                <div className="clp-section-title-wrap">
                                                    <h2 className="clp-section-title">
                                                        [ 06 ] Review & Save Summary
                                                    </h2>
                                                    <p className="clp-section-desc">
                                                        Verify lead information and save changes
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="clp-section-body">
                                            <div className="clp-review-grid">
                                                {/* Review Card 1: Lead Identity */}
                                                <div className="clp-review-card">
                                                    <div className="clp-review-card-header">
                                                        <span className="clp-review-card-title"><User size={14} /> Lead Identity</span>
                                                        <button type="button" className="clp-review-edit-btn" onClick={() => setActiveStep("main_info")}>
                                                            <Edit3 size={12} /> Edit
                                                        </button>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Full Name:</span>
                                                        <span className="clp-review-value">{form?.salutation} {form?.firstName} {form?.lastName || ""}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Job Title:</span>
                                                        <span className="clp-review-value">{form?.jobTitle || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Lead Owner:</span>
                                                        <span className="clp-review-value">{form?.leadOwner || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Status:</span>
                                                        <span className="clp-review-value">{form?.status || "Lead"}</span>
                                                    </div>
                                                </div>

                                                {/* Review Card 2: Organization */}
                                                <div className="clp-review-card">
                                                    <div className="clp-review-card-header">
                                                        <span className="clp-review-card-title"><Building size={14} /> Organization</span>
                                                        <button type="button" className="clp-review-edit-btn" onClick={() => setActiveStep("organization")}>
                                                            <Edit3 size={12} /> Edit
                                                        </button>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Organization:</span>
                                                        <span className="clp-review-value">{form?.organizationName || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Territory:</span>
                                                        <span className="clp-review-value">{form?.territory || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Industry:</span>
                                                        <span className="clp-review-value">{form?.industry || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Currency:</span>
                                                        <span className="clp-review-value">{form?.currency || "USD"}</span>
                                                    </div>
                                                </div>

                                                {/* Review Card 3: Contact Channels */}
                                                <div className="clp-review-card">
                                                    <div className="clp-review-card-header">
                                                        <span className="clp-review-card-title"><Phone size={14} /> Contact Details</span>
                                                        <button type="button" className="clp-review-edit-btn" onClick={() => setActiveStep("contact_info")}>
                                                            <Edit3 size={12} /> Edit
                                                        </button>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Email:</span>
                                                        <span className="clp-review-value">{form?.email || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Mobile:</span>
                                                        <span className="clp-review-value">{form?.countryCode} {form?.mobileNo || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">WhatsApp:</span>
                                                        <span className="clp-review-value">{form?.whatsapp ? `${form?.whatsappCode || ""} ${form.whatsapp}` : "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Website:</span>
                                                        <span className="clp-review-value">{form?.website || "--"}</span>
                                                    </div>
                                                </div>

                                                {/* Review Card 4: Location */}
                                                <div className="clp-review-card">
                                                    <div className="clp-review-card-header">
                                                        <span className="clp-review-card-title"><MapPin size={14} /> Location</span>
                                                        <button type="button" className="clp-review-edit-btn" onClick={() => setActiveStep("address_contacts")}>
                                                            <Edit3 size={12} /> Edit
                                                        </button>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Address:</span>
                                                        <span className="clp-review-value">{form?.addressLine1 || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">City / State:</span>
                                                        <span className="clp-review-value">{form?.city || "--"}, {form?.stateProvince || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Country:</span>
                                                        <span className="clp-review-value">{form?.country || "--"}</span>
                                                    </div>
                                                    <div className="clp-review-row">
                                                        <span className="clp-review-label">Type:</span>
                                                        <span className="clp-review-value">{form?.addressType || "Office"}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Wizard Footer Navigation */}
                                            <div className="clp-section-footer">
                                                <button
                                                    type="button"
                                                    className="clp-btn clp-btn-primary"
                                                    onClick={handlePrevStep}
                                                    style={{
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
                                                    onClick={handleSave}
                                                    disabled={saving}
                                                >
                                                    {saving ? (
                                                        <>Saving...</>
                                                    ) : (
                                                        <>
                                                            <Check size={16} strokeWidth={2.5} />
                                                            Save Changes
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </section>
                                ) : (
                                    /* STANDARD ACTIVE STEP CARD */
                                    (() => {
                                        const currentSection = getActiveLayout().find(s => s.key === activeStep) || getActiveLayout()[0];
                                        const sectionIdx = getActiveLayout().findIndex(s => s.key === currentSection.key);
                                        const sectionNum = String(sectionIdx + 1).padStart(2, "0");

                                        return (
                                            <section
                                                key={currentSection.key}
                                                id={`sec-${currentSection.key}`}
                                                className="clp-section-card"
                                            >
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">
                                                            {isSectionComplete(currentSection.key) ? <Check size={14} /> : sectionNum}
                                                        </div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">
                                                                [ {sectionNum} ] {currentSection.label}
                                                            </h2>
                                                            <p className="clp-section-desc">
                                                                {currentSection.desc || `Enter details for ${currentSection.label}`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="clp-section-body">
                                                    {currentSection.key === 'additional_info' ? (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
                                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '12px 18px', width: '100%' }}>
                                                                {renderDefaultField('campaignName', 'Campaign Name')}
                                                                {renderDefaultField('company', 'Company')}
                                                            </div>
                                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '12px 18px', width: '100%' }}>
                                                                {renderDefaultField('disabled', 'Disabled')}
                                                                {renderDefaultField('unsubscribed', 'Unsubscribed')}
                                                                {renderDefaultField('blogSubscriber', 'Blog Subscriber')}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="clp-grid-3">
                                                            {currentSection.fields.map(field =>
                                                                renderDefaultField(field.fieldname, field.label, field.required)
                                                            )}
                                                        </div>
                                                    )}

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
                                                            onClick={handleNextStep}
                                                        >
                                                            Next
                                                            <ChevronRight size={15} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </section>
                                        );
                                    })()
                                )}

                                {/* ── COLLAPSIBLE CONNECTIONS ACCORDION ── */}
                                <div className={`clp-section-card ${!isConnectionsExpanded ? 'is-collapsed' : ''}`} style={{ marginTop: '4px' }}>
                                    <div
                                        className="clp-section-header"
                                        onClick={() => setIsConnectionsExpanded(prev => !prev)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">
                                                <Link size={13} />
                                            </div>
                                            <div className="clp-section-title-wrap">
                                                <h2 className="clp-section-title" style={{ fontSize: '14px' }}>
                                                    Connections
                                                </h2>
                                                <p className="clp-section-desc">
                                                    Linked customer ({customerCount}), quotation ({quotationCount}), and opportunity ({opportunityCount}) records
                                                </p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            {isConnectionsExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                        </div>
                                    </div>

                                    {isConnectionsExpanded && (
                                        <div className="clp-section-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '16px' }}>
                                            {/* Customer Connection Row */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div
                                                    style={{
                                                        flex: 1,
                                                        background: 'var(--lp-bg-card-secondary)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '10px 14px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        transition: 'border-color 0.15s, background 0.15s'
                                                    }}
                                                    onClick={() => {
                                                        sessionStorage.setItem('returnToLeadScreen', 'true');
                                                        navigate(`/customers?search=${encodeURIComponent(form?.organizationName || fullName || form?.firstName || '')}`);
                                                    }}
                                                    title="View linked customers"
                                                >
                                                    <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>Customer</span>
                                                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#ffffff', background: '#0284c7', padding: '2px 8px', borderRadius: '12px', minWidth: '22px', textAlign: 'center' }}>
                                                        {customerCount}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowCreateCustomerModal(true);
                                                    }}
                                                    style={{
                                                        background: 'var(--lp-btn-secondary-bg)',
                                                        border: '1px solid var(--lp-btn-secondary-border)',
                                                        borderRadius: '8px',
                                                        width: '38px',
                                                        height: '38px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        color: 'var(--lp-text-secondary)',
                                                        flexShrink: 0,
                                                        transition: 'all 0.15s'
                                                    }}
                                                    title="Create Customer from Lead"
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>

                                            {/* Quotation Connection Row */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div
                                                    style={{
                                                        flex: 1,
                                                        background: 'var(--lp-bg-card-secondary)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '10px 14px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        transition: 'border-color 0.15s, background 0.15s'
                                                    }}
                                                    onClick={() => {
                                                        sessionStorage.setItem('returnToLeadScreen', 'true');
                                                        navigate(`/quotations?lead_id=${id}`);
                                                    }}
                                                    title="View linked quotations"
                                                >
                                                    <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>Quotation</span>
                                                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#ffffff', background: '#0284c7', padding: '2px 8px', borderRadius: '12px', minWidth: '22px', textAlign: 'center' }}>
                                                        {quotationCount}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const quotationData = {
                                                            lead_id: id,
                                                            party: fullName || form?.organizationName || form?.firstName,
                                                            customer_name: fullName || form?.organizationName || form?.firstName,
                                                            company: form?.organizationName || form?.company,
                                                            email: form?.email,
                                                            phone: form?.phone || form?.mobileNo,
                                                            mobile: form?.mobileNo,
                                                            address: form?.addressLine1 ? `${form.addressLine1}${form.city ? ', ' + form.city : ''}${form.stateProvince ? ', ' + form.stateProvince : ''}` : '',
                                                            address_line_1: form?.addressLine1 || '',
                                                            address_line_2: form?.addressLine2 || '',
                                                            city: form?.city || '',
                                                            state: form?.stateProvince || '',
                                                            country: form?.country || '',
                                                            postal_code: form?.postalCode || '',
                                                            currency: form?.currency || 'USD',
                                                            source: form?.source || '',
                                                            sales_person: form?.leadOwner || '',
                                                            territory: form?.territory || '',
                                                            industry: form?.industry || '',
                                                            website: form?.website || '',
                                                            notes: form?.notes || ''
                                                        };
                                                        sessionStorage.setItem('quotationPrefillData', JSON.stringify(quotationData));
                                                        saveCurrentState();
                                                        navigate(`/quotations/new?lead_id=${id}`);
                                                    }}
                                                    style={{
                                                        background: 'var(--lp-btn-secondary-bg)',
                                                        border: '1px solid var(--lp-btn-secondary-border)',
                                                        borderRadius: '8px',
                                                        width: '38px',
                                                        height: '38px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        color: 'var(--lp-text-secondary)',
                                                        flexShrink: 0,
                                                        transition: 'all 0.15s'
                                                    }}
                                                    title="Create Quotation from Lead"
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>

                                            {/* Opportunity Connection Row */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div
                                                    style={{
                                                        flex: 1,
                                                        background: 'var(--lp-bg-card-secondary)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '10px 14px',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        transition: 'border-color 0.15s, background 0.15s'
                                                    }}
                                                    onClick={() => {
                                                        sessionStorage.setItem('returnToLeadScreen', 'true');
                                                        navigate(`/opportunity?lead_id=${id}`);
                                                    }}
                                                    title="View linked opportunities"
                                                >
                                                    <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>Opportunity</span>
                                                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#ffffff', background: '#0284c7', padding: '2px 8px', borderRadius: '12px', minWidth: '22px', textAlign: 'center' }}>
                                                        {opportunityCount}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        handleConvertToOpportunity();
                                                    }}
                                                    style={{
                                                        background: 'var(--lp-btn-secondary-bg)',
                                                        border: '1px solid var(--lp-btn-secondary-border)',
                                                        borderRadius: '8px',
                                                        width: '38px',
                                                        height: '38px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        color: 'var(--lp-text-secondary)',
                                                        flexShrink: 0,
                                                        transition: 'all 0.15s'
                                                    }}
                                                    title="Create Opportunity from Lead"
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* ── COLLAPSIBLE NOTES & TAGS ACCORDION ── */}
                                <div className={`clp-section-card ${!isNotesTagsExpanded ? 'is-collapsed' : ''}`} style={{ marginTop: '4px' }}>
                                    <div
                                        className="clp-section-header"
                                        onClick={() => setIsNotesTagsExpanded(prev => !prev)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">
                                                <MessageSquare size={13} />
                                            </div>
                                            <div className="clp-section-title-wrap">
                                                <h2 className="clp-section-title" style={{ fontSize: '14px' }}>
                                                    Notes & Tags
                                                </h2>
                                                <p className="clp-section-desc">
                                                    Manage notes ({notes.length}) and lead tags ({tags.length})
                                                </p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            {isNotesTagsExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                        </div>
                                    </div>

                                    {isNotesTagsExpanded && (
                                        <div className="clp-section-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            {/* Tags Bar inside Accordion */}
                                            <div style={{ padding: '12px 14px', background: 'var(--lp-bg-input)', border: '1px solid var(--lp-border)', borderRadius: '10px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>Tags ({tags.length})</span>
                                                    <button
                                                        onClick={() => setIsAddingTagInline(prev => !prev)}
                                                        style={{ background: 'none', border: 'none', color: 'var(--lp-accent-primary)', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                                                    >
                                                        + Add Tag
                                                    </button>
                                                </div>
                                                {isAddingTagInline && (
                                                    <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                                                        <input
                                                            type="text"
                                                            placeholder="Type tag & press Enter..."
                                                            value={inlineTagInput}
                                                            onChange={e => setInlineTagInput(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter' && inlineTagInput.trim()) {
                                                                    e.preventDefault();
                                                                    handleSaveTags(tags.map(t => t.name || t.tag_name || t).concat(inlineTagInput.trim()).join(', '));
                                                                    setInlineTagInput('');
                                                                    setIsAddingTagInline(false);
                                                                }
                                                            }}
                                                            autoFocus
                                                            style={{ flex: 1, padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--lp-accent-primary)', background: 'var(--lp-bg-card)', color: 'var(--lp-text-primary)', fontSize: '12px', outline: 'none' }}
                                                        />
                                                        <button
                                                            onClick={() => {
                                                                if (inlineTagInput.trim()) {
                                                                    handleSaveTags(tags.map(t => t.name || t.tag_name || t).concat(inlineTagInput.trim()).join(', '));
                                                                    setInlineTagInput('');
                                                                    setIsAddingTagInline(false);
                                                                }
                                                            }}
                                                            style={{ padding: '6px 12px', borderRadius: '6px', background: 'var(--lp-accent-primary)', color: '#fff', border: 'none', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                                                        >
                                                            Add
                                                        </button>
                                                    </div>
                                                )}
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                                    {tags.length > 0 ? tags.map(tag => (
                                                        <span key={tag.id || tag} style={{ padding: '3px 8px', background: 'var(--lp-tag-bg)', color: 'var(--lp-tag-color)', border: '1px solid var(--lp-border)', borderRadius: '12px', fontSize: '11px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                            {tag.tag_name || tag.name || tag}
                                                            <button onClick={() => handleRemoveTag(tag.id || tag)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--lp-text-muted)', fontSize: '11px' }}>×</button>
                                                        </span>
                                                    )) : (
                                                        <span style={{ fontSize: '12px', color: 'var(--lp-text-muted)' }}>No tags added yet.</span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Notes Box inside Accordion */}
                                            <div style={{ border: '1px solid var(--lp-border)', borderRadius: '10px', background: 'var(--lp-bg-card)', overflow: 'hidden' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--lp-border)' }}>
                                                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>Notes</span>
                                                    {!isAddingNote && (
                                                        <button
                                                            onClick={() => { setIsAddingNote(true); setEditingNoteId(null); setNoteInput(""); }}
                                                            style={{ background: 'none', border: 'none', color: 'var(--lp-accent-primary)', cursor: 'pointer', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            + New Note
                                                        </button>
                                                    )}
                                                </div>

                                                {isAddingNote && (
                                                    <div style={{ padding: '16px', background: 'var(--lp-bg-card)' }}>
                                                        <textarea
                                                            autoFocus
                                                            placeholder="Type your note here..."
                                                            value={noteInput}
                                                            onChange={(e) => setNoteInput(e.target.value)}
                                                            style={{ width: '100%', border: '1px solid var(--lp-border)', borderRadius: '8px', padding: '10px 14px', minHeight: '100px', fontSize: '13px', lineHeight: '1.5', color: 'var(--lp-text-primary)', background: 'var(--lp-bg-input)', outline: 'none', boxSizing: 'border-box' }}
                                                        />
                                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
                                                            <button
                                                                className="tb-btn"
                                                                style={{
                                                                    padding: '6px 14px',
                                                                    fontSize: '12px',
                                                                    background: 'var(--lp-btn-secondary-bg, #1B2634)',
                                                                    color: 'var(--lp-text-primary, #F1F5F9)',
                                                                    border: '1px solid var(--lp-border, #293646)',
                                                                    borderRadius: '8px',
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer'
                                                                }}
                                                                onClick={() => { setIsAddingNote(false); setEditingNoteId(null); setNoteInput(""); }}
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                className="save-btn"
                                                                style={{
                                                                    padding: '6px 18px',
                                                                    fontSize: '12px',
                                                                    background: 'var(--lp-accent-primary, #00A878)',
                                                                    color: '#ffffff',
                                                                    border: 'none',
                                                                    borderRadius: '8px',
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer'
                                                                }}
                                                                onClick={handleSaveNote}
                                                            >
                                                                {editingNoteId ? "Update Note" : "Save Note"}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {notes.length === 0 && !isAddingNote ? (
                                                    <div
                                                        onClick={() => { setIsAddingNote(true); setEditingNoteId(null); }}
                                                        style={{ padding: '24px', cursor: 'pointer', textAlign: 'center', color: 'var(--lp-text-muted)', fontSize: '13px' }}
                                                    >
                                                        No notes yet. Click here to add a note.
                                                    </div>
                                                ) : (
                                                    !isAddingNote && (
                                                        <div>
                                                            {notes.map((note, index) => (
                                                                <div key={note.id} style={{ display: 'flex', padding: '14px 16px', borderBottom: index === notes.length - 1 ? 'none' : '1px solid var(--lp-border-subtle)', alignItems: 'flex-start' }}>
                                                                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--lp-accent-soft)', color: 'var(--lp-accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, marginRight: '12px', flexShrink: 0 }}>
                                                                        {(note.user_email?.[0] || 'A').toUpperCase()}
                                                                    </div>
                                                                    <div style={{ flex: 1 }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                                                                            <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--lp-text-primary)' }}>{note.user_email || 'User'}</span>
                                                                            <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)' }}>{timeAgo(note.created_at)}</span>
                                                                        </div>
                                                                        <div style={{ color: 'var(--lp-text-secondary)', fontSize: '13px', lineHeight: '1.5' }} dangerouslySetInnerHTML={{ __html: note.content }} />
                                                                    </div>
                                                                    <div style={{ display: 'flex', gap: '6px', marginLeft: '12px' }}>
                                                                        <button onClick={() => deleteNote(note.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lp-text-muted)', padding: '2px' }}><Trash2 size={13} /></button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* ── COLLAPSIBLE ACTIVITIES ACCORDION (REDESIGNED TO REFERENCES) ── */}
                                <div className={`clp-section-card ${!isActivitiesExpanded ? 'is-collapsed' : ''}`} style={{ marginTop: '4px' }}>
                                    <div
                                        className="clp-section-header"
                                        onClick={() => setIsActivitiesExpanded(prev => !prev)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">
                                                <Clock size={13} />
                                            </div>
                                            <div className="clp-section-title-wrap">
                                                <h2 className="clp-section-title" style={{ fontSize: '14px' }}>
                                                    Activities & Events
                                                </h2>
                                                <p className="clp-section-desc">
                                                    Tasks ({tasks.length}), Events ({events.length}), and Audit log ({activities.length})
                                                </p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            {isActivitiesExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                        </div>
                                    </div>

                                    {isActivitiesExpanded && (() => {
                                        const now = new Date();

                                        // Compute metrics
                                        const liveNowEvents = events.filter(ev => {
                                            const start = new Date(ev.date || ev.start_time || ev.created_at);
                                            const end = ev.end_time ? new Date(ev.end_time) : new Date(start.getTime() + 60 * 60 * 1000);
                                            return start <= now && now <= end;
                                        });
                                        const liveNowCount = liveNowEvents.length;

                                        // Helper to safely parse task/event date
                                        const parseItemDate = (dateVal) => {
                                            if (!dateVal) return null;
                                            const d = new Date(dateVal);
                                            return isNaN(d.getTime()) ? null : d;
                                        };

                                        // Helper to get task due date string
                                        const getTaskDueDateStr = (t) => t.due_date || t.due || null;

                                        // Upcoming tasks: active tasks whose due date is in the future or not set
                                        const upcomingTasks = tasks.filter(t => {
                                            if (t.status === 'Completed') return false;
                                            const dStr = getTaskDueDateStr(t);
                                            if (!dStr) return true; // Keep undated tasks in upcoming
                                            const d = parseItemDate(dStr);
                                            return d ? d >= now : true;
                                        });

                                        const upcomingEvents = events.filter(ev => {
                                            const d = parseItemDate(ev.date || ev.start_time || ev.created_at);
                                            return d && d > now;
                                        });
                                        const upcomingCount = upcomingTasks.length + upcomingEvents.length;

                                        // Overdue tasks: non-completed tasks whose due date is strictly in the past
                                        const overdueTasks = tasks.filter(t => {
                                            if (t.status === 'Completed') return false;
                                            const dStr = getTaskDueDateStr(t);
                                            if (!dStr) return false;
                                            const d = parseItemDate(dStr);
                                            return d && d < now;
                                        });
                                        const overdueCount = overdueTasks.length;

                                        const completedTasks = tasks.filter(t => t.status === 'Completed');
                                        const completedEvents = events.filter(ev => {
                                            const end = ev.end_time ? parseItemDate(ev.end_time) : (parseItemDate(ev.date || ev.start_time || ev.created_at) ? new Date(parseItemDate(ev.date || ev.start_time || ev.created_at).getTime() + 60 * 60 * 1000) : null);
                                            return end && end < now;
                                        });
                                        const completedCount = completedTasks.length + completedEvents.length;

                                        const totalActivities = tasks.length + events.length;
                                        const completionPercentage = totalActivities > 0 ? Math.round((completedCount / totalActivities) * 100) : 0;

                                        // Helper to format date
                                        const formatActivityDateTime = (dateStr) => {
                                            if (!dateStr) return 'No date set';
                                            const d = parseItemDate(dateStr);
                                            if (!d) return 'No date set';
                                            return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
                                        };

                                        const getRelativeTimeText = (dateStr) => {
                                            if (!dateStr) return '';
                                            const d = parseItemDate(dateStr);
                                            if (!d) return '';
                                            const diffMs = d.getTime() - now.getTime();
                                            const diffHours = Math.round(diffMs / (1000 * 60 * 60));
                                            const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
                                            if (diffMs > 0) {
                                                if (Math.abs(diffHours) < 24) return `in ${Math.max(1, diffHours)} ${diffHours === 1 ? 'hour' : 'hours'}`;
                                                return `in ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;
                                            } else {
                                                if (Math.abs(diffHours) < 24) return `${Math.max(1, Math.abs(diffHours))}h ago`;
                                                return `${Math.abs(diffDays)}d ago`;
                                            }
                                        };

                                        // Live and Upcoming unified list
                                        const liveUpcomingItems = [
                                            ...liveNowEvents.map(ev => ({ ...ev, itemType: 'event', isLive: true, itemDate: parseItemDate(ev.date || ev.start_time || ev.created_at) || now })),
                                            ...upcomingEvents.map(ev => ({ ...ev, itemType: 'event', isLive: false, itemDate: parseItemDate(ev.date || ev.start_time || ev.created_at) || now })),
                                            ...upcomingTasks.map(t => {
                                                const dStr = getTaskDueDateStr(t);
                                                return {
                                                    ...t,
                                                    itemType: 'task',
                                                    isLive: false,
                                                    itemDate: parseItemDate(dStr) || new Date(9999, 11, 31)
                                                };
                                            })
                                        ].sort((a, b) => a.itemDate - b.itemDate);

                                        // Past unified list
                                        const pastItems = [
                                            ...overdueTasks.map(t => {
                                                const dStr = getTaskDueDateStr(t);
                                                return {
                                                    ...t,
                                                    itemType: 'task',
                                                    isOverdue: true,
                                                    itemDate: parseItemDate(dStr || t.created_at) || now
                                                };
                                            }),
                                            ...completedTasks.map(t => {
                                                const dStr = getTaskDueDateStr(t);
                                                return {
                                                    ...t,
                                                    itemType: 'task',
                                                    isCompleted: true,
                                                    itemDate: parseItemDate(t.completed_at || t.updated_at || dStr || t.created_at) || now
                                                };
                                            }),
                                            ...completedEvents.map(ev => ({ ...ev, itemType: 'event', isCompleted: true, itemDate: parseItemDate(ev.date || ev.start_time || ev.created_at) || now })),
                                            ...activities.map(act => ({ ...act, itemType: 'audit', itemDate: parseItemDate(act.created_at) || now }))
                                        ].sort((a, b) => b.itemDate - a.itemDate);

                                        // Filter logic
                                        const shouldShowItem = (item) => {
                                            if (activityFilter === 'all') return true;
                                            if (activityFilter === 'live_upcoming') return false; // Handled at section level
                                            if (activityFilter === 'past') return false; // Handled at section level
                                            if (activityFilter === 'tasks') return item.itemType === 'task';
                                            if (activityFilter === 'events') return item.itemType === 'event';
                                            if (activityFilter === 'emails') return item.itemType === 'email' || item.category === 'EMAIL' || item.type === 'email' || item.title?.toLowerCase().includes('email');
                                            return true;
                                        };

                                        // Helper to group items by date
                                        const groupItemsByDate = (itemsList) => {
                                            const grouped = {};
                                            itemsList.forEach(item => {
                                                const itemD = item.itemDate;
                                                const isToday = itemD.toDateString() === now.toDateString();
                                                const yesterday = new Date(now);
                                                yesterday.setDate(now.getDate() - 1);
                                                const isYesterday = itemD.toDateString() === yesterday.toDateString();

                                                let label = '';
                                                if (isToday) label = 'TODAY';
                                                else if (isYesterday) label = 'YESTERDAY';
                                                else label = itemD.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();

                                                if (!grouped[label]) {
                                                    grouped[label] = [];
                                                }
                                                grouped[label].push(item);
                                            });
                                            return grouped;
                                        };

                                        const filteredLiveUpcomingItems = liveUpcomingItems.filter(shouldShowItem);
                                        const inlineLiveUpcomingItems = filteredLiveUpcomingItems.slice(0, 5);
                                        const modalLiveUpcomingItems = filteredLiveUpcomingItems.filter(item => {
                                            if (!liveModalSearchQuery.trim()) return true;
                                            const q = liveModalSearchQuery.toLowerCase();
                                            const title = (item.title || item.summary || item.description || '').toLowerCase();
                                            const type = (item.itemType || item.category || '').toLowerCase();
                                            return title.includes(q) || type.includes(q);
                                        });

                                        // Shared Live & Upcoming Card Renderer
                                        const renderLiveUpcomingCardItem = (item, idx) => {
                                            const isTask = item.itemType === 'task';
                                            const meetLink = !isTask ? (item.hangoutLink || item.hangout_link || item.description?.match(/https:\/\/meet\.google\.com\/[a-z0-9-]+/i)?.[0]) : null;
                                            const taskDueDate = isTask ? (item.due_date || item.due) : null;
                                            const dateFormatted = formatActivityDateTime(isTask ? taskDueDate : (item.date || item.start_time));
                                            const relTime = getRelativeTimeText(isTask ? taskDueDate : (item.date || item.start_time));

                                            // Icon & palette by type
                                            let iconEl = <CalendarIcon size={14} />;
                                            let iconBg = 'rgba(99, 102, 241, 0.1)';
                                            let iconColor = '#6366f1';
                                            let typeLabel = isTask ? 'Task' : (item.category || 'Meeting');

                                            if (item.isLive) {
                                                typeLabel = 'Live Meeting';
                                                iconEl = <Radio size={14} />;
                                                iconBg = 'rgba(244, 63, 94, 0.12)';
                                                iconColor = '#f43f5e';
                                            } else if (isTask) {
                                                iconEl = <Clock size={14} />;
                                                iconBg = 'rgba(245, 158, 11, 0.12)';
                                                iconColor = '#f59e0b';
                                            } else if (meetLink) {
                                                iconEl = <Video size={14} />;
                                                iconBg = 'rgba(99, 102, 241, 0.12)';
                                                iconColor = '#6366f1';
                                            }

                                            return (
                                                <div
                                                    key={item.id || idx}
                                                    className="act-card-item"
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'flex-start',
                                                        gap: '10px',
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        border: item.isLive ? '1.5px solid rgba(244, 63, 94, 0.4)' : '1px solid var(--lp-border)',
                                                        background: item.isLive ? 'rgba(244, 63, 94, 0.02)' : 'var(--lp-bg-input)',
                                                        transition: 'all 0.15s ease'
                                                    }}
                                                >
                                                    {/* Icon container */}
                                                    <div style={{
                                                        width: '28px',
                                                        height: '28px',
                                                        borderRadius: '7px',
                                                        background: iconBg,
                                                        color: iconColor,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        marginTop: '1px'
                                                    }}>
                                                        {iconEl}
                                                    </div>

                                                    {/* Body */}
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        {/* Badges line */}
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '3px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                                                                <span style={{
                                                                    fontSize: '10px',
                                                                    fontWeight: 700,
                                                                    textTransform: 'uppercase',
                                                                    padding: '1px 6px',
                                                                    borderRadius: '4px',
                                                                    background: iconBg,
                                                                    color: iconColor
                                                                }}>
                                                                    {typeLabel}
                                                                </span>
                                                                <span style={{
                                                                    fontSize: '10px',
                                                                    fontWeight: 600,
                                                                    padding: '1px 6px',
                                                                    borderRadius: '4px',
                                                                    background: 'rgba(59, 130, 246, 0.1)',
                                                                    color: '#3b82f6'
                                                                }}>
                                                                    {item.status || (isTask ? 'Open' : 'Scheduled')}
                                                                </span>
                                                                {item.priority && (
                                                                    <span style={{
                                                                        fontSize: '10px',
                                                                        fontWeight: 600,
                                                                        padding: '1px 6px',
                                                                        borderRadius: '4px',
                                                                        background: item.priority === 'High' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(100, 116, 139, 0.1)',
                                                                        color: item.priority === 'High' ? '#ef4444' : 'var(--lp-text-secondary)'
                                                                    }}>
                                                                        {item.priority}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {/* Action button */}
                                                            <button
                                                                onClick={() => {
                                                                    if (isTask) deleteTask(item.id);
                                                                    else deleteEvent(item);
                                                                }}
                                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lp-text-muted)', padding: '1px' }}
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={12} onMouseEnter={e => e.currentTarget.style.color = '#ef4444'} onMouseLeave={e => e.currentTarget.style.color = 'var(--lp-text-muted)'} />
                                                            </button>
                                                        </div>

                                                        {/* Title */}
                                                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--lp-text-primary)', marginBottom: '2px', lineHeight: 1.3 }}>
                                                            {item.title || item.summary || 'Scheduled Activity'}
                                                        </div>

                                                        {/* Description */}
                                                        {item.description && (
                                                            <div style={{ fontSize: '11.5px', color: 'var(--lp-text-secondary)', marginBottom: '3px', lineHeight: 1.3 }}>
                                                                {item.description}
                                                            </div>
                                                        )}

                                                        {/* Date & relative badge */}
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--lp-text-secondary)', flexWrap: 'wrap' }}>
                                                            <span>{dateFormatted}</span>
                                                            {relTime && (
                                                                <span style={{
                                                                    fontSize: '10px',
                                                                    fontWeight: 600,
                                                                    color: item.isLive ? '#f43f5e' : 'var(--lp-accent-primary)',
                                                                    background: item.isLive ? 'rgba(244, 63, 94, 0.1)' : 'rgba(99, 102, 241, 0.08)',
                                                                    padding: '1px 5px',
                                                                    borderRadius: '4px'
                                                                }}>
                                                                    {item.isLive ? 'Live now' : `· ${relTime}`}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Footer: Google Meet Link & Attendees */}
                                                        {meetLink && (
                                                            <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid var(--lp-border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                                                                <a
                                                                    href={meetLink}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    style={{
                                                                        display: 'inline-flex',
                                                                        alignItems: 'center',
                                                                        gap: '5px',
                                                                        padding: '3px 9px',
                                                                        background: '#00832d',
                                                                        color: '#ffffff',
                                                                        borderRadius: '5px',
                                                                        fontSize: '11px',
                                                                        fontWeight: 600,
                                                                        textDecoration: 'none'
                                                                    }}
                                                                >
                                                                    <Video size={12} />
                                                                    <span>Join Google Meet</span>
                                                                </a>

                                                                <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                    <Users size={11} />
                                                                    <span>{Array.isArray(item.attendees) ? `${item.attendees.length} attendees` : '1 attendee'}</span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        };

                                        const filteredPastItems = pastItems.filter(shouldShowItem);
                                        // Inline section shows at most 5 items
                                        const inlinePastItems = filteredPastItems.slice(0, 5);
                                        const inlinePastGroupedByDate = groupItemsByDate(inlinePastItems);

                                        // Grouped map for modal (with search filtering)
                                        const modalPastItems = filteredPastItems.filter(item => {
                                            if (!pastModalSearchQuery.trim()) return true;
                                            const q = pastModalSearchQuery.toLowerCase();
                                            const title = (item.title || item.summary || item.description || item.action || '').toLowerCase();
                                            const user = (item.user_email || '').toLowerCase();
                                            const type = (item.itemType || item.category || '').toLowerCase();
                                            return title.includes(q) || user.includes(q) || type.includes(q);
                                        });
                                        const modalPastGroupedByDate = groupItemsByDate(modalPastItems);

                                        // Shared Past Activity Card Renderer
                                        const renderPastActivityItem = (item, iIdx) => {
                                            const isAudit = item.itemType === 'audit';
                                            const isTask = item.itemType === 'task';
                                            const isOverdue = item.isOverdue;
                                            const isCompleted = item.isCompleted || (!isOverdue && !isAudit);

                                            let typeName = isAudit ? 'Audit Log' : (isTask ? 'Task' : (item.category || 'Event'));
                                            if (!isAudit && !isTask && item.category?.toLowerCase() === 'meeting') typeName = 'Meeting';
                                            if (!isAudit && (item.category?.toLowerCase() === 'follow-up' || item.title?.toLowerCase().includes('follow-up') || item.title?.toLowerCase().includes('follow up'))) typeName = 'Follow-up';

                                            let itemIcon = <CalendarIcon size={16} />;
                                            let iconBg = 'rgba(139, 92, 246, 0.12)';
                                            let iconColor = '#8b5cf6';
                                            let badgeBg = 'rgba(139, 92, 246, 0.12)';
                                            let badgeColor = '#8b5cf6';

                                            if (typeName === 'Follow-up') {
                                                itemIcon = <Repeat size={16} />;
                                                iconBg = 'rgba(236, 72, 153, 0.12)';
                                                iconColor = '#ec4899';
                                                badgeBg = 'rgba(236, 72, 153, 0.12)';
                                                badgeColor = '#ec4899';
                                            } else if (typeName === 'Meeting') {
                                                itemIcon = <Users size={16} />;
                                                iconBg = 'rgba(99, 102, 241, 0.12)';
                                                iconColor = '#6366f1';
                                                badgeBg = 'rgba(99, 102, 241, 0.12)';
                                                badgeColor = '#6366f1';
                                            } else if (isTask) {
                                                itemIcon = <Clock size={16} />;
                                                iconBg = 'rgba(245, 158, 11, 0.12)';
                                                iconColor = '#f59e0b';
                                                badgeBg = 'rgba(245, 158, 11, 0.12)';
                                                badgeColor = '#f59e0b';
                                            } else if (isAudit) {
                                                itemIcon = <History size={16} />;
                                                iconBg = 'rgba(100, 116, 139, 0.12)';
                                                iconColor = '#64748b';
                                                badgeBg = 'rgba(100, 116, 139, 0.12)';
                                                badgeColor = '#64748b';
                                            }

                                            const dateObj = new Date(item.itemDate);
                                            const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                            const formattedTime = dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
                                            const fullDateTime = `${formattedDate} · ${formattedTime}`;
                                            const relTime = timeAgo(dateObj);

                                            const attendeeCount = Array.isArray(item.attendees) ? item.attendees.length : (item.attendee_count || (typeName === 'Meeting' ? 2 : 0));

                                            return (
                                                <div
                                                    key={item.id || iIdx}
                                                    className="act-card-item"
                                                    style={{
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        background: 'var(--lp-bg-card)',
                                                        padding: '8px 12px',
                                                        display: 'flex',
                                                        alignItems: 'flex-start',
                                                        gap: '10px',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '28px',
                                                        height: '28px',
                                                        borderRadius: '7px',
                                                        background: iconBg,
                                                        color: iconColor,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        marginTop: '1px'
                                                    }}>
                                                        {itemIcon}
                                                    </div>

                                                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                                                                <span style={{
                                                                    fontSize: '10px',
                                                                    fontWeight: 700,
                                                                    padding: '1px 6px',
                                                                    borderRadius: '4px',
                                                                    background: badgeBg,
                                                                    color: badgeColor
                                                                }}>
                                                                    {typeName}
                                                                </span>

                                                                {isOverdue ? (
                                                                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                                                                        Overdue
                                                                    </span>
                                                                ) : isCompleted ? (
                                                                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', gap: '3px' }}>
                                                                        Completed
                                                                    </span>
                                                                ) : null}

                                                                {item.priority && (
                                                                    <span style={{
                                                                        fontSize: '10px',
                                                                        fontWeight: 700,
                                                                        padding: '1px 6px',
                                                                        borderRadius: '4px',
                                                                        background: item.priority === 'High' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(100, 116, 139, 0.1)',
                                                                        color: item.priority === 'High' ? '#ef4444' : 'var(--lp-text-secondary)'
                                                                    }}>
                                                                        {item.priority}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                                {!isAudit && (
                                                                    <button
                                                                        onClick={() => {
                                                                            if (isTask) deleteTask(item.id);
                                                                            else deleteEvent(item);
                                                                        }}
                                                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lp-text-muted)', padding: '2px' }}
                                                                        title="Delete"
                                                                    >
                                                                        <Trash2 size={13} onMouseEnter={e => e.currentTarget.style.color = '#ef4444'} onMouseLeave={e => e.currentTarget.style.color = 'var(--lp-text-muted)'} />
                                                                    </button>
                                                                )}
                                                                <button style={{ background: 'none', border: 'none', color: 'var(--lp-text-muted)', cursor: 'pointer', padding: '2px' }}>
                                                                    <MoreHorizontal size={15} />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="act-card-title" style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--lp-text-primary)', lineHeight: 1.3 }}>
                                                            {isAudit ? (
                                                                <>
                                                                    <span style={{ fontWeight: 700 }}>{item.user_email === currentUserEmail ? 'You' : item.user_email}</span>{' '}
                                                                    <span style={{ fontWeight: 400, color: 'var(--lp-text-secondary)' }}>{item.description || item.action || 'updated lead'}</span>
                                                                </>
                                                            ) : (
                                                                item.title || item.summary || 'Completed Activity'
                                                            )}
                                                        </div>

                                                        {!isAudit && item.description && (
                                                            <div className="act-card-desc" style={{ fontSize: '11.5px', color: 'var(--lp-text-secondary)', lineHeight: 1.35 }}>
                                                                {item.description}
                                                            </div>
                                                        )}

                                                        <div className="act-card-meta" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--lp-text-secondary)', marginTop: '1px', flexWrap: 'wrap' }}>
                                                            <Clock size={11} color="var(--lp-text-muted)" />
                                                            <span style={{ fontWeight: 600, color: 'var(--lp-text-primary)' }}>{fullDateTime}</span>
                                                            <span>·</span>
                                                            <span style={{ color: 'var(--lp-text-muted)' }}>{relTime}</span>
                                                            {item.duration && (
                                                                <>
                                                                    <span>·</span>
                                                                    <span style={{ color: 'var(--lp-text-muted)' }}>{item.duration}</span>
                                                                </>
                                                            )}
                                                        </div>

                                                        {(item.location || attendeeCount > 0) && (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '2px', flexWrap: 'wrap' }}>
                                                                {item.location && (
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', color: 'var(--lp-text-secondary)' }}>
                                                                        <MapPin size={11} color="var(--lp-text-muted)" />
                                                                        <span>{item.location}</span>
                                                                    </div>
                                                                )}
                                                                {attendeeCount > 0 && (
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                                                            <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#6366f1', color: '#fff', fontSize: '9px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyItems: 'center', border: '1.5px solid var(--lp-bg-card)' }}>M</div>
                                                                            <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#8b5cf6', color: '#fff', fontSize: '9px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyItems: 'center', border: '1.5px solid var(--lp-bg-card)', marginLeft: '-5px' }}>P</div>
                                                                        </div>
                                                                        <span style={{ fontSize: '11.5px', color: 'var(--lp-text-secondary)' }}>{attendeeCount} attendees</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {(item.outcome || (item.notes && item.notes.length > 0)) && (
                                                            <div style={{
                                                                marginTop: '4px',
                                                                padding: '6px 10px',
                                                                background: 'rgba(16, 185, 129, 0.07)',
                                                                border: '1px solid rgba(16, 185, 129, 0.25)',
                                                                borderRadius: '6px',
                                                                fontSize: '11.5px',
                                                                color: '#065f46',
                                                                lineHeight: 1.35
                                                            }}>
                                                                <strong>Outcome:</strong> {item.outcome || (Array.isArray(item.notes) ? item.notes[0]?.note : item.notes)}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        };

                                        return (
                                            <div className="clp-section-body act-section-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '20px' }}>

                                                {/* ── 1. TOP SUMMARY CARDS (REFERENCE 1) ── */}
                                                <div className="act-summary-grid">
                                                    {/* Card 1: Live now */}
                                                    <div className="act-summary-card" style={{
                                                        background: 'var(--lp-bg-card)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '6px 12px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                                                    }}>
                                                        <div>
                                                            <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', fontWeight: 500, marginBottom: '1px' }}>Live now</div>
                                                            <div className="act-summary-val" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', lineHeight: 1.15 }}>{liveNowCount}</div>
                                                        </div>
                                                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <Radio size={14} />
                                                        </div>
                                                    </div>

                                                    {/* Card 2: Upcoming */}
                                                    <div className="act-summary-card" style={{
                                                        background: 'var(--lp-bg-card)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '6px 12px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                                                    }}>
                                                        <div>
                                                            <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', fontWeight: 500, marginBottom: '1px' }}>Upcoming</div>
                                                            <div className="act-summary-val" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', lineHeight: 1.15 }}>{upcomingCount}</div>
                                                        </div>
                                                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <CalendarIcon size={14} />
                                                        </div>
                                                    </div>

                                                    {/* Card 3: Overdue */}
                                                    <div className="act-summary-card" style={{
                                                        background: 'var(--lp-bg-card)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '6px 12px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                                                    }}>
                                                        <div>
                                                            <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', fontWeight: 500, marginBottom: '1px' }}>Overdue</div>
                                                            <div className="act-summary-val" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', lineHeight: 1.15 }}>{overdueCount}</div>
                                                        </div>
                                                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <AlertTriangle size={14} />
                                                        </div>
                                                    </div>

                                                    {/* Card 4: Completed */}
                                                    <div className="act-summary-card" style={{
                                                        background: 'var(--lp-bg-card)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '6px 12px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                                                    }}>
                                                        <div>
                                                            <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', fontWeight: 500, marginBottom: '1px' }}>Completed</div>
                                                            <div className="act-summary-val" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', lineHeight: 1.15 }}>{completedCount}</div>
                                                        </div>
                                                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <CheckCircle2 size={14} />
                                                        </div>
                                                    </div>

                                                    {/* Card 5: Completion percentage */}
                                                    <div className="act-summary-card" style={{
                                                        background: 'var(--lp-bg-card)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '8px',
                                                        padding: '6px 12px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                                                    }}>
                                                        <div>
                                                            <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', fontWeight: 500, marginBottom: '1px' }}>Completion</div>
                                                            <div className="act-summary-val" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', lineHeight: 1.15 }}>{completionPercentage}%</div>
                                                        </div>
                                                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <TrendingUp size={14} />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* ── 2. ACTIVITIES & EVENTS HEADER ACTIONS (REFERENCE 1) ── */}
                                                <div className="act-header-row">
                                                    <div>
                                                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', margin: '0 0 4px 0' }}>
                                                            Activities & Events
                                                        </h3>
                                                        <p style={{ fontSize: '12.5px', color: 'var(--lp-text-secondary)', margin: 0 }}>
                                                            Tasks ({tasks.length}), Events ({events.length}), and Audit log ({activities.length})
                                                        </p>
                                                    </div>

                                                    <div className="act-header-btns">
                                                        {/* AI Summary Button */}
                                                        <button
                                                            onClick={() => setShowAiSummaryModal(true)}
                                                            className="act-action-btn"
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '5px',
                                                                padding: '4px 10px',
                                                                height: '28px',
                                                                borderRadius: '6px',
                                                                border: 'none',
                                                                background: '#5d55fa',
                                                                color: '#ffffff',
                                                                fontSize: '11.5px',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                                boxShadow: '0 1px 2px rgba(93, 85, 250, 0.2)',
                                                                transition: 'all 0.15s ease'
                                                            }}
                                                            onMouseEnter={e => e.currentTarget.style.background = '#4e45f8'}
                                                            onMouseLeave={e => e.currentTarget.style.background = '#5d55fa'}
                                                        >
                                                            <Sparkles size={12} />
                                                            AI Summary
                                                        </button>

                                                        {/* Google Calendar Status / Sync */}
                                                        {(gcalStatus?.connected || gcalStatus?.is_connected || gcalStatus?.email || gcalStatus?.gcal_email) ? (
                                                            <div
                                                                className="act-action-btn"
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '5px',
                                                                    padding: '4px 9px',
                                                                    height: '28px',
                                                                    borderRadius: '6px',
                                                                    border: '1px solid rgba(16, 185, 129, 0.3)',
                                                                    background: 'rgba(16, 185, 129, 0.08)',
                                                                    fontSize: '11px',
                                                                    fontWeight: 600,
                                                                    color: '#059669'
                                                                }}
                                                                title={gcalStatus?.gcal_email || gcalStatus?.email || 'Google Calendar connected'}
                                                            >
                                                                <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" alt="" width="12" />
                                                                <span>✓ Connected</span>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => googleLogin()}
                                                                className="act-action-btn"
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '5px',
                                                                    padding: '4px 9px',
                                                                    height: '28px',
                                                                    borderRadius: '6px',
                                                                    border: '1px solid var(--lp-border)',
                                                                    background: 'var(--lp-btn-secondary-bg)',
                                                                    fontSize: '11px',
                                                                    fontWeight: 600,
                                                                    color: 'var(--lp-text-primary)',
                                                                    cursor: 'pointer'
                                                                }}
                                                            >
                                                                <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" alt="" width="12" /> Sync GCal
                                                            </button>
                                                        )}

                                                        {/* + Task */}
                                                        <button
                                                            onClick={() => { window.dispatchEvent(new Event("closeAllDropdowns")); setShowNewTaskModal(true); }}
                                                            className="act-action-btn"
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                                padding: '4px 10px',
                                                                height: '28px',
                                                                borderRadius: '6px',
                                                                border: 'none',
                                                                background: '#5d55fa',
                                                                color: '#ffffff',
                                                                fontSize: '11.5px',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                                boxShadow: '0 1px 2px rgba(93, 85, 250, 0.2)',
                                                                transition: 'all 0.15s ease'
                                                            }}
                                                            onMouseEnter={e => e.currentTarget.style.background = '#4e45f8'}
                                                            onMouseLeave={e => e.currentTarget.style.background = '#5d55fa'}
                                                        >
                                                            <Plus size={13} /> Task
                                                        </button>

                                                        {/* Event */}
                                                        <button
                                                            onClick={() => { window.dispatchEvent(new Event("closeAllDropdowns")); setShowNewEventModal(true); }}
                                                            className="act-action-btn"
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                                padding: '4px 10px',
                                                                height: '28px',
                                                                borderRadius: '6px',
                                                                border: 'none',
                                                                background: '#5d55fa',
                                                                color: '#ffffff',
                                                                fontSize: '11.5px',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                                boxShadow: '0 1px 2px rgba(93, 85, 250, 0.2)',
                                                                transition: 'all 0.15s ease'
                                                            }}
                                                            onMouseEnter={e => e.currentTarget.style.background = '#4e45f8'}
                                                            onMouseLeave={e => e.currentTarget.style.background = '#5d55fa'}
                                                        >
                                                            <CalendarPlus size={13} /> Event
                                                        </button>

                                                        {/* Email */}
                                                        <button
                                                            onClick={() => { window.dispatchEvent(new Event("closeAllDropdowns")); setShowEmailDrawer(true); }}
                                                            className="act-action-btn"
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                                padding: '4px 10px',
                                                                height: '28px',
                                                                borderRadius: '6px',
                                                                border: 'none',
                                                                background: '#5d55fa',
                                                                color: '#ffffff',
                                                                fontSize: '11.5px',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                                boxShadow: '0 1px 2px rgba(93, 85, 250, 0.2)',
                                                                transition: 'all 0.15s ease'
                                                            }}
                                                            onMouseEnter={e => e.currentTarget.style.background = '#4e45f8'}
                                                            onMouseLeave={e => e.currentTarget.style.background = '#5d55fa'}
                                                        >
                                                            <Mail size={13} /> Email
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* ── 3. FILTER TABS (REFERENCE 1) ── */}
                                                <div className="act-filter-bar" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', padding: '2px 0' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--lp-text-secondary)', fontSize: '11.5px', fontWeight: 600, marginRight: '2px', flexShrink: 0 }}>
                                                        <Filter size={12} />
                                                        <span>Filter:</span>
                                                    </div>

                                                    {[
                                                        { id: 'all', label: 'All' },
                                                        { id: 'live_upcoming', label: 'Live & Upcoming' },
                                                        { id: 'past', label: 'Past' },
                                                        { id: 'tasks', label: 'Tasks' },
                                                        { id: 'events', label: 'Events' },
                                                        { id: 'emails', label: 'Emails' }
                                                    ].map(tab => {
                                                        const active = activityFilter === tab.id;
                                                        return (
                                                            <button
                                                                key={tab.id}
                                                                onClick={() => setActivityFilter(tab.id)}
                                                                className="act-filter-btn"
                                                                style={{
                                                                    padding: '3px 10px',
                                                                    height: '24px',
                                                                    borderRadius: '12px',
                                                                    fontSize: '11px',
                                                                    fontWeight: active ? 600 : 500,
                                                                    border: active ? '1px solid var(--lp-accent-primary)' : '1px solid var(--lp-border)',
                                                                    background: active ? 'var(--lp-accent-primary)' : 'var(--lp-bg-input)',
                                                                    color: active ? '#ffffff' : 'var(--lp-text-secondary)',
                                                                    cursor: 'pointer',
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    lineHeight: 1,
                                                                    transition: 'all 0.15s ease'
                                                                }}
                                                            >
                                                                {tab.label}
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                {/* ── 4. LIVE & UPCOMING SECTION (REFERENCE 2) ── */}
                                                {(activityFilter === 'all' || activityFilter === 'live_upcoming' || activityFilter === 'tasks' || activityFilter === 'events' || activityFilter === 'emails') && (
                                                    <div style={{
                                                        background: 'var(--lp-bg-card)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '12px',
                                                        overflow: 'hidden',
                                                        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                                                    }}>
                                                        {/* Section Header with badge & Hide/Reveal button */}
                                                        <div
                                                            style={{
                                                                padding: '14px 18px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                borderBottom: isLiveUpcomingExpanded ? '1px solid var(--lp-border-subtle)' : 'none',
                                                                background: 'var(--lp-bg-card)'
                                                            }}
                                                        >
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                                <div style={{
                                                                    width: '28px',
                                                                    height: '28px',
                                                                    borderRadius: '8px',
                                                                    background: 'rgba(244, 63, 94, 0.1)',
                                                                    color: '#f43f5e',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center'
                                                                }}>
                                                                    <Radio size={16} />
                                                                </div>
                                                                <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>
                                                                    Live & Upcoming
                                                                </span>
                                                                <span style={{
                                                                    fontSize: '11px',
                                                                    fontWeight: 600,
                                                                    padding: '2px 8px',
                                                                    borderRadius: '12px',
                                                                    background: 'var(--lp-bg-input)',
                                                                    color: 'var(--lp-text-secondary)',
                                                                    border: '1px solid var(--lp-border)'
                                                                }}>
                                                                    {liveUpcomingItems.filter(shouldShowItem).length} {liveUpcomingItems.filter(shouldShowItem).length === 1 ? 'item' : 'items'}
                                                                </span>
                                                            </div>

                                                            <button
                                                                onClick={() => setIsLiveUpcomingExpanded(prev => !prev)}
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '5px',
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    color: 'var(--lp-text-secondary)',
                                                                    fontSize: '12px',
                                                                    fontWeight: 500,
                                                                    cursor: 'pointer'
                                                                }}
                                                            >
                                                                {isLiveUpcomingExpanded ? (
                                                                    <>
                                                                        <EyeOff size={13} />
                                                                        <span>Hide</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Eye size={13} />
                                                                        <span>Reveal</span>
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>

                                                        {/* Expanded cards */}
                                                        {isLiveUpcomingExpanded && (
                                                            <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                                {filteredLiveUpcomingItems.length === 0 ? (
                                                                    <div style={{ textAlign: 'center', padding: '18px 0', color: 'var(--lp-text-muted)', fontSize: '12.5px' }}>
                                                                        No live or upcoming activities scheduled.
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                        {inlineLiveUpcomingItems.map((item, idx) => renderLiveUpcomingCardItem(item, idx))}

                                                                        {/* Show More Button if more than 5 items */}
                                                                        {filteredLiveUpcomingItems.length > 5 && (
                                                                            <div style={{
                                                                                display: 'flex',
                                                                                flexDirection: 'column',
                                                                                alignItems: 'center',
                                                                                justifyContent: 'center',
                                                                                gap: '6px',
                                                                                paddingTop: '10px',
                                                                                borderTop: '1px dashed var(--lp-border)',
                                                                                marginTop: '4px'
                                                                            }}>
                                                                                <div style={{ fontSize: '11.5px', color: 'var(--lp-text-muted)' }}>
                                                                                    Showing 5 of {filteredLiveUpcomingItems.length} live & upcoming activities
                                                                                </div>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => setShowAllLiveModal(true)}
                                                                                    className="past-show-more-btn"
                                                                                >
                                                                                    <Radio size={14} />
                                                                                    <span>View All Live & Upcoming ({filteredLiveUpcomingItems.length})</span>
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* ── 5. PAST TIMELINE SECTION (REFERENCE 3) ── */}
                                                {(activityFilter === 'all' || activityFilter === 'past' || activityFilter === 'tasks' || activityFilter === 'events') && (
                                                    <div style={{
                                                        background: 'var(--lp-bg-card)',
                                                        border: '1px solid var(--lp-border)',
                                                        borderRadius: '12px',
                                                        overflow: 'hidden',
                                                        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                                                    }}>
                                                        {/* Header with badge & Hide/Reveal */}
                                                        <div
                                                            className="past-section-header"
                                                            style={{
                                                                padding: '14px 18px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                borderBottom: isPastExpanded ? '1px solid var(--lp-border-subtle)' : 'none',
                                                                background: 'var(--lp-bg-card)'
                                                            }}
                                                        >
                                                            <div className="past-section-header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                                <div className="past-section-icon" style={{
                                                                    width: '28px',
                                                                    height: '28px',
                                                                    borderRadius: '8px',
                                                                    background: 'rgba(100, 116, 139, 0.12)',
                                                                    color: 'var(--lp-text-secondary)',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center'
                                                                }}>
                                                                    <History size={16} />
                                                                </div>
                                                                <span className="past-section-title" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>
                                                                    Past
                                                                </span>
                                                                <span className="past-section-badge" style={{
                                                                    fontSize: '11px',
                                                                    fontWeight: 600,
                                                                    padding: '2px 8px',
                                                                    borderRadius: '12px',
                                                                    background: 'var(--lp-bg-input)',
                                                                    color: 'var(--lp-text-secondary)',
                                                                    border: '1px solid var(--lp-border)'
                                                                }}>
                                                                    {pastItems.filter(shouldShowItem).length} {pastItems.filter(shouldShowItem).length === 1 ? 'item' : 'items'}
                                                                </span>
                                                            </div>

                                                            <button
                                                                onClick={() => setIsPastExpanded(prev => !prev)}
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '5px',
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    color: 'var(--lp-text-secondary)',
                                                                    fontSize: '12px',
                                                                    fontWeight: 500,
                                                                    cursor: 'pointer'
                                                                }}
                                                            >
                                                                {isPastExpanded ? (
                                                                    <>
                                                                        <EyeOff size={13} />
                                                                        <span>Hide</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Eye size={13} />
                                                                        <span>Reveal</span>
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>

                                                        {/* Expanded Date-Grouped Timeline */}
                                                        {isPastExpanded && (
                                                            <div style={{ padding: '12px 14px', position: 'relative' }}>
                                                                {Object.keys(inlinePastGroupedByDate).length === 0 ? (
                                                                    <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--lp-text-muted)', fontSize: '13px' }}>
                                                                        No past activities or history recorded yet.
                                                                    </div>
                                                                ) : (
                                                                    <div style={{ position: 'relative' }}>
                                                                        {/* Vertical timeline line */}
                                                                        <div style={{
                                                                            position: 'absolute',
                                                                            top: '8px',
                                                                            bottom: '8px',
                                                                            left: '11px',
                                                                            width: '2px',
                                                                            background: 'var(--lp-border-subtle)',
                                                                            zIndex: 1
                                                                        }} />

                                                                        {Object.entries(inlinePastGroupedByDate).map(([dateLabel, groupItems], gIdx) => {
                                                                            return (
                                                                                <div key={dateLabel + gIdx} style={{ marginBottom: '16px', position: 'relative', zIndex: 2 }}>
                                                                                    {/* Group Header Date pill */}
                                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                                                                        <div style={{
                                                                                            width: '20px',
                                                                                            height: '20px',
                                                                                            borderRadius: '50%',
                                                                                            background: 'var(--lp-bg-card)',
                                                                                            border: '2px solid var(--lp-accent-primary)',
                                                                                            display: 'flex',
                                                                                            alignItems: 'center',
                                                                                            justifyContent: 'center',
                                                                                            flexShrink: 0
                                                                                        }}>
                                                                                            <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--lp-accent-primary)' }} />
                                                                                        </div>
                                                                                        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-secondary)', letterSpacing: '0.4px' }}>
                                                                                            {dateLabel} · <span style={{ fontWeight: 500, color: 'var(--lp-text-muted)' }}>{groupItems.length} {groupItems.length === 1 ? 'item' : 'items'}</span>
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Group Items list */}
                                                                                    <div className="act-timeline-date-body" style={{ marginLeft: '28px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                                                        {groupItems.map((item, iIdx) => renderPastActivityItem(item, iIdx))}
                                                                                    </div>
                                                                                </div>
                                                                            );
                                                                        })}

                                                                        {/* Show More Button if more than 5 items */}
                                                                        {filteredPastItems.length > 5 && (
                                                                            <div style={{
                                                                                display: 'flex',
                                                                                flexDirection: 'column',
                                                                                alignItems: 'center',
                                                                                justifyContent: 'center',
                                                                                gap: '8px',
                                                                                paddingTop: '12px',
                                                                                borderTop: '1px dashed var(--lp-border)',
                                                                                marginTop: '8px'
                                                                            }}>
                                                                                <div style={{ fontSize: '12px', color: 'var(--lp-text-muted)' }}>
                                                                                    Showing 5 of {filteredPastItems.length} past activities
                                                                                </div>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => setShowAllPastModal(true)}
                                                                                    className="past-show-more-btn"
                                                                                >
                                                                                    <History size={15} />
                                                                                    <span>View All Past Activities ({filteredPastItems.length})</span>
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* ── 6. TEAM ON THIS LEAD & PRIMARY CONTACT (PRESERVED) ── */}
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', marginTop: '6px' }}>
                                                    {/* Team on this lead card */}
                                                    <div style={{ background: 'var(--lp-bg-card)', border: '1px solid var(--lp-border)', borderRadius: '10px', padding: '10px 14px' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                                                            <div>
                                                                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-text-primary)', margin: '0 0 1px 0', lineHeight: 1.2 }}>Team on this lead</h4>
                                                                <p style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', margin: 0, lineHeight: 1.2 }}>Assign colleagues for follow-up.</p>
                                                            </div>
                                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', marginRight: '4px' }} onClick={() => setShowShareModal(true)}>
                                                                    <Share2 size={13} color="var(--lp-text-secondary)" />
                                                                    <span style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--lp-text-secondary)' }}>Share</span>
                                                                </div>
                                                                <button
                                                                    onClick={() => setShowAssignColleagueModal(true)}
                                                                    style={{ height: '28px', padding: '0 10px', borderRadius: '6px', border: 'none', background: 'var(--lp-accent-primary)', color: '#fff', fontSize: '11.5px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                                                    <Plus size={13} /> Assign colleague
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div style={{ border: '1px solid var(--lp-border)', borderRadius: '8px', background: 'var(--lp-bg-input)', overflow: 'visible' }}>
                                                            {(() => {
                                                                const teamList = [];
                                                                if (form?.leadOwner) {
                                                                    teamList.push({ email: form.leadOwner, role: 'Owner' });
                                                                }
                                                                if (Array.isArray(form?.custom_fields?.team)) {
                                                                    form.custom_fields.team.forEach(t => {
                                                                        if (t.email !== form.leadOwner) teamList.push(t);
                                                                    });
                                                                }

                                                                if (teamList.length === 0) {
                                                                    return (
                                                                        <div style={{ padding: '8px 12px', color: 'var(--lp-text-secondary)', fontSize: '11.5px', textAlign: 'center' }}>
                                                                            No colleagues assigned.
                                                                        </div>
                                                                    );
                                                                }

                                                                return teamList.map((tm, idx) => {
                                                                    const ownerUser = users.find(u => u.email === tm.email) || { email: tm.email, first_name: tm.email.split('@')[0], last_name: '' };
                                                                    const isOwner = tm.role === 'Owner';
                                                                    return (
                                                                        <div key={tm.email + idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 12px', borderBottom: idx === teamList.length - 1 ? 'none' : '1px solid var(--lp-border)' }}>
                                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                                                <div style={{ width: '26px', height: '26px', minWidth: '26px', borderRadius: '50%', background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>
                                                                                    {ownerUser.first_name?.[0] || 'U'}{ownerUser.last_name?.[0] || ''}
                                                                                </div>
                                                                                <div>
                                                                                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--lp-text-primary)', lineHeight: 1.2 }}>{ownerUser.first_name} {ownerUser.last_name}</div>
                                                                                    <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', lineHeight: 1.2 }}>{isOwner ? 'Lead owner' : 'Team member'} · {ownerUser.email}</div>
                                                                                </div>
                                                                            </div>
                                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
                                                                                <button
                                                                                    onClick={() => setShowTeamRoleDropdown(showTeamRoleDropdown === tm.email ? null : tm.email)}
                                                                                    style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '24px', padding: '0 8px', borderRadius: '14px', border: '1px solid var(--lp-border)', background: 'var(--lp-btn-secondary-bg)', fontSize: '11px', fontWeight: 500, color: 'var(--lp-btn-secondary-text)', cursor: 'pointer' }}>
                                                                                    {tm.role} <ChevronDown size={11} />
                                                                                </button>

                                                                                {showTeamRoleDropdown === tm.email && (
                                                                                    <div style={{
                                                                                        position: 'absolute', top: '100%', right: '0px', width: '140px', zIndex: 50,
                                                                                        background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '8px',
                                                                                        marginTop: '4px', boxShadow: 'var(--lp-card-shadow)',
                                                                                        padding: '4px 0'
                                                                                    }}>
                                                                                        <div style={{ padding: '4px 10px', fontSize: '10px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase' }}>Change Role</div>
                                                                                        {['Editor', 'Viewer'].map(roleOption => (
                                                                                            <div
                                                                                                key={roleOption}
                                                                                                onClick={() => {
                                                                                                    if (!isOwner) {
                                                                                                        const newTeam = [...(form.custom_fields?.team || [])];
                                                                                                        const memberIndex = newTeam.findIndex(t => t.email === tm.email);
                                                                                                        if (memberIndex > -1) {
                                                                                                            newTeam[memberIndex].role = roleOption;
                                                                                                            handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
                                                                                                        }
                                                                                                    } else {
                                                                                                        alert('Cannot change role of Lead Owner here. Change Lead Owner first.');
                                                                                                    }
                                                                                                    setShowTeamRoleDropdown(null);
                                                                                                }}
                                                                                                style={{ padding: '5px 10px', fontSize: '11.5px', color: tm.role === roleOption ? 'var(--lp-accent-primary)' : 'var(--lp-dropdown-text)', background: tm.role === roleOption ? 'var(--lp-dropdown-hover)' : 'transparent', cursor: 'pointer' }}
                                                                                            >
                                                                                                {roleOption}
                                                                                            </div>
                                                                                        ))}
                                                                                        {!isOwner && (
                                                                                            <>
                                                                                                <div style={{ borderTop: '1px solid var(--lp-border)', margin: '4px 0' }} />
                                                                                                <div
                                                                                                    onClick={() => {
                                                                                                        const newTeam = (form.custom_fields?.team || []).filter(t => t.email !== tm.email);
                                                                                                        handleChange('custom_fields', { ...(form.custom_fields || {}), team: newTeam });
                                                                                                        setShowTeamRoleDropdown(null);
                                                                                                    }}
                                                                                                    style={{ padding: '5px 10px', fontSize: '11.5px', color: '#ef4444', cursor: 'pointer' }}
                                                                                                >
                                                                                                    Remove access
                                                                                                </div>
                                                                                            </>
                                                                                        )}
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                });
                                                            })()}
                                                        </div>
                                                    </div>

                                                    {/* Primary customer contact card */}
                                                    <div style={{ background: 'var(--lp-bg-card)', border: '1px solid var(--lp-border)', borderRadius: '10px', padding: '10px 14px' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                                                            <div>
                                                                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-text-primary)', margin: '0 0 1px 0', lineHeight: 1.2 }}>Primary contact</h4>
                                                                <p style={{ fontSize: '11px', color: 'var(--lp-text-secondary)', margin: 0, lineHeight: 1.2 }}>The main contact person for this lead.</p>
                                                            </div>
                                                            <button
                                                                onClick={() => { setActiveStep('contact_info'); }}
                                                                style={{ height: '28px', padding: '0 10px', borderRadius: '6px', border: '1px solid var(--lp-border)', background: 'var(--lp-btn-secondary-bg)', fontSize: '11.5px', fontWeight: 600, color: 'var(--lp-btn-secondary-text)', display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                                                <Plus size={13} /> Add contact
                                                            </button>
                                                        </div>

                                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                            {form?.firstName ? (
                                                                <div style={{ flex: '1 1 calc(50% - 8px)', minWidth: '240px', border: '1px solid var(--lp-border)', borderRadius: '8px', padding: '6px 12px', background: 'var(--lp-bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                                        <div style={{ width: '26px', height: '26px', minWidth: '26px', borderRadius: '50%', background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>
                                                                            {form.firstName?.[0]}{form.lastName?.[0]}
                                                                        </div>
                                                                        <div>
                                                                            <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--lp-text-primary)', lineHeight: 1.2 }}>{form.firstName} {form.lastName}</div>
                                                                            {form.jobTitle && <div style={{ fontSize: '10.5px', color: 'var(--lp-text-secondary)', lineHeight: 1.2 }}>{form.jobTitle}</div>}
                                                                            {form.email && <div style={{ fontSize: '10.5px', color: 'var(--lp-text-secondary)', lineHeight: 1.2 }}>{form.email}</div>}
                                                                        </div>
                                                                    </div>
                                                                    <div style={{ display: 'flex', gap: '8px', color: 'var(--lp-text-secondary)' }}>
                                                                        {form.email && <Mail size={13} cursor="pointer" onClick={() => window.open(`mailto:${form.email}`)} />}
                                                                        {form.mobileNo && <Phone size={13} cursor="pointer" onClick={() => window.open(`tel:${form.mobileNo}`)} />}
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div style={{ width: '100%', padding: '8px 12px', color: 'var(--lp-text-secondary)', fontSize: '11.5px', textAlign: 'center', border: '1px solid var(--lp-border)', borderRadius: '8px', background: 'var(--lp-bg-input)' }}>
                                                                    No contact details provided yet.
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* ── ALL PAST ACTIVITIES MODAL (CLEAN, NEAT & FULLY RESPONSIVE) ── */}
                                                {showAllPastModal && (
                                                    <div className="past-modal-overlay" onClick={() => setShowAllPastModal(false)}>
                                                        <div className="past-modal-card" onClick={(e) => e.stopPropagation()}>
                                                            {/* Header */}
                                                            <div className="past-modal-header">
                                                                <div className="past-modal-header-info" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                                    <div className="past-modal-header-icon" style={{
                                                                        width: '36px',
                                                                        height: '36px',
                                                                        borderRadius: '10px',
                                                                        background: 'rgba(100, 116, 139, 0.12)',
                                                                        color: 'var(--lp-text-secondary)',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        flexShrink: 0
                                                                    }}>
                                                                        <History size={18} />
                                                                    </div>
                                                                    <div>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                            <h3 className="past-modal-title" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', margin: 0 }}>
                                                                                All Past Activities
                                                                            </h3>
                                                                            <span className="past-modal-count-badge" style={{
                                                                                fontSize: '11px',
                                                                                fontWeight: 600,
                                                                                padding: '2px 8px',
                                                                                borderRadius: '12px',
                                                                                background: 'var(--lp-bg-input)',
                                                                                color: 'var(--lp-text-secondary)',
                                                                                border: '1px solid var(--lp-border)'
                                                                            }}>
                                                                                {filteredPastItems.length} items
                                                                            </span>
                                                                        </div>
                                                                        <p className="past-modal-subtitle" style={{ fontSize: '12px', color: 'var(--lp-text-secondary)', margin: '2px 0 0 0' }}>
                                                                            Complete historical timeline of tasks, events, and audit actions for this lead.
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                {/* Search bar inside header */}
                                                                <div className="past-modal-search">
                                                                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--lp-text-muted)', pointerEvents: 'none' }} />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Search past activities..."
                                                                        value={pastModalSearchQuery}
                                                                        onChange={(e) => setPastModalSearchQuery(e.target.value)}
                                                                        style={{
                                                                            width: '100%',
                                                                            padding: '7px 12px 7px 32px',
                                                                            fontSize: '12.5px',
                                                                            background: 'var(--lp-bg-input)',
                                                                            border: '1px solid var(--lp-border)',
                                                                            borderRadius: '8px',
                                                                            color: 'var(--lp-text-primary)',
                                                                            outline: 'none',
                                                                            transition: 'border-color 0.2s ease'
                                                                        }}
                                                                        onFocus={(e) => e.target.style.borderColor = 'var(--lp-accent-primary)'}
                                                                        onBlur={(e) => e.target.style.borderColor = 'var(--lp-border)'}
                                                                    />
                                                                    {pastModalSearchQuery && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setPastModalSearchQuery('')}
                                                                            style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--lp-text-muted)', cursor: 'pointer', padding: '2px', display: 'flex' }}
                                                                        >
                                                                            <X size={13} />
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                {/* Close Button */}
                                                                <button
                                                                    type="button"
                                                                    className="past-modal-close-btn"
                                                                    onClick={() => setShowAllPastModal(false)}
                                                                    style={{
                                                                        width: '32px',
                                                                        height: '32px',
                                                                        borderRadius: '8px',
                                                                        border: '1px solid var(--lp-border)',
                                                                        background: 'var(--lp-bg-input)',
                                                                        color: 'var(--lp-text-secondary)',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        cursor: 'pointer',
                                                                        transition: 'all 0.15s ease'
                                                                    }}
                                                                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = '#ef4444'; }}
                                                                    onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--lp-bg-input)'; e.currentTarget.style.color = 'var(--lp-text-secondary)'; }}
                                                                >
                                                                    <X size={16} />
                                                                </button>
                                                            </div>

                                                            {/* Modal Body: Scrollable Timeline */}
                                                            <div className="past-modal-body">
                                                                {Object.keys(modalPastGroupedByDate).length === 0 ? (
                                                                    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--lp-text-muted)' }}>
                                                                        <History size={32} style={{ opacity: 0.4, marginBottom: '10px' }} />
                                                                        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>
                                                                            No matching past activities found
                                                                        </div>
                                                                        <div style={{ fontSize: '12px', marginTop: '4px' }}>
                                                                            {pastModalSearchQuery ? 'Try clearing your search term.' : 'No past activity history recorded yet.'}
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <div style={{ position: 'relative' }}>
                                                                        {/* Vertical timeline line */}
                                                                        <div style={{
                                                                            position: 'absolute',
                                                                            top: '8px',
                                                                            bottom: '8px',
                                                                            left: '11px',
                                                                            width: '2px',
                                                                            background: 'var(--lp-border-subtle)',
                                                                            zIndex: 1
                                                                        }} />

                                                                        {Object.entries(modalPastGroupedByDate).map(([dateLabel, groupItems], gIdx) => (
                                                                            <div key={dateLabel + gIdx} style={{ marginBottom: '24px', position: 'relative', zIndex: 2 }}>
                                                                                {/* Date pill */}
                                                                                <div className="past-modal-date-row" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                                                                                    <div className="past-modal-date-dot" style={{
                                                                                        width: '24px',
                                                                                        height: '24px',
                                                                                        borderRadius: '50%',
                                                                                        background: 'var(--lp-bg-card)',
                                                                                        border: '2px solid var(--lp-accent-primary)',
                                                                                        display: 'flex',
                                                                                        alignItems: 'center',
                                                                                        justifyContent: 'center',
                                                                                        flexShrink: 0
                                                                                    }}>
                                                                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--lp-accent-primary)' }} />
                                                                                    </div>
                                                                                    <div className="past-modal-date-text" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--lp-text-secondary)', letterSpacing: '0.5px' }}>
                                                                                        {dateLabel} · <span style={{ fontWeight: 500, color: 'var(--lp-text-muted)' }}>{groupItems.length} {groupItems.length === 1 ? 'item' : 'items'}</span>
                                                                                    </div>
                                                                                </div>

                                                                                {/* Group items */}
                                                                                <div className="act-timeline-date-body past-modal-date-body" style={{ marginLeft: '34px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                                                    {groupItems.map((item, iIdx) => renderPastActivityItem(item, iIdx))}
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Footer */}
                                                            <div className="past-modal-footer" style={{
                                                                padding: '12px 24px',
                                                                borderTop: '1px solid var(--lp-border-subtle)',
                                                                background: 'var(--lp-bg-input)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                flexWrap: 'wrap',
                                                                gap: '10px'
                                                            }}>
                                                                <span className="past-modal-footer-count" style={{ fontSize: '12px', color: 'var(--lp-text-muted)' }}>
                                                                    Showing {modalPastItems.length} of {filteredPastItems.length} past items
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    className="past-modal-footer-btn"
                                                                    onClick={() => setShowAllPastModal(false)}
                                                                    style={{
                                                                        padding: '7px 18px',
                                                                        borderRadius: '8px',
                                                                        border: '1px solid var(--lp-border)',
                                                                        background: 'var(--lp-bg-card)',
                                                                        color: 'var(--lp-text-primary)',
                                                                        fontSize: '12.5px',
                                                                        fontWeight: 600,
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    Close
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* ── ALL LIVE & UPCOMING ACTIVITIES MODAL ── */}
                                                {showAllLiveModal && (
                                                    <div className="past-modal-overlay" onClick={() => setShowAllLiveModal(false)}>
                                                        <div className="past-modal-card" onClick={(e) => e.stopPropagation()}>
                                                            {/* Header */}
                                                            <div className="past-modal-header">
                                                                <div className="past-modal-header-info" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                                    <div className="past-modal-header-icon" style={{
                                                                        width: '36px',
                                                                        height: '36px',
                                                                        borderRadius: '10px',
                                                                        background: 'rgba(244, 63, 94, 0.12)',
                                                                        color: '#f43f5e',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        flexShrink: 0
                                                                    }}>
                                                                        <Radio size={18} />
                                                                    </div>
                                                                    <div>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                            <h3 className="past-modal-title" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)', margin: 0 }}>
                                                                                All Live & Upcoming Activities
                                                                            </h3>
                                                                            <span className="past-modal-count-badge" style={{
                                                                                fontSize: '11px',
                                                                                fontWeight: 600,
                                                                                padding: '2px 8px',
                                                                                borderRadius: '12px',
                                                                                background: 'var(--lp-bg-input)',
                                                                                color: 'var(--lp-text-secondary)',
                                                                                border: '1px solid var(--lp-border)'
                                                                            }}>
                                                                                {filteredLiveUpcomingItems.length} items
                                                                            </span>
                                                                        </div>
                                                                        <p className="past-modal-subtitle" style={{ fontSize: '12px', color: 'var(--lp-text-secondary)', margin: '2px 0 0 0' }}>
                                                                            All active live sessions and scheduled upcoming tasks & events for this lead.
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                {/* Search bar inside header */}
                                                                <div className="past-modal-search">
                                                                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--lp-text-muted)', pointerEvents: 'none' }} />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Search live & upcoming..."
                                                                        value={liveModalSearchQuery}
                                                                        onChange={(e) => setLiveModalSearchQuery(e.target.value)}
                                                                        style={{
                                                                            width: '100%',
                                                                            padding: '7px 12px 7px 32px',
                                                                            fontSize: '12.5px',
                                                                            background: 'var(--lp-bg-input)',
                                                                            border: '1px solid var(--lp-border)',
                                                                            borderRadius: '8px',
                                                                            color: 'var(--lp-text-primary)',
                                                                            outline: 'none',
                                                                            transition: 'border-color 0.2s ease'
                                                                        }}
                                                                        onFocus={(e) => e.target.style.borderColor = 'var(--lp-accent-primary)'}
                                                                        onBlur={(e) => e.target.style.borderColor = 'var(--lp-border)'}
                                                                    />
                                                                    {liveModalSearchQuery && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setLiveModalSearchQuery('')}
                                                                            style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--lp-text-muted)', cursor: 'pointer', padding: '2px', display: 'flex' }}
                                                                        >
                                                                            <X size={13} />
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                {/* Close Button */}
                                                                <button
                                                                    type="button"
                                                                    className="past-modal-close-btn"
                                                                    onClick={() => setShowAllLiveModal(false)}
                                                                    style={{
                                                                        width: '32px',
                                                                        height: '32px',
                                                                        borderRadius: '8px',
                                                                        border: '1px solid var(--lp-border)',
                                                                        background: 'var(--lp-bg-input)',
                                                                        color: 'var(--lp-text-secondary)',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        cursor: 'pointer',
                                                                        transition: 'all 0.15s ease'
                                                                    }}
                                                                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = '#ef4444'; }}
                                                                    onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--lp-bg-input)'; e.currentTarget.style.color = 'var(--lp-text-secondary)'; }}
                                                                >
                                                                    <X size={16} />
                                                                </button>
                                                            </div>

                                                            {/* Modal Body: Scrollable Cards */}
                                                            <div className="past-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '16px 20px' }}>
                                                                {modalLiveUpcomingItems.length === 0 ? (
                                                                    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--lp-text-muted)' }}>
                                                                        <Radio size={32} style={{ opacity: 0.4, marginBottom: '10px' }} />
                                                                        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>
                                                                            No matching live or upcoming activities found
                                                                        </div>
                                                                        <div style={{ fontSize: '12px', marginTop: '4px' }}>
                                                                            {liveModalSearchQuery ? 'Try clearing your search term.' : 'No live or upcoming activities scheduled.'}
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    modalLiveUpcomingItems.map((item, idx) => renderLiveUpcomingCardItem(item, idx))
                                                                )}
                                                            </div>

                                                            {/* Footer */}
                                                            <div className="past-modal-footer" style={{
                                                                padding: '12px 24px',
                                                                borderTop: '1px solid var(--lp-border-subtle)',
                                                                background: 'var(--lp-bg-input)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                flexWrap: 'wrap',
                                                                gap: '10px'
                                                            }}>
                                                                <span className="past-modal-footer-count" style={{ fontSize: '12px', color: 'var(--lp-text-muted)' }}>
                                                                    Showing {modalLiveUpcomingItems.length} of {filteredLiveUpcomingItems.length} live & upcoming items
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    className="past-modal-footer-btn"
                                                                    onClick={() => setShowAllLiveModal(false)}
                                                                    style={{
                                                                        padding: '7px 18px',
                                                                        borderRadius: '8px',
                                                                        border: '1px solid var(--lp-border)',
                                                                        background: 'var(--lp-bg-card)',
                                                                        color: 'var(--lp-text-primary)',
                                                                        fontSize: '12.5px',
                                                                        fontWeight: 600,
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    Close
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                            </div>
                                        );
                                    })()}
                                </div>

                            </div>

                            {/* ── RIGHT COLUMN: LIVE SUMMARY SIDEBAR ── */}
                            <aside className="clp-live-summary-sidebar">
                                {/* Header */}
                                <div className="clp-summary-header">
                                    <div className="clp-summary-header-left">
                                        <Sparkles size={16} className="clp-summary-sparkle-icon" />
                                        <span>Live Summary</span>
                                    </div>
                                    <span className="clp-summary-doctype-badge">Lead Details</span>
                                </div>

                                {/* 4 Action Buttons: Call, Email, Edit, Delete */}
                                <div className="clp-summary-actions-grid">
                                    <a
                                        href={form?.mobileNo ? `tel:${form?.countryCode || ""}${form?.mobileNo}` : undefined}
                                        className="clp-summary-action-btn"
                                        title="Call"
                                        style={{ pointerEvents: form?.mobileNo ? "auto" : "none" }}
                                        onClick={(e) => !form?.mobileNo && e.preventDefault()}
                                    >
                                        <span className="clp-summary-action-icon call"><Phone size={15} /></span>
                                        <span className="clp-summary-action-label">Call</span>
                                    </a>
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title="Email"
                                        onClick={() => setShowEmailDrawer(true)}
                                    >
                                        <span className="clp-summary-action-icon email"><Mail size={15} /></span>
                                        <span className="clp-summary-action-label">Email</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title="Customize Sidebar Fields"
                                        onClick={() => setShowFormBuilder(true)}
                                    >
                                        <span className="clp-summary-action-icon edit"><Edit3 size={15} /></span>
                                        <span className="clp-summary-action-label">Edit</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title="Delete Lead"
                                        onClick={handleDeleteLead}
                                    >
                                        <span className="clp-summary-action-icon delete"><Trash2 size={15} /></span>
                                        <span className="clp-summary-action-label">Delete</span>
                                    </button>
                                </div>

                                {/* Identity Header */}
                                <div style={{ padding: '14px 14px 10px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--clp-border-subtle)', background: 'var(--clp-card-bg)' }}>
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#f3e8ff', color: '#7e22ce', fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {((form?.firstName?.[0] || '') + (form?.lastName?.[0] || '')).toUpperCase() || 'L'}
                                        </div>
                                        <div style={{ position: 'absolute', bottom: -1, right: -1, width: '16px', height: '16px', borderRadius: '50%', background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Camera size={9} color="var(--clp-text-muted)" />
                                        </div>
                                    </div>
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--clp-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {fullName}
                                        </h3>
                                        <span style={{ fontSize: '11.5px', color: 'var(--clp-text-secondary)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {form?.email || form?.jobTitle || form?.organizationName || 'Lead Record'}
                                        </span>
                                    </div>
                                </div>

                                {/* Accordion Sections List */}
                                {/* Accordion Sections List */}
                                <div className="clp-summary-accordion-list">
                                    {/* Pipeline Accordion Section */}
                                    <div className={`clp-summary-section-box ${openSummarySection === "pipeline" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "pipeline" ? null : "pipeline")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "pipeline" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <GitBranch size={13} color="var(--clp-primary)" />
                                                <span>Pipeline</span>
                                            </div>
                                            <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '10px', fontSize: '10px' }}>
                                                {form?.status || 'Lead'}
                                            </span>
                                        </div>
                                        {openSummarySection === "pipeline" && (
                                            <div className="clp-summary-section-body">
                                                <div style={{ fontSize: '11px', color: 'var(--clp-text-muted)', marginBottom: '4px' }}>Move this lead forward:</div>
                                                {[
                                                    'Lead captured',
                                                    'First contact',
                                                    'Qualification call',
                                                    'Proposal sent',
                                                    'Contract signed'
                                                ].map((stage, idx) => {
                                                    const currentStatus = form?.status || 'Lead captured';
                                                    const isCurrent = currentStatus.toLowerCase() === stage.toLowerCase() || (idx === 0 && (currentStatus === 'Lead' || currentStatus === 'Lead captured'));
                                                    return (
                                                        <div
                                                            key={stage}
                                                            onClick={() => handleChange('status', stage)}
                                                            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '3px 0' }}
                                                        >
                                                            {isCurrent ? (
                                                                <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '2px solid var(--clp-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--clp-primary)' }} />
                                                                </div>
                                                            ) : (
                                                                <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '1.5px solid var(--clp-border)', flexShrink: 0 }} />
                                                            )}
                                                            <span style={{ fontSize: '12px', fontWeight: isCurrent ? 700 : 500, color: isCurrent ? 'var(--clp-text-primary)' : 'var(--clp-text-secondary)' }}>
                                                                {stage}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    {/* Section: Overview */}
                                    <div className={`clp-summary-section-box ${openSummarySection === "overview" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "overview" ? null : "overview")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "overview" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <LayoutDashboard size={13} color="var(--clp-primary)" />
                                                <span>Overview</span>
                                            </div>
                                            <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '10px', fontSize: '10px' }}>
                                                {form?.status || 'Lead'}
                                            </span>
                                        </div>
                                        {openSummarySection === "overview" && (
                                            <div className="clp-summary-section-body">
                                                <EditableSummaryField label="Status" value={form?.status || 'Lead'} fieldName="status" options={STATUS_OPTIONS} />
                                                <EditableSummaryField label="Lead Category" value={form?.leadCategory} fieldName="leadCategory" options={LEAD_CATEGORY_OPTIONS} />
                                                <EditableSummaryField label="Source" value={form?.source} fieldName="source" options={sourceOptions} />
                                                <EditableSummaryField label="Salutation" value={form?.salutation} fieldName="salutation" options={salutationOptions} />
                                                <EditableSummaryField label="First Name" value={form?.firstName} fieldName="firstName" />
                                                <EditableSummaryField label="Last Name" value={form?.lastName} fieldName="lastName" />
                                                <EditableSummaryField label="Job Title" value={form?.jobTitle} fieldName="jobTitle" />
                                                <EditableSummaryField label="Gender" value={form?.gender} fieldName="gender" options={genderOptions} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 1: Main Information */}
                                    <div className={`clp-summary-section-box ${activeStep === "main_info" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "main_info" ? null : "main_info")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "main_info" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <span>Main Information</span>
                                            </div>
                                            <span className={`clp-summary-count-badge ${getSectionFilledCount("main_info") > 0 ? "has-filled" : ""}`}>
                                                {getSectionFilledCount("main_info")}
                                            </span>
                                        </div>
                                        {openSummarySection === "main_info" && (
                                            <div className="clp-summary-section-body">
                                                <EditableSummaryField label="First Name" value={form?.firstName} fieldName="firstName" />
                                                <EditableSummaryField label="Last Name" value={form?.lastName} fieldName="lastName" />
                                                <EditableSummaryField label="Job Title" value={form?.jobTitle} fieldName="jobTitle" />
                                                <EditableSummaryField label="Owner" value={form?.leadOwner} fieldName="leadOwner" />
                                                <EditableSummaryField label="Status" value={form?.status || "Lead"} fieldName="status" options={STATUS_OPTIONS} />
                                                <EditableSummaryField label="Source" value={form?.source} fieldName="source" options={sourceOptions} />
                                                <button
                                                    type="button"
                                                    className="clp-summary-add-field-btn"
                                                    onClick={() => setActiveStep("main_info")}
                                                >
                                                    <Plus size={13} /> Add field
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 2: Organization */}
                                    <div className={`clp-summary-section-box ${activeStep === "organization" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "organization" ? null : "organization")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "organization" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <span>Organization</span>
                                            </div>
                                            <span className={`clp-summary-count-badge ${getSectionFilledCount("organization") > 0 ? "has-filled" : ""}`}>
                                                {getSectionFilledCount("organization")}
                                            </span>
                                        </div>
                                        {openSummarySection === "organization" && (
                                            <div className="clp-summary-section-body">
                                                <EditableSummaryField label="Organization" value={form?.organizationName} fieldName="organizationName" />
                                                <EditableSummaryField label="Industry" value={form?.industry} fieldName="industry" options={industryOptions} />
                                                <EditableSummaryField label="Territory" value={form?.territory} fieldName="territory" options={territoryOptions} />
                                                <EditableSummaryField label="Currency" value={form?.currency || "USD"} fieldName="currency" options={currencyOptions} />
                                                <button
                                                    type="button"
                                                    className="clp-summary-add-field-btn"
                                                    onClick={() => setActiveStep("organization")}
                                                >
                                                    <Plus size={13} /> Add field
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 3: Address Information */}
                                    <div className={`clp-summary-section-box ${activeStep === "address_contacts" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "address_contacts" ? null : "address_contacts")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "address_contacts" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <span>Address</span>
                                            </div>
                                            <span className={`clp-summary-count-badge ${getSectionFilledCount("address_contacts") > 0 ? "has-filled" : ""}`}>
                                                {getSectionFilledCount("address_contacts")}
                                            </span>
                                        </div>
                                        {openSummarySection === "address_contacts" && (
                                            <div className="clp-summary-section-body">
                                                <EditableSummaryField label="Address" value={form?.addressLine1} fieldName="addressLine1" />
                                                <EditableSummaryField label="City" value={form?.city} fieldName="city" />
                                                <EditableSummaryField label="State / Province" value={form?.stateProvince} fieldName="stateProvince" />
                                                <EditableSummaryField label="Country" value={form?.country} fieldName="country" options={countryOptions} />
                                                <EditableSummaryField label="Postal Code" value={form?.postalCode} fieldName="postalCode" />
                                                <button
                                                    type="button"
                                                    className="clp-summary-add-field-btn"
                                                    onClick={() => setActiveStep("address_contacts")}
                                                >
                                                    <Plus size={13} /> Add field
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 4: Contact Information */}
                                    <div className={`clp-summary-section-box ${activeStep === "contact_info" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "contact_info" ? null : "contact_info")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "contact_info" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <span>Contact</span>
                                            </div>
                                            <span className={`clp-summary-count-badge ${getSectionFilledCount("contact_info") > 0 ? "has-filled" : ""}`}>
                                                {getSectionFilledCount("contact_info")}
                                            </span>
                                        </div>
                                        {openSummarySection === "contact_info" && (
                                            <div className="clp-summary-section-body">
                                                <EditableSummaryField label="Email" value={form?.email} fieldName="email" type="email" />
                                                <EditableSummaryField label="Mobile" value={form?.mobileNo} fieldName="mobileNo" />
                                                <EditableSummaryField label="Phone" value={form?.phone} fieldName="phone" />
                                                <EditableSummaryField label="WhatsApp" value={form?.whatsapp} fieldName="whatsapp" />
                                                <EditableSummaryField label="Website" value={form?.website} fieldName="website" />
                                                <button
                                                    type="button"
                                                    className="clp-summary-add-field-btn"
                                                    onClick={() => setActiveStep("contact_info")}
                                                >
                                                    <Plus size={13} /> Add field
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 5: Additional Information */}
                                    <div className={`clp-summary-section-box ${activeStep === "additional_info" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "additional_info" ? null : "additional_info")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "additional_info" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <span>Additional</span>
                                            </div>
                                            <span className={`clp-summary-count-badge ${getSectionFilledCount("additional_info") > 0 ? "has-filled" : ""}`}>
                                                {getSectionFilledCount("additional_info")}
                                            </span>
                                        </div>
                                        {openSummarySection === "additional_info" && (
                                            <div className="clp-summary-section-body">
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Created Date</span>
                                                    <span className="clp-summary-field-val">
                                                        {form?.creationDate || (form?.created_at ? new Date(form.created_at).toLocaleDateString() : new Date().toLocaleDateString())}
                                                    </span>
                                                </div>
                                                <EditableSummaryField label="Campaign" value={form?.campaignName} fieldName="campaignName" options={campaignOptions} />
                                                <EditableSummaryField label="Company" value={form?.company} fieldName="company" />
                                                <button
                                                    type="button"
                                                    className="clp-summary-add-field-btn"
                                                    onClick={() => setActiveStep("additional_info")}
                                                >
                                                    <Plus size={13} /> Add field
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Section 6: Notes & Activities */}
                                    <div className={`clp-summary-section-box ${openSummarySection === "notes_activities" ? "is-active-step" : ""}`}>
                                        <div
                                            className="clp-summary-section-header"
                                            onClick={() => setOpenSummarySection(prev => prev === "notes_activities" ? null : "notes_activities")}
                                        >
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySection === "notes_activities" ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <Activity size={13} color="var(--clp-primary)" />
                                                <span>Notes & Activities</span>
                                            </div>
                                            <span className={`clp-summary-count-badge ${(notes.length + activities.length) > 0 ? "has-filled" : ""}`}>
                                                {notes.length + activities.length}
                                            </span>
                                        </div>
                                        {openSummarySection === "notes_activities" && (
                                            <div className="clp-summary-section-body" style={{ gap: '10px' }}>
                                                {/* Quick Add Note input */}
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--clp-text-primary)' }}>Notes ({notes.length})</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => { setActiveStep('review_save'); setIsNotesTagsExpanded(true); setIsAddingNote(true); }}
                                                            style={{ background: 'none', border: 'none', color: 'var(--clp-primary)', cursor: 'pointer', fontSize: '11px', fontWeight: 600, padding: 0 }}
                                                        >
                                                            + New Note
                                                        </button>
                                                    </div>
                                                    {notes.length === 0 ? (
                                                        <div style={{ fontSize: '11px', color: 'var(--clp-text-muted)', fontStyle: 'italic', padding: '4px 0' }}>No notes yet</div>
                                                    ) : (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '160px', overflowY: 'auto' }}>
                                                            {notes.slice(0, 4).map((note) => (
                                                                <div key={note.id} style={{ padding: '6px 8px', borderRadius: '6px', background: 'var(--clp-card-subtle)', border: '1px solid var(--clp-border-subtle)' }}>
                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                                                                        <span style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--clp-text-primary)' }}>{note.user_email?.split('@')[0] || 'User'}</span>
                                                                        <span style={{ fontSize: '10px', color: 'var(--clp-text-muted)' }}>{timeAgo(note.created_at)}</span>
                                                                    </div>
                                                                    <div style={{ fontSize: '11px', color: 'var(--clp-text-secondary)', lineHeight: 1.3 }} dangerouslySetInnerHTML={{ __html: note.content }} />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Recent Activity history list */}
                                                <div style={{ borderTop: '1px solid var(--clp-border-subtle)', paddingTop: '8px' }}>
                                                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--clp-text-primary)', marginBottom: '6px' }}>
                                                        Recent Activities ({activities.length})
                                                    </div>
                                                    {activitiesLoading ? (
                                                        <div style={{ fontSize: '11px', color: 'var(--clp-text-muted)' }}>Loading...</div>
                                                    ) : activities.length === 0 ? (
                                                        <div style={{ fontSize: '11px', color: 'var(--clp-text-muted)', fontStyle: 'italic' }}>No activity history yet</div>
                                                    ) : (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '150px', overflowY: 'auto' }}>
                                                            {activities.slice(0, 4).map((act, idx) => (
                                                                <div key={act.id || idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '11px' }}>
                                                                    <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--clp-primary)', marginTop: '5px', flexShrink: 0 }} />
                                                                    <div style={{ flex: 1, color: 'var(--clp-text-secondary)' }}>
                                                                        <span style={{ fontWeight: 600, color: 'var(--clp-text-primary)' }}>{act.user_email === currentUserEmail ? 'You' : (act.user_email?.split('@')[0] || 'User')}</span>{' '}
                                                                        <span>{act.description || act.action || 'updated lead'}</span>
                                                                        <span style={{ color: 'var(--clp-text-muted)', marginLeft: '4px', fontSize: '10px' }}>· {timeAgo(act.created_at)}</span>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Grouped Utility Card */}
                                    <div className="clp-summary-utility-card" style={{ marginTop: '4px' }}>
                                        {/* Assigned To */}
                                        <div className="clp-summary-util-row">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <User size={14} color="var(--clp-text-secondary)" />
                                                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-primary)' }}>Assigned To</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '11px', color: 'var(--clp-text-secondary)', maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {form?.assigned_to ? form.assigned_to.split('@')[0] : '--'}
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
                                                    <Paperclip size={14} color="var(--clp-text-secondary)" />
                                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-primary)' }}>Attachments</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--clp-text-secondary)' }}>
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
                                                        <div key={att.id || i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', fontSize: '11px', color: 'var(--clp-text-secondary)', background: 'var(--clp-card-subtle)', padding: '3px 6px', borderRadius: '6px' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                                                                {getFileIcon(att.file_name)}
                                                                <a
                                                                    href={att.file_path ? att.file_path : (att.url ? (att.url.startsWith('http') ? att.url : `${API_BASE_URL}${att.url}`) : '#')}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--clp-text-primary)', textDecoration: 'none' }}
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
                                                    <Tag size={14} color="var(--clp-text-secondary)" />
                                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-primary)' }}>Tags</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--clp-text-secondary)' }}>
                                                        {tags?.length || 0}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className="clp-summary-util-btn"
                                                        onClick={() => setIsAddingTagInline(prev => !prev)}
                                                        title="Add Tag"
                                                    >
                                                        <Plus size={13} />
                                                    </button>
                                                </div>
                                            </div>
                                            {isAddingTagInline && (
                                                <div style={{ display: 'flex', gap: '4px' }}>
                                                    <input
                                                        type="text"
                                                        placeholder="Tag & Enter..."
                                                        value={inlineTagInput}
                                                        onChange={e => setInlineTagInput(e.target.value)}
                                                        onKeyDown={e => {
                                                            if (e.key === 'Enter' && inlineTagInput.trim()) {
                                                                e.preventDefault();
                                                                handleSaveTags(tags.map(t => t.name || t.tag_name || t).concat(inlineTagInput.trim()).join(', '));
                                                                setInlineTagInput('');
                                                                setIsAddingTagInline(false);
                                                            }
                                                        }}
                                                        autoFocus
                                                        style={{ flex: 1, padding: '4px 8px', borderRadius: '5px', border: '1px solid var(--clp-primary)', background: 'var(--clp-input-bg)', color: 'var(--clp-text-primary)', fontSize: '11px', outline: 'none' }}
                                                    />
                                                </div>
                                            )}
                                            {tags && tags.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                    {tags.map((t, idx) => (
                                                        <span key={idx} style={{ fontSize: '10.5px', padding: '2px 6px', borderRadius: '10px', background: 'var(--lp-tag-bg)', color: 'var(--lp-tag-color)', border: '1px solid var(--clp-border)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                                            {t.tag_name || t.name || t}
                                                            <button onClick={() => handleRemoveTag(t.id || t)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--clp-text-muted)', fontSize: '10px' }}>×</button>
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Shared With */}
                                        <div className="clp-summary-util-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Users size={14} color="var(--clp-text-secondary)" />
                                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-primary)' }}>Shared With</span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--clp-text-secondary)' }}>
                                                        {(form?.custom_fields?.team || []).length}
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
                                            {(form?.custom_fields?.team || []).length > 0 && (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingTop: '2px' }}>
                                                    {(form.custom_fields.team).map((m, idx) => (
                                                        <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: 'var(--clp-text-secondary)', background: 'var(--clp-card-subtle)', padding: '3px 6px', borderRadius: '6px' }}>
                                                            <span style={{ fontWeight: 500, color: 'var(--clp-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                {m.email}
                                                            </span>
                                                            <span style={{ fontSize: '10px', color: 'var(--clp-text-muted)' }}>{m.role || 'Viewer'}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                </div>
                            </aside>

                        </div>
                    </div>
                </div>
            </div>



            {showCreateUserModal && (
                <div className="modal-overlay" onClick={() => {
                    setShowCreateUserModal(false);
                }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 1100, overflowY: 'auto', padding: '40px 20px' }}>
                    <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', maxWidth: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {/* Create New User Form */}
                        <div style={{ background: '#fff', borderRadius: '20px', width: '600px', maxWidth: '100%', padding: 0, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
                            <CreateUserModal
                                isOpen={showCreateUserModal}
                                onClose={() => setShowCreateUserModal(false)}
                                onSubmit={async (newUser) => {
                                    await fetchUsers();
                                    if (!form.leadOwner) {
                                        handleChange('leadOwner', newUser.email);
                                    } else {
                                        const currentTeam = form.custom_fields?.team || [];
                                        if (newUser.email !== form.leadOwner && !currentTeam.find(t => t.email === newUser.email)) {
                                            handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: newUser.email, role: 'Viewer' }] });
                                        }
                                    }
                                    setShowCreateUserModal(false);
                                }}
                                isEditing={false}
                                initialData={null}
                            />
                        </div>

                        {/* Existing Users List */}
                        <div style={{ background: '#fff', borderRadius: '20px', width: '380px', maxWidth: '100%', padding: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', display: 'flex', flexDirection: 'column', maxHeight: '80vh' }}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#0f172a' }}>Or select existing user</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', marginBottom: '16px' }}>
                                <Search size={15} color="#94a3b8" />
                                <input
                                    type="text"
                                    placeholder="Search existing users..."
                                    value={colleagueSearch}
                                    onChange={e => setColleagueSearch(e.target.value)}
                                    style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: '#1e293b', width: '100%' }}
                                />
                            </div>
                            <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', paddingRight: '4px' }}>
                                {users.filter(u => {
                                    const q = colleagueSearch.toLowerCase();
                                    return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
                                }).map(u => {
                                    const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}` || u.email?.[0]?.toUpperCase() || 'U';
                                    const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
                                    const isSelected = form.leadOwner === u.email || (form.custom_fields?.team || []).find(t => t.email === u.email);

                                    return (
                                        <div
                                            key={u.id}
                                            onClick={() => {
                                                if (!form.leadOwner) {
                                                    handleChange('leadOwner', u.email);
                                                } else {
                                                    const currentTeam = form.custom_fields?.team || [];
                                                    if (u.email !== form.leadOwner && !currentTeam.find(t => t.email === u.email)) {
                                                        handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: u.email, role: 'Viewer' }] });
                                                    }
                                                }
                                                setShowCreateUserModal(false);
                                            }}
                                            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', background: isSelected ? '#f0fdf4' : 'transparent', border: isSelected ? '1px solid #bbf7d0' : '1px solid transparent', transition: 'all 0.15s' }}
                                            onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f8fafc'; }}
                                            onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                                        >
                                            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: isSelected ? '#d1fae5' : '#e0e7ff', color: isSelected ? '#059669' : '#4361ee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                                                {initials}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>{fullName}</div>
                                                <div style={{ fontSize: '12px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                                            </div>
                                            {isSelected && <CheckCircle size={16} color="#059669" />}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}



            {/* DIRECT CREATE */}

            {showCreateOpportunityModal && (
                <CreateOpportunityModal
                    isOpen={showCreateOpportunityModal}
                    onClose={() => {
                        console.log("Closing opportunity modal from + button");
                        setShowCreateOpportunityModal(false);
                        // Clear any saved state
                        sessionStorage.removeItem('opportunityModalFormData');
                        sessionStorage.removeItem('opportunityModalOpen');
                    }}
                    onSubmit={async (formData) => {
                        console.log("Saving new opportunity from lead:", formData);
                        // three
                        try {
                            const payload = {
                                ...formData,          // Spreads all fields built by the modal
                                lead_id: id,          // Current Lead ID link cheyyunnu
                                opportunity_from: "Lead"
                            };

                            const token = localStorage.getItem('access_token');
                            const searchParams = new URLSearchParams(window.location.search);
                            const schemaParam = searchParams.get('schema');
                            let url = `${API_BASE_URL}/opportunities`;
                            if (schemaParam) {
                                url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
                            }

                            const response = await fetch(url, {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                    "Authorization": token ? `Bearer ${token}` : ""
                                },
                                body: JSON.stringify(payload),
                            });

                            if (!response.ok) throw new Error("Failed to create opportunity");
                            const savedOpportunity = await response.json();
                            console.log("Opportunity successfully saved:", savedOpportunity);

                            // Update lead status to Opportunity
                            try {
                                const statusRes = await fetch(`${API_BASE_URL}/leads/${id}/status`, {
                                    method: "PUT",
                                    headers: {
                                        "Content-Type": "application/json",
                                        "Authorization": token ? `Bearer ${token}` : ""
                                    },
                                    body: JSON.stringify({ status: "Opportunity" }),
                                });
                                if (statusRes.ok) {
                                    await fetchLead();
                                }
                            } catch (e) {
                                console.error("Failed to update lead status during conversion:", e);
                            }

                            // two
                            // Immediately update count & recent opportunities
                            setOpportunityCount(prev => prev + 1);
                            setRecentOpportunities(prev => [savedOpportunity, ...prev]);

                            // setShowCreateOpportunityModal(false);
                            alert("Opportunity successfully created!");
                            // navigate('/opportunity');

                        } catch (error) {
                            console.error("Failed to create opportunity:", error);
                            alert("Failed to create opportunity: " + error.message);
                            // setShowCreateOpportunityModal(false);
                        }
                    }}

                    initialData={{
                        title: "",
                        party: form?.organizationName || fullName || form?.firstName,
                        leadName: form?.organizationName || fullName || form?.firstName,
                        company: form?.organizationName || form?.company,
                        source: form?.source,
                        opportunityOwner: form?.leadOwner,
                        assignedTo: form?.assigned_to,
                        assigned_to: form?.assigned_to,
                        lead_id: id,
                        industry: form?.industry,
                        marketSegment: form?.marketSegment,
                        territory: form?.territory,
                        country: form?.country,
                        stateProvince: form?.stateProvince,
                        city: form?.city,
                        website: form?.website,
                        annualRevenue: form?.annualRevenue,
                        noOfEmployees: form?.noOfEmployees,
                        opportunity_from: "Lead",
                        status: "Open",
                        probability: 50,
                        email: form?.email,
                        contactEmail: form?.email,
                        phone: form?.phone || form?.mobileNo,
                        contactPhone: form?.phone || form?.mobileNo,
                        contactPerson: fullName || form?.firstName,
                    }}
                    isEditing={false}
                />
            )}






            {/* CONVERT */}
            {isConvertModalOpen && (
                <CreateOpportunityModal
                    isOpen={isConvertModalOpen}
                    onClose={() => {
                        setIsConvertModalOpen(false);
                        setConvertModalData(null);
                        sessionStorage.removeItem('leadModalFormData');
                        sessionStorage.removeItem('leadModalOpen');
                        sessionStorage.removeItem('navigatingFromModal');
                    }}
                    onSubmit={async (formData) => {
                        console.log("Converting lead to opportunity with data:", formData);
                        try {
                            const payload = {
                                ...formData,          // Spreads all fields built by the modal
                                lead_id: id,          // Current Lead ID link cheyyunnu
                                opportunity_from: "Lead"
                            };

                            const token = localStorage.getItem('access_token');
                            const searchParams = new URLSearchParams(window.location.search);
                            const schemaParam = searchParams.get('schema');
                            let url = `${API_BASE_URL}/opportunities`;
                            if (schemaParam) {
                                url = `${API_BASE_URL}/opportunities?company_schema=${schemaParam}`;
                            }



                            const response = await fetch(url, {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                    "Authorization": token ? `Bearer ${token}` : ""
                                },
                                body: JSON.stringify(payload),
                            });

                            if (!response.ok) throw new Error("Failed to create opportunity");
                            const savedOpportunity = await response.json();
                            console.log("Opportunity successfully saved from conversion:", savedOpportunity);

                            // Update lead status to Opportunity
                            try {
                                const statusRes = await fetch(`${API_BASE_URL}/leads/${id}/status`, {
                                    method: "PUT",
                                    headers: {
                                        "Content-Type": "application/json",
                                        "Authorization": token ? `Bearer ${token}` : ""
                                    },
                                    body: JSON.stringify({ status: "Opportunity" }),
                                });
                                if (statusRes.ok) {
                                    await fetchLead();
                                }
                            } catch (e) {
                                console.error("Failed to update lead status during conversion:", e);
                            }
                            // one
                            // Immediately update count & recent opportunities
                            setOpportunityCount(prev => prev + 1);
                            setRecentOpportunities(prev => [savedOpportunity, ...prev]);

                            // setIsConvertModalOpen(false);
                            // setConvertModalData(null);
                            sessionStorage.removeItem('leadModalFormData');
                            sessionStorage.removeItem('leadModalOpen');
                            sessionStorage.removeItem('navigatingFromModal');

                            // navigate('/opportunity');
                            alert("Lead successfully converted to Opportunity!");

                        } catch (error) {
                            console.error("Failed to create opportunity on conversion:", error);
                            alert("Failed to create opportunity: " + error.message);
                            // setIsConvertModalOpen(false);
                            // setConvertModalData(null);
                        }
                    }}

                    initialData={convertModalData || {
                        title: "",
                        party: form?.organizationName || fullName || form?.firstName,
                        leadName: form?.organizationName || fullName || form?.firstName,
                        company: form?.organizationName || form?.company,
                        source: form?.source,
                        opportunityOwner: form?.leadOwner,
                        assignedTo: form?.assigned_to,
                        assigned_to: form?.assigned_to,
                        lead_id: id,
                        industry: form?.industry,
                        marketSegment: form?.marketSegment,
                        market_segment: form?.marketSegment,
                        territory: form?.territory,
                        country: form?.country,
                        stateProvince: form?.stateProvince,
                        city: form?.city,
                        website: form?.website,
                        annualRevenue: form?.annualRevenue,
                        noOfEmployees: form?.noOfEmployees,
                        opportunity_from: "Lead",
                        status: "Open",
                        probability: 50,
                        organization_name: form?.organizationName,
                        email: form?.email,
                        contactEmail: form?.email,
                        phone: form?.phone || form?.mobileNo,
                        contactPhone: form?.phone || form?.mobileNo,
                        contactPerson: fullName || form?.firstName,
                    }}
                    isEditing={false}
                />
            )}



            {showAddToDoModal && (
                <AddToDoModal
                    leadId={id}
                    onClose={() => setShowAddToDoModal(false)}
                    onSubmit={(data) => {
                        console.log("Add To Do submitted:", data);
                        setShowAddToDoModal(false);
                    }}
                />
            )}

            {showAssignColleagueModal && (
                <div
                    onClick={(e) => { if (e.target === e.currentTarget) setShowAssignColleagueModal(false); }}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300, backdropFilter: 'blur(4px)' }}
                >
                    <div style={{ background: 'var(--lp-bg-card)', border: '1px solid var(--lp-border)', borderRadius: '16px', width: '480px', maxWidth: '95vw', boxShadow: 'var(--lp-card-shadow)', display: 'flex', flexDirection: 'column', maxHeight: '80vh', overflow: 'hidden' }}>
                        {/* Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 16px', borderBottom: '1px solid var(--lp-border)' }}>
                            <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>Assign Colleague</span>
                            <button onClick={() => setShowAssignColleagueModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lp-text-secondary)', fontSize: '20px', lineHeight: 1 }}>✕</button>
                        </div>
                        {/* Search */}
                        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--lp-border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--lp-bg-input)', border: '1px solid var(--lp-border)', borderRadius: '8px', padding: '8px 12px' }}>
                                <Search size={15} color="var(--lp-text-muted)" />
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={colleagueSearch}
                                    onChange={e => setColleagueSearch(e.target.value)}
                                    style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: 'var(--lp-text-primary)', width: '100%' }}
                                />
                            </div>
                        </div>
                        {/* User List */}
                        <div style={{ overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {users.filter(u => {
                                const q = colleagueSearch.toLowerCase();
                                return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
                            }).length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '32px', color: 'var(--lp-text-muted)', fontSize: '14px' }}>No users found</div>
                            ) : (
                                users.filter(u => {
                                    const q = colleagueSearch.toLowerCase();
                                    return !q || u.email?.toLowerCase().includes(q) || u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q);
                                }).map(u => {
                                    const initials = `${u.first_name?.[0] || ''}${u.last_name?.[0] || ''}` || u.email?.[0]?.toUpperCase() || 'U';
                                    const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email;
                                    const isSelected = form.leadOwner === u.email || (form.custom_fields?.team || []).find(t => t.email === u.email);
                                    return (
                                        <div
                                            key={u.id}
                                            onClick={() => {
                                                if (!form.leadOwner) {
                                                    handleChange('leadOwner', u.email);
                                                } else {
                                                    const currentTeam = form.custom_fields?.team || [];
                                                    if (u.email !== form.leadOwner && !currentTeam.find(t => t.email === u.email)) {
                                                        handleChange('custom_fields', { ...(form.custom_fields || {}), team: [...currentTeam, { email: u.email, role: 'Viewer' }] });
                                                    }
                                                }
                                                setShowAssignColleagueModal(false);
                                            }}
                                            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', background: isSelected ? 'var(--lp-accent-soft)' : 'transparent', border: isSelected ? '1px solid var(--lp-accent-primary)' : '1px solid transparent', transition: 'all 0.15s' }}
                                            onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--lp-bg-input)'; }}
                                            onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                                        >
                                            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: isSelected ? 'var(--lp-metric-icon-bg-green)' : 'var(--lp-metric-icon-bg-slate)', color: isSelected ? 'var(--lp-accent-primary)' : 'var(--lp-accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>
                                                {initials}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>{fullName}</div>
                                                <div style={{ fontSize: '12px', color: 'var(--lp-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                                            </div>
                                            {isSelected && <CheckCircle size={16} color="var(--lp-accent-primary)" />}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch.replace(/_/g, " ")}
                    options={
                        activeAdvSearch === "gender" ? genderOptions :
                            activeAdvSearch === "salutation" ? salutationOptions :
                                activeAdvSearch === "source" ? sourceOptions :
                                    activeAdvSearch === "territory" ? territoryOptions :
                                        activeAdvSearch === "leadOwner" ? users.map(u => u.email) :
                                            activeAdvSearch === "country" ? countryOptions :
                                                activeAdvSearch === "industry" ? industryOptions :
                                                    activeAdvSearch === "marketSegment" ? marketSegmentOptions :
                                                        activeAdvSearch === "state" ? stateOptions :
                                                            activeAdvSearch === "campaign" ? campaignOptions :
                                                                activeAdvSearch === "currency" ? currencyOptions :
                                                                    []
                    }
                    onSelect={(val) => {
                        // Special handling for leadOwner since it needs email mapping
                        if (activeAdvSearch === "leadOwner") {
                            handleChange("leadOwner", val);
                        } else {
                            handleChange(activeAdvSearch, val);
                        }
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}


            {showCreateTerritoryModal && (
                <NewTerritoryPage
                    isOpen={showCreateTerritoryModal}
                    onClose={() => {
                        setShowCreateTerritoryModal(false);
                    }}
                    onSuccess={(newTerritory) => {
                        fetchTerritoryOptions();
                        handleChange('territory', newTerritory);
                        setShowCreateTerritoryModal(false);
                        // Return to lead screen if navigated away
                        setTimeout(() => {
                            if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                                navigate(`/lead/${id}`);
                            }
                        }, 100);
                    }}
                />
            )}

            {showCreateCountryModal && (
                <CountryCreateForm
                    isOpen={showCreateCountryModal}
                    onClose={() => setShowCreateCountryModal(false)}
                    onSuccess={async (newCountry) => {
                        await fetchCountryOptions();
                        const name = typeof newCountry === "string" ? newCountry : newCountry?.country_name;
                        if (name) handleChange("country", name);
                        setShowCreateCountryModal(false);
                        // Return to lead screen
                        setTimeout(() => {
                            if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                                navigate(`/lead/${id}`);
                            }
                        }, 100);
                    }}
                />
            )}

            {/* Currency Create Modal */}
            {showCreateCurrencyModal && (
                <CurrencyCreateForm
                    isOpen={showCreateCurrencyModal}
                    onClose={() => setShowCreateCurrencyModal(false)}
                    onSuccess={async (newCurrencyName) => {
                        await fetchCurrencyOptions();
                        const name = typeof newCurrencyName === "string"
                            ? newCurrencyName
                            : (newCurrencyName?.currency_name || newCurrencyName?.name || newCurrencyName?.code);
                        if (name) handleChange("currency", name);
                        setShowCreateCurrencyModal(false);
                    }}
                />
            )}

            {showIndustryModal && (
                <IndustryModal
                    isOpen={showIndustryModal}
                    onClose={() => setShowIndustryModal(false)}
                    onSuccess={async (newIndustry) => {
                        await fetchIndustryOptions();
                        const name = typeof newIndustry === "string" ? newIndustry : newIndustry?.industry_name;
                        if (name) handleChange("industry", name);
                        setShowIndustryModal(false);
                        // Return to lead screen if navigated away
                        setTimeout(() => {
                            if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                                navigate(`/lead/${id}`);
                            }
                        }, 100);
                    }}
                />
            )}

            {showCreateMarketSegmentModal && (
                <NewMarketSegmentPage
                    isOpen={showCreateMarketSegmentModal}
                    onClose={() => setShowCreateMarketSegmentModal(false)}
                    onSuccess={(newSegment) => {
                        fetchMarketSegmentOptions();
                        const name = typeof newSegment === "string" ? newSegment : newSegment?.name;
                        if (name) handleChange("marketSegment", name);
                        setShowCreateMarketSegmentModal(false);
                        // Return to lead screen
                        setTimeout(() => {
                            if (window.location.pathname !== `/lead/${id}` && window.location.pathname !== '/leadlist') {
                                navigate(`/lead/${id}`);
                            }
                        }, 100);
                    }}
                />
            )}

            {showAddNoteModal && (
                <AddNoteModal
                    onClose={() => { setShowAddNoteModal(false); setEditingNoteId(null); setNoteInput(""); }}
                    initialContent={editingNoteId ? noteInput : ""}
                    onSave={async (content) => {
                        setNoteInput(content);
                        // Temporarily set noteInput and call handleSaveNote
                        const token = localStorage.getItem('access_token');
                        const method = editingNoteId ? "PUT" : "POST";
                        const url = editingNoteId
                            ? `${API_BASE_URL}/notes/${editingNoteId}`
                            : `${API_BASE_URL}/notes/Lead/${id}`;
                        const res = await fetch(url, {
                            method,
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                            body: JSON.stringify({ content })
                        });
                        if (res.ok) {
                            setShowAddNoteModal(false);
                            setEditingNoteId(null);
                            setNoteInput("");
                            fetchNotes();
                            fetchActivities();
                        } else {
                            const err = await res.json();
                            alert(err.detail || "Failed to save note");
                        }
                    }}
                />
            )}

            {showCreateStateModal && (
                <StateCreatePage
                    isOpen={showCreateStateModal}
                    onClose={() => setShowCreateStateModal(false)}
                    defaultCountry={form?.country}
                    onSuccess={async (newStateName) => {
                        await fetchStatesForCountry(form?.country);
                        const name = typeof newStateName === "string" ? newStateName : newStateName?.state_name;
                        if (name) handleChange("stateProvince", name);
                        setShowCreateStateModal(false);
                    }}
                />
            )}

            {/* Salutation Create Modal */}
            {showCreateSalutationModal && (
                <AddSalutation
                    isOpen={showCreateSalutationModal}
                    onClose={() => setShowCreateSalutationModal(false)}
                    onSuccess={(newSalutation) => {
                        fetchSalutationOptions();
                        handleChange('salutation', newSalutation);
                        setShowCreateSalutationModal(false);
                    }}
                />
            )}

            {/* Gender Create Modal */}
            {showCreateGenderModal && (
                <NewGenderPage
                    isOpen={showCreateGenderModal}
                    onClose={() => setShowCreateGenderModal(false)}
                    onSuccess={(newGender) => {
                        fetchGenderOptions();
                        handleChange('gender', newGender);
                        setShowCreateGenderModal(false);
                    }}
                />
            )}

            {showShareModal && (
                <ShareModal
                    onClose={() => setShowShareModal(false)}
                    leadId={id}
                    leadSeries={lead?.series || "Lead"}
                />
            )}
            {showCreateCustomerModal && (
                <CustomerModal
                    isOpen={showCreateCustomerModal}
                    onClose={() => setShowCreateCustomerModal(false)}
                    onSuccess={async (newCustomer) => {
                        // Customer created successfully
                        setShowCreateCustomerModal(false);
                        // You can add a success message or refresh customer count here
                        alert('Customer created successfully!');
                        window.location.href = '/customers';
                    }}
                    initialData={{
                        customer_name: form?.organizationName || fullName || form?.firstName || '',
                        customer_type: form?.organizationName ? 'Company' : 'Individual',
                        customer_group: form?.customerGroup || '',
                        territory: form?.territory || '',
                        salutation: form?.salutation || '',
                        gender: form?.gender || '',
                        mobile_no: form?.mobileNo ? `${form?.countryCode || ''} ${form?.mobileNo}`.trim() : '',
                        primary_contact_number: form?.mobileNo ? `${form?.countryCode || ''} ${form?.mobileNo}`.trim() : '',
                        email_id: form?.email || '',
                        phone_no: form?.phone || '',
                        whatsapp_no: form?.whatsapp || '',
                        website: form?.website || '',
                        addresses: (form?.addressLine1 || form?.addressLine2 || form?.city || form?.country) ? [{
                            id: "temp_lead_address",
                            address_type: form?.addressType || "Billing",
                            building_name: form?.addressLine1 || "",
                            street: form?.addressLine2 || "",
                            city: form?.city || "",
                            state: form?.state || "",
                            country: form?.country || "India",
                            postal_code: form?.postalCode || "",
                            is_primary_address: true,
                            is_billing_address: true,
                            is_shipping_address: false
                        }] : [],
                        primary_address_id: "temp_lead_address",
                        primary_address_text: `${form?.addressLine1 || ''} ${form?.addressLine2 || ''}`.trim(),
                        address_line_1: form?.addressLine1 || '',
                        address_line_2: form?.addressLine2 || '',
                        city: form?.city || '',
                        state: form?.stateProvince || '',
                        country: form?.country || '',
                        postal_code: form?.postalCode || '',
                        lead_source: form?.source || '',
                        campaign: form?.campaignName || '',
                        industry: form?.industry || '',
                        currency: form?.currency || '',
                        annual_revenue: form?.annualRevenue || '',
                        employee_count: form?.noOfEmployees || '',
                        notes: form?.notes || '',
                        disabled: form?.disabled || false,
                        is_frozen: false,
                        is_internal_customer: false
                    }}
                    editingCustomer={null}
                />
            )}

            {showSendEmailModal && (
                <SendEmailModal
                    onClose={() => setShowSendEmailModal(false)}
                    onSend={handleSendEmail}
                    defaultTo={form.email || ""}
                    defaultSubject={`Regarding ${fullName || "your lead"}`}
                />
            )}

            {showAddToDoModal && (
                <AddToDoModal
                    onClose={() => setShowAddToDoModal(false)}
                    onSubmit={async (todoData) => {
                        try {
                            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
                            const response = await fetch(`${API_BASE_URL}/leads/${id}/todos`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({
                                    assigned_to: todoData.assignedTo,
                                    assigned_group: todoData.assignToGroup || null,
                                    due_date: todoData.completeBy || null,
                                    priority: todoData.priority || "Medium",
                                    comment: todoData.comment || null,
                                    lead_id: id
                                })
                            });

                            if (response.ok) {
                                // Refresh tasks list
                                await fetchTasks();  // G—— ADD THIS LINE
                                if (todoData.assignedTo) {
                                    handleChange('assigned_to', todoData.assignedTo);
                                }
                                setShowAddToDoModal(false);
                            } else {
                                const error = await response.json();
                                alert(error.detail || "Failed to create todo");
                            }
                        } catch (error) {
                            console.error("Error creating todo:", error);
                            alert("Network error. Please try again.");
                        }
                    }}
                    leadId={id}
                />
            )}

            {/* Source Create Modal */}
            {showCreateSourceModal && (
                <NewSourcePage
                    isOpen={showCreateSourceModal}
                    onClose={() => setShowCreateSourceModal(false)}
                    onSuccess={(newSource) => {
                        fetchSourceOptions();
                        handleChange('source', newSource);
                        setShowCreateSourceModal(false);
                    }}
                />
            )}
            {/* G——G—— Customize Form Modal G——G—— */}
            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="Lead"
                defaultSections={INITIAL_LAYOUT}
                onSave={() => fetchCustomFields()}
            />

            {/* New Task Modal */}
            {showNewTaskModal && (
                <NewTaskModal
                    onClose={() => setShowNewTaskModal(false)}
                    onSubmit={async (task) => {
                        const success = await createTask(task);
                        if (success) {
                            setShowNewTaskModal(false);
                            fetchTasks();
                            fetchActivities();
                        }
                    }}
                    users={users}
                    onRefreshUsers={fetchUsers}
                    usersLoading={usersLoading}
                    timezone="Asia/Kolkata"
                    leadId={id}
                    onUploadSuccess={() => { fetchAttachments(); fetchActivities(); }}
                />
            )}

            {/* New Event Modal */}
            {showNewEventModal && (
                <NewEventModal
                    onClose={() => setShowNewEventModal(false)}
                    onSubmit={async (event) => {
                        const success = await createEvent(event);
                        if (success) {
                            setShowNewEventModal(false);
                            fetchEvents();
                            fetchActivities();
                        }
                    }}
                    users={users}
                    onRefreshUsers={fetchUsers}
                    usersLoading={usersLoading}
                    timezone="Asia/Kolkata"
                    leadId={id}
                    onUploadSuccess={() => { fetchAttachments(); fetchActivities(); }}
                />
            )}

            {/* Email Drawer Composer */}
            {showEmailDrawer && (
                <div onClick={() => setShowEmailDrawer(false)} style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', justifyContent: 'flex-end', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}>
                    <div onClick={(e) => e.stopPropagation()} style={{ width: '480px', maxWidth: '100%', height: '100%', background: 'var(--lp-bg-card)', borderLeft: '1px solid var(--lp-border)', boxShadow: 'var(--lp-card-shadow)', display: 'flex', flexDirection: 'column' }}>
                        {/* Header */}
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--lp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--lp-bg-card)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Mail size={20} color="var(--lp-accent-primary)" />
                                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>New Email</h3>
                            </div>
                            <button onClick={() => setShowEmailDrawer(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lp-text-secondary)', fontSize: '18px' }}>✕</button>
                        </div>

                        {/* Body */}
                        <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', background: 'var(--lp-bg-card)' }}>
                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--lp-text-secondary)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>To</label>
                                <input
                                    type="email"
                                    defaultValue={form?.email || ''}
                                    placeholder="recipient@example.com"
                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--lp-border)', background: 'var(--lp-bg-input)', color: 'var(--lp-text-primary)', fontSize: '14px', outline: 'none' }}
                                />
                            </div>

                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--lp-text-secondary)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Subject</label>
                                <input
                                    type="text"
                                    placeholder="Email subject..."
                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--lp-border)', background: 'var(--lp-bg-input)', color: 'var(--lp-text-primary)', fontSize: '14px', outline: 'none' }}
                                />
                            </div>

                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--lp-text-secondary)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Message</label>
                                <textarea
                                    placeholder="Write your email here..."
                                    rows={8}
                                    style={{ flex: 1, width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid var(--lp-border)', background: 'var(--lp-bg-input)', color: 'var(--lp-text-primary)', fontSize: '14px', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                                />
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--lp-border)', background: 'var(--lp-bg-header)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button onClick={() => setShowEmailDrawer(false)} style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid var(--lp-border)', background: 'var(--lp-btn-secondary-bg)', color: 'var(--lp-btn-secondary-text)', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>Cancel</button>
                            <button onClick={async () => {
                                alert('Email sent successfully!');
                                setShowEmailDrawer(false);
                                fetchActivities();
                            }} style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'var(--lp-accent-primary)', color: '#ffffff', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Send Email</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── DOCUMENTS DRAWER ── */}
            {showDocumentsDrawer && (
                <div onClick={() => setShowDocumentsDrawer(false)} style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', justifyContent: 'flex-end', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}>
                    <div onClick={(e) => e.stopPropagation()} style={{ width: '440px', maxWidth: '100%', height: '100%', background: 'var(--lp-bg-card)', borderLeft: '1px solid var(--lp-border)', boxShadow: 'var(--lp-card-shadow)', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--lp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--lp-bg-card)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Paperclip size={18} color="var(--lp-accent-primary)" />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>Attachments & Documents</h3>
                            </div>
                            <button
                                onClick={() => setShowDocumentsDrawer(false)}
                                style={{
                                    background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-border)', borderRadius: '8px',
                                    padding: '6px 14px', cursor: 'pointer', color: 'var(--lp-btn-secondary-text)', fontWeight: 700,
                                    fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                ✕ Close
                            </button>
                        </div>
                        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', background: 'var(--lp-bg-card)' }}>
                            <RecordSidebar
                                doctype="leads"
                                docId={id}
                                assignedTo={form?.assigned_to || form?.leadOwner || ''}
                                onAssignedTo={(email) => handleChange('assigned_to', email)}
                                ownerOptions={users.map(u => ({ email: u.email, name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email }))}
                                tags={tags.map(t => t.tag_name || t.name || t).join(', ')}
                                onTagsChange={(newTags) => handleSaveTags(newTags)}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* ── CONNECTIONS DRAWER ── */}
            {showConnectionsDrawer && (
                <div onClick={() => setShowConnectionsDrawer(false)} style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', justifyContent: 'flex-end', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}>
                    <div onClick={(e) => e.stopPropagation()} style={{ width: '440px', maxWidth: '100%', height: '100%', background: 'var(--lp-bg-card)', borderLeft: '1px solid var(--lp-border)', boxShadow: 'var(--lp-card-shadow)', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--lp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--lp-bg-card)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Link size={18} color="var(--lp-accent-primary)" />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>Linked Connections</h3>
                            </div>
                            <button
                                onClick={() => setShowConnectionsDrawer(false)}
                                style={{
                                    background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-border)', borderRadius: '8px',
                                    padding: '6px 14px', cursor: 'pointer', color: 'var(--lp-btn-secondary-text)', fontWeight: 700,
                                    fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                ✕ Close
                            </button>
                        </div>
                        <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', background: 'var(--lp-bg-card)' }}>
                            <div style={{ padding: '16px', border: '1px solid var(--lp-border)', borderRadius: '12px', background: 'var(--lp-bg-input)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--lp-text-primary)' }}>Opportunities</div>
                                    <div style={{ fontSize: '12px', color: 'var(--lp-text-secondary)' }}>Converted sales pipeline deals</div>
                                </div>
                                <button onClick={() => { setShowConnectionsDrawer(false); handleConvertToOpportunity(); }} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: '#3b82f6', color: '#ffffff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>+ Create</button>
                            </div>

                            <div style={{ padding: '16px', border: '1px solid var(--lp-border)', borderRadius: '12px', background: 'var(--lp-bg-input)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--lp-text-primary)' }}>Quotations</div>
                                    <div style={{ fontSize: '12px', color: 'var(--lp-text-secondary)' }}>Pricing proposals & estimates</div>
                                </div>
                                <button onClick={() => { setShowConnectionsDrawer(false); navigate(`/quotations/new?lead_id=${id}`); }} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: 'var(--lp-accent-primary)', color: '#ffffff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>+ Create</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── CALL LOG DRAWER ── */}
            {showCallLogDrawer && (
                <div onClick={() => setShowCallLogDrawer(false)} style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', justifyContent: 'flex-end', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}>
                    <div onClick={(e) => e.stopPropagation()} style={{ width: '440px', maxWidth: '100%', height: '100%', background: 'var(--lp-bg-card)', borderLeft: '1px solid var(--lp-border)', boxShadow: 'var(--lp-card-shadow)', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--lp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--lp-bg-card)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Phone size={18} color="var(--lp-accent-primary)" />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>Call Log</h3>
                            </div>
                            <button
                                onClick={() => setShowCallLogDrawer(false)}
                                style={{
                                    background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-border)', borderRadius: '8px',
                                    padding: '6px 14px', cursor: 'pointer', color: 'var(--lp-btn-secondary-text)', fontWeight: 700,
                                    fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px'
                                }}
                            >
                                ✕ Close
                            </button>
                        </div>
                        <div style={{ flex: 1, padding: '24px', overflowY: 'auto', background: 'var(--lp-bg-card)' }}>
                            <p style={{ fontSize: '13px', color: 'var(--lp-text-secondary)', textAlign: 'center', padding: '30px' }}>No call logs recorded for this lead.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Form Builder Modal */}
            <SidebarFormBuilderModal
                isOpen={showFormBuilder}
                onClose={() => setShowFormBuilder(false)}
                initialLayout={getActiveSidebarLayout()}
                onSave={saveSidebarLayout}
            />
            {/* ── ASSIGN USER MODAL (FOR LIVE SUMMARY) ── */}
            {isAssignUserOpen && (
                <div className="modal-overlay" onClick={() => setIsAssignUserOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
                    <div onClick={e => e.stopPropagation()} style={{ background: 'var(--lp-bg-card)', borderRadius: '12px', width: '380px', maxWidth: '90%', padding: '20px', border: '1px solid var(--lp-border)', boxShadow: 'var(--lp-card-shadow)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>Assign Lead Owner</h3>
                            <button onClick={() => setIsAssignUserOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--lp-text-secondary)' }}><X size={16} /></button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--lp-bg-input)', border: '1px solid var(--lp-border)', borderRadius: '8px', padding: '8px 12px', marginBottom: '14px' }}>
                            <Search size={15} color="var(--lp-text-muted)" />
                            <input
                                type="text"
                                placeholder="Search user by name or email..."
                                value={userSearchQuery}
                                onChange={(e) => setUserSearchQuery(e.target.value)}
                                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '13px', color: 'var(--lp-text-primary)', width: '100%' }}
                                autoFocus
                            />
                        </div>

                        <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {users.filter(u => {
                                if (!userSearchQuery) return true;
                                const q = userSearchQuery.toLowerCase();
                                const name = `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase();
                                const email = (u.email || '').toLowerCase();
                                return name.includes(q) || email.includes(q);
                            }).map(u => {
                                const isSelected = (form?.leadOwner === u.email || form?.assigned_to === u.email);
                                return (
                                    <div
                                        key={u.id}
                                        onClick={() => {
                                            handleChange('leadOwner', u.email);
                                            setIsAssignUserOpen(false);
                                        }}
                                        style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                            padding: '8px 12px', borderRadius: '8px', cursor: 'pointer',
                                            background: isSelected ? 'var(--lp-accent-soft)' : 'transparent',
                                            border: isSelected ? '1px solid var(--lp-accent-primary)' : '1px solid var(--lp-border-subtle)'
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>{`${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--lp-text-secondary)' }}>{u.email}</div>
                                        </div>
                                        {isSelected && <Check size={15} color="var(--lp-accent-primary)" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
            {/* Hidden File Input for Attachments */}
            <input
                ref={fileInputRef}
                type="file"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
            />

            {/* ── AI SUMMARY MODAL (ACTIVITIES & EVENTS) ── */}
            {showAiSummaryModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(15, 23, 42, 0.6)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10000,
                    padding: '20px'
                }}>
                    <div style={{
                        background: 'var(--lp-bg-card)',
                        border: '1px solid var(--lp-border)',
                        borderRadius: '16px',
                        width: '100%',
                        maxWidth: '560px',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
                        overflow: 'hidden',
                        animation: 'scaleIn 0.2s ease-out'
                    }}>
                        <div style={{
                            padding: '18px 22px',
                            borderBottom: '1px solid var(--lp-border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(59, 130, 246, 0.05) 100%)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    background: 'rgba(139, 92, 246, 0.15)',
                                    color: '#8b5cf6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Sparkles size={18} />
                                </div>
                                <div>
                                    <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--lp-text-primary)' }}>Activities & Events AI Summary</div>
                                    <div style={{ fontSize: '12px', color: 'var(--lp-text-secondary)' }}>Automated synthesis of lead interactions and progress</div>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowAiSummaryModal(false)}
                                style={{ background: 'none', border: 'none', color: 'var(--lp-text-muted)', cursor: 'pointer', padding: '4px' }}
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div style={{
                                padding: '14px',
                                borderRadius: '10px',
                                background: 'var(--lp-bg-input)',
                                border: '1px solid var(--lp-border)',
                                fontSize: '13px',
                                lineHeight: '1.6',
                                color: 'var(--lp-text-primary)'
                            }}>
                                <strong>Lead Status & Engagement:</strong>
                                <p style={{ margin: '6px 0 0 0', color: 'var(--lp-text-secondary)' }}>
                                    {tasks.length > 0 || events.length > 0 || activities.length > 0 ? (
                                        `Currently tracking ${tasks.length} tasks (${tasks.filter(t => t.status === 'Completed').length} completed) and ${events.length} calendar events. The lead has logged ${activities.length} activity interactions with recent updates showing active pipeline follow-up.`
                                    ) : (
                                        "No tasks or events recorded yet for this lead. Schedule a meeting or create a follow-up task to start building engagement momentum."
                                    )}
                                </p>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--lp-bg-input)', border: '1px solid var(--lp-border)' }}>
                                    <div style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Next Milestone</div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--lp-text-primary)', marginTop: '4px' }}>
                                        {tasks.find(t => t.status !== 'Completed')?.title || events[0]?.summary || "Schedule follow-up"}
                                    </div>
                                </div>
                                <div style={{ padding: '12px', borderRadius: '8px', background: 'var(--lp-bg-input)', border: '1px solid var(--lp-border)' }}>
                                    <div style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Suggested Action</div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#8b5cf6', marginTop: '4px' }}>
                                        Send email update or check-in
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '14px 22px', borderTop: '1px solid var(--lp-border-subtle)', background: 'var(--lp-bg-input)', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button
                                onClick={() => setShowAiSummaryModal(false)}
                                style={{
                                    padding: '7px 16px',
                                    borderRadius: '8px',
                                    border: '1px solid var(--lp-border)',
                                    background: 'var(--lp-bg-card)',
                                    color: 'var(--lp-text-primary)',
                                    fontSize: '12.5px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    setShowAiSummaryModal(false);
                                    setShowEmailDrawer(true);
                                }}
                                style={{
                                    padding: '7px 16px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: 'var(--lp-accent-primary)',
                                    color: '#ffffff',
                                    fontSize: '12.5px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Compose Email
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
