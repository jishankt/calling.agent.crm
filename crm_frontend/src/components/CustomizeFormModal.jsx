import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  isMatchingSection,
  toCamel,
  toSnake,
  matchesFieldname,
  getChildDocTypesForParent
} from "../utils/metaEngine";
import { API_BASE_URL } from "../config";
import { discoverFormLayoutFromDOM } from "../utils/globalLayoutDiscovery";
import { mergeLayout } from "../utils/mergeLayout";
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
  Minimize2,
  Loader2
} from "lucide-react";

// ─── Supported Field Types ───────────────────────────────────────────────────

const FIELD_TYPES = ["Data", "Select", "Date", "Check", "Int", "Float", "Text", "Link"];

const getSectionIcon = (key, label) => {
  const k = (key || label || "").toLowerCase();
  if (k.includes("detail") || k.includes("main") || k.includes("lead") || k.includes("opp")) return <FileText size={15} />;
  if (k.includes("address") || k.includes("location")) return <MapPin size={15} />;
  if (k.includes("contact") || k.includes("user") || k.includes("person")) return <User size={15} />;
  if (k.includes("item") || k.includes("product")) return <Layers size={15} />;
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
    z-index: 2000000 !important;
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
    height: 100vh !important;
    max-height: 100vh !important;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    box-sizing: border-box;
    transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.2s ease, box-shadow 0.2s ease;
  }

  /* Collapsed State (Image 2): Right-anchored Full-Height Sheet (~83vw) */
  .cfm-modal-container.cfm-default-modal {
    width: 83vw;
    min-width: 980px;
    height: 100vh !important;
    max-height: 100vh !important;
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
    z-index: 2000001 !important;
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
    flex: 1 1 auto;
    height: calc(100vh - 70px) !important;
    max-height: calc(100vh - 70px) !important;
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

  /* Section numbering badges in customize modal */
  .cfm-section-number-pill {
    width: 20px;
    height: 20px;
    border-radius: 5px;
    background: var(--cfm-tag-bg);
    color: var(--cfm-text-muted);
    font-size: 10px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 1px solid var(--cfm-border);
    transition: all 0.15s ease;
  }
  .cfm-section-nav-card.active .cfm-section-number-pill {
    background: var(--cfm-primary-tint);
    color: var(--cfm-primary);
    border-color: rgba(0, 168, 120, 0.35);
  }
  .cfm-canvas-section-num {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: var(--cfm-primary-tint);
    color: var(--cfm-primary);
    font-size: 10.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 1px solid rgba(0, 168, 120, 0.3);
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
    flex: 1;
    min-width: 0;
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
    max-width: 100%;
    width: auto;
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

  /* Responsive Fields Grid: Multi-column side-by-side builder tracks */
  .cfm-builder-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    width: 100%;
    box-sizing: border-box;
    align-items: start;
  }

  .cfm-builder-grid.cfm-grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  /* Distinct Column Track for keeping existing columns undisturbed when adding new columns */
  .cfm-column-track {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    width: 100%;
    box-sizing: border-box;
    background: rgba(248, 250, 252, 0.45);
    border: 1px dashed #e2e8f0;
    border-radius: 8px;
    padding: 10px;
    transition: all 0.15s ease;
  }

  .cfm-column-track.is-col-drag-over {
    border-color: var(--cfm-primary);
    background: var(--cfm-drag-hover-bg);
  }

  .cfm-column-header-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 2px 4px 6px 4px;
    border-bottom: 1px solid #f1f5f9;
  }

  .cfm-empty-column-box {
    border: 1.5px dashed #cbd5e1;
    border-radius: 8px;
    padding: 16px 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: #ffffff;
    text-align: center;
    min-height: 90px;
  }

  .cfm-empty-column-title {
    font-size: 12px;
    font-weight: 600;
    color: #475569;
  }

  .cfm-empty-column-desc {
    font-size: 11px;
    color: #94a3b8;
  }

  /* Field Card (~88px min-height, feels like a real page form group with customization controls) */
  .cfm-field-builder-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 10px 14px;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    position: relative;
    user-select: none;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    gap: 6px;
    min-height: 84px;
    box-sizing: border-box;
    min-width: 0;
    overflow: visible;
  }
  .cfm-field-builder-card:hover {
    border-color: #cbd5e1;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  }
  .cfm-field-builder-card.is-selected {
    border-color: var(--cfm-primary);
    background: #ffffff;
    box-shadow: 0 0 0 2px var(--cfm-primary-glow);
  }
  .cfm-field-builder-card.is-menu-open {
    z-index: 100;
    border-color: var(--cfm-primary);
  }
  .cfm-field-builder-card.is-dragging {
    opacity: 0.35;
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
    gap: 8px;
    min-width: 0;
    width: 100%;
  }

  .cfm-card-label-box {
    display: flex;
    align-items: center;
    gap: 6px;
    overflow: hidden;
    flex: 1;
    min-width: 0;
  }

  .cfm-card-drag-handle {
    color: #94a3b8;
    cursor: grab;
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
  .cfm-card-drag-handle:active {
    cursor: grabbing;
  }

  .cfm-card-label-text {
    font-size: 12.5px;
    font-weight: 600;
    color: #1e293b;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .cfm-card-req-star {
    color: #ef4444;
    font-weight: 700;
    font-size: 13px;
    margin-left: 2px;
    flex-shrink: 0;
  }

  .cfm-card-type-pill {
    font-size: 10.5px;
    font-weight: 600;
    color: #64748b;
    background: #f1f5f9;
    border: 1px solid #e2e8f0;
    padding: 1px 6px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    gap: 3px;
    flex-shrink: 0;
  }

  /* Authentic Input Simulation matching the real form */
  .cfm-card-preview-input {
    height: 34px;
    background: #ffffff;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    font-size: 12.5px;
    color: #9ca3af;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    overflow: hidden;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.02);
  }

  .cfm-card-preview-input.is-textarea {
    height: 52px;
    align-items: flex-start;
    padding: 6px 10px;
  }

  .cfm-card-preview-input.is-checkbox {
    height: 34px;
    border: 1px dashed #e2e8f0;
    background: #f8fafc;
    justify-content: flex-start;
    gap: 8px;
    padding: 0 10px;
  }

  .cfm-card-preview-text {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
    color: #94a3b8;
    font-size: 12.5px;
  }

  .cfm-card-menu-btn {
    width: 22px;
    height: 22px;
    border-radius: 4px;
    background: transparent;
    border: 1px solid transparent;
    color: #94a3b8;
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
    color: #475569;
  }
  .cfm-card-menu-btn:hover,
  .cfm-card-menu-btn.active-field-menu {
    background: #f1f5f9;
    border-color: #e2e8f0;
    color: #0f172a;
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
    background: #f8fafc;
    border: 1.5px dashed #cbd5e1;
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
    z-index: 2000010 !important;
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
      z-index: 2000001 !important;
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
    z-index: 2000005 !important;
    animation: cfm-backdrop-fade 0.15s ease-out;
  }

  @keyframes cfm-backdrop-fade {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  @keyframes cfm-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
`;

const STANDARD_QUOTATION_FALLBACK_SECTIONS = [
  {
    key: "main",
    label: "Main Information",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Naming Series", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "quotation_to", label: "Quotation To", fieldtype: "Select", required: true, read_only: false, options: "Customer\nLead" },
      { fieldname: "customer", label: "Customer Name", fieldtype: "Link", required: true, read_only: false, options: "Customer" },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "order_type", label: "Order Type", fieldtype: "Select", required: true, read_only: false, options: "Sales\nMaintenance\nShopping Cart" },
      { fieldname: "valid_till", label: "Valid Till", fieldtype: "Date", required: true, read_only: false }
    ]
  },
  {
    key: "currency_exchange",
    label: "Currency & Exchange Rate",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "items_section",
    label: "Item Details",
    columns: 1,
    fields: [
      { fieldname: "items", label: "Item Details", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "taxes",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false, options: "Standard\nZero Rated\nExempt\nOut of Scope" },
      { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Link", required: false, read_only: false, options: "Shipping Rule" },
      { fieldname: "incoterm", label: "Incoterm", fieldtype: "Link", required: false, read_only: false, options: "Incoterm" },
      { fieldname: "tax_template", label: "Sales Taxes Template", fieldtype: "Link", required: false, read_only: false, options: "Sales Taxes Template" },
      { fieldname: "taxes", label: "Sales Taxes & Charges Table", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "totals",
    label: "Totals & Margins",
    columns: 2,
    fields: [
      { fieldname: "net_total", label: "Net Total", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "total_taxes", label: "Total Taxes", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "disable_rounded_total", label: "Rounding", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "in_words", label: "In Words", fieldtype: "Data", required: false, read_only: true }
    ]
  },
  {
    key: "additional_discount",
    parent_key: "totals",
    is_sub_section: true,
    label: "Additional Discount Options",
    columns: 2,
    fields: [
      { fieldname: "apply_discount_on", label: "Apply Discount On", fieldtype: "Select", required: false, read_only: false, options: "Grand Total\nNet Total" },
      { fieldname: "apply_additional_discount_on", label: "Apply Discount On", fieldtype: "Select", required: false, read_only: false, options: "Grand Total\nNet Total" },
      { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "additional_discount_percentage", label: "Additional Discount %", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "additional_discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "referral_sales_partner", label: "Referral Sales Partner", fieldtype: "Link", required: false, read_only: false, options: "Sales Partner" }
    ]
  },
  {
    key: "address",
    label: "Dynamic Mapped Office & Billing Locations",
    columns: 1,
    fields: [
      { fieldname: "addresses", label: "Select Address (Billing/Shipping)", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "payment_terms_schedule",
    label: "Payment Terms & Schedule",
    columns: 1,
    fields: [
      { fieldname: "payment_terms_template", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "payment_schedule", label: "Payment Schedule", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "terms_conditions_details",
    label: "Terms & Conditions Details",
    columns: 1,
    fields: [
      { fieldname: "terms", label: "Terms", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" },
      { fieldname: "term_details", label: "Terms and Conditions Details", fieldtype: "Text Editor", required: false, read_only: false }
    ]
  },
  {
    key: "lost_reasons_competitors",
    label: "Lost Reasons & Competitors",
    columns: 2,
    fields: [
      { fieldname: "lost_reasons", label: "Lost Reasons", fieldtype: "Text", required: false, read_only: false },
      { fieldname: "competitors", label: "Competitors", fieldtype: "Text", required: false, read_only: false },
      { fieldname: "status", label: "Status", fieldtype: "Select", required: false, read_only: false, options: "Draft\nOpen\nReplied\nOrdered\nLost\nCancelled" },
      { fieldname: "opportunity", label: "Opportunity", fieldtype: "Link", required: false, read_only: false, options: "Opportunity" }
    ]
  },
  {
    key: "additional_info",
    label: "Additional Info",
    columns: 2,
    fields: [
      { fieldname: "territory", label: "Territory", fieldtype: "Link", required: false, read_only: false, options: "Territory" },
      { fieldname: "supplier_quotation", label: "Supplier Quotation", fieldtype: "Link", required: false, read_only: false, options: "Supplier Quotation" }
    ]
  }
];

const STANDARD_QUOTATION_REQUIRED_FIELDS = new Set([
  'series', 'quotation_to', 'customer', 'date', 'order_type', 'valid_till', 'currency', 'items'
]);

const STANDARD_SALES_INVOICE_FALLBACK_SECTIONS = [
  {
    key: "general_details",
    label: "General Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "customer", label: "Customer", fieldtype: "Link", required: true, read_only: false, options: "Customer" },
      { fieldname: "posting_time", label: "Posting Time", fieldtype: "Time", required: false, read_only: false },
      { fieldname: "company_tax_id", label: "Company Tax ID", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "payment_due_date", label: "Payment Due Date", fieldtype: "Date", required: true, read_only: false }
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", required: true, read_only: false, options: "Cost Center" },
      { fieldname: "project", label: "Project", fieldtype: "Link", required: false, read_only: false, options: "Project" }
    ]
  },
  {
    key: "currency_pricelist",
    label: "Currency and Price List",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "base_currency", label: "Base Currency", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "base_amount", label: "Base Amount", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" }
    ]
  },
  {
    key: "item_details",
    label: "Item Details",
    columns: 1,
    fields: [
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "update_stock", label: "Update Stock", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "items", label: "Item Details", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "taxes_charges",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "sales_taxes_template", label: "Sales Taxes and Charges Template", fieldtype: "Link", required: true, read_only: false, options: "Sales Taxes Template" },
      { fieldname: "taxes", label: "Sales Taxes & Charges Table", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "totals",
    label: "Totals",
    columns: 2,
    fields: [
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: true, read_only: true },
      { fieldname: "rounding_adjustment", label: "Rounding Adjustment", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "use_default_cost_center", label: "Use Company default Cost Center for Round off", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "rounded_total", label: "Rounded Total", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "total_advance", label: "Total Advance", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "outstanding_amount", label: "Outstanding Amount", fieldtype: "Currency", required: false, read_only: true }
    ]
  },
  {
    key: "additional_discount",
    label: "Additional Discount",
    columns: 2,
    fields: [
      { fieldname: "apply_additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select", required: false, read_only: false, options: "Grand Total\nNet Total" },
      { fieldname: "additional_discount_percentage", label: "Additional Discount Percentage", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Link", required: false, read_only: false, options: "Coupon" },
      { fieldname: "additional_discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "is_cash_or_non_trade", label: "Is Cash or Non Trade Discount", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "advance_payments",
    label: "Advance Payments",
    columns: 1,
    fields: [
      { fieldname: "allocate_advances_automatically", label: "Allocate Advances Automatically (FIFO)", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "advances", label: "Advances Table", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "loyalty_points",
    label: "Loyalty Points Redemption",
    columns: 2,
    fields: [
      { fieldname: "redeem_loyalty_points", label: "Redeem Loyalty Points", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "loyalty_points", label: "Loyalty Points", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "redemption_account", label: "Redemption Account", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "redemption_cost_center", label: "Redemption Cost Center", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "address",
    label: "Address & Office Locations",
    columns: 1,
    fields: [
      { fieldname: "addresses", label: "Select Address (Billing/Shipping)", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "terms",
    label: "Payment Terms & Conditions",
    columns: 1,
    fields: [
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "payment_schedule", label: "Payment Schedule Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "tc_name", label: "Terms and Conditions Template", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" }
    ]
  },
  {
    key: "accounting_details",
    label: "Accounting Details",
    columns: 2,
    fields: [
      { fieldname: "debit_to", label: "Debit To", fieldtype: "Link", required: true, read_only: false, options: "Account" },
      { fieldname: "is_opening_entry", label: "Is Opening Entry", fieldtype: "Select", required: false, read_only: false, options: "No\nYes" }
    ]
  },
  {
    key: "sales_team",
    label: "Sales Team",
    columns: 1,
    fields: [
      { fieldname: "sales_team", label: "Sales Team Table", fieldtype: "Table", required: false, read_only: false }
    ]
  }
];

const STANDARD_SALES_INVOICE_REQUIRED_FIELDS = new Set([
  'series', 'date', 'customer', 'payment_due_date', 'cost_center', 'sales_taxes_template', 'debit_to', 'items', 'currency', 'grand_total'
]);

const STANDARD_PURCHASE_ORDER_FALLBACK_SECTIONS = [
  {
    key: "general_details",
    label: "General Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "required_by", label: "Required By", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "supplier", label: "Supplier", fieldtype: "Link", required: true, read_only: false, options: "Supplier" }
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", required: true, read_only: false, options: "Cost Center" },
      { fieldname: "project", label: "Project", fieldtype: "Link", required: false, read_only: false, options: "Project" }
    ]
  },
  {
    key: "currency_pricelist",
    label: "Currency and Price List",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "base_currency", label: "Base Currency", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "base_amount", label: "Base Amount", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" }
    ]
  },
  {
    key: "items_section",
    label: "Items",
    columns: 1,
    fields: [
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "set_target_warehouse", label: "Set Target Warehouse", fieldtype: "Link", required: false, read_only: false, options: "Warehouse" },
      { fieldname: "items", label: "Item Details", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "taxes_charges",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Link", required: false, read_only: false },
      { fieldname: "purchase_taxes_and_charges_template", label: "Purchase Taxes and Charges Template", fieldtype: "Link", required: true, read_only: false, options: "Purchase Taxes and Charges Template" },
      { fieldname: "incoterm", label: "Incoterm", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "taxes", label: "Purchase Taxes and Charges Table", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "totals",
    label: "Totals",
    columns: 2,
    fields: [
      { fieldname: "total_quantity", label: "Total Quantity", fieldtype: "Float", required: false, read_only: true },
      { fieldname: "total", label: "Total", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "total_taxes_and_charges", label: "Total Taxes and Charges", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: true, read_only: true },
      { fieldname: "disable_rounded_total", label: "Disable Rounded Total", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "advance_paid", label: "Advance Paid", fieldtype: "Currency", required: false, read_only: true }
    ]
  },
  {
    key: "address",
    label: "Address",
    columns: 1,
    fields: [
      { fieldname: "addresses", label: "Select Address (Billing/Shipping)", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "terms",
    label: "Terms",
    columns: 1,
    fields: [
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "payment_schedule", label: "Payment Schedule Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "tc_name", label: "Terms and Conditions Template", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" }
    ]
  },
  {
    key: "more_info",
    label: "More Info",
    columns: 2,
    fields: [
      { fieldname: "status", label: "Status", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "permit_number", label: "Permit Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "reverse_charge_applicable_vat1", label: "Reverse Charge Applicable (VAT)", fieldtype: "Select", required: false, read_only: false, options: "N\nY" },
      { fieldname: "recoverable_standard_rated_expenses", label: "Recoverable Standard Rated Expenses", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "reverse_charge_applicable_vat2", label: "Reverse Charge Applicable", fieldtype: "Select", required: false, read_only: false, options: "N\nY" },
      { fieldname: "print_heading", label: "Print Heading", fieldtype: "Link", required: false, read_only: false },
      { fieldname: "print_language", label: "Print Language", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "from_date", label: "From Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "to_date", label: "To Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "is_internal_supplier", label: "Is Internal Supplier", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_PURCHASE_ORDER_REQUIRED_FIELDS = new Set([
  'series', 'date', 'supplier', 'cost_center', 'currency', 'items', 'purchase_taxes_and_charges_template', 'grand_total', 'status'
]);

const STANDARD_PURCHASE_INVOICE_FALLBACK_SECTIONS = [
  {
    key: "primary_details",
    label: "Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "supplier", label: "Supplier", fieldtype: "Link", required: true, read_only: false, options: "Supplier" },
      { fieldname: "due_date", label: "Due Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "posting_time", label: "Posting Time", fieldtype: "Time", required: false, read_only: false },
      { fieldname: "edit_posting_date_and_time", label: "Edit Posting Date and Time", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_paid", label: "Is Paid", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_return", label: "Is Return (Debit Note)", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "return_against", label: "Return Against (Purchase Invoice)", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "apply_tax_withholding_amount", label: "Apply Tax Withholding Amount", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "supplier_invoice",
    label: "Supplier Invoice",
    columns: 2,
    fields: [
      { fieldname: "supplier_invoice_no", label: "Supplier Invoice No", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "supplier_invoice_date", label: "Supplier Invoice Date", fieldtype: "Date", required: false, read_only: false }
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", required: true, read_only: false, options: "Cost Center" },
      { fieldname: "project", label: "Project", fieldtype: "Link", required: false, read_only: false, options: "Project" }
    ]
  },
  {
    key: "currency_and_price_list",
    label: "Currency and Price List",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", required: false, read_only: false }
    ]
  },
  {
    key: "items",
    label: "Items",
    columns: 1,
    fields: [
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "update_stock", label: "Update Stock", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_subcontracted", label: "Is Subcontracted", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "items", label: "Items Table", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "taxes_and_charges",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "incoterm", label: "Incoterm", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "purchase_taxes_and_charges_template", label: "Purchase Taxes and Charges Template", fieldtype: "Link", required: false, read_only: false, options: "Purchase Taxes and Charges Template" },
      { fieldname: "taxes", label: "Purchase Taxes and Charges Table", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "totals",
    label: "Totals",
    columns: 2,
    fields: [
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: true, read_only: true },
      { fieldname: "use_company_default_round_off_cost_center", label: "Use Company Default Round Off Cost Center", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "total_advance", label: "Total Advance", fieldtype: "Currency", required: false, read_only: true }
    ]
  },
  {
    key: "additional_discount",
    label: "Additional Discount",
    columns: 2,
    fields: [
      { fieldname: "apply_additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select", required: false, read_only: false, options: "Grand Total\nNet Total" },
      { fieldname: "additional_discount_percentage", label: "Additional Discount Percentage", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "additional_discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false }
    ]
  },
  {
    key: "advance_payments",
    label: "Advance Payments",
    columns: 1,
    fields: [
      { fieldname: "set_advances_and_allocate_fifo", label: "Set Advances and Allocate (FIFO)", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "advances", label: "Advance Table", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "write_off",
    label: "Write Off",
    columns: 1,
    fields: [
      { fieldname: "write_off_amount", label: "Write Off Amount", fieldtype: "Currency", required: false, read_only: false }
    ]
  },
  {
    key: "address_and_contact",
    label: "Address & Contact",
    columns: 1,
    fields: [
      { fieldname: "addresses", label: "Select Address (Billing/Shipping)", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "terms",
    label: "Terms and Conditions",
    columns: 1,
    fields: [
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "payment_schedule", label: "Payment Schedule Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "tc_name", label: "Terms and Conditions Template", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" }
    ]
  },
  {
    key: "more_info",
    label: "More Info",
    columns: 2,
    fields: [
      { fieldname: "status", label: "Status", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "credit_to", label: "Credit To", fieldtype: "Link", required: true, read_only: false, options: "Account" },
      { fieldname: "is_opening_entry", label: "Is Opening Entry", fieldtype: "Select", required: false, read_only: false, options: "No\nYes" },
      { fieldname: "permit_number", label: "Permit Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "reverse_charge_applicable_vat1", label: "Reverse Charge Applicable (VAT)", fieldtype: "Select", required: false, read_only: false, options: "N\nY" },
      { fieldname: "recoverable_standard_rated_expenses", label: "Recoverable Standard Rated Expenses", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "reverse_charge_applicable_vat2", label: "Reverse Charge Applicable", fieldtype: "Select", required: false, read_only: false, options: "N\nY" },
      { fieldname: "print_heading", label: "Print Heading", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "print_language", label: "Print Language", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "gst_category", label: "GST Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "invoice_copy", label: "Invoice Copy", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "reverse_charge_applicable", label: "Reverse Charge Applicable (GST)", fieldtype: "Select", required: false, read_only: false, options: "N\nY" },
      { fieldname: "invoice_type", label: "Invoice Type", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "ecommerce_gstin", label: "E-commerce GSTIN", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "eligibility_for_itc", label: "Eligibility For ITC", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "availed_itc_integrated_tax", label: "Availed ITC Integrated Tax", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "availed_itc_central_tax", label: "Availed ITC Central Tax", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "availed_itc_state_tax", label: "Availed ITC State/UT Tax", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "availed_itc_cess", label: "Availed ITC Cess", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "instructions", label: "Instructions", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "remarks", label: "Remarks", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "is_internal_supplier", label: "Is Internal Supplier", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_PURCHASE_INVOICE_REQUIRED_FIELDS = new Set([
  'series', 'date', 'supplier', 'cost_center', 'currency', 'items', 'grand_total', 'credit_to', 'status'
]);

const STANDARD_COMPANY_FALLBACK_SECTIONS = [
  {
    key: "identity_and_location",
    label: "Identity & Location",
    columns: 2,
    fields: [
      { fieldname: "company_name", label: "Company Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "abbr", label: "Abbreviation", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "country", label: "Country", fieldtype: "Link", options: "Country", required: true, read_only: false },
      { fieldname: "default_currency", label: "Default Currency", fieldtype: "Link", options: "Currency", required: true, read_only: false }
    ]
  },
  {
    key: "structure_and_tax",
    label: "Structure & Tax",
    columns: 2,
    fields: [
      { fieldname: "is_group", label: "Is Group Company", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "parent_company_id", label: "Parent Company", fieldtype: "Link", options: "Company", required: false, read_only: false },
      { fieldname: "tax_id", label: "Tax ID / GSTIN", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "date_of_establishment", label: "Establishment Date", fieldtype: "Date", required: false, read_only: false }
    ]
  },
  {
    key: "defaults_and_registration",
    label: "Registration & Defaults",
    columns: 2,
    fields: [
      { fieldname: "domain", label: "Domain", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "default_letter_head", label: "Default Letter Head", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "default_holiday_list", label: "Holiday List", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "registration_details", label: "Registration Details", fieldtype: "Small Text", required: false, read_only: false }
    ]
  },
  {
    key: "settings",
    label: "Settings",
    columns: 2,
    fields: [
      { fieldname: "lead_distribution_type", label: "Lead Distribution Type", fieldtype: "Select", options: "Geographical\nRoles\nPerson\nProduct", required: false, read_only: false },
      { fieldname: "allow_lead_distribution", label: "Allow lead distribution", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_COMPANY_REQUIRED_FIELDS = new Set([
  'company_name', 'abbr', 'country', 'default_currency'
]);

const STANDARD_COST_CENTER_FALLBACK_SECTIONS = [
  {
    key: "cost_center_details",
    label: "Cost Center Details",
    columns: 2,
    fields: [
      { fieldname: "cost_center_name", label: "Cost Center Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "cost_center_number", label: "Cost Center Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "is_group", label: "Is Group", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "hierarchy_and_company",
    label: "Hierarchy & Company",
    columns: 2,
    fields: [
      { fieldname: "parent_cost_center_id", label: "Parent Cost Center", fieldtype: "Link", options: "Cost Center", required: false, read_only: false },
      { fieldname: "company_id", label: "Company", fieldtype: "Link", options: "Company", required: true, read_only: false }
    ]
  }
];

const STANDARD_COST_CENTER_REQUIRED_FIELDS = new Set([
  'cost_center_name', 'company_id'
]);

const STANDARD_PAYMENT_ENTRY_FALLBACK_SECTIONS = [
  {
    key: "type_of_payment",
    label: "Type of Payment",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "posting_date", label: "Posting Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "payment_type", label: "Payment Type", fieldtype: "Select", options: "Receive\nPay\nInternal Transfer", required: true, read_only: false },
      { fieldname: "mode_of_payment", label: "Mode of Payment", fieldtype: "Link", options: "Mode of Payment", required: false, read_only: false },
    ]
  },
  {
    key: "payment_from_to",
    label: "Payment From / To",
    columns: 2,
    fields: [
      { fieldname: "party_type", label: "Party Type", fieldtype: "Select", options: "Customer\nSupplier\nEmployee", required: false, read_only: false },
      { fieldname: "company_bank_account", label: "Company Bank Account", fieldtype: "Link", options: "Bank Account", required: false, read_only: false },
      { fieldname: "party", label: "Party", fieldtype: "Dynamic Link", required: false, read_only: false },
      { fieldname: "party_bank_account", label: "Party Bank Account", fieldtype: "Link", options: "Bank Account", required: false, read_only: false },
      { fieldname: "party_name", label: "Party Name", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "contact", label: "Contact", fieldtype: "Link", options: "Contact", required: false, read_only: false },
    ]
  },
  {
    key: "accounts",
    label: "Accounts",
    columns: 2,
    fields: [
      { fieldname: "party_balance", label: "Party Balance", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "account_paid_from", label: "Account Paid From", fieldtype: "Link", options: "Account", required: true, read_only: false },
      { fieldname: "account_currency", label: "Account Currency", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "account_balance", label: "Account Balance", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "account_paid_to", label: "Account Paid To", fieldtype: "Link", options: "Account", required: true, read_only: false },
    ]
  },
  {
    key: "taxes_and_charges",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "sales_taxes_template", label: "Sales Taxes and Charges Template", fieldtype: "Link", options: "Sales Taxes and Charges Template", required: false, read_only: false },
      { fieldname: "purchase_taxes_template", label: "Purchase Taxes and Charges Template", fieldtype: "Link", options: "Purchase Taxes and Charges Template", required: false, read_only: false },
      { fieldname: "apply_tax_withholding", label: "Apply Tax Withholding Amount", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "advance_taxes", label: "Advance Taxes and Charges", fieldtype: "Table", required: false, read_only: false },
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "project", label: "Project", fieldtype: "Link", options: "Project", required: false, read_only: false },
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", options: "Cost Center", required: false, read_only: false },
    ]
  }
];

const STANDARD_PAYMENT_ENTRY_REQUIRED_FIELDS = new Set([
  'series', 'posting_date', 'payment_type', 'account_paid_from', 'account_paid_to'
]);

const STANDARD_SALES_PERSON_FALLBACK_SECTIONS = [
  {
    key: "sales_person_details",
    label: "Sales Person Details",
    columns: 2,
    fields: [
      { fieldname: "sales_person_name", label: "Sales Person Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "employee_id", label: "Employee", fieldtype: "Link", options: "Employee", required: false, read_only: false },
      { fieldname: "parent_sales_person_name", label: "Parent Sales Person", fieldtype: "Link", options: "Sales Person", required: false, read_only: false },
      { fieldname: "cost_centre", label: "Cost Centre", fieldtype: "Link", options: "Cost Center", required: false, read_only: false },
      { fieldname: "commission_rate", label: "Commission Rate (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "user_id", label: "User", fieldtype: "Link", options: "User", required: false, read_only: false },
      { fieldname: "is_group", label: "Is Group", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "enabled", label: "Enabled", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "sales_person_targets",
    label: "Sales Person Targets",
    columns: 1,
    fields: [
      { fieldname: "targets", label: "Targets", fieldtype: "Table", options: "Sales Person Target", required: false, read_only: false }
    ]
  }
];

const STANDARD_SALES_PERSON_REQUIRED_FIELDS = new Set([
  'sales_person_name'
]);

const STANDARD_TERRITORY_FALLBACK_SECTIONS = [
  {
    key: "territory_details",
    label: "Territory Details",
    columns: 2,
    fields: [
      { fieldname: "territory_name", label: "Territory Identifier", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "country", label: "Country", fieldtype: "Link", options: "Country", required: true, read_only: false },
      { fieldname: "territory_manager", label: "Territory Manager", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "parent_territory", label: "Parent Territory", fieldtype: "Link", options: "Territory", required: false, read_only: false },
      { fieldname: "is_group", label: "Group Territory", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "territory_targets",
    label: "Territory Targets",
    columns: 1,
    fields: [
      { fieldname: "targets", label: "Targets", fieldtype: "Table", options: "Territory Target", required: false, read_only: false }
    ]
  }
];

const STANDARD_TERRITORY_REQUIRED_FIELDS = new Set([
  'territory_name', 'country'
]);

const STANDARD_MATERIAL_REQUEST_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "transaction_date", label: "Transaction Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "purpose", label: "Purpose", fieldtype: "Select", options: "Purchase\nMaterial Transfer\nMaterial Issue\nManufacture\nCustomer Provided", required: true, read_only: false },
      { fieldname: "required_by", label: "Required By", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "customer", label: "Customer", fieldtype: "Link", options: "Customer", required: false, read_only: false },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", options: "Price List", required: false, read_only: false },
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "set_target_warehouse", label: "Set Target Warehouse", fieldtype: "Link", options: "Warehouse", required: false, read_only: false },
      { fieldname: "set_source_warehouse", label: "Set Source Warehouse", fieldtype: "Link", options: "Warehouse", required: false, read_only: false },
      { fieldname: "items", label: "Items", fieldtype: "Table", options: "Material Request Item", required: true, read_only: false }
    ]
  },
  {
    key: "terms",
    label: "Terms and Conditions",
    columns: 1,
    fields: [
      { fieldname: "terms", label: "Terms Template", fieldtype: "Link", options: "Terms and Conditions", required: false, read_only: false },
      { fieldname: "terms_and_conditions_content", label: "Terms and Conditions Content", fieldtype: "Text", required: false, read_only: false }
    ]
  }
];

const STANDARD_MATERIAL_REQUEST_REQUIRED_FIELDS = new Set([
  'series', 'transaction_date', 'purpose', 'items'
]);

const STANDARD_SUPPLIER_GROUP_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Supplier Group Details",
    columns: 2,
    fields: [
      { fieldname: "supplier_group_name", label: "Supplier Group Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "parent_supplier_group", label: "Parent Supplier Group", fieldtype: "Link", options: "Supplier Group", required: false, read_only: false },
      { fieldname: "default_payment_terms", label: "Default Payment Terms Template", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "is_group", label: "Is Group", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_SUPPLIER_GROUP_REQUIRED_FIELDS = new Set([
  'supplier_group_name'
]);

const STANDARD_ITEM_GROUP_FALLBACK_SECTIONS = [
  {
    key: "general_settings",
    label: "General Settings",
    columns: 2,
    fields: [
      { fieldname: "name", label: "Item Group Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "parent_group_id", label: "Parent Item Group", fieldtype: "Link", options: "Item Group", required: false, read_only: false },
      { fieldname: "is_group", label: "Group Node (Folder)", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_active", label: "Is Active", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "description", label: "Description", fieldtype: "Text", required: false, read_only: false },
    ]
  },
  {
    key: "defaults",
    label: "Defaults",
    columns: 1,
    fields: [
      { fieldname: "defaults", label: "Defaults", fieldtype: "Table", options: "Item Group Default", required: false, read_only: false },
    ]
  },
  {
    key: "taxes",
    label: "Item Tax",
    columns: 1,
    fields: [
      { fieldname: "taxes", label: "Item Tax", fieldtype: "Table", options: "Item Group Tax", required: false, read_only: false },
    ]
  }
];

const STANDARD_ITEM_GROUP_REQUIRED_FIELDS = new Set([
  'name'
]);

const STANDARD_WAREHOUSE_FALLBACK_SECTIONS = [
  {
    key: "basic_info",
    label: "Basic Information",
    columns: 2,
    fields: [
      { fieldname: "warehouse_name", label: "Warehouse Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", required: true, read_only: false },
      { fieldname: "is_group", label: "Is Group", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_rejected_warehouse", label: "Is Rejected Warehouse", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "classification",
    label: "Classification",
    columns: 2,
    fields: [
      { fieldname: "warehouse_type", label: "Warehouse Type", fieldtype: "Link", options: "Warehouse Type", required: false, read_only: false },
      { fieldname: "parent_warehouse", label: "Parent Warehouse", fieldtype: "Link", options: "Warehouse", required: false, read_only: false },
      { fieldname: "default_in_transit_warehouse", label: "Default In-Transit Warehouse", fieldtype: "Link", options: "Warehouse", required: false, read_only: false },
      { fieldname: "account", label: "Account", fieldtype: "Link", options: "Account", required: false, read_only: false },
      { fieldname: "customer", label: "Customer", fieldtype: "Link", options: "Customer", required: false, read_only: false },
    ]
  },
  {
    key: "contact_info",
    label: "Contact Details",
    columns: 2,
    fields: [
      { fieldname: "email_id", label: "Email Address", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "phone_no", label: "Phone Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "mobile_no", label: "Mobile Number", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "address",
    label: "Address & Location",
    columns: 2,
    fields: [
      { fieldname: "address_line_1", label: "Address Line 1", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "address_line_2", label: "Address Line 2", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "city", label: "City", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "state", label: "State", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "pin", label: "PIN / Postal Code", fieldtype: "Data", required: false, read_only: false },
    ]
  }
];

const STANDARD_WAREHOUSE_REQUIRED_FIELDS = new Set([
  'warehouse_name', 'company'
]);

const STANDARD_STOCK_ENTRY_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Stock Entry Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "entry_type", label: "Stock Entry Type", fieldtype: "Link", options: "Stock Entry Type", required: true, read_only: false },
      { fieldname: "posting_date", label: "Posting Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "posting_time", label: "Posting Time", fieldtype: "Time", required: false, read_only: false },
      { fieldname: "edit_posting_date_and_time", label: "Edit Posting Date and Time", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "inspection_required", label: "Inspection Required", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "from_bom", label: "From BOM", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "default_warehouse",
    label: "Default Warehouse",
    columns: 2,
    fields: [
      { fieldname: "default_source_warehouse", label: "Default Source Warehouse", fieldtype: "Link", options: "Warehouse", required: false, read_only: false },
      { fieldname: "default_target_warehouse", label: "Default Target Warehouse", fieldtype: "Link", options: "Warehouse", required: false, read_only: false },
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "project", label: "Project", fieldtype: "Link", options: "Project", required: false, read_only: false },
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", options: "Cost Center", required: false, read_only: false },
    ]
  },
  {
    key: "other_info",
    label: "Other Info",
    columns: 2,
    fields: [
      { fieldname: "is_opening", label: "Is Opening", fieldtype: "Select", options: "No\nYes", required: false, read_only: false },
      { fieldname: "remarks", label: "Remarks", fieldtype: "Small Text", required: false, read_only: false },
    ]
  }
];

const STANDARD_STOCK_ENTRY_REQUIRED_FIELDS = new Set([
  'series', 'entry_type'
]);

const STANDARD_STOCK_RECONCILIATION_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Stock Reconciliation Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "posting_date", label: "Posting Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", required: true, read_only: false },
      { fieldname: "posting_time", label: "Posting Time", fieldtype: "Time", required: true, read_only: false },
      { fieldname: "purpose", label: "Purpose", fieldtype: "Select", options: "Stock Reconciliation\nOpening Stock", required: true, read_only: false },
      { fieldname: "edit_posting_date_and_time", label: "Edit Posting Date and Time", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "default_warehouse",
    label: "Default Warehouse",
    columns: 2,
    fields: [
      { fieldname: "default_warehouse", label: "Default Warehouse", fieldtype: "Link", options: "Warehouse", required: false, read_only: false },
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "difference_account", label: "Difference Account", fieldtype: "Link", options: "Account", required: false, read_only: false },
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", options: "Cost Center", required: false, read_only: false },
      { fieldname: "project", label: "Project", fieldtype: "Link", options: "Project", required: false, read_only: false },
    ]
  }
];

const STANDARD_STOCK_RECONCILIATION_REQUIRED_FIELDS = new Set([
  'series', 'company', 'posting_date', 'posting_time', 'purpose'
]);

const STANDARD_UOM_FALLBACK_SECTIONS = [
  {
    key: "basic_info",
    label: "Basic Information",
    columns: 2,
    fields: [
      { fieldname: "uom_name", label: "UOM Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "uom_short_name", label: "Short Name", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "uom_code", label: "UOM Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "uom_type", label: "UOM Type", fieldtype: "Select", options: "Count\nWeight\nVolume\nLength\nTime\nPackaging", required: false, read_only: false },
      { fieldname: "description", label: "Description", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "is_active", label: "Active", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "roles",
    label: "Roles & Classifications",
    columns: 2,
    fields: [
      { fieldname: "is_inventory_uom", label: "Inventory UOM", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_packaging_uom", label: "Packaging UOM", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_weight_uom", label: "Weight UOM", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_volume_uom", label: "Volume UOM", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_sales_uom", label: "Sales UOM", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_purchase_uom", label: "Purchase UOM", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "decimal_control",
    label: "Quantity & Hierarchy Control",
    columns: 2,
    fields: [
      { fieldname: "allow_fraction", label: "Allow Fraction", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "decimal_precision", label: "Decimal Precision", fieldtype: "Int", required: false, read_only: false },
      { fieldname: "packaging_level", label: "Packaging Level", fieldtype: "Int", required: false, read_only: false },
    ]
  }
];

const STANDARD_UOM_REQUIRED_FIELDS = new Set([
  'uom_name'
]);

const STANDARD_PRICE_LIST_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Price List Details",
    columns: 2,
    fields: [
      { fieldname: "price_list_name", label: "Price List Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "currency", label: "Currency", fieldtype: "Link", options: "Currency", required: true, read_only: false },
      { fieldname: "parent_price_list_id", label: "Parent Price List", fieldtype: "Link", options: "Price List", required: false, read_only: false },
      { fieldname: "buying", label: "Buying", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "selling", label: "Selling", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "price_not_uom_dependent", label: "Price Not UOM Dependent", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "enabled", label: "Enabled", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "description", label: "Description", fieldtype: "Small Text", required: false, read_only: false },
    ]
  },
  {
    key: "applicable_countries",
    label: "Applicable Countries",
    columns: 2,
    fields: [
      { fieldname: "applicable_for_countries", label: "Applicable Countries", fieldtype: "Table", options: "Country", required: false, read_only: false },
    ]
  },
  {
    key: "items",
    label: "Price List Items",
    columns: 2,
    fields: [
      { fieldname: "items", label: "Items", fieldtype: "Table", options: "Price List Item", required: false, read_only: false },
    ]
  }
];

const STANDARD_PRICE_LIST_REQUIRED_FIELDS = new Set([
  'price_list_name',
  'currency'
]);

const STANDARD_ACCOUNT_FALLBACK_SECTIONS = [
  {
    key: "basic_info",
    label: "Basic Information",
    columns: 2,
    fields: [
      { fieldname: "account_name", label: "Account Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "account_number", label: "Account Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", required: true, read_only: false },
      { fieldname: "account_currency", label: "Currency", fieldtype: "Link", options: "Currency", required: false, read_only: false },
      { fieldname: "parent_account", label: "Parent Account", fieldtype: "Link", options: "Account", required: false, read_only: false },
      { fieldname: "is_group", label: "Is Group", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "accounting_details",
    label: "Accounting Details",
    columns: 2,
    fields: [
      { fieldname: "account_type", label: "Account Type", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "balance_must_be", label: "Balance Must Be", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "tax_rate", label: "Tax Rate", fieldtype: "Percent", required: false, read_only: false },
      { fieldname: "freeze_account", label: "Freeze Account", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "include_in_gross", label: "Include In Gross", fieldtype: "Check", required: false, read_only: false },
    ]
  }
];

const STANDARD_ACCOUNT_REQUIRED_FIELDS = new Set([
  'account_name',
  'company'
]);

const STANDARD_JOURNAL_ENTRY_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Journal Entry Details",
    columns: 2,
    fields: [
      { fieldname: "entry_type", label: "Entry Type", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "from_template", label: "From Template", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "company_id", label: "Company", fieldtype: "Link", options: "Company", required: true, read_only: false },
      { fieldname: "posting_date", label: "Posting Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "payment_type", label: "Payment Type", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "paid_from", label: "Paid From", fieldtype: "Link", options: "Account", required: false, read_only: false },
      { fieldname: "paid_to", label: "Paid To", fieldtype: "Link", options: "Account", required: false, read_only: false },
      { fieldname: "multi_currency", label: "Multi Currency", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "accounting_entries",
    label: "Accounting Entries",
    columns: 1,
    fields: [
      { fieldname: "accounts", label: "Accounting Entries", fieldtype: "Table", required: true, read_only: false },
    ]
  },
  {
    key: "reference",
    label: "Reference Details",
    columns: 2,
    fields: [
      { fieldname: "bill_no", label: "Bill No", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "bill_date", label: "Bill Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "due_date", label: "Due Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "reference_number", label: "Reference Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "reference_date", label: "Reference Date", fieldtype: "Date", required: false, read_only: false },
    ]
  },
  {
    key: "more_info",
    label: "More Information",
    columns: 2,
    fields: [
      { fieldname: "mode_of_payment", label: "Mode of Payment", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "is_opening", label: "Is Opening", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "user_remark", label: "User Remark", fieldtype: "Small Text", required: false, read_only: false },
    ]
  }
];

const STANDARD_JOURNAL_ENTRY_REQUIRED_FIELDS = new Set([
  'entry_type',
  'series',
  'company_id',
  'posting_date'
]);

const STANDARD_PROJECT_FALLBACK_SECTIONS = [
  {
    key: "project_information",
    label: "Project Information",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "from_template", label: "From Template", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "project_name", label: "Project Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "expected_start_date", label: "Expected Start Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "status", label: "Status", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "expected_end_date", label: "Expected End Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "project_type", label: "Project Type", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "priority", label: "Priority", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "is_active", label: "Is Active", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "department", label: "Department", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "percent_complete_method", label: "% Complete Method", fieldtype: "Select", required: false, read_only: false },
    ]
  },
  {
    key: "customer_details",
    label: "Customer Details",
    columns: 2,
    fields: [
      { fieldname: "customer", label: "Customer", fieldtype: "Link", options: "Customer", required: false, read_only: false },
      { fieldname: "sales_order", label: "Sales Order", fieldtype: "Link", options: "Sales Order", required: false, read_only: false },
    ]
  },
  {
    key: "users",
    label: "Users",
    columns: 1,
    fields: [
      { fieldname: "users", label: "Users", fieldtype: "Table", required: false, read_only: false },
    ]
  },
  {
    key: "notes",
    label: "Notes",
    columns: 1,
    fields: [
      { fieldname: "notes", label: "Notes", fieldtype: "Text Editor", required: false, read_only: false },
    ]
  },
  {
    key: "costing",
    label: "Costing and Billing",
    columns: 2,
    fields: [
      { fieldname: "estimated_cost", label: "Estimated Cost", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "default_cost_center", label: "Default Cost Center", fieldtype: "Link", options: "Cost Center", required: false, read_only: false },
      { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", required: true, read_only: false },
    ]
  },
  {
    key: "monitor",
    label: "Monitor Progress",
    columns: 2,
    fields: [
      { fieldname: "collect_progress", label: "Collect Progress", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "holiday_list", label: "Holiday List", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "frequency_to_collect_progress", label: "Frequency To Collect Progress", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "from_time", label: "From Time", fieldtype: "Time", required: false, read_only: false },
      { fieldname: "to_time", label: "To Time", fieldtype: "Time", required: false, read_only: false },
      { fieldname: "subject", label: "Subject", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "message", label: "Message", fieldtype: "Small Text", required: false, read_only: false },
    ]
  }
];

const STANDARD_PROJECT_REQUIRED_FIELDS = new Set([
  'series',
  'project_name',
  'company'
]);

const STANDARD_EMPLOYEE_FALLBACK_SECTIONS = [
  {
    key: "general_details",
    label: "General Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "first_name", label: "First Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "middle_name", label: "Middle Name", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "last_name", label: "Last Name", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "gender", label: "Gender", fieldtype: "Link", options: "Gender", required: true, read_only: false },
      { fieldname: "date_of_birth", label: "Date of Birth", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Link", options: "Salutation", required: false, read_only: false },
      { fieldname: "status", label: "Status", fieldtype: "Select", required: true, read_only: false },
    ]
  },
  {
    key: "user_details",
    label: "User Details",
    columns: 2,
    fields: [
      { fieldname: "user_id", label: "User ID", fieldtype: "Link", options: "User", required: false, read_only: false },
    ]
  },
  {
    key: "company_details",
    label: "Company Details",
    columns: 2,
    fields: [
      { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", required: true, read_only: false },
      { fieldname: "department", label: "Department", fieldtype: "Link", options: "Department", required: false, read_only: false },
      { fieldname: "employment_type", label: "Employment Type", fieldtype: "Link", options: "Employment Type", required: false, read_only: false },
      { fieldname: "designation", label: "Designation", fieldtype: "Link", options: "Designation", required: false, read_only: false },
      { fieldname: "reports_to", label: "Reports To", fieldtype: "Link", options: "Employee", required: false, read_only: false },
      { fieldname: "branch", label: "Branch", fieldtype: "Link", options: "Branch", required: false, read_only: false },
      { fieldname: "grade", label: "Grade", fieldtype: "Link", options: "Employee Grade", required: false, read_only: false },
    ]
  },
  {
    key: "joining_details",
    label: "Joining Details",
    columns: 2,
    fields: [
      { fieldname: "date_of_joining", label: "Date of Joining", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "confirmation_date", label: "Confirmation Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "notice_days", label: "Notice (days)", fieldtype: "Int", required: true, read_only: false },
      { fieldname: "job_applicant", label: "Job Applicant", fieldtype: "Link", options: "Job Applicant", required: false, read_only: false },
      { fieldname: "contract_end_date", label: "Contract End Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "date_of_retirement", label: "Date of Retirement", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "offer_date", label: "Offer Date", fieldtype: "Date", required: false, read_only: false },
    ]
  },
  {
    key: "contact_details",
    label: "Contact Details",
    columns: 2,
    fields: [
      { fieldname: "mobile", label: "Mobile", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "personal_email", label: "Personal Email", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "prefered_contact_email", label: "Preferred Contact Email", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "personal_mobile_number", label: "Personal Mobile Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "company_email", label: "Company Email", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "reference_mobile_number", label: "Reference Mobile Number", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "address",
    label: "Address",
    columns: 2,
    fields: [
      { fieldname: "current_address", label: "Current Address", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "permanent_address", label: "Permanent Address", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "current_address_is", label: "Current Address Is", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "permanent_address_is", label: "Permanent Address Is", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "emergency_contact",
    label: "Emergency Contact",
    columns: 2,
    fields: [
      { fieldname: "emergency_contact_name", label: "Emergency Contact Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "emergency_phone", label: "Emergency Phone", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "relation", label: "Relation", fieldtype: "Data", required: true, read_only: false },
    ]
  },
  {
    key: "attendance_details",
    label: "Attendance Details",
    columns: 2,
    fields: [
      { fieldname: "attendance_device_id", label: "Attendance Device ID", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "holiday_list", label: "Holiday List", fieldtype: "Link", options: "Holiday List", required: false, read_only: false },
      { fieldname: "default_shift", label: "Default Shift", fieldtype: "Link", options: "Shift Type", required: false, read_only: false },
    ]
  },
  {
    key: "approvers",
    label: "Approvers",
    columns: 2,
    fields: [
      { fieldname: "expense_approver", label: "Expense Approver", fieldtype: "Link", options: "User", required: false, read_only: false },
      { fieldname: "leave_approver", label: "Leave Approver", fieldtype: "Link", options: "User", required: false, read_only: false },
      { fieldname: "shift_request_approver", label: "Shift Request Approver", fieldtype: "Link", options: "User", required: false, read_only: false },
    ]
  },
  {
    key: "salary_details",
    label: "Salary Details",
    columns: 2,
    fields: [
      { fieldname: "ctc", label: "CTC", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "salary_currency", label: "Salary Currency", fieldtype: "Link", options: "Currency", required: false, read_only: false },
      { fieldname: "salary_mode", label: "Salary Mode", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "employee_advance_account", label: "Employee Advance Account", fieldtype: "Link", options: "Account", required: false, read_only: false },
      { fieldname: "payroll_cost_center", label: "Payroll Cost Center", fieldtype: "Link", options: "Cost Center", required: false, read_only: false },
      { fieldname: "basic_salary", label: "Basic Salary", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "hra", label: "HRA", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "ta", label: "TA", fieldtype: "Currency", required: false, read_only: false },
    ]
  },
  {
    key: "personal_details",
    label: "Personal Details",
    columns: 2,
    fields: [
      { fieldname: "marital_status", label: "Marital Status", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "blood_group", label: "Blood Group", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "family_background", label: "Family Background", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "health_details", label: "Health Details", fieldtype: "Small Text", required: false, read_only: false },
    ]
  },
  {
    key: "health_insurance",
    label: "Health Insurance",
    columns: 2,
    fields: [
      { fieldname: "health_insurance_provider", label: "Health Insurance Provider", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "passport_details",
    label: "Passport Details",
    columns: 2,
    fields: [
      { fieldname: "passport_number", label: "Passport Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "passport_date_of_issue", label: "Passport Date of Issue", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "passport_valid_upto", label: "Passport Valid Upto", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "passport_place_of_issue", label: "Passport Place of Issue", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "visa",
    label: "Visa",
    columns: 2,
    fields: [
      { fieldname: "visa_number", label: "Visa Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "visa_start_date", label: "Visa Start Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "visa_valid_upto", label: "Visa Valid Upto", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "visa_issuing_department", label: "Visa Issuing Department", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "labour_card",
    label: "Labour Card",
    columns: 2,
    fields: [
      { fieldname: "labour_card_number", label: "Labour Card Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "labour_card_starting_date", label: "Labour Card Starting Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "labour_card_valid_upto", label: "Labour Card Valid Upto", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "labour_card_issuing_department", label: "Labour Card Issuing Department", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "driving_licence_details",
    label: "Driving Licence Details",
    columns: 2,
    fields: [
      { fieldname: "driving_licence_number", label: "Driving Licence Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "driving_licence_issue_date", label: "Driving Licence Issue Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "driving_licence_expiry_date", label: "Driving Licence Expiry Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "driving_licence_place_of_issue", label: "Driving Licence Place of Issue", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "emirates_id_details",
    label: "Emirates ID Details",
    columns: 2,
    fields: [
      { fieldname: "emirates_id", label: "Emirates ID", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "emirates_id_date_of_issue", label: "Emirates ID Date of Issue", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "emirates_id_valid_upto", label: "Emirates ID Valid Upto", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "emirates_id_department_of_issue", label: "Emirates ID Department of Issue", fieldtype: "Data", required: false, read_only: false },
    ]
  },
  {
    key: "proofs",
    label: "Proofs",
    columns: 2,
    fields: [
      { fieldname: "visa_attached", label: "Visa Attached", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "emirates_id_attached", label: "Emirates ID Attached", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "labour_card_attached", label: "Labour Card Attached", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "passport_attached", label: "Passport Attached", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "driving_license_attached", label: "Driving License Attached", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "insurance_attached", label: "Insurance Attached", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "bio_cover_letter",
    label: "Bio / Cover Letter",
    columns: 1,
    fields: [
      { fieldname: "bio", label: "Bio", fieldtype: "Text Editor", required: false, read_only: false },
    ]
  },
  {
    key: "educational_qualification",
    label: "Educational Qualification",
    columns: 1,
    fields: [
      { fieldname: "educational_qualifications", label: "Educational Qualifications", fieldtype: "Table", required: false, read_only: false },
    ]
  },
  {
    key: "previous_work_experience",
    label: "Previous Work Experience",
    columns: 1,
    fields: [
      { fieldname: "previous_work_experience", label: "Previous Work Experience", fieldtype: "Table", required: false, read_only: false },
    ]
  },
  {
    key: "history_in_company",
    label: "History In Company",
    columns: 1,
    fields: [
      { fieldname: "history_in_company", label: "History In Company", fieldtype: "Table", required: false, read_only: false },
    ]
  },
  {
    key: "exit_details",
    label: "Exit Details",
    columns: 2,
    fields: [
      { fieldname: "resignation_letter_date", label: "Resignation Letter Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "exit_interview_held_on", label: "Exit Interview Held On", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "leave_encashed", label: "Leave Encashed", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "relieving_date", label: "Relieving Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "new_workplace", label: "New Workplace", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "reason_for_leaving", label: "Reason for Leaving", fieldtype: "Small Text", required: false, read_only: false },
    ]
  },
  {
    key: "feedback",
    label: "Feedback",
    columns: 1,
    fields: [
      { fieldname: "feedback", label: "Feedback", fieldtype: "Small Text", required: false, read_only: false },
    ]
  }
];

const STANDARD_EMPLOYEE_REQUIRED_FIELDS = new Set([
  'series',
  'first_name',
  'gender',
  'date_of_birth',
  'status',
  'company',
  'date_of_joining',
  'confirmation_date',
  'notice_days',
  'contract_end_date',
  'mobile',
  'personal_email',
  'company_email',
  'emergency_contact_name',
  'emergency_phone',
  'relation'
]);

const STANDARD_ADDRESS_FALLBACK_SECTIONS = [
  {
    key: "basic_information",
    label: "Basic Information",
    columns: 2,
    fields: [
      { fieldname: "address_title", label: "Address Title", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "address_type", label: "Address Type", fieldtype: "Select", options: "Billing\nShipping\nOffice\nPersonal\nPlant\nPostal\nShop\nSubsidiary\nWarehouse\nCurrent\nPermanent\nOther", required: true, read_only: false },
      { fieldname: "address_line1", label: "Address Line 1", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "address_line2", label: "Address Line 2", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "city", label: "City / Town", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "county", label: "County / District", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "state", label: "State / Province", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "emirate", label: "Emirate", fieldtype: "Select", options: "Abu Dhabi\nAjman\nDubai\nFujairah\nRas Al Khaimah\nSharjah\nUmm Al Quwain", required: false, read_only: false },
      { fieldname: "country", label: "Country", fieldtype: "Link", options: "Country", required: true, read_only: false },
      { fieldname: "postal_code", label: "Postal Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "email_id", label: "Email Address", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "phone", label: "Phone", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "fax", label: "Fax", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Link", options: "Tax Category", required: false, read_only: false },
    ]
  },
  {
    key: "flags_status",
    label: "Flags & Status",
    columns: 2,
    fields: [
      { fieldname: "is_primary_address", label: "Preferred Billing Address", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_shipping_address", label: "Preferred Shipping Address", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_company_address", label: "Is Your Company Address", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", required: false, read_only: false },
    ]
  },
  {
    key: "links",
    label: "Links",
    columns: 1,
    fields: [
      { fieldname: "links", label: "Linked Entities", fieldtype: "Table", required: false, read_only: false }
    ]
  }
];

const STANDARD_ADDRESS_REQUIRED_FIELDS = new Set([
  'address_type',
  'address_line1',
  'city',
  'country'
]);

const STANDARD_MODE_OF_PAYMENT_FALLBACK_SECTIONS = [
  {
    key: "basic_information",
    label: "Basic Information",
    columns: 2,
    fields: [
      { fieldname: "mode_name", label: "Mode of Payment", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "type", label: "Type", fieldtype: "Select", options: "Cash\nBank\nGeneral\nPhone", required: false, read_only: false },
      { fieldname: "is_active", label: "Status", fieldtype: "Select", options: "Active\nInactive", required: false, read_only: false },
      { fieldname: "description", label: "Description", fieldtype: "Small Text", required: false, read_only: false }
    ]
  },
  {
    key: "account_mapping",
    label: "Account Mapping",
    columns: 1,
    fields: [
      { fieldname: "account_mappings", label: "Account Mapping Table", fieldtype: "Table", required: false, read_only: false }
    ]
  }
];

const STANDARD_MODE_OF_PAYMENT_REQUIRED_FIELDS = new Set([
  'mode_name'
]);

const STANDARD_CAMPAIGN_FALLBACK_SECTIONS = [
  {
    key: "basic_information",
    label: "Basic Information",
    columns: 2,
    fields: [
      { fieldname: "campaign_name", label: "Campaign Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "status", label: "Status", fieldtype: "Select", options: "Active\nInactive\nCompleted", required: false, read_only: false },
      { fieldname: "description", label: "Description", fieldtype: "Small Text", required: false, read_only: false }
    ]
  },
  {
    key: "campaign_schedules",
    label: "Campaign Schedules",
    columns: 1,
    fields: [
      { fieldname: "schedules", label: "Campaign Schedules", fieldtype: "Table", required: false, read_only: false }
    ]
  }
];

const STANDARD_CAMPAIGN_REQUIRED_FIELDS = new Set([
  'campaign_name'
]);

const STANDARD_USER_FALLBACK_SECTIONS = [
  {
    key: "basic_information",
    label: "Basic Information",
    columns: 3,
    fields: [
      { fieldname: "enabled", label: "Enabled", fieldtype: "Check", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "email", label: "Email Address", fieldtype: "Data", required: true, read_only: false, custom_column: "col_0" },
      { fieldname: "mobile", label: "Mobile Number", fieldtype: "Data", required: true, read_only: false, custom_column: "col_1" },
      { fieldname: "language", label: "Language", fieldtype: "Select", required: false, read_only: false, custom_column: "col_2" },
      { fieldname: "first_name", label: "First Name", fieldtype: "Data", required: true, read_only: false, custom_column: "col_0" },
      { fieldname: "middle_name", label: "Middle Name", fieldtype: "Data", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "last_name", label: "Last Name", fieldtype: "Data", required: false, read_only: false, custom_column: "col_2" },
      { fieldname: "timezone", label: "Time Zone", fieldtype: "Select", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "role", label: "Role", fieldtype: "Select", required: false, read_only: false, custom_column: "col_1", options: "user\nadmin\nAdministrator\nmanager" },
      { fieldname: "employee_type", label: "Employee Type", fieldtype: "Select", required: true, read_only: false, custom_column: "col_2", options: "Full-time\nPart-time\nContract\nIntern\nFreelancer" },
      { fieldname: "region", label: "Region", fieldtype: "Data", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "country", label: "Country", fieldtype: "Link", options: "Country", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "location", label: "Location", fieldtype: "Data", required: false, read_only: false, custom_column: "col_2" },
      { fieldname: "password", label: "Password", fieldtype: "Password", required: true, read_only: false, custom_column: "col_0" },
      { fieldname: "confirm_password", label: "Confirm Password", fieldtype: "Password", required: true, read_only: false, custom_column: "col_1" },
      { fieldname: "designation", label: "Designation", fieldtype: "Data", required: false, read_only: false, custom_column: "col_2" },
      { fieldname: "send_welcome_email", label: "Send Welcome Email", fieldtype: "Check", required: false, read_only: false, custom_column: "col_0" }
    ]
  }
];

const STANDARD_USER_REQUIRED_FIELDS = new Set([
  'email', 'mobile', 'first_name', 'employee_type', 'password', 'confirm_password'
]);

const STANDARD_DELIVERY_NOTE_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "customer", label: "Customer", fieldtype: "Link", required: true, read_only: false, options: "Customer" },
      { fieldname: "posting_time", label: "Posting Time", fieldtype: "Time", required: true, read_only: false },
      { fieldname: "sales_order", label: "Sales Order", fieldtype: "Link", required: false, read_only: false, options: "Sales Order" },
      { fieldname: "is_return", label: "Is Return", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", required: true, read_only: false, options: "Cost Center" },
      { fieldname: "project", label: "Project", fieldtype: "Link", required: false, read_only: false, options: "Project" }
    ]
  },
  {
    key: "currency_and_price_list",
    label: "Currency and Price List",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "base_currency", label: "Base Currency", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "base_amount", label: "Base Amount", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: true, read_only: false, options: "Price List" }
    ]
  },
  {
    key: "items",
    label: "Items",
    columns: 1,
    fields: [
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "set_source_warehouse", label: "Set Source Warehouse", fieldtype: "Link", required: false, read_only: false, options: "Warehouse" },
      { fieldname: "items", label: "Items Table", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "taxes_and_charges",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "sales_taxes_template", label: "Sales Taxes and Charges Template", fieldtype: "Link", required: false, read_only: false, options: "Sales Taxes Template" },
      { fieldname: "taxes", label: "Sales Taxes and Charges Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "total_taxes", label: "Total Taxes and Charges", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: false, read_only: true }
    ]
  },
  {
    key: "additional_discount",
    label: "Additional Discount",
    columns: 2,
    fields: [
      { fieldname: "additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select", required: false, read_only: false, options: "Net Total\nGrand Total" },
      { fieldname: "additional_discount_percent", label: "Additional Discount Percentage", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Link", required: false, read_only: false, options: "Coupon" },
      { fieldname: "additional_discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false }
    ]
  },
  {
    key: "address_and_contact",
    label: "Address & Contact",
    columns: 1,
    fields: [
      { fieldname: "customer_address", label: "Customer Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "contact_person", label: "Contact Person", fieldtype: "Link", required: false, read_only: false, options: "Contact" },
      { fieldname: "shipping_address_name", label: "Shipping Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "dispatch_address_name", label: "Dispatch Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "territory", label: "Territory", fieldtype: "Link", required: false, read_only: false, options: "Territory" }
    ]
  },
  {
    key: "terms",
    label: "Terms & Conditions",
    columns: 1,
    fields: [
      { fieldname: "tc_name", label: "Terms & Conditions", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" }
    ]
  },
  {
    key: "sales_team",
    label: "Sales Team",
    columns: 1,
    fields: [
      { fieldname: "sales_team", label: "Sales Team Table", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "print_settings",
    label: "Print Settings",
    columns: 2,
    fields: [
      { fieldname: "letter_head", label: "Letter Head", fieldtype: "Link", required: false, read_only: false, options: "Letter Head" },
      { fieldname: "group_same_items", label: "Group same items", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_DELIVERY_NOTE_REQUIRED_FIELDS = new Set([
  'series', 'date', 'customer', 'currency', 'items'
]);

const STANDARD_PURCHASE_RECEIPT_FALLBACK_SECTIONS = [
  {
    key: "general_details",
    label: "General Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "supplier", label: "Supplier", fieldtype: "Link", required: true, read_only: false, options: "Supplier" },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "posting_time", label: "Posting Time", fieldtype: "Time", required: false, read_only: false },
      { fieldname: "supplier_delivery_note", label: "Supplier Delivery Note", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "is_return", label: "Is Return", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "accounting_and_links",
    label: "Accounting & Links",
    columns: 2,
    fields: [
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", required: true, read_only: false, options: "Cost Center" },
      { fieldname: "project", label: "Project", fieldtype: "Link", required: false, read_only: false, options: "Project" }
    ]
  },
  {
    key: "currency_and_price_list",
    label: "Currency and Price List",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "base_currency", label: "Base Currency", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "base_amount", label: "Base Amount", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" }
    ]
  },
  {
    key: "items",
    label: "Items",
    columns: 1,
    fields: [
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "set_target_warehouse", label: "Set Target Warehouse", fieldtype: "Link", required: false, read_only: false, options: "Warehouse" },
      { fieldname: "accepted_warehouse", label: "Accepted Warehouse", fieldtype: "Link", required: false, read_only: false, options: "Warehouse" },
      { fieldname: "rejected_warehouse", label: "Rejected Warehouse", fieldtype: "Link", required: false, read_only: false, options: "Warehouse" },
      { fieldname: "is_subcontracted", label: "Is Subcontracted", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "items", label: "Items Table", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "taxes_and_charges",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Link", required: false, read_only: false, options: "Shipping Rule" },
      { fieldname: "incoterm", label: "Incoterm", fieldtype: "Link", required: false, read_only: false, options: "Incoterm" },
      { fieldname: "purchase_taxes_and_charges_template", label: "Purchase Taxes and Charges Template", fieldtype: "Link", required: true, read_only: false, options: "Purchase Taxes Template" },
      { fieldname: "taxes", label: "Purchase Taxes and Charges Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "total_taxes_and_charges", label: "Total Taxes and Charges", fieldtype: "Currency", required: false, read_only: true }
    ]
  },
  {
    key: "totals",
    label: "Totals",
    columns: 2,
    fields: [
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "disable_rounded_total", label: "Disable Rounded Total", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "additional_discount",
    label: "Additional Discount",
    columns: 2,
    fields: [
      { fieldname: "apply_additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select", required: false, read_only: false, options: "Grand Total\nNet Total" },
      { fieldname: "additional_discount_percentage", label: "Additional Discount Percentage", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "additional_discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false }
    ]
  },
  {
    key: "address_and_contact",
    label: "Address & Contact",
    columns: 1,
    fields: [
      { fieldname: "supplier_address", label: "Supplier Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "contact_person", label: "Contact Person", fieldtype: "Link", required: false, read_only: false, options: "Contact" },
      { fieldname: "shipping_address", label: "Shipping Address", fieldtype: "Link", required: false, read_only: false, options: "Address" }
    ]
  },
  {
    key: "terms",
    label: "Terms and Conditions",
    columns: 1,
    fields: [
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "tc_name", label: "Terms & Conditions", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" }
    ]
  },
  {
    key: "more_info",
    label: "More Info",
    columns: 2,
    fields: [
      { fieldname: "status", label: "Status", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "permit_number", label: "Permit Number", fieldtype: "Data", required: false, read_only: false }
    ]
  }
];

const STANDARD_PURCHASE_RECEIPT_REQUIRED_FIELDS = new Set([
  'series', 'supplier', 'date', 'cost_center', 'purchase_taxes_and_charges_template', 'items'
]);

const STANDARD_SALES_ORDER_FALLBACK_SECTIONS = [
  {
    key: "general_details",
    label: "General Details",
    columns: 2,
    fields: [
      { fieldname: "customer", label: "Customer", fieldtype: "Link", required: true, read_only: false, options: "Customer" },
      { fieldname: "current_date", label: "Current Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "delivery_date", label: "Delivery Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "order_type", label: "Order Type", fieldtype: "Select", required: false, read_only: false, options: "Sales\nMaintenance\nShopping Cart" },
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false }
    ]
  },
  {
    key: "accounting_links",
    label: "Accounting & Links",
    columns: 2,
    fields: [
      { fieldname: "project", label: "Project", fieldtype: "Link", required: false, read_only: false, options: "Project" },
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", required: false, read_only: false, options: "Cost Center" },
      { fieldname: "currency", label: "Currency", fieldtype: "Link", required: false, read_only: false, options: "Currency" },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" },
      { fieldname: "mode_of_payment", label: "Mode of Payment", fieldtype: "Link", required: false, read_only: false, options: "Mode of Payment" },
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "items_section",
    label: "Items Table",
    columns: 1,
    fields: [
      { fieldname: "items", label: "Items Table", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "tax_settings",
    label: "Tax Settings",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Link", required: false, read_only: false, options: "Tax Category" },
      { fieldname: "sales_taxes_template", label: "Sales Taxes Template", fieldtype: "Link", required: false, read_only: false, options: "Sales Taxes and Charges Template" }
    ]
  },
  {
    key: "sales_taxes_charges",
    label: "Sales Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "sales_taxes", label: "Sales Taxes and Charges Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "total_taxes", label: "Total Taxes and Charges", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "net_total", label: "Net Total", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "advance_paid", label: "Advance Paid", fieldtype: "Currency", required: false, read_only: true }
    ]
  },
  {
    key: "discounts_net_total",
    label: "Discounts & Net Total",
    columns: 2,
    fields: [
      { fieldname: "additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select", required: false, read_only: false, options: "Net Total\nGrand Total" },
      { fieldname: "additional_discount_percent", label: "Additional Discount Percentage", fieldtype: "Percent", required: false, read_only: false },
      { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Link", required: false, read_only: false, options: "Coupon Code" },
      { fieldname: "additional_discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false }
    ]
  },
  {
    key: "address",
    label: "Address & Contact",
    columns: 1,
    fields: [
      { fieldname: "customer_address", label: "Customer Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "contact_person", label: "Contact Person", fieldtype: "Link", required: false, read_only: false, options: "Contact" },
      { fieldname: "shipping_address", label: "Shipping Address", fieldtype: "Link", required: false, read_only: false, options: "Address" }
    ]
  },
  {
    key: "terms",
    label: "Terms & Conditions",
    columns: 1,
    fields: [
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "payment_schedule", label: "Payment Schedule Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "tc_name", label: "Terms & Conditions", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" },
      { fieldname: "tc_details", label: "Terms Details", fieldtype: "Text Editor", required: false, read_only: false }
    ]
  },
  {
    key: "sales_team",
    label: "Sales Team",
    columns: 1,
    fields: [
      { fieldname: "sales_team", label: "Sales Team Table", fieldtype: "Table", required: false, read_only: false }
    ]
  }
];

const STANDARD_SALES_ORDER_REQUIRED_FIELDS = new Set([
  'customer', 'current_date', 'delivery_date', 'series', 'items'
]);

const STANDARD_SUPPLIER_QUOTATION_FALLBACK_SECTIONS = [
  {
    key: "details",
    label: "Details",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: true, read_only: false },
      { fieldname: "supplier", label: "Supplier", fieldtype: "Link", required: true, read_only: false, options: "Supplier" },
      { fieldname: "valid_till", label: "Valid Till", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "quotation_number", label: "Quotation Number", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "accounting_dimensions",
    label: "Accounting Dimensions",
    columns: 2,
    fields: [
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link", required: false, read_only: false, options: "Cost Center" },
      { fieldname: "project", label: "Project", fieldtype: "Link", required: false, read_only: false, options: "Project" }
    ]
  },
  {
    key: "currency_and_price_list",
    label: "Currency and Price List",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "exchange_rate", label: "Exchange Rate", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "base_currency", label: "Base Currency", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "base_amount", label: "Base Amount", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" },
      { fieldname: "ignore_pricing_rule", label: "Ignore Pricing Rule", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "items",
    label: "Items",
    columns: 1,
    fields: [
      { fieldname: "items", label: "Items Table", fieldtype: "Table", required: true, read_only: false }
    ]
  },
  {
    key: "taxes_and_charges",
    label: "Taxes and Charges",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "shipping_rule", label: "Shipping Rule", fieldtype: "Link", required: false, read_only: false, options: "Shipping Rule" },
      { fieldname: "purchase_taxes_and_charges_template", label: "Purchase Taxes and Charges Template", fieldtype: "Link", required: false, read_only: false, options: "Purchase Taxes Template" },
      { fieldname: "taxes", label: "Purchase Taxes and Charges Table", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "total_taxes_and_charges", label: "Total Taxes and Charges", fieldtype: "Currency", required: false, read_only: true },
      { fieldname: "grand_total", label: "Grand Total", fieldtype: "Currency", required: false, read_only: true }
    ]
  },
  {
    key: "additional_discount",
    label: "Additional Discount",
    columns: 2,
    fields: [
      { fieldname: "apply_additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select", required: false, read_only: false, options: "Net Total\nGrand Total" },
      { fieldname: "additional_discount_percentage", label: "Additional Discount Percentage", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "additional_discount_amount", label: "Additional Discount Amount", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Link", required: false, read_only: false, options: "Coupon" }
    ]
  },
  {
    key: "address_and_contact",
    label: "Address & Contact",
    columns: 1,
    fields: [
      { fieldname: "supplier_address", label: "Supplier Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "customer_address", label: "Customer Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "shipping_address_name", label: "Shipping Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "dispatch_address_name", label: "Dispatch Address", fieldtype: "Link", required: false, read_only: false, options: "Address" }
    ]
  },
  {
    key: "terms",
    label: "Terms & Conditions",
    columns: 1,
    fields: [
      { fieldname: "tc_name", label: "Terms & Conditions", fieldtype: "Link", required: false, read_only: false, options: "Terms and Conditions" },
      { fieldname: "payment_terms", label: "Payment Terms", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "delivery_terms", label: "Delivery Terms", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "print_settings",
    label: "Print Settings",
    columns: 2,
    fields: [
      { fieldname: "letter_head", label: "Letter Head", fieldtype: "Link", required: false, read_only: false, options: "Letter Head" },
      { fieldname: "group_same_items", label: "Group same items", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_LEAD_FALLBACK_SECTIONS = [
  {
    key: "main_info",
    label: "Main Information",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Data", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "job_title", label: "Job Title", fieldtype: "Data", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "lead_owner", label: "Lead Owner", fieldtype: "Link", required: false, read_only: false, options: "User", custom_column: "col_0" },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Select", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "first_name", label: "First Name", fieldtype: "Data", required: true, read_only: false, custom_column: "col_0" },
      { fieldname: "middle_name", label: "Middle Name", fieldtype: "Data", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "last_name", label: "Last Name", fieldtype: "Data", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "lead_category", label: "Lead Category", fieldtype: "Select", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "status", label: "Status", fieldtype: "Select", required: true, read_only: false, custom_column: "col_0" },
      { fieldname: "gender", label: "Gender", fieldtype: "Select", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "source", label: "Source", fieldtype: "Select", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "date", label: "Date", fieldtype: "Date", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "next_follow_up", label: "Next Follow-Up", fieldtype: "Date", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "estimated_value", label: "Estimated Value", fieldtype: "Currency", required: false, read_only: false, custom_column: "col_1" },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: false, read_only: false, custom_column: "col_0" },
      { fieldname: "request_type", label: "Request Type", fieldtype: "Select", required: false, read_only: false, custom_column: "col_1" }
    ]
  },
  {
    key: "organization",
    label: "Organization",
    columns: 2,
    fields: [
      { fieldname: "organization_name", label: "Organization Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "territory", label: "Territory", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "no_of_employees", label: "No of Employees", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "industry", label: "Industry", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "market_segment", label: "Market Segment", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: false, read_only: false }
    ]
  },
  {
    key: "address_contacts",
    label: "Address & Contacts",
    columns: 2,
    fields: [
      { fieldname: "address_line_1", label: "Address Line 1", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "address_line_2", label: "Address Line 2", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "landmark", label: "Landmark", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "city", label: "City", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "state_province", label: "State/Province", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "postal_code", label: "Postal Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "country", label: "Country", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "address_type", label: "Address Type", fieldtype: "Select", required: false, read_only: false }
    ]
  },
  {
    key: "contact_info",
    label: "Contact Information",
    columns: 2,
    fields: [
      { fieldname: "email", label: "Email", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "mobile_no", label: "Mobile No", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "primary_contact_number", label: "Primary Contact Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "phone", label: "Phone", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "website", label: "Website", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "phone_ext", label: "Phone Ext.", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "additional_info",
    label: "Additional Information",
    columns: 2,
    fields: [
      { fieldname: "campaign_name", label: "Campaign Name", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "company", label: "Company", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "disabled", label: "Disabled", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "unsubscribed", label: "Unsubscribed", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "blog_subscriber", label: "Blog Subscriber", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_LEAD_REQUIRED_FIELDS = new Set([
  "first_name", "organization_name", "mobile_no"
]);

const STANDARD_ITEM_REQUIRED_FIELDS = new Set([
  "item_code", "item_name", "item_group_id", "stock_uom_id"
]);

const STANDARD_OPPORTUNITY_FALLBACK_SECTIONS = [
  {
    key: "main_info",
    label: "Opportunity & Party",
    columns: 2,
    fields: [
      { fieldname: "series", label: "Series", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "opportunity_date", label: "Opportunity Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "opportunity_from", label: "Opportunity From", fieldtype: "Select", required: true, read_only: false, options: "Lead\nCustomer" },
      { fieldname: "lead_name", label: "Lead Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "title", label: "Opportunity Title", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "company", label: "Company / Organization", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "status", label: "Status", fieldtype: "Select", required: true, read_only: false, options: "Draft\nOpen\nReplied\nOpportunity\nQuotation\nConverted\nLost\nCancelled" },
      { fieldname: "contact_person", label: "Contact Person", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "job_title", label: "Job Title", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "contact_email", label: "Contact Email", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "contact_phone", label: "Mobile No", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "whatsapp", label: "WhatsApp", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "deal_info",
    label: "Deal & Financials",
    columns: 2,
    fields: [
      { fieldname: "territory", label: "Territory", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: false, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "stage", label: "Sales Stage", fieldtype: "Select", required: true, read_only: false },
      { fieldname: "probability", label: "Probability (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "deal_value", label: "Deal Value / Amount", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "closing_date", label: "Expected Closing Date", fieldtype: "Date", required: true, read_only: false }
    ]
  },
  {
    key: "org_info",
    label: "Organization & Source",
    columns: 2,
    fields: [
      { fieldname: "lead_source", label: "Lead Source", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "opportunity_type", label: "Opportunity Type", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "opportunity_owner", label: "Opportunity Owner", fieldtype: "Link", required: false, read_only: false, options: "User" },
      { fieldname: "assigned_to", label: "Assigned To", fieldtype: "Link", required: false, read_only: false, options: "User" },
      { fieldname: "industry", label: "Industry", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "market_segment", label: "Market Segment", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "no_of_employees", label: "No. of Employees", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "website", label: "Website", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "country", label: "Country", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "state_province", label: "State / Province", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "city", label: "City", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "items_locations",
    label: "Locations & Items",
    columns: 1,
    fields: [
      { fieldname: "addresses", label: "Office & Shipping Addresses", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "items", label: "Items & Products Specification", fieldtype: "Table", required: false, read_only: false }
    ]
  }
];

const STANDARD_CUSTOMER_FALLBACK_SECTIONS = [
  {
    key: "sec-1",
    label: "Organization",
    columns: 2,
    fields: [
      { fieldname: "customer_name", label: "Customer Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "customer_type", label: "Customer Type", fieldtype: "Select", required: true, read_only: false, options: "Individual\nCompany\nPartnership" },
      { fieldname: "customer_group", label: "Customer Group", fieldtype: "Link", required: true, read_only: false, options: "Customer Group" },
      { fieldname: "territory", label: "Territory", fieldtype: "Link", required: true, read_only: false, options: "Territory" },
      { fieldname: "customer_since", label: "Customer Since", fieldtype: "Date", required: false, read_only: false }
    ]
  },
  {
    key: "sec-2-addr",
    label: "Address",
    columns: 2,
    fields: [
      { fieldname: "customer_primary_address", label: "Customer Primary Address", fieldtype: "Link", required: false, read_only: false, options: "Address" },
      { fieldname: "primary_address", label: "Primary Address Summary", fieldtype: "Data", required: false, read_only: true },
      { fieldname: "primary_address_country", label: "Country", fieldtype: "Link", required: false, read_only: false, options: "Country" }
    ]
  },
  {
    key: "sec-2-contact",
    label: "Contact",
    columns: 2,
    fields: [
      { fieldname: "customer_primary_contact", label: "Customer Primary Contact", fieldtype: "Link", required: false, read_only: false, options: "Contact" },
      { fieldname: "primary_contact_number", label: "Primary Contact Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "salutation", label: "Salutation", fieldtype: "Link", required: false, read_only: false, options: "Salutation" },
      { fieldname: "gender", label: "Gender", fieldtype: "Link", required: false, read_only: false, options: "Gender" }
    ]
  },
  {
    key: "sec-4",
    label: "Tax & Legal",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Link", required: false, read_only: false, options: "Tax Category" },
      { fieldname: "tax_registration_no", label: "Tax Registration No / TRN", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "trade_license_no", label: "Trade License No", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "trade_license_issued", label: "Trade License Issued", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "trade_license_expiry", label: "Trade License Expiry", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "is_tax_payer", label: "Tax Registered", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "sec-5",
    label: "Financial",
    columns: 2,
    fields: [
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: true, read_only: false, options: "INR\nUSD\nEUR\nGBP\nAED\nSAR" },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link", required: false, read_only: false, options: "Price List" },
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link", required: false, read_only: false, options: "Payment Terms Template" },
      { fieldname: "credit_limit", label: "Credit Limit", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "bank_accounts", label: "Bank Accounts", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "sec-6",
    label: "CRM & Sales",
    columns: 2,
    fields: [
      { fieldname: "lead_source", label: "Lead Source", fieldtype: "Link", required: false, read_only: false, options: "Lead Source" },
      { fieldname: "sales_stage", label: "Sales Stage", fieldtype: "Link", required: false, read_only: false, options: "Sales Stage" },
      { fieldname: "sales_person", label: "Sales Person", fieldtype: "Link", required: false, read_only: false, options: "Sales Person" },
      { fieldname: "account_manager", label: "Account Manager", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "campaign", label: "Campaign", fieldtype: "Link", required: false, read_only: false, options: "Campaign" },
      { fieldname: "annual_revenue", label: "Annual Revenue", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "employee_count", label: "Employee Count", fieldtype: "Int", required: false, read_only: false }
    ]
  },
  {
    key: "sec-7",
    label: "Documents & KYC",
    columns: 1,
    fields: [
      { fieldname: "documents", label: "Documents & KYC Verification", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "sec-8",
    label: "Internal Controls",
    columns: 2,
    fields: [
      { fieldname: "disabled", label: "Account Status", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_frozen", label: "Freeze Control", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_internal_customer", label: "Customer Classification", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "freeze_reason", label: "Freeze Reason", fieldtype: "Small Text", required: false, read_only: false },
      { fieldname: "notes", label: "Internal Notes", fieldtype: "Small Text", required: false, read_only: false }
    ]
  }
];

const STANDARD_SUPPLIER_FALLBACK_SECTIONS = [
  {
    key: "identity",
    label: "Identity & Contact",
    columns: 2,
    fields: [
      { fieldname: "naming_series", label: "Supplier Naming Series", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "supplier_name", label: "Supplier Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "legal_name", label: "Legal Registered Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "supplier_type", label: "Business Profile Type", fieldtype: "Select", required: true, read_only: false, options: "Company\nIndividual" },
      { fieldname: "supplier_group", label: "Procurement Core Group", fieldtype: "Link", required: true, read_only: false, options: "Supplier Group" },
      { fieldname: "territory", label: "Operating Territory Matrix", fieldtype: "Link", required: true, read_only: false, options: "Territory" },
      { fieldname: "supplier_since", label: "Supplier Since", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "primary_contact", label: "Primary Contact Person Full Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "designation", label: "Agent Job Title / Designation", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "mobile_number", label: "Mobile Number (E.164 Standard)", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "alt_number", label: "Alternative Desk Phone", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "email", label: "Corporate Email Anchor", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "whatsapp", label: "WhatsApp Business String", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "website", label: "Official Website URL", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "pref_communication", label: "Preferred Communication Channel", fieldtype: "Select", required: false, read_only: false, options: "Email\nPhone\nWhatsApp" }
    ]
  },
  {
    key: "financial",
    label: "Tax & Banking",
    columns: 2,
    fields: [
      { fieldname: "trn_vat_number", label: "TRN / VAT Identification Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "trade_license_no", label: "Trade License ID Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "trade_license_expiry", label: "Trade License Expiry Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "company_reg_no", label: "Company Registration Index Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "tax_category", label: "Tax Category Model", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "customs_code", label: "Global Customs Handling Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "currency", label: "Operating Base Currency", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "payment_terms", label: "Payment Terms Template Mapping", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "credit_days", label: "Allowed Credit Days Limit", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "credit_limit", label: "Assigned Credit Value Cap Amount", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "default_payable_account", label: "System Auto Payable Account Route", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "tax_template", label: "Tax Accounting Template Map", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "status", label: "Initial Workflow State", fieldtype: "Select", required: false, read_only: false, options: "Draft\nActive\nPending\nSuspended" },
      { fieldname: "iban", label: "IBAN String", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "swift_code", label: "SWIFT / BIC Code Routing", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "bank_details", label: "Comprehensive Bank Settlement Account Specifications", fieldtype: "Text", required: false, read_only: false }
    ]
  },
  {
    key: "procurement",
    label: "Procurement",
    columns: 2,
    fields: [
      { fieldname: "purchase_category", label: "Material Purchase Category", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "lead_time_days", label: "Fulfillment Lead Time (Days)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "pref_delivery_method", label: "Preferred Logistics Delivery Method", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "supplier_rating", label: "Initial Supplier Assessment Rating (0-5)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "moq", label: "Minimum Order Quantity Threshold (MOQ)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "incoterms", label: "Global Commerce Incoterms Selection", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "assigned_buyer", label: "Assigned Strategic Buyer Email", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "is_preferred", label: "Flag as Preferred Anchor Vendor", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "approved_by", label: "Onboarding Approving Executive", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "approval_date", label: "Formal Approval Timestamp Date", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "is_frozen", label: "Enforce Immediate Administrative Suspension", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "freeze_reason", label: "Suspension Justification Reason Narrative", fieldtype: "Text", required: false, read_only: false },
      { fieldname: "internal_notes", label: "Internal Procurement Notes Memo", fieldtype: "Text", required: false, read_only: false }
    ]
  },
  {
    key: "address_compliance",
    label: "Addresses & Docs",
    columns: 1,
    fields: [
      { fieldname: "addresses", label: "Dynamic Mapped Office Locations", fieldtype: "Table", required: false, read_only: false },
      { fieldname: "documents", label: "Compliance Credentials & KYC Verification Registry", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "accounting",
    label: "Accounting",
    columns: 2,
    fields: [
      { fieldname: "payment_terms_template", label: "Default Payment Terms Template", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "accounts", label: "Default Accounts", fieldtype: "Table", required: false, read_only: false }
    ]
  },
  {
    key: "settings",
    label: "Settings",
    columns: 2,
    fields: [
      { fieldname: "allow_purchase_invoice_without_po", label: "Allow Purchase Invoice Without Purchase Order", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "allow_purchase_invoice_without_pr", label: "Allow Purchase Invoice Without Purchase Receipt", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "settings_is_frozen", label: "Is Frozen", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_disabled", label: "Disabled", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "block_supplier", label: "Block Supplier", fieldtype: "Check", required: false, read_only: false }
    ]
  }
];

const STANDARD_ITEM_FALLBACK_SECTIONS = [
  {
    key: "basic",
    label: "Basic Info",
    columns: 2,
    fields: [
      { fieldname: "item_code", label: "Item Code", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "item_name", label: "Item Name", fieldtype: "Data", required: true, read_only: false },
      { fieldname: "alternate_name", label: "Alternate Name", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "item_group_id", label: "Item Group", fieldtype: "Link", required: true, read_only: false, options: "Item Group" },
      { fieldname: "brand", label: "Brand", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "model_number", label: "Model Number", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "hsn_sac_code", label: "HSN/SAC Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "barcode_type", label: "Primary Barcode Type", fieldtype: "Select", required: false, read_only: false, options: "CODE128\nEAN13\nUPCA\nEAN8\nCODE39\nISBN\nQR" },
      { fieldname: "barcode", label: "Primary Barcode", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "qr_code", label: "QR Code", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "sku", label: "SKU", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "tags", label: "Tags", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "status", label: "Status", fieldtype: "Select", required: false, read_only: false, options: "Active\nInactive\nDiscontinued" },
      { fieldname: "end_of_life", label: "End of Life", fieldtype: "Date", required: false, read_only: false },
      { fieldname: "is_stock_item", label: "Maintain Stock", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_service_item", label: "Is Service Item", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_asset_item", label: "Is Fixed Asset", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_manufactured_item", label: "Is Manufactured Item", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "is_subcontracted_item", label: "Is Subcontracted Item", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "has_batch_no", label: "Has Batch No", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "has_serial_no", label: "Has Serial No", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "has_expiry_date", label: "Has Expiry Date", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "warranty_tracking", label: "Warranty Tracking", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "opening_stock", label: "Opening Stock", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "valuation_rate", label: "Valuation Rate", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "standard_selling_rate", label: "Standard Selling Rate", fieldtype: "Currency", required: false, read_only: false }
    ]
  },
  {
    key: "inventory",
    label: "Inventory",
    columns: 2,
    fields: [
      { fieldname: "stock_uom_id", label: "Default Unit of Measure (UOM)", fieldtype: "Link", required: true, read_only: false, options: "UOM" },
      { fieldname: "valuation_method", label: "Valuation Method", fieldtype: "Select", required: false, read_only: false, options: "FIFO\nMoving Average\nLIFO" },
      { fieldname: "allow_negative_stock", label: "Allow Negative Stock", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "allow_fractional_qty", label: "Allow Fractional Quantity", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "decimal_precision", label: "Decimal Precision", fieldtype: "Int", required: false, read_only: false },
      { fieldname: "reorder_level", label: "Reorder Level", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "reorder_qty", label: "Reorder Quantity", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "safety_stock", label: "Safety Stock", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "lead_time_days", label: "Lead Time (Days)", fieldtype: "Int", required: false, read_only: false },
      { fieldname: "shelf_life_in_days", label: "Shelf Life (Days)", fieldtype: "Int", required: false, read_only: false },
      { fieldname: "warranty_days", label: "Warranty (Days)", fieldtype: "Int", required: false, read_only: false }
    ]
  },
  {
    key: "variants",
    label: "Variants",
    columns: 2,
    fields: [
      { fieldname: "variant_based_on", label: "Variant Based On", fieldtype: "Select", required: false, read_only: false, options: "Item Attribute\nManufacturer" },
      { fieldname: "manufacturer", label: "Manufacturer", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "purchasing",
    label: "Purchasing",
    columns: 2,
    fields: [
      { fieldname: "purchase_uom_id", label: "Purchase UOM", fieldtype: "Link", required: false, read_only: false, options: "UOM" },
      { fieldname: "preferred_supplier", label: "Preferred Supplier", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "min_order_qty", label: "Minimum Order Qty", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "max_order_qty", label: "Maximum Order Qty", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "purchase_lead_time", label: "Purchase Lead Time (Days)", fieldtype: "Int", required: false, read_only: false },
      { fieldname: "last_purchase_rate", label: "Last Purchase Rate", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "allow_purchase", label: "Allow Purchase", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "country_of_origin", label: "Country of Origin", fieldtype: "Data", required: false, read_only: false }
    ]
  },
  {
    key: "sales",
    label: "Sales",
    columns: 2,
    fields: [
      { fieldname: "sales_uom_id", label: "Sales UOM", fieldtype: "Link", required: false, read_only: false, options: "UOM" },
      { fieldname: "selling_price", label: "Standard Selling Price", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "min_selling_price", label: "Minimum Selling Price", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "max_discount", label: "Maximum Discount (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "allow_sales", label: "Allow Sales", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "pricing",
    label: "Pricing",
    columns: 2,
    fields: [
      { fieldname: "purchase_price", label: "Purchase Price", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "wholesale_price", label: "Wholesale Price", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "retail_price", label: "Retail Price", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "distributor_price", label: "Distributor Price", fieldtype: "Currency", required: false, read_only: false },
      { fieldname: "currency", label: "Currency", fieldtype: "Select", required: false, read_only: false, options: "USD\nEUR\nGBP\nINR\nAED\nSAR" }
    ]
  },
  {
    key: "tax",
    label: "Tax",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Select", required: false, read_only: false },
      { fieldname: "gst_rate", label: "GST Rate (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "cgst", label: "CGST (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "sgst", label: "SGST (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "igst", label: "IGST (%)", fieldtype: "Float", required: false, read_only: false }
    ]
  },
  {
    key: "manufacturing",
    label: "Manufacturing",
    columns: 2,
    fields: [
      { fieldname: "default_bom", label: "Default BOM", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "routing", label: "Routing", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "production_uom_id", label: "Production UOM", fieldtype: "Link", required: false, read_only: false, options: "UOM" },
      { fieldname: "scrap_percentage", label: "Scrap Percentage (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "yield_percentage", label: "Yield Percentage (%)", fieldtype: "Float", required: false, read_only: false },
      { fieldname: "make_to_stock", label: "Make to Stock", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "quality",
    label: "Quality",
    columns: 2,
    fields: [
      { fieldname: "quality_inspection_required", label: "Quality Inspection Required", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "incoming_inspection", label: "Incoming Inspection", fieldtype: "Check", required: false, read_only: false },
      { fieldname: "outgoing_inspection", label: "Outgoing Inspection", fieldtype: "Check", required: false, read_only: false }
    ]
  },
  {
    key: "accounting",
    label: "Accounting",
    columns: 2,
    fields: [
      { fieldname: "income_account", label: "Income Account", fieldtype: "Link", required: false, read_only: false, options: "Account" },
      { fieldname: "expense_account", label: "Expense Account", fieldtype: "Link", required: false, read_only: false, options: "Account" },
      { fieldname: "inventory_account", label: "Inventory Account", fieldtype: "Link", required: false, read_only: false, options: "Account" },
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Data", required: false, read_only: false },
      { fieldname: "standard_cost", label: "Standard Cost", fieldtype: "Currency", required: false, read_only: false }
    ]
  }
];

const getStandardDocTypeFallback = (targetDocType) => {
  const norm = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (norm === 'quotation') return STANDARD_QUOTATION_FALLBACK_SECTIONS;
  if (norm === 'salesorder') return STANDARD_SALES_ORDER_FALLBACK_SECTIONS;
  if (norm === 'salesinvoice') return STANDARD_SALES_INVOICE_FALLBACK_SECTIONS;
  if (norm === 'purchaseorder') return STANDARD_PURCHASE_ORDER_FALLBACK_SECTIONS;
  if (norm === 'purchaseinvoice') return STANDARD_PURCHASE_INVOICE_FALLBACK_SECTIONS;
  if (norm === 'purchasereceipt') return STANDARD_PURCHASE_RECEIPT_FALLBACK_SECTIONS;
  if (norm === 'deliverynote') return STANDARD_DELIVERY_NOTE_FALLBACK_SECTIONS;
  if (norm === 'supplierquotation') return STANDARD_SUPPLIER_QUOTATION_FALLBACK_SECTIONS;
  if (norm === 'lead') return STANDARD_LEAD_FALLBACK_SECTIONS;
  if (norm === 'opportunity') return STANDARD_OPPORTUNITY_FALLBACK_SECTIONS;
  if (norm === 'customer') return STANDARD_CUSTOMER_FALLBACK_SECTIONS;
  if (norm === 'supplier') return STANDARD_SUPPLIER_FALLBACK_SECTIONS;
  if (norm === 'item' || norm === 'itemmaster' || norm === 'items') return STANDARD_ITEM_FALLBACK_SECTIONS;
  if (norm === 'user') return STANDARD_USER_FALLBACK_SECTIONS;
  if (norm === 'company') return STANDARD_COMPANY_FALLBACK_SECTIONS;
  if (norm === 'costcenter' || norm === 'cost_center') return STANDARD_COST_CENTER_FALLBACK_SECTIONS;
  if (norm === 'paymententry' || norm === 'payment_entry') return STANDARD_PAYMENT_ENTRY_FALLBACK_SECTIONS;
  if (norm === 'salesperson' || norm === 'sales_person' || norm === 'salespersons') return STANDARD_SALES_PERSON_FALLBACK_SECTIONS;
  if (norm === 'territory' || norm === 'territories') return STANDARD_TERRITORY_FALLBACK_SECTIONS;
  if (norm === 'materialrequest' || norm === 'material_request' || norm === 'materialrequests') return STANDARD_MATERIAL_REQUEST_FALLBACK_SECTIONS;
  if (norm === 'suppliergroup' || norm === 'supplier_group' || norm === 'suppliergroups') return STANDARD_SUPPLIER_GROUP_FALLBACK_SECTIONS;
  if (norm === 'itemgroup' || norm === 'item_group' || norm === 'itemgroups') return STANDARD_ITEM_GROUP_FALLBACK_SECTIONS;
  if (norm === 'warehouse' || norm === 'warehouses') return STANDARD_WAREHOUSE_FALLBACK_SECTIONS;
  if (norm === 'stockentry' || norm === 'stock_entry' || norm === 'stockentries' || norm === 'stock_entries') return STANDARD_STOCK_ENTRY_FALLBACK_SECTIONS;
  if (norm === 'stockreconciliation' || norm === 'stock_reconciliation' || norm === 'stockreconciliations') return STANDARD_STOCK_RECONCILIATION_FALLBACK_SECTIONS;
  if (norm === 'uom' || norm === 'uommaster' || norm === 'uoms') return STANDARD_UOM_FALLBACK_SECTIONS;
  if (norm === 'pricelist' || norm === 'price_list' || norm === 'pricelists' || norm === 'price_lists') return STANDARD_PRICE_LIST_FALLBACK_SECTIONS;
  if (norm === 'account' || norm === 'accounts') return STANDARD_ACCOUNT_FALLBACK_SECTIONS;
  if (norm === 'journalentry' || norm === 'journal_entry' || norm === 'journalentrymaster' || norm === 'journalentries' || norm === 'journal_entries') return STANDARD_JOURNAL_ENTRY_FALLBACK_SECTIONS;
  if (norm === 'project' || norm === 'projects') return STANDARD_PROJECT_FALLBACK_SECTIONS;
  if (norm === 'employee' || norm === 'employees' || norm === 'employeemaster') return STANDARD_EMPLOYEE_FALLBACK_SECTIONS;
  if (norm === 'address' || norm === 'addresses' || norm === 'addressmaster') return STANDARD_ADDRESS_FALLBACK_SECTIONS;
  if (norm === 'modeofpayment' || norm === 'mode_of_payment' || norm === 'modesofpayment') return STANDARD_MODE_OF_PAYMENT_FALLBACK_SECTIONS;
  if (norm === 'campaign' || norm === 'campaigns' || norm === 'campaignmaster') return STANDARD_CAMPAIGN_FALLBACK_SECTIONS;
  if (norm.includes('item') && norm !== 'item' && norm !== 'itemmaster' && norm !== 'items') {
    return [{
      key: 'main',
      label: 'Items Table',
      columns: 2,
      fields: [
        { fieldname: 'item_code', label: 'Item Code', fieldtype: 'Link', required: true, read_only: false, options: 'Item' },
        { fieldname: 'item_name', label: 'Item Name', fieldtype: 'Data', required: false, read_only: false },
        { fieldname: 'qty', label: 'Quantity', fieldtype: 'Float', required: true, read_only: false },
        { fieldname: 'rate', label: 'Rate', fieldtype: 'Currency', required: true, read_only: false },
        { fieldname: 'amount', label: 'Amount', fieldtype: 'Currency', required: false, read_only: true }
      ]
    }];
  }
  if (norm.includes('tax')) {
    return [{
      key: 'main',
      label: 'Taxes and Charges',
      columns: 2,
      fields: [
        { fieldname: 'charge_type', label: 'Type', fieldtype: 'Select', required: true, read_only: false, options: 'On Net Total\nActual' },
        { fieldname: 'account_head', label: 'Account Head', fieldtype: 'Link', required: true, read_only: false, options: 'Account' },
        { fieldname: 'rate', label: 'Rate', fieldtype: 'Float', required: false, read_only: false },
        { fieldname: 'tax_amount', label: 'Amount', fieldtype: 'Currency', required: false, read_only: false },
        { fieldname: 'total', label: 'Total', fieldtype: 'Currency', required: false, read_only: true }
      ]
    }];
  }
  return [];
};


// ─── Main Component ───────────────────────────────────────────────────────────

export default function CustomizeFormModal({
  isOpen,
  onClose,
  doctype: propDocType,
  docType,
  doc_type,
  onSave,
  onSaveSuccess,
  onLayoutSaved,
  onSaveCustomization,
  defaultSections = null,
  discoveredSections = null,
  initialDiscoveredSections = null,
  customization = null
}) {
  const doctype = docType || propDocType || doc_type || "Lead";
  const normCurrentDoc = String(doctype || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const isEmployeeDocType = normCurrentDoc === 'employee' || normCurrentDoc === 'employees' || normCurrentDoc === 'employeemaster';
  const isAddressDocType = normCurrentDoc === 'address' || normCurrentDoc === 'addresses' || normCurrentDoc === 'addressmaster';
  const isModeOfPaymentDocType = normCurrentDoc === 'modeofpayment' || normCurrentDoc === 'mode_of_payment' || normCurrentDoc === 'modesofpayment';
  const isCampaignDocType = normCurrentDoc === 'campaign' || normCurrentDoc === 'campaigns' || normCurrentDoc === 'campaignmaster';
  const discoveredFromCustomization = customization && typeof customization.getDiscoveredLayout === 'function'
    ? customization.getDiscoveredLayout()
    : null;
  const standardFallbackForDoc = getStandardDocTypeFallback(doctype);
  const effectiveDefaultSections = (discoveredFromCustomization && Array.isArray(discoveredFromCustomization) && discoveredFromCustomization.length > 0)
    ? discoveredFromCustomization
    : (defaultSections && Array.isArray(defaultSections) && defaultSections.length > 0)
      ? defaultSections
      : (discoveredSections && Array.isArray(discoveredSections) && discoveredSections.length > 0)
        ? discoveredSections
        : (initialDiscoveredSections && Array.isArray(initialDiscoveredSections) && initialDiscoveredSections.length > 0)
          ? initialDiscoveredSections
          : (standardFallbackForDoc && standardFallbackForDoc.length > 0)
            ? standardFallbackForDoc
            : isEmployeeDocType
              ? STANDARD_EMPLOYEE_FALLBACK_SECTIONS
              : isAddressDocType
                ? STANDARD_ADDRESS_FALLBACK_SECTIONS
                : isModeOfPaymentDocType
                  ? STANDARD_MODE_OF_PAYMENT_FALLBACK_SECTIONS
                  : isCampaignDocType
                    ? STANDARD_CAMPAIGN_FALLBACK_SECTIONS
                    : [];
  // Support switching between parent form and child tables (e.g. Quotation -> Quotation Item / Sales Taxes)
  const [activeDocType, setActiveDocType] = useState(doctype);
  const currentDocTypeRef = useRef(doctype);
  const justRestoredRef = useRef(false);

  useEffect(() => {
    setActiveDocType(doctype);
    currentDocTypeRef.current = doctype;
  }, [doctype]);

  useEffect(() => {
    currentDocTypeRef.current = activeDocType;
  }, [activeDocType]);

  // Globally resolve child table options for ANY DocType (Quotation, Sales Order, Invoice, Delivery Note, etc.)
  const childDocTypeOptions = getChildDocTypesForParent(doctype);

  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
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

  // Load resolved metadata directly from the central backend resolver
  useEffect(() => {
    if (!isOpen) {
      justRestoredRef.current = false;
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
  }, [isOpen, activeDocType]);

  useEffect(() => {
    if (isOpen && justRestoredRef.current && Array.isArray(defaultSections) && defaultSections.length > 0) {
      justRestoredRef.current = false;
      loadSections(true);
    }
  }, [isOpen, defaultSections]);

  const isCustomSection = (sec) => {
    if (!sec) return false;
    if (sec.is_custom === true || sec.isCustom === true) return true;
    const rawKey = String(sec.key || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (rawKey.startsWith('custom_') || rawKey.startsWith('sec_custom') || rawKey.startsWith('custom-sec') || rawKey.startsWith('custom')) {
      return true;
    }
    const standardDefs = (activeDocType === doctype && Array.isArray(effectiveDefaultSections) && effectiveDefaultSections.length > 0)
      ? effectiveDefaultSections
      : (getStandardDocTypeFallback(activeDocType) || []);
    if (Array.isArray(standardDefs) && standardDefs.length > 0) {
      const isDefault = standardDefs.some(dSec => isMatchingSection(dSec, sec.key) || isMatchingSection(dSec, sec.label));
      if (!isDefault) return true;
    }
    return false;
  };

  const loadSections = async (resetFlag = false) => {
    const isReset = resetFlag === true;
    const targetDocType = activeDocType;
    setLoading(true);
    setSections([]); // Immediately clear previous sections to prevent displaying stale metadata

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/customisation/resolve/${encodeURIComponent(targetDocType)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      // Avoid processing if user switched to another DocType while request was in-flight
      const normDoc = (d) => String(d || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normDoc(targetDocType) !== normDoc(currentDocTypeRef.current)) return;

      if (!res.ok) {
        throw new Error(`Failed to resolve metadata for ${targetDocType}: ${res.statusText}`);
      }

      const data = await res.json();
      if (normDoc(targetDocType) !== normDoc(currentDocTypeRef.current)) return;

      const activeDefaultSections = (activeDocType === doctype && Array.isArray(effectiveDefaultSections) && effectiveDefaultSections.length > 0)
        ? effectiveDefaultSections
        : null;

      let rawSections;
      const isQuotation = String(targetDocType || '').toLowerCase() === 'quotation';
      const isSalesOrder = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'salesorder';
      const isSalesInvoice = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'salesinvoice';
      const isPurchaseOrder = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'purchaseorder';
      const isPurchaseInvoice = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'purchaseinvoice';
      const isCompany = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'company';
      const isCostCenter = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'costcenter';
      const isUser = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'user';
      const isDeliveryNote = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'deliverynote';
      const isPurchaseReceipt = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'purchasereceipt';
      const isPaymentEntry = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'paymententry';
      const isSalesPerson = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'salesperson' ||
                            String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'salespersons';
      const isTerritory = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'territory' ||
                          String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'territories';
      const isMaterialRequest = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'materialrequest' ||
                                String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'materialrequests';
      const isSupplierGroup = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'suppliergroup' ||
                              String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'suppliergroups';
      const isItemGroup = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'itemgroup' ||
                          String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'itemgroups';
      const isWarehouse = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'warehouse' ||
                          String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'warehouses';
      const isStockEntry = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'stockentry' ||
                           String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'stockentries';
      const isStockReconciliation = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'stockreconciliation' ||
                                   String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'stockreconciliations';
      const isUOM = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'uom' ||
                    String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'uommaster' ||
                    String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'uoms';
      const isPriceList = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'pricelist' ||
                          String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'pricelists';
      const isAccount = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'account' ||
                        String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'accounts';
      const isJournalEntry = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'journalentry' ||
                             String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'journalentries';
      const isProject = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'project' ||
                        String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'projects';
      const isEmployee = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'employee' ||
                         String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'employees' ||
                         String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'employeemaster';
      const isAddress = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'address' ||
                        String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'addresses' ||
                        String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'addressmaster';
      const isModeOfPayment = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'modeofpayment' ||
                              String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'mode_of_payment' ||
                              String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'modesofpayment';
      const isCampaign = String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'campaign' ||
                         String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'campaigns' ||
                         String(targetDocType || '').toLowerCase().replace(/[^a-z0-9]/g, '') === 'campaignmaster';
      const isLead = normDoc(targetDocType) === 'lead' || normDoc(targetDocType) === 'leads';
      const isItem = normDoc(targetDocType) === 'itemmaster' || normDoc(targetDocType) === 'item' || normDoc(targetDocType) === 'items';
      const hasSavedLayout = Boolean(data?.has_saved_layout) && Array.isArray(data?.sections) && data.sections.length > 0;
      const hasValidActiveDefaults = !isEmployee && Array.isArray(activeDefaultSections) && activeDefaultSections.some(s => Array.isArray(s.fields) && s.fields.length > 0);
      const preferActiveDefaults = !hasSavedLayout && hasValidActiveDefaults && (!Array.isArray(data?.sections) || activeDefaultSections.length >= data.sections.length);

      if (isReset) {
        if (activeDefaultSections && activeDefaultSections.length > 0) {
          rawSections = activeDefaultSections
            .filter(sec => !isCustomSection(sec))
            .map(sec => ({
              ...sec,
              fields: (sec.fields || []).filter(f => !f.is_custom && !f.isCustom && !String(f.fieldname || '').startsWith('custom_'))
            }));
        } else {
          const standardFallback = getStandardDocTypeFallback(targetDocType);
          if (standardFallback && standardFallback.length > 0) {
            rawSections = standardFallback.map(sec => ({
              ...sec,
              fields: [...(sec.fields || [])]
            }));
          } else {
            rawSections = Array.isArray(data?.sections) && data.sections.length > 0 ? data.sections : [];
          }
        }
      } else if (preferActiveDefaults) {
        // When no saved layout exists yet, start from the exact live form sections (matching Restore Defaults)
        rawSections = activeDefaultSections.map(sec => ({
          ...sec,
          fields: [...(sec.fields || [])]
        }));
        if (Array.isArray(data?.custom_fields) && data.custom_fields.length > 0) {
          const existingFns = new Set();
          rawSections.forEach(s => (s.fields || []).forEach(f => {
            if (f?.fieldname) existingFns.add(toSnake(f.fieldname).toLowerCase());
          }));
          data.custom_fields.forEach(cf => {
            if (!cf?.fieldname) return;
            const snk = toSnake(cf.fieldname).toLowerCase();
            if (existingFns.has(snk)) return;
            const targetSec = rawSections.find(s => isMatchingSection(s, cf.section)) || rawSections[0];
            if (targetSec) {
              targetSec.fields.push({ ...cf, is_custom: true });
              existingFns.add(snk);
            }
          });
        }
      } else if (Array.isArray(data?.sections) && data.sections.length > 0) {
        rawSections = (activeDefaultSections && activeDefaultSections.length > 0)
          ? mergeLayout(activeDefaultSections, data.sections, [])
          : data.sections;
      } else if (!isEmployee && activeDefaultSections && activeDefaultSections.some(s => Array.isArray(s.fields) && s.fields.length > 0)) {
        rawSections = activeDefaultSections.map(sec => ({
          ...sec,
          fields: [...(sec.fields || [])]
        }));
      } else {
        const standardFallback = getStandardDocTypeFallback(targetDocType);
        rawSections = (standardFallback && standardFallback.length > 0)
          ? standardFallback.map(sec => ({ ...sec, fields: [...(sec.fields || [])] }))
          : (Array.isArray(data?.sections) && data.sections.length > 0 ? data.sections : []);
      }

      if (isEmployee && (!rawSections || rawSections.length < 24)) {
        rawSections = STANDARD_EMPLOYEE_FALLBACK_SECTIONS.map(sec => ({
          ...sec,
          fields: [...(sec.fields || [])]
        }));
      }

      if (!rawSections || rawSections.length === 0) {
        const standardFallback = getStandardDocTypeFallback(targetDocType);
        if (standardFallback && standardFallback.length > 0) {
          rawSections = standardFallback.map(sec => ({
            ...sec,
            fields: [...(sec.fields || [])]
          }));
        } else if (Array.isArray(effectiveDefaultSections) && effectiveDefaultSections.length > 0) {
          rawSections = effectiveDefaultSections.map(sec => ({
            ...sec,
            fields: [...(sec.fields || [])]
          }));
        }
      }

      if (normDoc(targetDocType) === 'customer' && Array.isArray(rawSections)) {
        const splitSections = [];
        rawSections.forEach((sec, sIdx) => {
          const sLabel = String(sec?.label || '').toLowerCase();
          const sKey = String(sec?.key || '').toLowerCase();
          if (sKey === 'sec-2' || sKey === 'address_contact' || (sLabel.includes('address') && sLabel.includes('contact'))) {
            const addrFieldnames = new Set(['customer_primary_address', 'primary_address', 'primary_address_country', 'country']);
            const allSecFields = Array.isArray(sec.fields) ? sec.fields : [];
            const addrFields = allSecFields.filter(f => addrFieldnames.has(String(f.fieldname || '').toLowerCase()));
            const contactFields = allSecFields.filter(f => !addrFieldnames.has(String(f.fieldname || '').toLowerCase()));

            splitSections.push({
              ...sec,
              _uid: `sec_sec-2-addr_${sIdx}_${Math.random().toString(36).substr(2, 9)}`,
              key: 'sec-2-addr',
              label: 'Address',
              columns: sec.columns || 2,
              fields: addrFields
            });
            splitSections.push({
              ...sec,
              _uid: `sec_sec-2-contact_${sIdx}_${Math.random().toString(36).substr(2, 9)}`,
              key: 'sec-2-contact',
              label: 'Contact',
              columns: sec.columns || 2,
              fields: contactFields
            });
          } else {
            splitSections.push(sec);
          }
        });
        rawSections = splitSections;
      }

      if (normDoc(targetDocType) === 'quotation' && Array.isArray(rawSections)) {
        // Ensure totals and additional_discount are cleanly partitioned so discount fields do not linger in totals
        const discountFieldnames = new Set([
          'apply_additional_discount_on',
          'apply_discount_on',
          'coupon_code',
          'additional_discount_percentage',
          'additional_discount_amount',
          'discount_amount',
          'referral_sales_partner'
        ]);

        const hasAddlDiscountSection = rawSections.some(s => {
          const k = String(s?.key || '').toLowerCase();
          const l = String(s?.label || '').toLowerCase();
          return k === 'additional_discount' || l.includes('additional discount');
        });

        if (!hasAddlDiscountSection) {
          const splitSections = [];
          rawSections.forEach((sec, sIdx) => {
            const sKey = String(sec?.key || '').toLowerCase();
            const sLabel = String(sec?.label || '').toLowerCase();
            if (sKey === 'totals' || sLabel.includes('totals') || sLabel.includes('margins')) {
              const allSecFields = Array.isArray(sec.fields) ? sec.fields : [];
              const totalsFields = allSecFields.filter(f => !discountFieldnames.has(String(f.fieldname || '').toLowerCase()));
              const discountFields = allSecFields.filter(f => discountFieldnames.has(String(f.fieldname || '').toLowerCase()));

              splitSections.push({
                ...sec,
                label: 'Totals & Margins',
                fields: totalsFields
              });

              if (discountFields.length > 0) {
                splitSections.push({
                  ...sec,
                  _uid: `sec_additional_discount_${sIdx}_${Math.random().toString(36).substr(2, 9)}`,
                  key: 'additional_discount',
                  parent_key: 'totals',
                  is_sub_section: true,
                  label: 'Additional Discount Options',
                  columns: sec.columns || 2,
                  fields: discountFields
                });
              }
            } else {
              splitSections.push(sec);
            }
          });
          rawSections = splitSections;
        } else {
          // Both totals and additional_discount sections exist:
          // Make sure discount fields are in additional_discount, NOT combined inside totals!
          let extractedDiscountFields = [];
          rawSections = rawSections.map(sec => {
            const sKey = String(sec?.key || '').toLowerCase();
            const sLabel = String(sec?.label || '').toLowerCase();
            if (sKey === 'totals' || sLabel.includes('totals') || sLabel.includes('margins')) {
              const allSecFields = Array.isArray(sec.fields) ? sec.fields : [];
              const totalsFields = allSecFields.filter(f => {
                if (discountFieldnames.has(String(f.fieldname || '').toLowerCase())) {
                  extractedDiscountFields.push(f);
                  return false;
                }
                return true;
              });
              return { ...sec, fields: totalsFields };
            }
            return sec;
          });

          if (extractedDiscountFields.length > 0) {
            rawSections = rawSections.map(sec => {
              const sKey = String(sec?.key || '').toLowerCase();
              const sLabel = String(sec?.label || '').toLowerCase();
              if (sKey === 'additional_discount' || sLabel.includes('additional discount')) {
                const existingFns = new Set((sec.fields || []).map(f => String(f.fieldname || '').toLowerCase()));
                const mergedFields = [...(sec.fields || [])];
                extractedDiscountFields.forEach(df => {
                  const dfLow = String(df.fieldname || '').toLowerCase();
                  if (!existingFns.has(dfLow)) {
                    mergedFields.push(df);
                    existingFns.add(dfLow);
                  }
                });
                return { ...sec, fields: mergedFields };
              }
              return sec;
            });
          }
        }
      }

      const defaultLabelsMap = new Map();
      const defaultColumnsMap = new Map();
      const defaultRequiredMap = new Map();
      (activeDefaultSections || []).forEach(sec => {
        (sec.fields || []).forEach(f => {
          if (f && f.fieldname) {
            const snk = toSnake(f.fieldname).toLowerCase();
            if (f.label) defaultLabelsMap.set(snk, f.label);
            if (f.custom_column) defaultColumnsMap.set(snk, f.custom_column);
            if (f.required !== undefined) defaultRequiredMap.set(snk, Boolean(f.required));
          }
        });
      });

      let loadedSections = rawSections.map((sec, secIdx) => {
        return {
          _uid: sec._uid || (`sec_${sec.key || 'sec'}_${secIdx}_${Math.random().toString(36).substr(2, 9)}`),
          key: sec.key || `section_${secIdx}`,
          label: sec.label || "Section",
          columns: sec.columns || 2,
          emptyCols: sec.emptyCols,
          hidden: Boolean(sec.hidden),
          read_only: Boolean(sec.read_only),
          mandatory: Boolean(sec.mandatory),
          is_custom: isCustomSection(sec),
          parent_key: sec.parent_key || null,
          is_sub_section: Boolean(sec.is_sub_section || sec.parent_key),
          fields: (sec.fields || [])
            .filter((f) => {
              if (!f || !f.fieldname) return false;
              const isCust = Boolean(f.is_custom || f.isCustom);
              if (isReset && isCust) return false;
              if (isCust) {
                const inBackend = Array.isArray(data.custom_fields) &&
                  data.custom_fields.some(cf => toSnake(cf.fieldname).toLowerCase() === toSnake(f.fieldname).toLowerCase());
                if (!inBackend) return false;
              }
              return true;
            })
            .map((f) => {
            const snakeFieldname = toSnake(f.fieldname);
            const isCustom = Boolean(f.is_custom || f.isCustom);
            const isStandardReq = (isQuotation && STANDARD_QUOTATION_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isSalesOrder && STANDARD_SALES_ORDER_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isSalesInvoice && STANDARD_SALES_INVOICE_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isPurchaseOrder && STANDARD_PURCHASE_ORDER_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isPurchaseInvoice && STANDARD_PURCHASE_INVOICE_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isCompany && STANDARD_COMPANY_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isCostCenter && STANDARD_COST_CENTER_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isUser && STANDARD_USER_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isDeliveryNote && STANDARD_DELIVERY_NOTE_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isPurchaseReceipt && STANDARD_PURCHASE_RECEIPT_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isPaymentEntry && STANDARD_PAYMENT_ENTRY_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isSalesPerson && STANDARD_SALES_PERSON_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isTerritory && STANDARD_TERRITORY_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isMaterialRequest && STANDARD_MATERIAL_REQUEST_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isSupplierGroup && STANDARD_SUPPLIER_GROUP_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isItemGroup && STANDARD_ITEM_GROUP_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isWarehouse && STANDARD_WAREHOUSE_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isStockEntry && STANDARD_STOCK_ENTRY_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isStockReconciliation && STANDARD_STOCK_RECONCILIATION_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isUOM && STANDARD_UOM_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isPriceList && STANDARD_PRICE_LIST_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isAccount && STANDARD_ACCOUNT_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isJournalEntry && STANDARD_JOURNAL_ENTRY_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isProject && STANDARD_PROJECT_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isEmployee && STANDARD_EMPLOYEE_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isAddress && STANDARD_ADDRESS_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                  (isModeOfPayment && STANDARD_MODE_OF_PAYMENT_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                   (isCampaign && STANDARD_CAMPAIGN_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                   (isLead && STANDARD_LEAD_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase())) ||
                                   (isItem && STANDARD_ITEM_REQUIRED_FIELDS.has(snakeFieldname.toLowerCase()));
            const snkLower = snakeFieldname.toLowerCase();
            const snkCompact = snkLower.replace(/_/g, "");
            const hasExplicitReqOverride =
              data?.property_overrides?.[snkLower]?.required !== undefined ||
              data?.property_overrides?.[snkCompact]?.required !== undefined;
            const hasSaved = Boolean(data?.has_saved_layout);
            const defaultOrStdReq = defaultRequiredMap.has(snkLower)
              ? Boolean(defaultRequiredMap.get(snkLower))
              : isStandardReq;
            const fieldReq = isReset
              ? defaultOrStdReq
              : (!hasSaved && !hasExplicitReqOverride)
                ? (Boolean(f.required) || defaultOrStdReq)
                : (f.required !== undefined ? Boolean(f.required) : defaultOrStdReq);
            const labelCustomized = Boolean(
              f.is_label_customized ||
              data?.property_overrides?.[snkLower]?.label !== undefined ||
              data?.property_overrides?.[snkCompact]?.label !== undefined
            );
            return {
              fieldname: snakeFieldname,
              label: labelCustomized ? f.label : (defaultLabelsMap.get(snkLower) || f.label || f.fieldname),
              is_label_customized: labelCustomized,
              fieldtype: f.fieldtype || "Data",
              options: f.options || "",
              required: fieldReq,
              hidden: Boolean(f.hidden),
              read_only: Boolean(f.read_only),
              is_default: !isCustom,
              is_custom: isCustom,
              custom_column: f.custom_column || ((!hasSaved || isReset) ? (defaultColumnsMap.get(snkLower) || null) : null),
              id: f.id
            };
          })
        };
      });

      // Deduplicate loadedSections in case previously saved layout had duplicated sections
      let dedupedSections = [];
      loadedSections.forEach((sec) => {
        // Filter out empty system_audit / system & audit sections that have no visible fields or only hidden 'id'
        const secKeyLower = String(sec.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const secLabelLower = String(sec.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (secKeyLower === 'systemaudit' || secKeyLower === 'auditinfo' || secKeyLower === 'systemandaudit' || secLabelLower === 'systemaudit' || secLabelLower === 'systemandaudit') {
          const visibleFields = (sec.fields || []).filter(f => !f.hidden && String(f.fieldname).toLowerCase() !== 'id');
          if (visibleFields.length === 0) {
            return; // Drop empty System & Audit section
          }
        }

        const existing = dedupedSections.find(ex => isMatchingSection(ex, sec.key) || isMatchingSection(ex, sec.label));
        if (existing) {
          const existingFns = new Set((existing.fields || []).map(f => f.fieldname));
          (sec.fields || []).forEach(f => {
            if (f && f.fieldname && !existingFns.has(f.fieldname)) {
              existing.fields.push(f);
              existingFns.add(f.fieldname);
            }
          });
        } else {
          dedupedSections.push(sec);
        }
      });

      // Absolute safety guard: If dedupedSections is empty, fallback to standard schema
      if (dedupedSections.length === 0) {
        const standardFallback = getStandardDocTypeFallback(targetDocType);
        if (standardFallback && standardFallback.length > 0) {
          dedupedSections = standardFallback.map((s, idx) => ({
            ...s,
            _uid: s._uid || `sec_${s.key || 'sec'}_${idx}`,
            fields: [...(s.fields || [])]
          }));
        }
      }

      setSections(dedupedSections);
      setActiveSection(0);
    } catch (err) {
      console.warn(`[CustomizeFormModal] Could not resolve metadata for ${targetDocType}:`, err);
      // Safe fallback if resolver API is unreachable
      const normDoc = (d) => String(d || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normDoc(targetDocType) === normDoc(currentDocTypeRef.current)) {
        const hasValidDiscovered = (activeDocType === doctype && Array.isArray(effectiveDefaultSections) && effectiveDefaultSections.some(s => Array.isArray(s.fields) && s.fields.length > 0));
        const standardFallback = getStandardDocTypeFallback(targetDocType);
        const fallback = isEmployee
          ? STANDARD_EMPLOYEE_FALLBACK_SECTIONS
          : (hasValidDiscovered 
            ? effectiveDefaultSections 
            : (standardFallback && standardFallback.length > 0 ? standardFallback : []));

        setSections(fallback.map((s, idx) => ({
          ...s,
          _uid: s._uid || (`sec_${s.key || 'sec'}_${idx}_${Math.random().toString(36).substr(2, 9)}`),
          fields: [...(s.fields || [])]
        })));
        setActiveSection(0);
      }
    } finally {
      const normDoc = (d) => String(d || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normDoc(targetDocType) === normDoc(currentDocTypeRef.current)) {
        setLoading(false);
      }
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

      // 1. Gather all custom fields
      const allCustomFields = [];
      sections.forEach((sec) => {
        (sec.fields || []).forEach((f, idx) => {
          if (f.is_custom || !f.is_default || String(f.fieldname || '').startsWith('custom_') || String(f.fieldname || '').startsWith('cf_')) {
            allCustomFields.push({
              doctype: activeDocType,
              section: sec.key || sec.label,
              label: f.label || f.fieldname,
              fieldname: toSnake(f.fieldname),
              fieldtype: f.fieldtype || "Data",
              options: f.options || null,
              idx: idx
            });
          }
        });
      });

      // 2. Gather layout to save (native array of section objects, preserving hierarchy)
      const layoutToSave = sections.map((sec, secIdx) => {
        return {
          key: sec.key || `sec_${secIdx}`,
          label: sec.label || "Section",
          section_order: secIdx + 1,
          order: secIdx + 1,
          columns: sec.columns || 2,
          emptyCols: sec.emptyCols,
          hidden: Boolean(sec.hidden),
          read_only: Boolean(sec.read_only),
          mandatory: Boolean(sec.mandatory),
          is_custom: isCustomSection(sec),
          parent_key: sec.parent_key || null,
          is_sub_section: Boolean(sec.is_sub_section || sec.parent_key),
          fields: (sec.fields || []).map((f, fIdx) => {
            const isCustom = !f.is_default || f.is_custom || String(f.fieldname || '').startsWith('custom_') || String(f.fieldname || '').startsWith('cf_');
            const numCols = Math.min(4, Math.max(1, parseInt(sec.columns, 10) || 2));
            let cIdx = -1;
            if (f.custom_column && String(f.custom_column).startsWith("col_")) {
              cIdx = parseInt(String(f.custom_column).replace("col_", ""), 10);
            }
            if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
              cIdx = fIdx % numCols;
            }
            const effectiveCol = `col_${cIdx}`;
            return {
              fieldname: toSnake(f.fieldname),
              label: f.label,
              is_label_customized: Boolean(f.is_label_customized),
              is_custom: isCustom,
              fieldtype: f.fieldtype || "Data",
              options: f.options || "",
              required: Boolean(f.required),
              hidden: Boolean(f.hidden),
              read_only: Boolean(f.read_only),
              custom_column: effectiveCol,
              order: fIdx + 1
            };
          })
        };
      });

      if (!Array.isArray(layoutToSave) || layoutToSave.length === 0) {
        showToast("✗ Cannot save empty layout", false);
        return;
      }

      // 3. Gather property setters to save
      const propertySettersToSave = [];
      sections.forEach((sec) => {
        (sec.fields || []).forEach((f) => {
          const snk = toSnake(f.fieldname);
          if (f.is_label_customized && f.label) propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "label", value: String(f.label) });
          if (f.hidden !== undefined) propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "hidden", value: f.hidden ? "1" : "0" });
          if (f.required !== undefined) propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "required", value: f.required ? "1" : "0" });
          if (f.read_only !== undefined) propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "read_only", value: f.read_only ? "1" : "0" });
          if (f.default_value !== undefined && f.default_value !== null && f.default_value !== "") propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "default_value", value: String(f.default_value) });
          if (f.placeholder !== undefined && f.placeholder !== null && f.placeholder !== "") propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "placeholder", value: String(f.placeholder) });
          if (f.options !== undefined && f.options !== null && f.options !== "") propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "options", value: String(f.options) });
          if (f.custom_column !== undefined && f.custom_column !== null) propertySettersToSave.push({ doctype: activeDocType, fieldname: snk, property: "custom_column", value: String(f.custom_column) });
        });
      });

      // 4. Central Save via POST /api/customisation/save
      const centralPayload = {
        doctype: activeDocType,
        sections: layoutToSave,
        property_setters: propertySettersToSave,
        custom_fields: allCustomFields
      };

      const saveRes = await fetch(`${API_BASE_URL}/customisation/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(centralPayload)
      });

      if (!saveRes.ok) {
        const errData = await saveRes.json().catch(() => ({}));
        const errorMsg = errData.detail || `Failed to save customization (${saveRes.status})`;
        showToast(`✗ ${errorMsg}`, false);
        return;
      }

      showToast(`✓ ${activeDocType} customization saved successfully`);
      try {
        window.dispatchEvent(new CustomEvent("crm:layout_updated", { detail: { doctype: activeDocType, sections: layoutToSave } }));
      } catch (err) {}
      onSave?.();
      onSaveSuccess?.();
      onLayoutSaved?.();
      onSaveCustomization?.();
    } catch (e) {
      console.error("Save failed", e);
      showToast(`✗ Save failed: ${e.message || 'Network error'}`, false);
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefaults = async () => {
    const targetDoc = activeDocType || doctype;
    if (!window.confirm(`Are you sure you want to restore the default layout and standard fields for ${targetDoc}? This will restore standard defaults and remove custom fields.`)) return;

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const variants = [
        `${targetDoc}_form_layout`,
        `${targetDoc.toLowerCase()}_form_layout`,
        `${targetDoc.toLowerCase().replace(/\s+/g, '_')}_form_layout`
      ];

      // 0. Reset via centralized backend endpoint to clear FormLayout, property setters, and tenant cache
      try {
        await fetch(`${API_BASE_URL}/customisation/reset/${encodeURIComponent(targetDoc)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (e) {
        console.warn("Could not call /api/customisation/reset:", e);
      }

      // 1. Delete from dedicated /form-layouts API
      try {
        await fetch(`${API_BASE_URL}/form-layouts/${encodeURIComponent(targetDoc)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (e) {
        console.warn("Could not delete from /form-layouts:", e);
      }

      // 2. Clear property setters for this doctype
      try {
        const psRes = await fetch(`${API_BASE_URL}/property-setters/${encodeURIComponent(targetDoc)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (psRes.ok) {
          const setters = await psRes.json();
          if (Array.isArray(setters)) {
            await Promise.all(
              setters.map(ps =>
                fetch(`${API_BASE_URL}/property-setters/${ps.id}`, {
                  method: "DELETE",
                  headers: { Authorization: `Bearer ${token}` }
                }).catch(() => {})
              )
            );
          }
        }
      } catch (e) {
        console.warn("Could not clear property setters:", e);
      }

      // 3. Clear all custom fields for this doctype (including Instagram, etc.)
      try {
        const cfRes = await fetch(`${API_BASE_URL}/custom-fields/${encodeURIComponent(targetDoc)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (cfRes.ok) {
          const cfData = await cfRes.json();
          const customFieldList = Array.isArray(cfData) ? cfData : (cfData?.data || []);
          await Promise.all(
            customFieldList.map(cf => {
              if (cf && cf.id) {
                return fetch(`${API_BASE_URL}/custom-fields/${cf.id}`, {
                  method: "DELETE",
                  headers: { Authorization: `Bearer ${token}` }
                }).catch(() => {});
              }
              return Promise.resolve();
            })
          );
        }
      } catch (e) {
        console.warn("Could not clear custom fields:", e);
      }

      // 4. Delete legacy form layout custom field records
      for (const variant of variants) {
        try {
          const checkRes = await fetch(`${API_BASE_URL}/custom-fields/${encodeURIComponent(variant)}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (checkRes.ok) {
            const data = await checkRes.json();
            const records = Array.isArray(data) ? data : (data?.data || []);
            for (const r of records) {
              if (r && r.id) {
                await fetch(`${API_BASE_URL}/custom-fields/${r.id}`, {
                  method: "DELETE",
                  headers: { Authorization: `Bearer ${token}` }
                }).catch(() => {});
              }
            }
          }
        } catch (e) {
          console.warn("Could not delete variant", variant, e);
        }
      }

      showToast("✓ Default layout and fields restored");
      justRestoredRef.current = true;
      try {
        window.dispatchEvent(new CustomEvent("crm:layout_updated", { detail: { doctype: targetDoc, restored: true } }));
      } catch (err) {}
      await loadSections(true);
      onSave?.();
      onSaveSuccess?.();
      onLayoutSaved?.();
      onSaveCustomization?.();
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
    const baseFieldname = newField.label
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "")
      .replace(/^_+|_+$/g, "") || "custom_field";

    // Collect all existing fieldnames across all sections to ensure absolute uniqueness
    const existingFieldnames = new Set();
    sections.forEach(s => {
      (s.fields || []).forEach(f => {
        if (f.fieldname) existingFieldnames.add(f.fieldname.toLowerCase());
      });
    });

    let fieldname = baseFieldname;
    let counter = 1;
    while (existingFieldnames.has(fieldname.toLowerCase())) {
      fieldname = `${baseFieldname}_${counter}`;
      counter++;
    }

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
      const targetField = {
        ...fields[fieldIdx],
        [prop]: value,
        ...(prop === "label" ? { is_label_customized: true } : {})
      };

      // If updating label on a custom field, also synchronize its fieldname if unique
      if (prop === "label" && targetField.is_custom) {
        const cleanName = String(value || "")
          .toLowerCase()
          .replace(/\s+/g, "_")
          .replace(/[^a-z0-9_]/g, "")
          .replace(/^_+|_+$/g, "");
        if (cleanName) {
          const otherNames = new Set();
          prev.forEach((s, sIdx) => {
            (s.fields || []).forEach((f, fIdx) => {
              if (sIdx !== secIdx || fIdx !== fieldIdx) {
                if (f.fieldname) otherNames.add(f.fieldname.toLowerCase());
              }
            });
          });
          let candidate = cleanName;
          let counter = 1;
          while (otherNames.has(candidate.toLowerCase())) {
            candidate = `${cleanName}_${counter}`;
            counter++;
          }
          targetField.fieldname = candidate;
        }
      }

      fields[fieldIdx] = targetField;
      sec.fields = fields;
      next[secIdx] = sec;
      return next;
    });
  };

  // ── Section Actions & Reordering ──────────────────────────────────────────
  const handleRenameSection = (secIdx, newLabel) => {
    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        return { ...s, label: newLabel };
      })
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
    const baseKey = newSectionLabel.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '') || `section_${Date.now()}`;
    const cleanKey = baseKey.startsWith('custom_') ? baseKey : `custom_${baseKey}`;
    const newSec = {
      _uid: `sec_${cleanKey}_${Date.now()}`,
      key: cleanKey,
      label: newSectionLabel.trim(),
      fields: [],
      columns: 2,
      emptyCols: 0,
      hidden: false,
      read_only: false,
      mandatory: false,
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
      _uid: `sec_custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      key: `custom_section_${Date.now()}`,
      label: "New Section",
      fields: [],
      columns: 2,
      emptyCols: 0,
      hidden: false,
      read_only: false,
      mandatory: false,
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
    const sec = sections[secIdx];
    const currentCols = sec.columns || 2;
    if (currentCols >= 4) {
      showToast("Maximum 4 columns allowed per section", false);
      return;
    }
    const nextCols = currentCols + 1;
    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        // Lock in each existing field's current column so adding a new column leaves the new column empty!
        const updatedFields = (s.fields || []).map((f, idx) => {
          if (!f.custom_column) {
            return { ...f, custom_column: `col_${idx % currentCols}` };
          }
          return f;
        });
        return { ...s, columns: nextCols, emptyCols: 0, fields: updatedFields };
      })
    );
    showToast(`✓ Added Column ${nextCols} to "${sec.label || 'Section'}" (total ${nextCols} columns)`);
  };

  const handleRemoveColumn = (secIdx) => {
    const sec = sections[secIdx];
    const currentCols = sec.columns || 2;
    if (currentCols <= 1) {
      showToast("Minimum 1 column required per section", false);
      return;
    }
    const colToRemoveKey = `col_${currentCols - 1}`;
    const fieldsInLastCol = (sec.fields || []).filter(
      (f, idx) => f.custom_column === colToRemoveKey || (!f.custom_column && (idx % currentCols) === (currentCols - 1))
    );
    if (fieldsInLastCol.length > 0) {
      if (!window.confirm(`Column ${currentCols} contains ${fieldsInLastCol.length} field(s). Move them to Column 1 and remove Column ${currentCols}?`)) {
        return;
      }
    }

    const nextCols = currentCols - 1;
    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        const updatedFields = (s.fields || []).map((f, idx) => {
          if (f.custom_column === colToRemoveKey || (!f.custom_column && (idx % currentCols) === (currentCols - 1))) {
            return { ...f, custom_column: 'col_0' };
          }
          return f;
        });
        return { ...s, columns: nextCols, emptyCols: 0, fields: updatedFields };
      })
    );
    showToast(`✓ Removed column (now ${nextCols} column${nextCols > 1 ? 's' : ''})`);
  };

  const updateActiveSectionProp = (prop, value) => {
    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== activeSection) return s;
        if (prop === "columns") {
          const currentCols = s.columns || 2;
          const nextCols = parseInt(value, 10) || 2;
          // If increasing columns (e.g. 2 -> 3 or 3 -> 4), lock in each existing field's current column
          // so newly added columns remain empty for new fields to add!
          if (nextCols > currentCols) {
            const updatedFields = (s.fields || []).map((f, idx) => {
              if (!f.custom_column) {
                return { ...f, custom_column: `col_${idx % currentCols}` };
              }
              return f;
            });
            return { ...s, columns: nextCols, emptyCols: 0, fields: updatedFields };
          }
        }
        return { ...s, [prop]: value };
      })
    );
  };

  const updateSectionProp = (secIdx, prop, value) => {
    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        if (prop === "columns") {
          const currentCols = s.columns || 2;
          const nextCols = parseInt(value, 10) || 2;
          if (nextCols > currentCols) {
            const updatedFields = (s.fields || []).map((f, idx) => {
              if (!f.custom_column) {
                return { ...f, custom_column: `col_${idx % currentCols}` };
              }
              return f;
            });
            return { ...s, columns: nextCols, emptyCols: 0, fields: updatedFields };
          }
        }
        return { ...s, [prop]: value };
      })
    );
  };

  const handleDeleteSection = (secIdx) => {
    const sec = sections[secIdx];
    if (!sec) return;
    if (!isCustomSection(sec)) {
      showToast("Default sections cannot be removed", false);
      return;
    }
    if (!window.confirm(`Delete section "${sec.label}" and all its custom fields?`)) return;

    if (selectedField?.secIdx === secIdx) {
      setSelectedField(null);
    } else if (selectedField?.secIdx > secIdx) {
      setSelectedField((prev) => (prev ? { ...prev, secIdx: prev.secIdx - 1 } : null));
    }

    setSections((prev) => prev.filter((_, i) => i !== secIdx));
    setActiveSection((prev) => {
      if (prev === secIdx) return Math.max(0, secIdx - 1);
      if (prev > secIdx) return prev - 1;
      return Math.min(prev, Math.max(0, sections.length - 2));
    });
    setSelectedField(null);
    setShowSectionMenu(null);
    showToast(`✓ Section "${sec.label}" deleted`);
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

  const handleDrop = (e, targetSecIdx, targetFieldIdx, targetColKey = null) => {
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

    moveDraggedField(fromSec, fromField, targetSecIdx, targetFieldIdx, targetColKey);
  };

  const moveDraggedField = (fromSec, fromField, targetSecIdx, targetFieldIdx, targetColKey = null) => {
    setSections((prev) => {
      const next = prev.map((s) => ({ ...s, fields: [...s.fields] }));
      const pinColumns = (section) => {
        const cols = Math.min(4, Math.max(1, parseInt(section?.columns, 10) || 2));
        section.fields = (section.fields || []).map((item, idx) =>
          item?.custom_column ? item : { ...item, custom_column: `col_${idx % cols}` }
        );
      };
      pinColumns(next[fromSec]);
      if (targetSecIdx !== fromSec) {
        pinColumns(next[targetSecIdx]);
      }

      const field = next[fromSec].fields[fromField];
      if (!field) return prev;

      const targetFieldCol = targetFieldIdx !== undefined
        ? next[targetSecIdx].fields[targetFieldIdx]?.custom_column
        : undefined;
      next[fromSec].fields.splice(fromField, 1);

      const resolvedColKey = targetColKey || targetFieldCol;
      const fieldToInsert = resolvedColKey ? { ...field, custom_column: resolvedColKey } : field;

      if (targetFieldIdx !== undefined) {
        let insertIdx = targetFieldIdx;
        if (fromSec === targetSecIdx && fromField < insertIdx) {
          insertIdx = Math.max(0, insertIdx - 1);
        }
        next[targetSecIdx].fields.splice(insertIdx, 0, fieldToInsert);
      } else {
        next[targetSecIdx].fields.push(fieldToInsert);
      }

      return next;
    });

    setDragState({ type: null, dragging: null, over: null });
  };

  const handleDropToEndOfSection = (e, targetSecIdx, targetColKey = null) => {
    e.preventDefault();
    if (!dragState.dragging || dragState.type !== "field") return;
    const { secIdx: fromSec, fieldIdx: fromField } = dragState.dragging;
    moveDraggedField(fromSec, fromField, targetSecIdx, undefined, targetColKey);
  };

  const handleDragEnd = () => setDragState({ type: null, dragging: null, over: null });

  if (!isOpen) return null;

  const currentSection = sections[activeSection];
  const activeSelectedField = selectedField && sections[selectedField.secIdx]?.fields[selectedField.fieldIdx]
    ? { ...sections[selectedField.secIdx].fields[selectedField.fieldIdx], secIdx: selectedField.secIdx, fieldIdx: selectedField.fieldIdx }
    : null;

  const modalContent = (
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
                  {activeDocType !== doctype && (
                    <span className="cfm-module-pill" style={{ background: "rgba(0, 168, 120, 0.2)", color: "var(--cfm-primary)", borderColor: "var(--cfm-primary)" }}>
                      {activeDocType}
                    </span>
                  )}
                </div>
                {childDocTypeOptions.length > 1 ? (
                  <div style={{ display: "flex", gap: "6px", marginTop: "4px", flexWrap: "wrap" }}>
                    {childDocTypeOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setActiveDocType(opt.value);
                          setActiveSection(0);
                          setSelectedField(null);
                        }}
                        style={{
                          fontSize: "11px",
                          fontWeight: activeDocType === opt.value ? "700" : "500",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          border: activeDocType === opt.value ? "1px solid var(--cfm-primary)" : "1px solid var(--cfm-border)",
                          background: activeDocType === opt.value ? "var(--cfm-primary-tint)" : "transparent",
                          color: activeDocType === opt.value ? "var(--cfm-primary)" : "var(--cfm-text-secondary)",
                          cursor: "pointer",
                          transition: "all 0.15s ease"
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="cfm-header-subtitle">
                    {doctype === "Opportunity"
                      ? "Build and organize the fields to collect opportunity information."
                      : `Build and organize the fields to collect ${doctype.toLowerCase()} information.`}
                  </span>
                )}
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
                {childDocTypeOptions.length > 1 && (
                  <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--cfm-border-subtle)", background: "rgba(0,0,0,0.1)" }}>
                    <div style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--cfm-text-muted)", marginBottom: "6px" }}>
                      Editing Scope
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      {childDocTypeOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setActiveDocType(opt.value);
                            setActiveSection(0);
                            setSelectedField(null);
                          }}
                          style={{
                            textAlign: "left",
                            padding: "6px 10px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: activeDocType === opt.value ? "700" : "500",
                            border: activeDocType === opt.value ? "1px solid var(--cfm-primary)" : "1px solid transparent",
                            background: activeDocType === opt.value ? "var(--cfm-primary-tint)" : "transparent",
                            color: activeDocType === opt.value ? "var(--cfm-primary)" : "var(--cfm-text-secondary)",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between"
                          }}
                        >
                          <span>{opt.label}</span>
                          {activeDocType === opt.value && <Check size={13} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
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
                  <span className="cfm-sidebar-desc">
                    {activeDocType === doctype ? "Manage and reorder sections" : `${activeDocType} sections & fields`}
                  </span>
                </div>

                <div className="cfm-sections-nav-list">
                  {sections.map((sec, i) => {
                    const isMenuOpen = showSectionMenu?.index === i && showSectionMenu?.source === "sidebar";
                    const isSecDragging = dragState.type === "section" && dragState.dragging?.secIdx === i;
                    const isSecOver = dragState.type === "section" && dragState.over?.secIdx === i;
                    const isSubSection = Boolean(sec.is_sub_section || sec.parent_key);

                    return (
                      <div
                        key={sec._uid || sec.key || i}
                        className={`cfm-section-nav-card ${i === activeSection ? "active" : ""} ${isSecDragging ? "is-dragging" : ""} ${isSecOver ? "is-drag-over" : ""} ${isSubSection ? "cfm-sub-section-nav" : ""}`}
                        style={{ ...(isSubSection ? { marginLeft: "14px", borderLeft: "2px solid var(--cfm-primary, #6366f1)" } : {}) }}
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
                        <span className="cfm-section-number-pill">
                          {String(i + 1).padStart(2, '0')}
                        </span>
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
                              disabled={!isCustomSection(sec)}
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
                              disabled={!isCustomSection(sec)}
                              style={{ color: isCustomSection(sec) ? "#ef4444" : "var(--cfm-text-muted)", cursor: isCustomSection(sec) ? "pointer" : "not-allowed" }}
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
              {loading ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "350px", color: "var(--cfm-text-muted)", gap: "10px" }}>
                  <Loader2 size={24} style={{ animation: "cfm-spin 1s linear infinite" }} />
                  <span style={{ fontSize: "13px" }}>Loading {activeDocType} fields…</span>
                </div>
              ) : sections.length === 0 ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "350px", color: "var(--cfm-text-muted)", gap: "10px" }}>
                  <FileText size={28} />
                  <span style={{ fontSize: "13px" }}>No fields available for {activeDocType}.</span>
                </div>
              ) : (
                sections.map((sec, secIdx) => {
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
                const isSubSection = Boolean(sec.is_sub_section || sec.parent_key);

                return (
                  <div
                    key={sec._uid || sec.key || secIdx}
                    id={`section-${secIdx}`}
                    className={`cfm-section-wrapper ${isSecActive ? "active-section-box" : ""} ${isSecDragging ? "is-dragging" : ""} ${isSecOver ? "is-drag-over" : ""} ${isSubSection ? "cfm-sub-section-wrapper" : ""}`}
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
                    style={{
                      opacity: sec.hidden ? 0.5 : 1,
                      ...(isSubSection ? {
                        marginLeft: "18px",
                        borderLeft: "3px solid var(--cfm-primary, #6366f1)",
                        background: "var(--cfm-bg-subtle, rgba(99, 102, 241, 0.02))"
                      } : {})
                    }}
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
                        <span className="cfm-canvas-section-num" title={`Section ${secIdx + 1}`}>
                          {String(secIdx + 1).padStart(2, '0')}
                        </span>
                        <input
                          className="cfm-section-title-input"
                          value={sec.label}
                          size={Math.max(12, (sec.label || '').length + 2)}
                          onChange={(e) => handleRenameSection(secIdx, e.target.value)}
                          disabled={!isCustomSection(sec)}
                          title={isCustomSection(sec) ? "Click to rename section" : "Default section"}
                        />
                        {isSubSection && (
                          <span style={{ fontSize: "10px", color: "var(--cfm-primary, #6366f1)", background: "rgba(99, 102, 241, 0.12)", padding: "1px 6px", borderRadius: "4px", fontWeight: "600" }}>
                            Subsection of {sec.parent_key || 'Totals & Margins'}
                          </span>
                        )}
                        {isCustomSection(sec) && (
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
                              disabled={!isCustomSection(sec)}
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

                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              disabled={secIdx === 0}
                              onClick={() => { setShowSectionMenu(null); handleMoveSection(secIdx, -1); }}
                            >
                              <ArrowUp size={13} /> Move Up
                            </button>
                            <button
                              type="button"
                              className="cfm-menu-action-item"
                              disabled={secIdx === sections.length - 1}
                              onClick={() => { setShowSectionMenu(null); handleMoveSection(secIdx, 1); }}
                            >
                              <ArrowDown size={13} /> Move Down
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

                    {/* Multi-Column Side-by-Side Builder Layout */}
                    {(() => {
                      const numCols = sec.columns || 2;
                      const columnBuckets = Array.from({ length: numCols }, () => []);

                      (sec.fields || []).forEach((field, flatIdx) => {
                        let cIdx = -1;
                        if (field.custom_column && field.custom_column.startsWith("col_")) {
                          cIdx = parseInt(field.custom_column.replace("col_", ""), 10);
                        }
                        if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
                          // Standard/unassigned field: keep preserved in original 2-column distribution
                          cIdx = flatIdx % numCols;
                        }
                        columnBuckets[cIdx].push({ field, flatIdx });
                      });

                      return (
                        <div
                          className="cfm-builder-grid"
                          style={{
                            gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`
                          }}
                        >
                          {columnBuckets.map((colFields, colIdx) => {
                            const colKey = `col_${colIdx}`;
                            const isColDragOver = dragState.type === "field" && dragState.over?.secIdx === secIdx && dragState.over?.colIdx === colIdx;

                            return (
                              <div
                                key={colKey}
                                className={`cfm-column-track ${isColDragOver ? "is-col-drag-over" : ""}`}
                                onDragOver={(e) => {
                                  if (dragState.type === "field") {
                                    e.preventDefault();
                                    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                                    setDragState((prev) => ({ ...prev, over: { secIdx, colIdx } }));
                                  }
                                }}
                                onDrop={(e) => {
                                  if (dragState.type === "field") {
                                    e.preventDefault();
                                    handleDropToEndOfSection(e, secIdx, colKey);
                                  }
                                }}
                              >
                                <div className="cfm-column-header-pill">
                                  <span>Column {colIdx + 1}</span>
                                  <span style={{ fontSize: "10px", color: "#94a3b8" }}>{colFields.length} field{colFields.length !== 1 ? 's' : ''}</span>
                                </div>

                                {colFields.length === 0 ? (
                                  <div className="cfm-empty-column-box">
                                    <Columns size={16} color="var(--cfm-primary)" style={{ opacity: 0.7 }} />
                                    <div className="cfm-empty-column-title">Empty Column {colIdx + 1}</div>
                                    <div className="cfm-empty-column-desc">Ready for new fields</div>
                                  </div>
                                ) : (
                                  colFields.map(({ field, flatIdx: fi }) => {
                                    const isDragging = dragState.type === "field" && dragState.dragging?.secIdx === secIdx && dragState.dragging?.fieldIdx === fi;
                                    const isDragOver = dragState.type === "field" && dragState.over?.secIdx === secIdx && dragState.over?.fieldIdx === fi;
                                    const isSelected = selectedField?.secIdx === secIdx && selectedField?.fieldIdx === fi;
                                    const isMenuOpen = showFieldMenu?.secIdx === secIdx && showFieldMenu?.fieldIdx === fi;
                                    const isCheck = field.fieldtype === "Check";
                                    const isTextarea = ["Text", "Small Text", "Long Text"].includes(field.fieldtype);

                                    return (
                                      <div
                                        key={field.fieldname}
                                        className={`cfm-field-builder-card ${isDragging ? "is-dragging" : ""} ${isDragOver ? "is-drag-over" : ""} ${isSelected ? "is-selected" : ""} ${isMenuOpen ? "is-menu-open" : ""}`}
                                        draggable={true}
                                        onDragStart={(e) => handleDragStart(secIdx, fi, e)}
                                        onDragOver={(e) => handleDragOver(e, secIdx, fi)}
                                        onDrop={(e) => {
                                          e.stopPropagation();
                                          handleDrop(e, secIdx, fi, colKey);
                                        }}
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

                                        {/* True-to-life input element preview */}
                                        {isCheck ? (
                                          <div className="cfm-card-preview-input is-checkbox">
                                            <input type="checkbox" readOnly style={{ width: 14, height: 14, accentColor: "#0284c7", pointerEvents: "none" }} />
                                            <span style={{ fontSize: "12px", color: "#475569" }}>{field.label}</span>
                                          </div>
                                        ) : isTextarea ? (
                                          <div className="cfm-card-preview-input is-textarea">
                                            <span className="cfm-card-preview-text" style={{ fontSize: "12px" }}>Enter {field.label.toLowerCase()}...</span>
                                          </div>
                                        ) : (
                                          <div className="cfm-card-preview-input">
                                            <span className="cfm-card-preview-text">
                                              {["Select", "Link"].includes(field.fieldtype) ? `Select ${field.label}...` : `Enter ${field.label.toLowerCase()}...`}
                                            </span>
                                            {["Select", "Link"].includes(field.fieldtype) ? (
                                              <ChevronDown size={14} color="#94a3b8" style={{ flexShrink: 0, marginLeft: 4 }} />
                                            ) : field.fieldtype === "Date" ? (
                                              <Calendar size={14} color="#94a3b8" style={{ flexShrink: 0, marginLeft: 4 }} />
                                            ) : null}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })
                                )}

                                {/* Per-Column Add Field Dropzone */}
                                {(!showAddField || showAddField.secIdx !== secIdx || showAddField.targetCustomCol !== colKey) && (
                                  <button
                                    type="button"
                                    className="cfm-add-field-dropzone"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveSection(secIdx);
                                      setShowAddField({ secIdx, targetCustomCol: colKey });
                                    }}
                                  >
                                    <Plus size={15} />
                                    <span>Add Field to Col {colIdx + 1}</span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {/* Inline Add Field Form */}
                    {showAddField?.secIdx === secIdx && (
                      <div className="cfm-inline-add-form" onClick={(e) => e.stopPropagation()}>
                        <div className="cfm-inline-add-title">
                          <Plus size={15} color="var(--cfm-primary)" /> Add New Custom Field {showAddField.targetCustomCol ? `to Column ${parseInt(showAddField.targetCustomCol.replace('col_', ''), 10) + 1}` : ''}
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
              }))}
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

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Placeholder</label>
                      <input
                        className="cfm-text-input"
                        value={activeSelectedField.placeholder || ""}
                        placeholder="e.g. Enter value..."
                        onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "placeholder", e.target.value)}
                      />
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Default Value</label>
                      <input
                        className="cfm-text-input"
                        value={activeSelectedField.default_value || ""}
                        placeholder="e.g. Standard"
                        onChange={(e) => updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "default_value", e.target.value)}
                      />
                    </div>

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
                        disabled={!isCustomSection(currentSection)}
                        title={isCustomSection(currentSection) ? "Section Label" : "Default section names cannot be changed"}
                      />
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Columns</label>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <select
                          className="cfm-text-input"
                          style={{ cursor: "pointer" }}
                          value={currentSection.columns || 2}
                          onChange={(e) => updateActiveSectionProp("columns", parseInt(e.target.value, 10))}
                        >
                          <option value={1}>1 Column (Full Width)</option>
                          <option value={2}>2 Columns (Default)</option>
                          <option value={3}>3 Columns (Compact)</option>
                          <option value={4}>4 Columns (Wide)</option>
                        </select>
                      </div>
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

                      {isCustomSection(currentSection) && (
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
                onClick={() => loadSections(false)}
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

  if (typeof document !== "undefined") {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
}
