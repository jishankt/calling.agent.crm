import { useState, useEffect, useRef } from "react";
import { API_BASE_URL } from "../config";
import {
  DOCTYPE_DEFAULT_LAYOUTS,
  toCamel,
  toSnake,
  matchesFieldname,
  generateFallbackSections
} from "../utils/doctypeLayouts";
import {
  Layers,
  Layout,
  Type,
  List,
  Calendar,
  CheckSquare,
  Hash,
  FileText,
  Link2,
  MoreVertical,
  Plus,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  AlertCircle,
  RotateCcw,
  X,
  ChevronRight,
  ChevronDown,
  Check,
  GripVertical,
  Settings,
  Sliders,
  Sparkles,
  Columns,
  Info,
  MapPin,
  User,
  HelpCircle,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Lightbulb,
  Maximize2,
  Minimize2
} from "lucide-react";

// ─── Default Blueprints ────────────────────────────────────────────────────────

const FIELD_TYPES = ["Data", "Select", "Date", "Check", "Int", "Float", "Text", "Link"];

const getSectionIcon = (key, label) => {
  const k = (key || label || "").toLowerCase();
  if (k.includes("detail") || k.includes("main") || k.includes("lead") || k.includes("opp")) return <FileText size={15} />;
  if (k.includes("address") || k.includes("location")) return <MapPin size={15} />;
  if (k.includes("contact") || k.includes("user") || k.includes("person")) return <User size={15} />;
  if (k.includes("org") || k.includes("company")) return <Layers size={15} />;
  return <Layout size={15} />;
};

const getFieldTypeIcon = (type) => {
  switch (type) {
    case "Select": return <List size={11} />;
    case "Date": return <Calendar size={11} />;
    case "Check": return <CheckSquare size={11} />;
    case "Int":
    case "Float": return <Hash size={11} />;
    case "Text": return <Type size={11} />;
    case "Link": return <Link2 size={11} />;
    default: return <Type size={11} />;
  }
};

// ─── Design Tokens & Theme Styles (Light + Dark Support) ──────────────────────

const css = `
  /* Backdrop Overlay */
  .cfm-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(2px);
    z-index: 99999;
    display: flex;
    justify-content: flex-end;
    align-items: stretch;
    padding: 0;
    box-sizing: border-box;
    overflow: hidden;
    animation: cfm-fade-in 0.18s ease-out;
  }

  .cfm-modal-backdrop.cfm-is-expanded {
    background: transparent;
    backdrop-filter: none;
  }

  /* Main Container (Shared across Collapsed Sheet & Expanded Fullscreen) */
  .cfm-modal-container {
    --cfm-bg: #0b1118;
    --cfm-surface: #0d141d;
    --cfm-panel-bg: #111a24;
    --cfm-card-bg: #151f2b;
    --cfm-card-hover-bg: #1a2736;
    --cfm-input-bg: #1b2633;
    --cfm-input-border: #2b3a4c;
    --cfm-border: #263445;
    --cfm-border-subtle: #1e293b;
    --cfm-text-primary: #f1f5f9;
    --cfm-text-secondary: #94a3b8;
    --cfm-text-muted: #64748b;
    --cfm-primary: #00A878;
    --cfm-primary-hover: #05be88;
    --cfm-primary-glow: rgba(0, 168, 120, 0.25);
    --cfm-primary-tint: rgba(0, 168, 120, 0.12);
    --cfm-popover-bg: #151f2b;
    --cfm-popover-border: #263445;
    --cfm-popover-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
    --cfm-card-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    --cfm-btn-ghost-bg: #151f2b;
    --cfm-btn-ghost-color: #cbd5e1;
    --cfm-btn-ghost-border: #263445;
    --cfm-btn-ghost-hover-bg: #1e2a3a;
    --cfm-btn-ghost-hover-border: #3b4e65;
    --cfm-tag-bg: #1e293b;
    --cfm-tag-text: #94a3b8;
    --cfm-drag-hover-bg: rgba(0, 168, 120, 0.1);
    --cfm-info-callout-bg: rgba(0, 168, 120, 0.12);
    --cfm-info-callout-border: rgba(0, 168, 120, 0.25);
    --cfm-info-callout-text: #34d399;

    background: var(--cfm-bg);
    color: var(--cfm-text-primary);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    box-sizing: border-box;
    transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.2s ease, box-shadow 0.2s ease;
  }

  /* Collapsed State (Image 2): Right-anchored Full-Height Sheet (~83vw) */
  .cfm-modal-container.cfm-default-modal {
    width: 83vw;
    min-width: 980px;
    height: 100vh;
    border-top-left-radius: 20px;
    border-bottom-left-radius: 20px;
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    border-left: 1px solid var(--cfm-border);
    border-top: none;
    border-right: none;
    border-bottom: none;
    box-shadow: -15px 0 50px rgba(0, 0, 0, 0.35);
  }

  /* Expanded State (Image 1): 100vw × 100vh Fullscreen */
  .cfm-modal-container.cfm-fullscreen {
    position: fixed;
    inset: 0;
    width: 100vw !important;
    height: 100vh !important;
    max-width: none !important;
    max-height: none !important;
    border-radius: 0 !important;
    border: none !important;
    box-shadow: none !important;
    z-index: 100000;
  }

  /* Light Theme Overrides */
  html[data-theme="light"] .cfm-modal-container,
  [data-theme="light"] .cfm-modal-container,
  .cfm-modal-container[data-theme="light"] {
    --cfm-bg: #f8fafc;
    --cfm-surface: #ffffff;
    --cfm-panel-bg: #ffffff;
    --cfm-card-bg: #ffffff;
    --cfm-card-hover-bg: #f8fafc;
    --cfm-input-bg: #f8fafc;
    --cfm-input-border: #e2e8f0;
    --cfm-border: #e2e8f0;
    --cfm-border-subtle: #f1f5f9;
    --cfm-text-primary: #0f172a;
    --cfm-text-secondary: #475569;
    --cfm-text-muted: #94a3b8;
    --cfm-primary: #00A878;
    --cfm-primary-hover: #087f5b;
    --cfm-primary-glow: rgba(0, 168, 120, 0.2);
    --cfm-primary-tint: rgba(0, 168, 120, 0.08);
    --cfm-popover-bg: #ffffff;
    --cfm-popover-border: #e2e8f0;
    --cfm-popover-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
    --cfm-card-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
    --cfm-btn-ghost-bg: #ffffff;
    --cfm-btn-ghost-color: #475569;
    --cfm-btn-ghost-border: #e2e8f0;
    --cfm-btn-ghost-hover-bg: #f8fafc;
    --cfm-btn-ghost-hover-border: #cbd5e1;
    --cfm-tag-bg: #f1f5f9;
    --cfm-tag-text: #64748b;
    --cfm-drag-hover-bg: rgba(0, 168, 120, 0.04);
    --cfm-info-callout-bg: #f0fdf4;
    --cfm-info-callout-border: #bbf7d0;
    --cfm-info-callout-text: #166534;
  }

  html[data-theme="light"] .cfm-modal-container.cfm-default-modal,
  [data-theme="light"] .cfm-modal-container.cfm-default-modal {
    box-shadow: -15px 0 50px rgba(0, 0, 0, 0.12);
  }

  @media (max-width: 1024px) {
    .cfm-modal-container.cfm-default-modal {
      width: 92vw;
    }
  }

  @media (max-width: 640px) {
    .cfm-modal-container.cfm-default-modal {
      width: 100vw;
      border-radius: 0;
    }
  }

  @keyframes cfm-fade-in {
    from { opacity: 0; transform: scale(0.995); }
    to   { opacity: 1; transform: scale(1); }
  }

  /* ── 1. Top Header (~70px) ── */
  .cfm-top-header {
    height: 70px;
    background: var(--cfm-surface);
    border-bottom: 1px solid var(--cfm-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 30;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
  }

  .cfm-header-brand-group {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .cfm-header-icon-btn {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    border: 1px solid var(--cfm-border);
    background: var(--cfm-card-bg);
    color: var(--cfm-text-secondary);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .cfm-header-icon-btn:hover {
    background: var(--cfm-card-hover-bg);
    color: var(--cfm-text-primary);
    border-color: var(--cfm-input-border);
  }

  .cfm-header-title-box {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .cfm-header-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .cfm-header-main-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--cfm-text-primary);
    letter-spacing: -0.2px;
  }

  .cfm-module-pill {
    font-size: 11.5px;
    font-weight: 700;
    background: var(--cfm-primary-tint);
    color: var(--cfm-primary);
    border: 1px solid rgba(0, 168, 120, 0.3);
    padding: 2px 9px;
    border-radius: 12px;
    letter-spacing: 0.2px;
  }

  .cfm-header-subtitle {
    font-size: 12px;
    color: var(--cfm-text-muted);
    font-weight: 400;
  }

  .cfm-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .cfm-btn {
    padding: 7px 16px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    font-family: inherit;
    transition: all 0.15s ease;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  .cfm-btn-ghost {
    background: var(--cfm-btn-ghost-bg);
    color: var(--cfm-btn-ghost-color);
    border: 1px solid var(--cfm-btn-ghost-border);
  }
  .cfm-btn-ghost:hover {
    background: var(--cfm-btn-ghost-hover-bg);
    color: var(--cfm-text-primary);
    border-color: var(--cfm-btn-ghost-hover-border);
  }

  .cfm-btn-primary {
    background: var(--cfm-primary);
    color: #ffffff;
    box-shadow: 0 1px 3px rgba(0, 168, 120, 0.3);
  }
  .cfm-btn-primary:hover:not(:disabled) {
    background: var(--cfm-primary-hover);
  }
  .cfm-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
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

  .cfm-close-icon-btn {
    width: 34px;
    height: 34px;
    background: transparent;
    border: none;
    border-radius: 7px;
    cursor: pointer;
    color: var(--cfm-text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
    margin-left: 2px;
  }
  .cfm-close-icon-btn:hover {
    background: var(--cfm-card-hover-bg);
    color: var(--cfm-text-primary);
  }

  /* ── 3-Panel Main Workspace (Fixed 260px Left, Flexible Center, Fixed 320px Right) ── */
  .cfm-workspace {
    flex: 1;
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr) 320px;
    width: 100%;
    overflow: hidden;
    min-height: 0;
    box-sizing: border-box;
    transition: grid-template-columns 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .cfm-workspace.cfm-sidebar-collapsed {
    grid-template-columns: minmax(0, 1fr) 320px;
  }

  /* ── 2. Left Sidebar (260px fixed) ── */
  .cfm-left-sidebar {
    width: 260px;
    min-width: 260px;
    max-width: 260px;
    background: var(--cfm-surface);
    border-right: 1px solid var(--cfm-border);
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    padding: 16px 0;
    box-sizing: border-box;
  }

  .cfm-left-sidebar-head {
    padding: 0 16px 12px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    border-bottom: 1px solid var(--cfm-border);
    margin-bottom: 8px;
  }

  .cfm-sidebar-title {
    font-size: 11px;
    font-weight: 700;
    color: var(--cfm-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .cfm-sidebar-desc {
    font-size: 11.5px;
    color: var(--cfm-text-muted);
    font-weight: 400;
  }

  .cfm-sections-nav-list {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 0 10px;
    overflow-y: auto;
  }

  .cfm-section-nav-card {
    padding: 9px 12px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    color: var(--cfm-text-secondary);
    display: flex;
    align-items: center;
    gap: 10px;
    transition: all 0.12s ease;
    border: 1px solid transparent;
    user-select: none;
    position: relative;
    background: transparent;
  }
  .cfm-section-nav-card:hover {
    background: var(--cfm-card-hover-bg);
    color: var(--cfm-text-primary);
    border-color: var(--cfm-border);
  }
  .cfm-section-nav-card.active {
    background: var(--cfm-primary-tint);
    color: var(--cfm-primary);
    border-left: 3px solid var(--cfm-primary);
    border-color: rgba(0, 168, 120, 0.3);
    font-weight: 700;
  }

  .cfm-section-nav-card .nav-count-badge {
    font-size: 11px;
    background: var(--cfm-tag-bg);
    color: var(--cfm-tag-text);
    padding: 1px 7px;
    border-radius: 12px;
    font-weight: 600;
    flex-shrink: 0;
  }
  .cfm-section-nav-card.active .nav-count-badge {
    background: rgba(0, 168, 120, 0.2);
    color: var(--cfm-primary);
  }

  .cfm-sidebar-menu-btn {
    width: 22px;
    height: 22px;
    border-radius: 4px;
    background: transparent;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--cfm-text-muted);
    cursor: pointer;
    opacity: 0;
    transition: all 0.15s;
    flex-shrink: 0;
  }
  .cfm-section-nav-card:hover .cfm-sidebar-menu-btn,
  .cfm-sidebar-menu-btn.active-menu-btn {
    opacity: 1;
  }
  .cfm-sidebar-menu-btn:hover {
    background: var(--cfm-card-hover-bg);
    color: var(--cfm-text-primary);
  }

  .cfm-sidebar-popover {
    position: absolute;
    top: calc(100% + 4px);
    right: 4px;
    background: var(--cfm-popover-bg);
    border: 1px solid var(--cfm-popover-border);
    border-radius: 8px;
    box-shadow: var(--cfm-popover-shadow);
    width: 170px;
    z-index: 300;
    padding: 4px 0;
  }

  .cfm-add-section-btn {
    margin: 10px 10px 0;
    padding: 9px 12px;
    background: var(--cfm-card-bg);
    border: 1.5px dashed var(--cfm-input-border);
    border-radius: 8px;
    color: var(--cfm-text-secondary);
    font-size: 12.5px;
    cursor: pointer;
    text-align: center;
    font-family: inherit;
    transition: all 0.15s;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .cfm-add-section-btn:hover {
    border-color: var(--cfm-primary);
    color: var(--cfm-primary);
    background: var(--cfm-primary-tint);
  }

  /* Tips Card at bottom of sidebar */
  .cfm-sidebar-tip-card {
    margin: 14px 10px 0;
    padding: 10px 12px;
    background: var(--cfm-card-bg);
    border: 1px solid var(--cfm-border);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .cfm-tip-title {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--cfm-primary);
    display: flex;
    align-items: center;
    gap: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .cfm-tip-text {
    font-size: 11px;
    color: var(--cfm-text-secondary);
    line-height: 1.4;
  }

  /* ── 3. Center Main Form Field Builder (Consumes ALL remaining space) ── */
  .cfm-main-builder {
    overflow-y: auto;
    overflow-x: hidden;
    padding: 20px;
    background: var(--cfm-bg);
    display: flex;
    flex-direction: column;
    gap: 18px;
    box-sizing: border-box;
    min-width: 0;
    width: 100%;
  }

  .cfm-section-wrapper {
    background: var(--cfm-panel-bg);
    border: 1px solid var(--cfm-border);
    border-radius: 10px;
    padding: 16px 18px;
    box-shadow: var(--cfm-card-shadow);
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }
  .cfm-section-wrapper.active-section-box {
    border-color: var(--cfm-input-border);
  }

  .cfm-section-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--cfm-border);
  }

  .cfm-section-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .cfm-section-title-input {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--cfm-text-primary);
    -webkit-text-fill-color: var(--cfm-text-primary);
    border: 1px solid transparent;
    background: transparent;
    outline: none;
    padding: 2px 6px;
    border-radius: 5px;
    font-family: inherit;
    transition: all 0.15s;
    min-width: 100px;
  }
  .cfm-section-title-input:hover:not(:disabled) {
    background: var(--cfm-input-bg);
    border-color: var(--cfm-input-border);
  }
  .cfm-section-title-input:focus {
    background: var(--cfm-card-bg);
    border-color: var(--cfm-primary);
    box-shadow: 0 0 0 2px var(--cfm-primary-glow);
  }
  .cfm-section-title-input:disabled {
    color: var(--cfm-text-primary);
    -webkit-text-fill-color: var(--cfm-text-primary);
    opacity: 1;
    cursor: default;
  }

  .cfm-custom-badge-pill {
    font-size: 10.5px;
    color: #818cf8;
    background: rgba(99, 102, 241, 0.15);
    border: 1px solid rgba(99, 102, 241, 0.3);
    padding: 1px 7px;
    border-radius: 10px;
    font-weight: 700;
  }

  .cfm-section-header-right {
    display: flex;
    gap: 8px;
    align-items: center;
    position: relative;
  }

  .cfm-drag-hint-badge {
    font-size: 11.5px;
    color: var(--cfm-text-muted);
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 500;
  }

  .cfm-section-actions-btn {
    background: var(--cfm-card-bg);
    border: 1px solid var(--cfm-border);
    width: 28px;
    height: 28px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--cfm-text-secondary);
    transition: all 0.15s;
  }
  .cfm-section-actions-btn:hover {
    background: var(--cfm-card-hover-bg);
    color: var(--cfm-text-primary);
    border-color: var(--cfm-input-border);
  }

  .cfm-section-actions-menu {
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    background: var(--cfm-popover-bg);
    border: 1px solid var(--cfm-popover-border);
    border-radius: 8px;
    box-shadow: var(--cfm-popover-shadow);
    width: 185px;
    z-index: 200;
    padding: 4px 0;
  }

  .cfm-menu-group-label {
    font-size: 10px;
    font-weight: 700;
    color: var(--cfm-text-muted);
    text-transform: uppercase;
    padding: 4px 12px 2px;
    letter-spacing: 0.5px;
  }

  .cfm-menu-action-item {
    display: flex;
    align-items: center;
    gap: 7px;
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    padding: 6px 12px;
    font-size: 12.5px;
    color: var(--cfm-text-primary);
    cursor: pointer;
    font-family: inherit;
    transition: background 0.12s;
  }
  .cfm-menu-action-item:hover:not(:disabled) {
    background: var(--cfm-card-hover-bg);
    color: var(--cfm-text-primary);
  }
  .cfm-menu-action-item:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  /* 3-Column Fields Grid */
  .cfm-builder-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
    width: 100%;
    box-sizing: border-box;
  }

  /* Field Card (~86px height) */
  .cfm-field-builder-card {
    background: var(--cfm-card-bg);
    border: 1px solid var(--cfm-border);
    border-radius: 8px;
    padding: 10px 12px;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    position: relative;
    user-select: none;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 86px;
    box-sizing: border-box;
    min-width: 0;
    overflow: visible;
  }
  .cfm-field-builder-card:hover {
    border-color: var(--cfm-input-border);
    box-shadow: var(--cfm-card-shadow);
  }
  .cfm-field-builder-card.is-selected {
    border-color: var(--cfm-primary);
    background: var(--cfm-card-bg);
    box-shadow: 0 0 0 1.5px var(--cfm-primary-glow);
  }
  .cfm-field-builder-card.is-menu-open {
    z-index: 100;
    border-color: var(--cfm-input-border);
  }
  .cfm-field-builder-card.is-dragging {
    opacity: 0.4;
    transform: scale(0.98);
  }
  .cfm-field-builder-card.is-drag-over {
    border-color: var(--cfm-primary);
    background: var(--cfm-drag-hover-bg);
  }

  .cfm-card-top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    min-width: 0;
    width: 100%;
    margin-bottom: 6px;
  }

  .cfm-card-label-box {
    display: flex;
    align-items: center;
    gap: 5px;
    overflow: hidden;
    flex: 1;
    min-width: 0;
  }

  .cfm-card-drag-handle {
    color: var(--cfm-text-muted);
    cursor: grab;
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
  .cfm-card-drag-handle:active {
    cursor: grabbing;
  }

  .cfm-card-label-text {
    font-size: 13px;
    font-weight: 600;
    color: var(--cfm-text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .cfm-card-req-star {
    color: #ef4444;
    font-weight: 700;
    font-size: 12px;
    margin-left: 1px;
    flex-shrink: 0;
  }

  .cfm-card-type-pill {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--cfm-tag-text);
    background: var(--cfm-tag-bg);
    padding: 1px 6px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    gap: 3px;
    flex-shrink: 0;
  }

  .cfm-card-preview-input {
    height: 32px;
    background: var(--cfm-input-bg);
    border: 1px solid var(--cfm-input-border);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 8px;
    font-size: 12px;
    color: var(--cfm-text-muted);
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    overflow: hidden;
  }

  .cfm-card-preview-text {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
    color: var(--cfm-text-muted);
  }

  .cfm-card-menu-btn {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    background: transparent;
    border: 1px solid transparent;
    color: var(--cfm-text-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    flex-shrink: 0;
    transition: all 0.12s;
  }
  .cfm-field-builder-card:hover .cfm-card-menu-btn,
  .cfm-card-menu-btn.active-field-menu {
    color: var(--cfm-text-secondary);
  }
  .cfm-card-menu-btn:hover,
  .cfm-card-menu-btn.active-field-menu {
    background: var(--cfm-card-hover-bg);
    border-color: var(--cfm-border);
    color: var(--cfm-text-primary);
  }

  .cfm-field-action-popover {
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    background: var(--cfm-popover-bg);
    border: 1px solid var(--cfm-popover-border);
    border-radius: 8px;
    box-shadow: var(--cfm-popover-shadow);
    width: 160px;
    min-width: 150px;
    z-index: 500;
    padding: 4px 0;
  }

  .cfm-add-field-dropzone {
    background: var(--cfm-card-bg);
    border: 1.5px dashed var(--cfm-input-border);
    border-radius: 8px;
    padding: 8px;
    cursor: pointer;
    transition: all 0.15s;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 86px;
    color: var(--cfm-text-secondary);
    font-size: 12px;
    font-weight: 600;
    font-family: inherit;
    width: 100%;
    box-sizing: border-box;
    min-width: 0;
  }
  .cfm-add-field-dropzone:hover {
    border-color: var(--cfm-primary);
    color: var(--cfm-primary);
    background: var(--cfm-primary-tint);
  }

  /* Inline Add Field Form */
  .cfm-inline-add-form {
    background: var(--cfm-card-bg);
    border: 1.5px solid var(--cfm-primary);
    border-radius: 8px;
    padding: 14px;
    margin-top: 14px;
    box-shadow: 0 4px 16px var(--cfm-primary-glow);
    box-sizing: border-box;
  }

  .cfm-inline-add-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--cfm-text-primary);
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .cfm-form-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 10px;
  }

  .cfm-prop-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .cfm-prop-label {
    font-size: 11px;
    font-weight: 700;
    color: var(--cfm-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .cfm-text-input, .cfm-select-input {
    height: 34px;
    padding: 0 10px;
    border: 1px solid var(--cfm-input-border);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    color: var(--cfm-text-primary);
    outline: none;
    background: var(--cfm-input-bg);
    transition: all 0.15s;
    box-sizing: border-box;
  }
  .cfm-text-input:focus, .cfm-select-input:focus {
    border-color: var(--cfm-primary);
    box-shadow: 0 0 0 2px var(--cfm-primary-glow);
  }

  .cfm-textarea-input {
    padding: 8px 10px;
    border: 1px solid var(--cfm-input-border);
    border-radius: 6px;
    font-size: 12.5px;
    font-family: inherit;
    color: var(--cfm-text-primary);
    outline: none;
    background: var(--cfm-input-bg);
    resize: vertical;
    min-height: 56px;
    transition: all 0.15s;
    box-sizing: border-box;
  }
  .cfm-textarea-input:focus {
    border-color: var(--cfm-primary);
    box-shadow: 0 0 0 2px var(--cfm-primary-glow);
  }

  /* ── 4. Right Properties Inspector (320px fixed) ── */
  .cfm-right-properties {
    width: 320px;
    min-width: 320px;
    max-width: 320px;
    background: var(--cfm-surface);
    border-left: 1px solid var(--cfm-border);
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
  }

  .cfm-properties-header {
    padding: 16px 18px;
    border-bottom: 1px solid var(--cfm-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .cfm-properties-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--cfm-text-primary);
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .cfm-properties-content {
    padding: 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    flex: 1;
  }

  .cfm-property-card-box {
    background: var(--cfm-card-bg);
    border: 1px solid var(--cfm-border);
    border-radius: 8px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .cfm-rule-checkbox-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    color: var(--cfm-text-secondary);
    cursor: pointer;
  }
  .cfm-rule-checkbox-row input[type="checkbox"] {
    width: 15px;
    height: 15px;
    accent-color: var(--cfm-primary);
    cursor: pointer;
  }

  .cfm-info-callout {
    background: var(--cfm-info-callout-bg);
    border: 1px solid var(--cfm-info-callout-border);
    border-radius: 6px;
    padding: 9px 12px;
    font-size: 11.5px;
    color: var(--cfm-info-callout-text);
    line-height: 1.4;
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }

  /* ── 5. Fixed Bottom Action Bar (~58px) ── */
  .cfm-bottom-bar {
    height: 58px;
    background: var(--cfm-surface);
    border-top: 1px solid var(--cfm-border);
    padding: 0 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
    z-index: 30;
  }

  .cfm-bottom-notice {
    font-size: 12.5px;
    color: var(--cfm-text-muted);
    display: flex;
    align-items: center;
    gap: 6px;
  }

  /* Toast Notification */
  .cfm-toast-msg {
    position: fixed;
    bottom: 28px;
    right: 28px;
    background: var(--cfm-card-bg);
    color: var(--cfm-text-primary);
    border: 1px solid var(--cfm-border);
    padding: 10px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    z-index: 999999;
    box-shadow: var(--cfm-popover-shadow);
    display: flex;
    align-items: center;
    gap: 8px;
    animation: cfm-toast-in 0.2s ease;
  }

  @keyframes cfm-toast-in {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ══════════════════════════════════════════════════════════════════════════
     RESPONSIVE BREAKPOINTS (TABLET & MOBILE)
     ══════════════════════════════════════════════════════════════════════════ */

  .cfm-mobile-only {
    display: none !important;
  }
  .cfm-desktop-only {
    display: flex !important;
  }

  /* Tablet: 769px to 1024px */
  @media (max-width: 1024px) {
    .cfm-modal-container.cfm-default-modal {
      width: 96vw !important;
      min-width: 0 !important;
      max-width: 100vw !important;
      height: 100vh !important;
      border-top-left-radius: 16px;
      border-bottom-left-radius: 16px;
      box-shadow: -10px 0 40px rgba(0, 0, 0, 0.4);
    }

    .cfm-workspace {
      grid-template-columns: 210px minmax(0, 1fr) 260px;
    }

    .cfm-workspace.cfm-sidebar-collapsed {
      grid-template-columns: minmax(0, 1fr) 260px;
    }

    .cfm-left-sidebar {
      width: 210px !important;
      min-width: 210px !important;
      max-width: 210px !important;
    }

    .cfm-right-properties {
      width: 260px !important;
      min-width: 260px !important;
      max-width: 260px !important;
    }

    .cfm-builder-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 10px;
    }

    .cfm-main-builder {
      padding: 16px;
      gap: 14px;
    }

    .cfm-header-subtitle {
      max-width: 260px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  /* Mobile: <= 768px */
  @media (max-width: 768px) {
    .cfm-mobile-only {
      display: flex !important;
    }
    .cfm-desktop-only {
      display: none !important;
    }

    .cfm-modal-backdrop {
      align-items: stretch !important;
      justify-content: stretch !important;
      padding: 0 !important;
    }

    .cfm-modal-container.cfm-default-modal,
    .cfm-modal-container.cfm-fullscreen {
      width: 100vw !important;
      min-width: 0 !important;
      max-width: 100vw !important;
      height: 100% !important;
      height: 100dvh !important;
      position: fixed !important;
      inset: 0 !important;
      border-radius: 0 !important;
      border: none !important;
      box-shadow: none !important;
      z-index: 100000;
    }

    .cfm-top-header {
      height: 52px !important;
      padding: 0 10px !important;
      gap: 6px !important;
    }

    .cfm-header-brand-group {
      gap: 8px !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
    }

    .cfm-header-title-box {
      min-width: 0 !important;
      gap: 0 !important;
    }

    .cfm-header-title-row {
      gap: 6px !important;
    }

    .cfm-header-main-title {
      font-size: 14px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    .cfm-module-pill {
      font-size: 10px !important;
      padding: 1px 6px !important;
    }

    .cfm-header-subtitle {
      display: none !important;
    }

    .cfm-header-actions {
      gap: 6px !important;
      align-items: center !important;
      flex-shrink: 0 !important;
    }

    .primary-btn-3d {
      height: 32px !important;
    }
    .primary-btn-3d .button-inner {
      padding: 0 10px !important;
      font-size: 12px !important;
      height: 30px !important;
    }

    .cfm-workspace {
      display: flex !important;
      flex-direction: column !important;
      position: relative !important;
      overflow: hidden !important;
      flex: 1 1 auto !important;
      height: calc(100vh - 52px - 50px) !important;
      height: calc(100dvh - 52px - 50px) !important;
    }

    /* Off-canvas Left Sidebar on Mobile */
    .cfm-left-sidebar {
      position: fixed !important;
      top: 52px !important;
      left: 0 !important;
      bottom: 50px !important;
      width: 280px !important;
      max-width: 82vw !important;
      z-index: 1200 !important;
      background: var(--cfm-surface) !important;
      border-right: 1px solid var(--cfm-border) !important;
      box-shadow: 10px 0 35px rgba(0, 0, 0, 0.6) !important;
      animation: cfm-slide-right 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes cfm-slide-right {
      from { transform: translateX(-100%); }
      to   { transform: translateX(0); }
    }

    /* Off-canvas Right Properties Panel on Mobile */
    .cfm-right-properties {
      position: fixed !important;
      top: 52px !important;
      right: 0 !important;
      bottom: 50px !important;
      width: 100% !important;
      max-width: 340px !important;
      z-index: 1300 !important;
      background: var(--cfm-surface) !important;
      border-left: 1px solid var(--cfm-border) !important;
      box-shadow: -10px 0 35px rgba(0, 0, 0, 0.6) !important;
      animation: cfm-slide-left 0.22s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex !important;
    }

    .cfm-right-properties.cfm-mobile-props-hidden {
      display: none !important;
    }

    @keyframes cfm-slide-left {
      from { transform: translateX(100%); }
      to   { transform: translateX(0); }
    }

    /* Center Builder Mobile */
    .cfm-main-builder {
      padding: 12px 10px !important;
      gap: 12px !important;
      flex: 1 1 auto !important;
      min-height: 0 !important;
      width: 100% !important;
    }

    .cfm-section-wrapper {
      padding: 12px 10px !important;
      border-radius: 8px !important;
    }

    .cfm-section-header-bar {
      margin-bottom: 8px !important;
      padding-bottom: 8px !important;
      gap: 6px !important;
    }

    .cfm-section-title-input {
      font-size: 13.5px !important;
      max-width: 130px !important;
    }

    .cfm-drag-hint-badge {
      display: none !important;
    }

    .cfm-builder-grid {
      grid-template-columns: 1fr !important;
      gap: 8px !important;
    }

    .cfm-field-builder-card {
      min-height: 72px !important;
      padding: 8px 10px !important;
    }

    .cfm-add-field-dropzone {
      height: 52px !important;
      font-size: 11.5px !important;
    }

    .cfm-form-grid-2 {
      grid-template-columns: 1fr !important;
      gap: 8px !important;
    }

    .cfm-inline-add-form {
      padding: 12px 10px !important;
      margin-top: 10px !important;
    }

    /* Bottom Bar Mobile */
    .cfm-bottom-bar {
      height: 50px !important;
      padding: 0 10px !important;
    }

    .cfm-bottom-notice {
      display: none !important;
    }

    .cfm-bottom-actions {
      width: 100% !important;
      display: flex !important;
      justify-content: flex-end !important;
      gap: 6px !important;
    }

    .cfm-bottom-actions .cfm-btn {
      padding: 0 8px !important;
      font-size: 11.5px !important;
      height: 32px !important;
    }
  }

  /* Shared Drawer Backdrop for Mobile */
  .cfm-drawer-backdrop {
    position: fixed;
    top: 52px;
    left: 0;
    right: 0;
    bottom: 50px;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(2px);
    z-index: 1150;
    animation: cfm-backdrop-fade 0.15s ease-out;
  }

  @keyframes cfm-backdrop-fade {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
`;

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CustomizeFormModal({
  isOpen,
  onClose,
  doctype = "Lead",
  onSave,
  defaultSections = null
}) {
  const [sections, setSections] = useState([]);
  const [activeSection, setActiveSection] = useState(0);
  const [selectedField, setSelectedField] = useState(null);
  const [showAddField, setShowAddField] = useState(null);
  const [newField, setNewField] = useState({ label: "", fieldtype: "Data", options: "", required: false });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [dragState, setDragState] = useState({ dragging: null, over: null });
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionLabel, setNewSectionLabel] = useState("");
  const [showSectionMenu, setShowSectionMenu] = useState(null); // { index, source: 'sidebar' | 'canvas' }
  const [showLeftSidebar, setShowLeftSidebar] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 768 : true));
  const [showFieldMenu, setShowFieldMenu] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth <= 768 : false));
  const [showMobileProps, setShowMobileProps] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Determine fallback sections depending on doctype (dynamic registry lookup)
  const activeDefaultSections = defaultSections || DOCTYPE_DEFAULT_LAYOUTS[doctype] || null;

  // Load custom fields from backend, merge with defaults
  useEffect(() => {
    if (!isOpen) {
      setIsExpanded(false);
      setShowMobileProps(false);
      return;
    }
    const mobile = window.innerWidth <= 768;
    setIsMobile(mobile);
    setShowLeftSidebar(!mobile);
    setShowMobileProps(false);
    loadSections();
    setSelectedField(null);
    setShowSectionMenu(null);
    setShowFieldMenu(null);
  }, [isOpen, doctype]);

  const loadSections = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      // 1. Fetch user-created custom fields from backend
      let customFields = [];
      try {
        const res = await fetch(`${API_BASE_URL}/custom-fields/${doctype}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          customFields = await res.json();
        }
      } catch (err) {
        console.warn("Could not fetch custom fields:", err);
      }

      // 2. Fetch custom layout saved in database by user
      let savedLayout = null;
      try {
        const layoutRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (layoutRes.ok) {
          const data = await layoutRes.json();
          const layoutRecord = data.find(f => f.fieldname === `${doctype.toLowerCase()}_form_layout`);
          if (layoutRecord && layoutRecord.options) {
            try {
              savedLayout = JSON.parse(layoutRecord.options);
            } catch (e) {
              console.error("Failed to parse saved layout options JSON", e);
            }
          }
        }
      } catch (err) {
        console.warn("Could not fetch saved form layout:", err);
      }

      // Frontend default sections blueprint is the primary source of truth
      const frontendBlueprint = activeDefaultSections || generateFallbackSections(doctype, []);

      // If user has a customized saved layout, load it and merge with any newly created custom fields
      if (savedLayout && Array.isArray(savedLayout) && savedLayout.length > 0) {
        // Collect all allowed standard fieldnames from the frontend blueprint
        const blueprintFieldMap = new Map();
        frontendBlueprint.forEach(s => {
          (s.fields || []).forEach(f => {
            blueprintFieldMap.set(toSnake(f.fieldname), f);
            blueprintFieldMap.set(f.fieldname, f);
          });
        });

        // Set of custom field names from backend custom-fields
        const customFieldNames = new Set((customFields || []).map(cf => toSnake(cf.fieldname)));

        const represented = new Set();
        const loadedSections = savedLayout.map((sec) => {
          // Filter fields: keep ONLY if it is in frontend blueprint OR is a user-created custom field
          const validFields = (sec.fields || []).filter(f => {
            const snk = toSnake(f.fieldname);
            const isCustom = f.is_custom === true || f.is_default === false || customFieldNames.has(snk) || customFieldNames.has(f.fieldname);
            const isBlueprint = blueprintFieldMap.has(snk) || blueprintFieldMap.has(f.fieldname);
            return isBlueprint || isCustom;
          });

          return {
            key: sec.key,
            label: sec.label,
            columns: sec.columns || 2,
            emptyCols: sec.emptyCols,
            hidden: sec.hidden || false,
            read_only: sec.read_only || false,
            mandatory: sec.mandatory || false,
            is_custom: !["main", "contact", "organization", "address", "qualification", "additional", "address_contacts", "contact_info", "additional_info", "details", "main_info", "opp_details", "deal_info", "org_info", "items_locations", "customer_details", "shipping", "terms", "more_info"].includes(sec.key),
            fields: validFields.map((f) => {
              const snakeFieldname = toSnake(f.fieldname);
              represented.add(snakeFieldname);
              represented.add(f.fieldname);

              const bp = blueprintFieldMap.get(snakeFieldname) || blueprintFieldMap.get(f.fieldname);
              const isCustom = f.is_custom === true || f.is_default === false || customFieldNames.has(snakeFieldname);

              return {
                fieldname: snakeFieldname,
                label: f.label || bp?.label || f.fieldname,
                fieldtype: f.fieldtype || bp?.fieldtype || "Data",
                is_default: !isCustom,
                is_custom: isCustom,
                options: f.options || bp?.options || "",
                required: f.required !== undefined ? f.required : (bp?.required || false),
                hidden: f.hidden || false,
                read_only: f.read_only || false,
                custom_column: f.custom_column
              };
            })
          };
        });

        // Insert any standard blueprint fields that were missing from saved layout (e.g. series, salutation) at their correct blueprint position
        frontendBlueprint.forEach(bpSec => {
          const targetSec = loadedSections.find(s => s.key === bpSec.key || s.label?.toLowerCase() === bpSec.label?.toLowerCase());
          if (targetSec) {
            (bpSec.fields || []).forEach((f, bpIdx) => {
              const snk = toSnake(f.fieldname);
              if (!represented.has(snk) && !represented.has(f.fieldname)) {
                const newField = {
                  fieldname: snk,
                  label: f.label || f.fieldname,
                  fieldtype: f.fieldtype || "Data",
                  is_default: true,
                  is_custom: false,
                  options: f.options || "",
                  required: f.required || false,
                  hidden: false,
                  read_only: false
                };
                // Insert at the intended blueprint index (e.g., top for series)
                const insertIdx = Math.min(bpIdx, targetSec.fields.length);
                targetSec.fields.splice(insertIdx, 0, newField);
                represented.add(snk);
                represented.add(f.fieldname);
              }
            });
          }
        });

        // Only append actual user-defined custom fields that are missing from saved layout (never backend DB columns)
        const missingCustomFields = (customFields || []).filter(
          cf => cf.is_custom && !represented.has(cf.fieldname) && !represented.has(toSnake(cf.fieldname))
        );
        if (missingCustomFields.length > 0 && loadedSections.length > 0) {
          loadedSections[0].fields = [
            ...loadedSections[0].fields,
            ...missingCustomFields.map(g => ({
              ...g,
              fieldname: toSnake(g.fieldname),
              is_default: false,
              is_custom: true
            }))
          ];
        }

        setSections(loadedSections);
        setActiveSection(0);
        return;
      }

      // Standard / Default layout resolution strictly from Frontend blueprints
      const merged = frontendBlueprint.map(sec => ({
        ...sec,
        is_custom: !["main", "contact", "organization", "address", "qualification", "additional", "address_contacts", "contact_info", "additional_info", "details", "main_info", "opp_details", "deal_info", "org_info", "items_locations", "customer_details", "shipping", "terms", "more_info"].includes(sec.key),
        fields: (sec.fields || []).map(f => {
          const snakeFieldname = toSnake(f.fieldname);
          return {
            ...f,
            fieldname: snakeFieldname,
            label: f.label || f.fieldname,
            fieldtype: f.fieldtype || "Data",
            is_default: !f.is_custom,
            is_custom: f.is_custom || false,
            options: f.options || "",
            required: f.required !== undefined ? f.required : false,
            hidden: f.hidden || false,
            read_only: f.read_only || false,
          };
        })
      }));

      // Append custom fields into their respective sections
      const customBySection = {};
      (customFields || []).forEach((cf) => {
        const key = cf.section || "additional";
        if (!customBySection[key]) customBySection[key] = [];
        customBySection[key].push({
          ...cf,
          fieldname: toSnake(cf.fieldname),
          is_custom: true,
          is_default: false
        });
      });

      Object.entries(customBySection).forEach(([sectionLabel, cFields]) => {
        const secLabelNorm = (sectionLabel || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const secIdx = merged.findIndex(s => {
          const sLabelNorm = (s.label || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          const sKeyNorm = (s.key || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          return s.label === sectionLabel || s.key === sectionLabel || sLabelNorm === secLabelNorm || sKeyNorm === secLabelNorm;
        });
        if (secIdx >= 0) {
          const existingFields = new Set(merged[secIdx].fields.map(f => f.fieldname));
          const toAdd = cFields.filter(f => !existingFields.has(f.fieldname));
          merged[secIdx].fields.push(...toAdd);
        } else {
          merged.push({
            key: sectionLabel.toLowerCase().replace(/\s+/g, "_"),
            label: sectionLabel,
            is_custom: true,
            fields: cFields,
          });
        }
      });

      setSections(merged);
      setActiveSection(0);
    } catch (e) {
      console.error("Failed to load fields", e);
      const fallback = activeDefaultSections || generateFallbackSections(doctype, []);
      setSections(fallback.map((s) => ({ ...s, fields: [...s.fields] })));
    }
  };

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 2500);
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const allCustomFields = [];
      sections.forEach((sec) => {
        sec.fields.forEach((f, idx) => {
          if (f.is_custom || !f.is_default) {
            allCustomFields.push({
              doctype,
              section: sec.label,
              label: f.label,
              fieldname: f.fieldname,
              fieldtype: f.fieldtype,
              options: f.options || null,
              idx: idx,
              id: f.id,
            });
          }
        });
      });

      const existing = await fetch(`${API_BASE_URL}/custom-fields/${doctype}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const existingFields = existing.ok ? await existing.json() : [];

      await Promise.all(
        existingFields.map((f) =>
          fetch(`${API_BASE_URL}/custom-fields/${f.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      );

      await Promise.all(
        allCustomFields.map((f) =>
          fetch(`${API_BASE_URL}/custom-fields`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              doctype: f.doctype,
              section: f.section,
              label: f.label,
              fieldname: f.fieldname,
              fieldtype: f.fieldtype,
              options: f.options,
              idx: f.idx,
            }),
          })
        )
      );

      const layoutToSave = sections.map((sec) => {
        return {
          key: sec.key,
          label: sec.label,
          columns: sec.columns,
          emptyCols: sec.emptyCols,
          hidden: sec.hidden,
          read_only: sec.read_only,
          mandatory: sec.mandatory,
          fields: (sec.fields || []).map((f) => {
            const isCustom = !f.is_default || f.is_custom;
            return {
              fieldname: toSnake(f.fieldname),
              label: f.label,
              is_custom: isCustom,
              fieldtype: f.fieldtype,
              options: f.options || "",
              required: f.required,
              hidden: f.hidden,
              read_only: f.read_only,
              custom_column: f.custom_column
            };
          })
        };
      });

      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      let existingRecord = null;
      if (checkRes.ok) {
        const data = await checkRes.json();
        existingRecord = data.find((f) => f.fieldname === `${doctype.toLowerCase()}_form_layout`);
      }

      const payload = {
        doctype: `${doctype}_form_layout`,
        section: "Layout",
        label: `${doctype} Form Layout`,
        fieldname: `${doctype.toLowerCase()}_form_layout`,
        fieldtype: "Text",
        options: JSON.stringify(layoutToSave)
      };

      if (existingRecord && existingRecord.id) {
        await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch(`${API_BASE_URL}/custom-fields`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      showToast("✓ Form layout saved successfully");
      onSave?.();
    } catch (e) {
      console.error("Save failed", e);
      showToast("✗ Save failed", false);
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefaults = async () => {
    if (!window.confirm(`Are you sure you want to restore the default layout for ${doctype}? This will wipe your custom layout configurations (but keep your custom fields).`)) return;

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const checkRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (checkRes.ok) {
        const data = await checkRes.json();
        const existingRecord = data.find((f) => f.fieldname === `${doctype.toLowerCase()}_form_layout`);
        if (existingRecord && existingRecord.id) {
          await fetch(`${API_BASE_URL}/custom-fields/${existingRecord.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
          });
        }
      }
      showToast("✓ Default layout restored");
      loadSections();
      if (onSave) onSave();
    } catch (e) {
      console.error("Restore failed", e);
      showToast("✗ Restore failed", false);
    } finally {
      setSaving(false);
    }
  };

  // ── Add Field ─────────────────────────────────────────────────────────────
  const handleAddField = () => {
    if (!newField.label.trim()) return;
    const fieldname = newField.label
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");

    const field = {
      label: newField.label.trim(),
      fieldname,
      fieldtype: newField.fieldtype,
      options: newField.options || null,
      required: newField.required,
      is_custom: true,
      is_default: false,
    };

    if (showAddField?.targetCustomCol) {
      field.custom_column = showAddField.targetCustomCol;
    }

    setSections((prev) => {
      const next = prev.map((s, i) => {
        if (i === showAddField.secIdx) {
          const updated = { ...s, fields: [...s.fields, field] };
          if (showAddField.targetCustomCol && !s.fields.some(f => f.custom_column === showAddField.targetCustomCol)) {
            updated.emptyCols = Math.max(0, (updated.emptyCols || 0) - 1);
          }
          return updated;
        }
        return s;
      });
      return next;
    });

    setNewField({ label: "", fieldtype: "Data", options: "", required: false });
    setShowAddField(null);
    showToast(`✓ "${field.label}" added`);
  };

  // ── Delete Field ─────────────────────────────────────────────────────────
  const handleDeleteField = (secIdx, fieldIdx) => {
    const field = sections[secIdx].fields[fieldIdx];
    setSections((prev) =>
      prev.map((s, i) =>
        i === secIdx
          ? { ...s, fields: s.fields.filter((_, fi) => fi !== fieldIdx) }
          : s
      )
    );
    if (selectedField?.secIdx === secIdx && selectedField?.fieldIdx === fieldIdx) {
      setSelectedField(null);
    }
    showToast(`"${field.label}" removed`);
  };

  const updateFieldProp = (secIdx, fieldIdx, prop, value) => {
    setSections((prev) => {
      const next = [...prev];
      const sec = { ...next[secIdx] };
      const fields = [...sec.fields];
      fields[fieldIdx] = { ...fields[fieldIdx], [prop]: value };
      sec.fields = fields;
      next[secIdx] = sec;
      return next;
    });
  };

  // ── Section Actions & Reordering ──────────────────────────────────────────
  const handleRenameSection = (secIdx, newLabel) => {
    setSections((prev) =>
      prev.map((s, i) => (i === secIdx ? { ...s, label: newLabel } : s))
    );
  };

  const handleMoveSection = (secIdx, direction) => {
    const targetIdx = secIdx + direction;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const item = next.splice(secIdx, 1)[0];
      next.splice(targetIdx, 0, item);
      return next;
    });
    setActiveSection(targetIdx);
    setShowSectionMenu(null);
    showToast(`✓ Section moved ${direction < 0 ? "up" : "down"}`);
  };

  const handleAddSection = () => {
    if (!newSectionLabel.trim()) return;
    const newSec = {
      key: newSectionLabel.toLowerCase().replace(/\s+/g, "_"),
      label: newSectionLabel.trim(),
      fields: [],
      is_custom: true,
    };
    setSections((prev) => [...prev, newSec]);
    setActiveSection(sections.length);
    setNewSectionLabel("");
    setShowAddSection(false);
    showToast(`✓ Section "${newSec.label}" added`);
  };

  const handleAddSectionBelow = (secIdx) => {
    const newSec = {
      key: `custom_section_${Date.now()}`,
      label: "No Label",
      fields: [],
      is_custom: true,
    };
    setSections((prev) => {
      const next = [...prev];
      next.splice(secIdx + 1, 0, newSec);
      return next;
    });
    setActiveSection(secIdx + 1);
    setShowSectionMenu(null);
    showToast("✓ Section added");
  };

  const handleAddColumn = (secIdx) => {
    setSections((prev) =>
      prev.map((s, i) =>
        i === secIdx ? { ...s, emptyCols: (s.emptyCols || 0) + 1 } : s
      )
    );
  };

  const handleRemoveColumn = (secIdx) => {
    const sec = sections[secIdx];
    if ((sec.emptyCols || 0) <= 0) {
      showToast("Default columns cannot be removed", false);
      return;
    }
    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        return { ...s, emptyCols: s.emptyCols - 1 };
      })
    );
  };

  const updateActiveSectionProp = (prop, value) => {
    setSections((prev) =>
      prev.map((s, i) => (i === activeSection ? { ...s, [prop]: value } : s))
    );
  };

  const updateSectionProp = (secIdx, prop, value) => {
    setSections((prev) =>
      prev.map((s, i) => (i === secIdx ? { ...s, [prop]: value } : s))
    );
  };

  const handleDeleteSection = (secIdx) => {
    const sec = sections[secIdx];
    if (!sec.is_custom) {
      showToast("Default sections cannot be removed", false);
      return;
    }
    if (!window.confirm(`Delete section "${sec.label}" and all its custom fields?`)) return;
    setSections((prev) => prev.filter((_, i) => i !== secIdx));
    setActiveSection(Math.max(0, secIdx - 1));
    setSelectedField(null);
    setShowSectionMenu(null);
    showToast(`Section "${sec.label}" deleted`);
  };

  // ── Drag & Drop (Fields & Sections) ──────────────────────────────────────
  const handleDragStart = (secIdx, fieldIdx, e) => {
    setDragState({ type: "field", dragging: { secIdx, fieldIdx }, over: null });
    if (e && e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", `${secIdx}:${fieldIdx}`);
    }
  };

  const handleSectionDragStart = (secIdx, e) => {
    setDragState({ type: "section", dragging: { secIdx }, over: null });
    if (e && e.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", `section:${secIdx}`);
    }
  };

  const handleDragOver = (e, secIdx, fieldIdx) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    if (dragState.type === "field") {
      setDragState((prev) => ({ ...prev, over: { secIdx, fieldIdx } }));
    }
  };

  const handleSectionDragOver = (e, secIdx) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    if (dragState.type === "section") {
      setDragState((prev) => ({ ...prev, over: { secIdx } }));
    }
  };

  const handleDrop = (e, targetSecIdx, targetFieldIdx) => {
    e.preventDefault();
    if (!dragState.dragging) return;

    if (dragState.type === "section") {
      const fromSec = dragState.dragging.secIdx;
      if (fromSec === targetSecIdx) {
        setDragState({ type: null, dragging: null, over: null });
        return;
      }
      setSections((prev) => {
        const next = [...prev];
        const [moved] = next.splice(fromSec, 1);
        next.splice(targetSecIdx, 0, moved);
        return next;
      });
      setActiveSection(targetSecIdx);
      setDragState({ type: null, dragging: null, over: null });
      return;
    }

    const { secIdx: fromSec, fieldIdx: fromField } = dragState.dragging;

    setSections((prev) => {
      const next = prev.map((s) => ({ ...s, fields: [...s.fields] }));
      const field = next[fromSec].fields[fromField];
      if (!field) return prev;

      next[fromSec].fields.splice(fromField, 1);

      let insertIdx = targetFieldIdx !== undefined ? targetFieldIdx : next[targetSecIdx].fields.length;
      if (fromSec === targetSecIdx && fromField < insertIdx) {
        insertIdx = Math.max(0, insertIdx - 1);
      }
      next[targetSecIdx].fields.splice(insertIdx, 0, field);

      return next;
    });

    setDragState({ type: null, dragging: null, over: null });
  };

  const handleDropToEndOfSection = (e, targetSecIdx) => {
    e.preventDefault();
    if (!dragState.dragging || dragState.type !== "field") return;
    const { secIdx: fromSec, fieldIdx: fromField } = dragState.dragging;

    setSections((prev) => {
      const next = prev.map((s) => ({ ...s, fields: [...s.fields] }));
      const field = next[fromSec].fields[fromField];
      if (!field) return prev;

      next[fromSec].fields.splice(fromField, 1);
      next[targetSecIdx].fields.push(field);
      return next;
    });

    setDragState({ type: null, dragging: null, over: null });
  };

  const handleDragEnd = () => setDragState({ type: null, dragging: null, over: null });

  if (!isOpen) return null;

  const currentSection = sections[activeSection];
  const activeSelectedField = selectedField && sections[selectedField.secIdx]?.fields[selectedField.fieldIdx]
    ? { ...sections[selectedField.secIdx].fields[selectedField.fieldIdx], secIdx: selectedField.secIdx, fieldIdx: selectedField.fieldIdx }
    : null;

  return (
    <>
      <style>{css}</style>

      {/* Backdrop overlay (visible when not fullscreen, keeping Lead Details visible behind) */}
      <div
        className={`cfm-modal-backdrop ${isExpanded ? "cfm-is-expanded" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !isExpanded) {
            // Click on backdrop directly
          }
        }}
      >
        <div
          className={`cfm-modal-container ${isExpanded ? "cfm-fullscreen" : "cfm-default-modal"}`}
          onClick={() => {
            setShowFieldMenu(null);
            setShowSectionMenu(null);
          }}
        >
          {/* ── 1. Top Header (~70px) ── */}
          <div className="cfm-top-header">
            <div className="cfm-header-brand-group">
              <button
                type="button"
                className="cfm-header-icon-btn"
                onClick={() => setShowLeftSidebar(!showLeftSidebar)}
                title={showLeftSidebar ? "Collapse Sections Sidebar" : "Expand Sections Sidebar"}
              >
                <Sliders size={16} />
              </button>
              <div className="cfm-header-title-box">
                <div className="cfm-header-title-row">
                  <span className="cfm-header-main-title">Customize Form</span>
                  <span className="cfm-module-pill">{doctype}</span>
                </div>
                <span className="cfm-header-subtitle">
                  {doctype === "Opportunity"
                    ? "Build and organize the fields to collect opportunity information."
                    : `Build and organize the fields to collect ${doctype.toLowerCase()} information.`}
                </span>
              </div>
            </div>

            <div className="cfm-header-actions">
              {/* Expand / Collapse Button (desktop only) */}
              <button
                type="button"
                className="cfm-btn cfm-btn-ghost cfm-desktop-only"
                onClick={() => setIsExpanded(prev => !prev)}
                title={isExpanded ? "Collapse to modal" : "Expand to fullscreen"}
              >
                {isExpanded ? (
                  <>
                    <Minimize2 size={14} />
                    <span>Collapse</span>
                  </>
                ) : (
                  <>
                    <Maximize2 size={14} />
                    <span>Expand</span>
                  </>
                )}
              </button>

              <button type="button" className="cfm-btn cfm-btn-ghost cfm-desktop-only" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn-3d"
                onClick={handleSave}
                disabled={saving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      {saving ? "Saving…" : (
                        <>
                          <Check size={15} strokeWidth={2.5} />
                          {isMobile ? "Save" : "Save Changes"}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </button>
              <button type="button" className="cfm-close-icon-btn" onClick={onClose} title="Close Workspace">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* ── 3-Panel Main Workspace ── */}
          <div className={`cfm-workspace ${showLeftSidebar ? "" : "cfm-sidebar-collapsed"}`}>

            {/* ── 2. Left Sidebar: Form Sections (~260px) ── */}
            {isMobile && showLeftSidebar && (
              <div
                className="cfm-drawer-backdrop"
                onClick={() => setShowLeftSidebar(false)}
              />
            )}

            {showLeftSidebar && (
              <div className="cfm-left-sidebar">
                <div className="cfm-left-sidebar-head">
                  <div className="cfm-sidebar-title">
                    <span>Form Sections</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: "11px", fontWeight: "600", color: "var(--cfm-text-muted)" }}>
                        {sections.length}
                      </span>
                      {isMobile && (
                        <button
                          type="button"
                          className="cfm-close-icon-btn cfm-mobile-only"
                          onClick={() => setShowLeftSidebar(false)}
                          title="Close Sections"
                          style={{ width: 22, height: 22 }}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                  <span className="cfm-sidebar-desc">Manage and reorder sections</span>
                </div>

                <div className="cfm-sections-nav-list">
                  {sections.map((sec, i) => {
                    const isMenuOpen = showSectionMenu?.index === i && showSectionMenu?.source === "sidebar";
                    const isSecDragging = dragState.type === "section" && dragState.dragging?.secIdx === i;
                    const isSecOver = dragState.type === "section" && dragState.over?.secIdx === i;

                    return (
                      <div
                        key={sec.key || i}
                        className={`cfm-section-nav-card ${i === activeSection ? "active" : ""} ${isSecDragging ? "is-dragging" : ""} ${isSecOver ? "is-drag-over" : ""}`}
                        draggable={true}
                        onDragStart={(e) => handleSectionDragStart(i, e)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                          if (dragState.type === "section") {
                            handleSectionDragOver(e, i);
                          } else if (dragState.type === "field") {
                            setDragState((prev) => ({ ...prev, over: { secIdx: i } }));
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragState.type === "section") {
                            handleDrop(e, i);
                          } else if (dragState.type === "field" && dragState.dragging) {
                            handleDropToEndOfSection(e, i);
                          }
                        }}
                        onDragEnd={handleDragEnd}
                        onClick={() => {
                          setActiveSection(i);
                          setSelectedField(null);
                          setShowAddField(null);
                          if (isMobile) {
                            setShowLeftSidebar(false);
                          }
                          const el = document.getElementById(`section-${i}`);
                          if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        }}
                      >
                        <span style={{ color: i === activeSection ? "var(--cfm-primary)" : "var(--cfm-text-muted)", display: "flex", alignItems: "center" }}>
                          {getSectionIcon(sec.key, sec.label)}
                        </span>
                        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {sec.label}
                        </span>
                        <span className="nav-count-badge">{(sec.fields || []).length}</span>

                        {/* Section ⋯ Menu Button */}
                        <button
                          type="button"
                          className={`cfm-sidebar-menu-btn ${isMenuOpen ? "active-menu-btn" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowSectionMenu(isMenuOpen ? null : { index: i, source: "sidebar" });
                          }}
                          title="Section Actions"
                        >
                          <MoreVertical size={13} />
                        </button>

                        {/* Popover */}
                        {isMenuOpen && (
                          <div className="cfm-sidebar-popover" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              disabled={!sec.is_custom}
                              onClick={() => {
                                setShowSectionMenu(null);
                                setActiveSection(i);
                                const inputEl = document.querySelector(`#section-${i} .cfm-section-title-input`);
                                if (inputEl) inputEl.focus();
                              }}
                            >
                              <Edit3 size={12} /> Rename Section
                            </button>

                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              disabled={i === 0}
                              onClick={() => handleMoveSection(i, -1)}
                            >
                              <ArrowUp size={12} /> Move Up
                            </button>

                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              disabled={i === sections.length - 1}
                              onClick={() => handleMoveSection(i, 1)}
                            >
                              <ArrowDown size={12} /> Move Down
                            </button>

                            <div style={{ height: 1, background: "var(--cfm-border)", margin: "3px 0" }} />

                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              style={{ color: sec.is_custom ? "#ef4444" : "var(--cfm-text-muted)" }}
                              onClick={() => {
                                setShowSectionMenu(null);
                                handleDeleteSection(i);
                              }}
                            >
                              <Trash2 size={12} /> Delete Section
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {showAddSection ? (
                    <div style={{ padding: "8px 4px", marginTop: "4px" }}>
                      <input
                        autoFocus
                        className="cfm-text-input"
                        style={{ width: "100%", marginBottom: 6, height: "32px", fontSize: "12px" }}
                        placeholder="Section name..."
                        value={newSectionLabel}
                        onChange={(e) => setNewSectionLabel(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddSection();
                          if (e.key === "Escape") { setShowAddSection(false); setNewSectionLabel(""); }
                        }}
                      />
                      <div style={{ display: "flex", gap: 5 }}>
                        <button
                          type="button"
                          className="cfm-btn cfm-btn-primary"
                          style={{ flex: 1, fontSize: "11.5px", padding: "4px 6px", justifyContent: "center" }}
                          onClick={handleAddSection}
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          className="cfm-btn cfm-btn-ghost"
                          style={{ flex: 1, fontSize: "11.5px", padding: "4px 6px", justifyContent: "center" }}
                          onClick={() => { setShowAddSection(false); setNewSectionLabel(""); }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="cfm-add-section-btn"
                      onClick={() => setShowAddSection(true)}
                    >
                      <Plus size={14} /> New Section
                    </button>
                  )}
                </div>

                {/* Sidebar TIP Card */}
                <div className="cfm-sidebar-tip-card">
                  <div className="cfm-tip-title">
                    <Lightbulb size={12} /> Tip
                  </div>
                  <div className="cfm-tip-text">
                    Drag sections or fields to reorder. Changes apply globally to all {doctype} forms.
                  </div>
                </div>
              </div>
            )}

            {/* ── 3. Center Main Form Field Builder ── */}
            <div className="cfm-main-builder">
              {sections.map((sec, secIdx) => {
                const normalFields = [];
                const customColumns = {};
                (sec.fields || []).forEach((f, flatIdx) => {
                  if (f.custom_column) {
                    if (!customColumns[f.custom_column]) customColumns[f.custom_column] = [];
                    customColumns[f.custom_column].push({ field: f, flatIdx });
                  } else {
                    normalFields.push({ field: f, flatIdx });
                  }
                });

                const isSecActive = activeSection === secIdx;
                const isCanvasMenuOpen = showSectionMenu?.index === secIdx && showSectionMenu?.source === "canvas";
                const isSecDragging = dragState.type === "section" && dragState.dragging?.secIdx === secIdx;
                const isSecOver = dragState.type === "section" && dragState.over?.secIdx === secIdx;

                return (
                  <div
                    key={sec.key || secIdx}
                    id={`section-${secIdx}`}
                    className={`cfm-section-wrapper ${isSecActive ? "active-section-box" : ""} ${isSecDragging ? "is-dragging" : ""} ${isSecOver ? "is-drag-over" : ""}`}
                    onClick={() => {
                      setActiveSection(secIdx);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                      if (dragState.type === "section") {
                        handleSectionDragOver(e, secIdx);
                      }
                    }}
                    onDrop={(e) => {
                      if (dragState.type === "section") {
                        e.preventDefault();
                        handleDrop(e, secIdx);
                      }
                    }}
                    style={{ opacity: sec.hidden ? 0.5 : 1 }}
                  >
                    {/* Section Header */}
                    <div className="cfm-section-header-bar">
                      <div className="cfm-section-header-left">
                        <div
                          draggable={true}
                          onDragStart={(e) => handleSectionDragStart(secIdx, e)}
                          onDragEnd={handleDragEnd}
                          style={{ color: "var(--cfm-primary)", display: "flex", alignItems: "center", cursor: "grab" }}
                          title="Drag section to reorder"
                        >
                          <GripVertical size={14} style={{ marginRight: 3, color: "var(--cfm-text-muted)" }} />
                          {getSectionIcon(sec.key, sec.label)}
                        </div>
                        <input
                          className="cfm-section-title-input"
                          value={sec.label}
                          onChange={(e) => handleRenameSection(secIdx, e.target.value)}
                          disabled={!sec.is_custom}
                          title={sec.is_custom ? "Click to rename section" : "Default section"}
                        />
                        {sec.is_custom && (
                          <span className="cfm-custom-badge-pill">Custom</span>
                        )}
                        {sec.hidden && (
                          <span style={{ fontSize: "10.5px", color: "#ef4444", background: "rgba(239, 68, 68, 0.15)", padding: "1px 6px", borderRadius: "4px", fontWeight: "600" }}>
                            Hidden
                          </span>
                        )}
                        {sec.read_only && (
                          <span style={{ fontSize: "10.5px", color: "var(--cfm-text-muted)", background: "var(--cfm-tag-bg)", padding: "1px 6px", borderRadius: "4px", fontWeight: "600" }}>
                            Read-Only
                          </span>
                        )}
                      </div>

                      <div className="cfm-section-header-right">
                        {!isCanvasMenuOpen && (
                          <span
                            className="cfm-drag-hint-badge"
                            draggable={true}
                            onDragStart={(e) => handleSectionDragStart(secIdx, e)}
                            onDragEnd={handleDragEnd}
                            style={{ cursor: "grab" }}
                            title="Drag to reorder section"
                          >
                            <GripVertical size={13} /> Drag to reorder
                          </span>
                        )}

                        <button
                          type="button"
                          className="cfm-section-actions-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowSectionMenu(isCanvasMenuOpen ? null : { index: secIdx, source: "canvas" });
                          }}
                          title="Section Actions"
                        >
                          <MoreVertical size={14} />
                        </button>

                        {isCanvasMenuOpen && (
                          <div className="cfm-section-actions-menu" onClick={(e) => e.stopPropagation()}>
                            <div className="cfm-menu-group-label">SECTION</div>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              onClick={() => handleAddSectionBelow(secIdx)}
                            >
                              <Plus size={13} /> Add section below
                            </button>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              disabled={!sec.is_custom}
                              onClick={() => {
                                setShowSectionMenu(null);
                                handleDeleteSection(secIdx);
                              }}
                            >
                              <Trash2 size={13} /> Remove section
                            </button>

                            <div className="cfm-menu-group-label" style={{ marginTop: 4 }}>COLUMN</div>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              onClick={() => { setShowSectionMenu(null); handleAddColumn(secIdx); }}
                            >
                              <Columns size={13} /> Add column
                            </button>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              onClick={() => { setShowSectionMenu(null); handleRemoveColumn(secIdx); }}
                            >
                              <Columns size={13} /> Remove column
                            </button>

                            <div className="cfm-menu-group-label" style={{ marginTop: 4 }}>PROPERTIES</div>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              onClick={() => { setShowSectionMenu(null); updateSectionProp(secIdx, "hidden", !sec.hidden); }}
                            >
                              {sec.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                              {sec.hidden ? "Unhide Section" : "Hide Section"}
                            </button>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              onClick={() => { setShowSectionMenu(null); updateSectionProp(secIdx, "read_only", !sec.read_only); }}
                            >
                              {sec.read_only ? <Unlock size={13} /> : <Lock size={13} />}
                              {sec.read_only ? "Remove Read Only" : "Make Read Only"}
                            </button>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              onClick={() => { setShowSectionMenu(null); updateSectionProp(secIdx, "mandatory", !sec.mandatory); }}
                            >
                              <CheckSquare size={13} />
                              {sec.mandatory ? "Make Optional" : "Make Mandatory"}
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          className="cfm-section-actions-btn cfm-mobile-only"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedField(null);
                            setShowMobileProps(true);
                          }}
                          title="Section Settings"
                        >
                          <Sliders size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Compact 3-Column Grid without horizontal overflow */}
                    <div
                      className="cfm-builder-grid"
                      onDragOver={(e) => {
                        if (dragState.type === "field") {
                          e.preventDefault();
                          if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                        }
                      }}
                      onDrop={(e) => {
                        if (dragState.type === "field" && e.target === e.currentTarget) {
                          handleDropToEndOfSection(e, secIdx);
                        }
                      }}
                    >
                      {normalFields.map(({ field, flatIdx: fi }) => {
                        const isDragging = dragState.type === "field" && dragState.dragging?.secIdx === secIdx && dragState.dragging?.fieldIdx === fi;
                        const isDragOver = dragState.type === "field" && dragState.over?.secIdx === secIdx && dragState.over?.fieldIdx === fi;
                        const isSelected = selectedField?.secIdx === secIdx && selectedField?.fieldIdx === fi;
                        const isMenuOpen = showFieldMenu?.secIdx === secIdx && showFieldMenu?.fieldIdx === fi;

                        return (
                          <div
                            key={field.fieldname + fi}
                            className={`cfm-field-builder-card ${isDragging ? "is-dragging" : ""} ${isDragOver ? "is-drag-over" : ""} ${isSelected ? "is-selected" : ""} ${isMenuOpen ? "is-menu-open" : ""}`}
                            draggable={true}
                            onDragStart={(e) => handleDragStart(secIdx, fi, e)}
                            onDragOver={(e) => handleDragOver(e, secIdx, fi)}
                            onDrop={(e) => handleDrop(e, secIdx, fi)}
                            onDragEnd={handleDragEnd}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveSection(secIdx);
                              setSelectedField({ secIdx, fieldIdx: fi });
                              if (isMobile) setShowMobileProps(true);
                            }}
                            style={{ opacity: field.hidden ? 0.45 : 1 }}
                          >
                            <div className="cfm-card-top-row">
                              <div className="cfm-card-label-box">
                                <div className="cfm-card-drag-handle">
                                  <GripVertical size={12} />
                                </div>
                                <span className="cfm-card-label-text" title={field.label}>
                                  {field.label}
                                </span>
                                {field.required && (
                                  <span className="cfm-card-req-star" title="Required">*</span>
                                )}
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: "4px", position: "relative" }}>
                                <div className="cfm-card-type-pill">
                                  {getFieldTypeIcon(field.fieldtype)}
                                  <span>{field.fieldtype}</span>
                                </div>

                                <button
                                  type="button"
                                  className={`cfm-card-menu-btn ${isMenuOpen ? "active-field-menu" : ""}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setShowFieldMenu(isMenuOpen ? null : { secIdx, fieldIdx: fi });
                                  }}
                                  title="Field Options"
                                >
                                  <MoreVertical size={12} />
                                </button>

                                {isMenuOpen && (
                                  <div className="cfm-field-action-popover" onClick={(e) => e.stopPropagation()}>
                                    <button
                                      type="button"
                                      className="cfm-menu-action-item"
                                      onClick={() => {
                                        setShowFieldMenu(null);
                                        setSelectedField({ secIdx, fieldIdx: fi });
                                        if (isMobile) setShowMobileProps(true);
                                      }}
                                    >
                                      <Edit3 size={12} /> Edit Properties
                                    </button>
                                    {field.is_custom && (
                                      <button
                                        type="button"
                                        className="cfm-menu-action-item"
                                        style={{ color: "#ef4444" }}
                                        onClick={() => {
                                          setShowFieldMenu(null);
                                          handleDeleteField(secIdx, fi);
                                        }}
                                      >
                                        <Trash2 size={12} /> Remove
                                      </button>
                                    )}
                                    <div style={{ height: 1, background: "var(--cfm-border)", margin: "2px 0" }} />
                                    <button
                                      type="button"
                                      className="cfm-menu-action-item"
                                      onClick={() => {
                                        setShowFieldMenu(null);
                                        updateFieldProp(secIdx, fi, "hidden", !field.hidden);
                                      }}
                                    >
                                      {field.hidden ? <Eye size={12} /> : <EyeOff size={12} />}
                                      {field.hidden ? "Unhide" : "Hide"}
                                    </button>
                                    <button
                                      type="button"
                                      className="cfm-menu-action-item"
                                      onClick={() => {
                                        setShowFieldMenu(null);
                                        updateFieldProp(secIdx, fi, "read_only", !field.read_only);
                                      }}
                                    >
                                      {field.read_only ? <Unlock size={12} /> : <Lock size={12} />}
                                      {field.read_only ? "Remove Read Only" : "Make Read Only"}
                                    </button>
                                    <button
                                      type="button"
                                      className="cfm-menu-action-item"
                                      onClick={() => {
                                        setShowFieldMenu(null);
                                        updateFieldProp(secIdx, fi, "required", !field.required);
                                      }}
                                    >
                                      <CheckSquare size={12} />
                                      {field.required ? "Make Optional" : "Make Mandatory"}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="cfm-card-preview-input">
                              <span className="cfm-card-preview-text">{field.label || "Value"}</span>
                              {["Select", "Link"].includes(field.fieldtype) ? (
                                <ChevronDown size={13} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
                              ) : field.fieldtype === "Date" ? (
                                <Calendar size={13} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
                              ) : field.fieldtype === "Check" ? (
                                <CheckSquare size={13} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
                              ) : null}
                            </div>
                          </div>
                        );
                      })}

                      {/* Custom Columns & Fields */}
                      {Object.entries(customColumns).flatMap(([colKey, colFields]) =>
                        colFields.map(({ field, flatIdx: fi }) => {
                          const isDragging = dragState.dragging?.secIdx === secIdx && dragState.dragging?.fieldIdx === fi;
                          const isDragOver = dragState.over?.secIdx === secIdx && dragState.over?.fieldIdx === fi;
                          const isSelected = selectedField?.secIdx === secIdx && selectedField?.fieldIdx === fi;
                          const isMenuOpen = showFieldMenu?.secIdx === secIdx && showFieldMenu?.fieldIdx === fi;

                          return (
                            <div
                              key={field.fieldname + fi}
                              className={`cfm-field-builder-card ${isDragging ? "is-dragging" : ""} ${isDragOver ? "is-drag-over" : ""} ${isSelected ? "is-selected" : ""} ${isMenuOpen ? "is-menu-open" : ""}`}
                              draggable={true}
                              onDragStart={(e) => handleDragStart(secIdx, fi, e)}
                              onDragOver={(e) => handleDragOver(e, secIdx, fi)}
                              onDrop={(e) => handleDrop(e, secIdx, fi)}
                              onDragEnd={handleDragEnd}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSection(secIdx);
                                setSelectedField({ secIdx, fieldIdx: fi });
                                if (isMobile) setShowMobileProps(true);
                              }}
                            >
                              <div className="cfm-card-top-row">
                                <div className="cfm-card-label-box">
                                  <div className="cfm-card-drag-handle">
                                    <GripVertical size={12} />
                                  </div>
                                  <span className="cfm-card-label-text" title={field.label}>
                                    {field.label}
                                  </span>
                                  {field.required && (
                                    <span className="cfm-card-req-star">*</span>
                                  )}
                                </div>

                                <div style={{ display: "flex", alignItems: "center", gap: "4px", position: "relative" }}>
                                  <div className="cfm-card-type-pill">
                                    {getFieldTypeIcon(field.fieldtype)}
                                    <span>{field.fieldtype}</span>
                                  </div>

                                  <button
                                    type="button"
                                    className={`cfm-card-menu-btn ${isMenuOpen ? "active-field-menu" : ""}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setShowFieldMenu(isMenuOpen ? null : { secIdx, fieldIdx: fi });
                                    }}
                                    title="Field Options"
                                  >
                                    <MoreVertical size={12} />
                                  </button>

                                  {isMenuOpen && (
                                    <div className="cfm-field-action-popover" onClick={(e) => e.stopPropagation()}>
                                      <button
                                        type="button"
                                        className="cfm-menu-action-item"
                                        onClick={() => {
                                          setShowFieldMenu(null);
                                          setSelectedField({ secIdx, fieldIdx: fi });
                                          if (isMobile) setShowMobileProps(true);
                                        }}
                                      >
                                        <Edit3 size={12} /> Edit Properties
                                      </button>
                                      {field.is_custom && (
                                        <button
                                          type="button"
                                          className="cfm-menu-action-item"
                                          style={{ color: "#ef4444" }}
                                          onClick={() => {
                                            setShowFieldMenu(null);
                                            handleDeleteField(secIdx, fi);
                                          }}
                                        >
                                          <Trash2 size={12} /> Remove
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="cfm-card-preview-input">
                                <span className="cfm-card-preview-text">{field.label || "Value"}</span>
                                {["Select", "Link"].includes(field.fieldtype) && <ChevronDown size={13} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />}
                              </div>
                            </div>
                          );
                        })
                      )}

                      {/* Add Field Dropzone Card */}
                      {(!showAddField || showAddField.secIdx !== secIdx) && (
                        <button
                          type="button"
                          className={`cfm-add-field-dropzone ${dragState.type === "field" && dragState.over?.secIdx === secIdx && dragState.over?.fieldIdx === undefined ? "is-drag-over" : ""}`}
                          onDragOver={(e) => {
                            if (dragState.type === "field") {
                              e.preventDefault();
                              if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                              setDragState((prev) => ({ ...prev, over: { secIdx, fieldIdx: undefined } }));
                            }
                          }}
                          onDrop={(e) => handleDropToEndOfSection(e, secIdx)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSection(secIdx);
                            setShowAddField({ secIdx });
                          }}
                        >
                          <Plus size={16} />
                          <span>Add Field</span>
                        </button>
                      )}
                    </div>

                    {/* Inline Add Field Form */}
                    {showAddField?.secIdx === secIdx && (
                      <div className="cfm-inline-add-form" onClick={(e) => e.stopPropagation()}>
                        <div className="cfm-inline-add-title">
                          <Plus size={15} color="var(--cfm-primary)" /> Add New Custom Field
                        </div>

                        <div className="cfm-form-grid-2">
                          <div className="cfm-prop-field">
                            <label className="cfm-prop-label">Field Label *</label>
                            <input
                              className="cfm-text-input"
                              autoFocus
                              placeholder="e.g. Skype ID"
                              value={newField.label}
                              onChange={(e) => setNewField((p) => ({ ...p, label: e.target.value }))}
                              onKeyDown={(e) => e.key === "Enter" && handleAddField()}
                            />
                          </div>

                          <div className="cfm-prop-field">
                            <label className="cfm-prop-label">Field Type</label>
                            <select
                              className="cfm-select-input"
                              value={newField.fieldtype}
                              onChange={(e) => setNewField((p) => ({ ...p, fieldtype: e.target.value }))}
                            >
                              {FIELD_TYPES.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {newField.fieldtype === "Select" && (
                          <div className="cfm-prop-field" style={{ marginBottom: 10 }}>
                            <label className="cfm-prop-label">Options (one per line)</label>
                            <textarea
                              className="cfm-textarea-input"
                              placeholder={"Option A\nOption B\nOption C"}
                              value={newField.options}
                              onChange={(e) => setNewField((p) => ({ ...p, options: e.target.value }))}
                            />
                          </div>
                        )}

                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                          <input
                            type="checkbox"
                            id="cfm-new-field-req-box"
                            checked={newField.required}
                            onChange={(e) => setNewField((p) => ({ ...p, required: e.target.checked }))}
                            style={{ width: 15, height: 15, accentColor: "var(--cfm-primary)", cursor: "pointer" }}
                          />
                          <label htmlFor="cfm-new-field-req-box" style={{ fontSize: 13, color: "var(--cfm-text-secondary)", cursor: "pointer", fontWeight: 600 }}>
                            Required field
                          </label>
                        </div>

                        <div style={{ fontSize: 11.5, color: "var(--cfm-text-muted)", background: "var(--cfm-input-bg)", padding: "6px 10px", borderRadius: 6, marginBottom: 12, border: "1px solid var(--cfm-border)" }}>
                          Field name:{" "}
                          <code style={{ color: "var(--cfm-primary)", fontWeight: 700 }}>
                            {newField.label
                              ? newField.label.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
                              : "…"}
                          </code>
                        </div>

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                          <button
                            type="button"
                            className="cfm-btn cfm-btn-ghost"
                            onClick={() => {
                              setShowAddField(null);
                              setNewField({ label: "", fieldtype: "Data", options: "", required: false });
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="cfm-btn cfm-btn-primary"
                            onClick={handleAddField}
                            disabled={!newField.label.trim()}
                          >
                            Add Field
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* ── 4. Right Properties Inspector (~320px) ── */}
            {isMobile && (showMobileProps || selectedField) && (
              <div
                className="cfm-drawer-backdrop"
                onClick={() => {
                  setSelectedField(null);
                  setShowMobileProps(false);
                }}
              />
            )}

            <div className={`cfm-right-properties ${isMobile && !showMobileProps && !selectedField ? "cfm-mobile-props-hidden" : ""}`}>
              {activeSelectedField ? (
                /* Field Properties View */
                <>
                  <div className="cfm-properties-header">
                    <div className="cfm-properties-title">
                      <Sliders size={15} color="var(--cfm-primary)" /> Field Properties
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        className="cfm-btn cfm-btn-ghost"
                        style={{ padding: "4px 8px", fontSize: "11.5px" }}
                        onClick={() => setSelectedField(null)}
                        title="Back to Section Properties"
                      >
                        <ArrowLeft size={12} /> Section
                      </button>
                      {isMobile && (
                        <button
                          type="button"
                          className="cfm-close-icon-btn cfm-mobile-only"
                          onClick={() => {
                            setSelectedField(null);
                            setShowMobileProps(false);
                          }}
                          title="Close Properties"
                          style={{ width: 22, height: 22 }}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="cfm-properties-content">
                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Field Label</label>
                      <input
                        className="cfm-text-input"
                        value={activeSelectedField.label || ""}
                        onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "label", e.target.value)}
                      />
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Field Type</label>
                      <select
                        className="cfm-select-input"
                        value={activeSelectedField.fieldtype || "Data"}
                        disabled={activeSelectedField.is_default}
                        onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "fieldtype", e.target.value)}
                      >
                        {FIELD_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      {activeSelectedField.is_default && (
                        <span style={{ fontSize: "11px", color: "var(--cfm-text-muted)", marginTop: 2 }}>
                          (default system field — label editable)
                        </span>
                      )}
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Field Name (ID)</label>
                      <input
                        className="cfm-text-input"
                        value={activeSelectedField.fieldname || ""}
                        disabled
                        style={{ background: "var(--cfm-input-bg)", color: "var(--cfm-text-muted)", fontFamily: "monospace", fontSize: "12px" }}
                      />
                    </div>

                    {activeSelectedField.fieldtype === "Select" && (
                      <div className="cfm-prop-field">
                        <label className="cfm-prop-label">Options (one per line)</label>
                        <textarea
                          className="cfm-textarea-input"
                          value={activeSelectedField.options || ""}
                          onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "options", e.target.value)}
                          placeholder={"Option A\nOption B\nOption C"}
                        />
                      </div>
                    )}

                    <div className="cfm-property-card-box">
                      <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--cfm-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        Field Rules
                      </span>

                      <label className="cfm-rule-checkbox-row">
                        <span>Required field</span>
                        <input
                          type="checkbox"
                          checked={!!activeSelectedField.required}
                          onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "required", e.target.checked)}
                        />
                      </label>

                      <label className="cfm-rule-checkbox-row">
                        <span>Read Only</span>
                        <input
                          type="checkbox"
                          checked={!!activeSelectedField.read_only}
                          onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "read_only", e.target.checked)}
                        />
                      </label>

                      <label className="cfm-rule-checkbox-row">
                        <span>Hidden</span>
                        <input
                          type="checkbox"
                          checked={!!activeSelectedField.hidden}
                          onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "hidden", e.target.checked)}
                        />
                      </label>
                    </div>

                    <div className="cfm-info-callout">
                      <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>Changes to field properties will apply globally to this {doctype} form.</span>
                    </div>

                    {activeSelectedField.is_custom && (
                      <button
                        type="button"
                        className="cfm-btn"
                        style={{ background: "#fef2f2", color: "#ef4444", border: "1px solid #fecaca", width: "100%", justifyContent: "center", marginTop: "auto" }}
                        onClick={() => handleDeleteField(activeSelectedField.secIdx, activeSelectedField.fieldIdx)}
                      >
                        <Trash2 size={13} /> Remove Custom Field
                      </button>
                    )}
                  </div>
                </>
              ) : currentSection ? (
                /* Section Properties View */
                <>
                  <div className="cfm-properties-header">
                    <div className="cfm-properties-title">
                      <Layout size={15} color="var(--cfm-primary)" /> Section Properties
                    </div>
                    {isMobile && (
                      <button
                        type="button"
                        className="cfm-close-icon-btn cfm-mobile-only"
                        onClick={() => setShowMobileProps(false)}
                        title="Close Properties"
                        style={{ width: 22, height: 22 }}
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <div className="cfm-properties-content">
                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Label</label>
                      <input
                        className="cfm-text-input"
                        value={currentSection.label || ""}
                        onChange={(e) => updateActiveSectionProp("label", e.target.value)}
                        disabled={!currentSection.is_custom}
                      />
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Name (ID)</label>
                      <input
                        className="cfm-text-input"
                        value={currentSection.fieldname || currentSection.key || ""}
                        disabled
                        style={{ background: "var(--cfm-input-bg)", color: "var(--cfm-text-muted)", fontFamily: "monospace", fontSize: "12px" }}
                      />
                    </div>

                    <div className="cfm-property-card-box">
                      <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--cfm-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        Section Rules
                      </span>

                      <label className="cfm-rule-checkbox-row">
                        <span>Hidden</span>
                        <input
                          type="checkbox"
                          checked={!!currentSection.hidden}
                          onChange={(e) => updateActiveSectionProp("hidden", e.target.checked)}
                        />
                      </label>

                      <label className="cfm-rule-checkbox-row">
                        <span>Read Only</span>
                        <input
                          type="checkbox"
                          checked={!!currentSection.read_only}
                          onChange={(e) => updateActiveSectionProp("read_only", e.target.checked)}
                        />
                      </label>

                      <label className="cfm-rule-checkbox-row">
                        <span>Mandatory</span>
                        <input
                          type="checkbox"
                          checked={!!currentSection.mandatory}
                          onChange={(e) => updateActiveSectionProp("mandatory", e.target.checked)}
                        />
                      </label>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
                      <button
                        type="button"
                        className="cfm-btn cfm-btn-ghost"
                        style={{ width: "100%", justifyContent: "center" }}
                        onClick={() => handleAddSectionBelow(activeSection)}
                      >
                        <Plus size={13} /> Add Section Below
                      </button>

                      {currentSection.is_custom && (
                        <button
                          type="button"
                          className="cfm-btn"
                          style={{ background: "#fef2f2", color: "#ef4444", border: "1px solid #fecaca", width: "100%", justifyContent: "center" }}
                          onClick={() => handleDeleteSection(activeSection)}
                        >
                          <Trash2 size={13} /> Remove section
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : null}
            </div>

          </div>

          {/* ── 5. Fixed Bottom Action Bar (~58px) ── */}
          <div className="cfm-bottom-bar">
            <div className="cfm-bottom-notice">
              <Info size={14} color="var(--cfm-text-muted)" />
              <span>Changes apply globally to all {doctype} forms</span>
            </div>

            <div className="cfm-bottom-actions">
              <button
                type="button"
                className="cfm-btn cfm-btn-ghost"
                onClick={handleRestoreDefaults}
                title="Restore Defaults"
              >
                {isMobile ? "⚠ Defaults" : "⚠ Restore Defaults"}
              </button>
              <button
                type="button"
                className="cfm-btn cfm-btn-ghost"
                onClick={loadSections}
              >
                ↺ Reset
              </button>
              <button
                type="button"
                className="primary-btn-3d"
                onClick={handleSave}
                disabled={saving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      {saving ? "Saving…" : (
                        <>
                          <Check size={15} strokeWidth={2.5} />
                          {isMobile ? "Save" : "Save Changes"}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="cfm-toast-msg" style={{ background: toast.ok ? "var(--cfm-card-bg)" : "#dc2626", color: "#ffffff" }}>
          {toast.msg}
        </div>
      )}
    </>
  );
}
