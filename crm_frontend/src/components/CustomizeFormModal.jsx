import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  isMatchingSection,
  toSnake,
  matchesFieldname
} from "../utils/metaEngine";
import { API_BASE_URL } from "../config";
import { discoverFormLayoutFromDOM, discoverFormTabsFromDOM, discoverAllTabsLayoutFromDOM } from "../utils/globalLayoutDiscovery";
import { sanitizeLeadSavedLayout } from "../utils/mergeLayout";
import {
  invalidateDocTypeCustomizationCache,
  primeDocTypeCustomizationCache
} from "../hooks/useDocTypeCustomization";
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
  X,
  ChevronDown,
  Check,
  GripVertical,
  Sliders,
  Columns,
  Info,
  MapPin,
  User,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Lightbulb,
  Maximize2,
  Minimize2,
  Loader2
} from "lucide-react";

// ─── Supported Field Types & Generic Helpers ─────────────────────────────────

const FIELD_TYPES = [
  "Data",
  "Select",
  "Date",
  "Datetime",
  "Check",
  "Int",
  "Float",
  "Currency",
  "Text",
  "Email",
  "Phone",
  "Link",
  "Table"
];

const normKey = (val) => String(val || "").toLowerCase().replace(/[^a-z0-9]/g, "");

const formatReadableName = (raw = "") => {
  const s = String(raw || "").trim();
  if (!s) return "";
  return s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const makeUid = (prefix = "sec") =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

let globalAlertTimer = null;
function showGlobalSaveAlert(message = "Changes saved successfully!") {
  if (typeof document === "undefined") return;
  try {
    const existing = document.getElementById("cfm-global-save-alert");
    if (existing) existing.remove();
    if (globalAlertTimer) {
      clearTimeout(globalAlertTimer);
      globalAlertTimer = null;
    }

    const isLight = document.documentElement?.getAttribute("data-theme") === "light";
    const el = document.createElement("div");
    el.id = "cfm-global-save-alert";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.style.cssText = [
      "position:fixed",
      "bottom:28px",
      "right:28px",
      "z-index:2100000",
      `background:${isLight ? "#ffffff" : "#151f2b"}`,
      `color:${isLight ? "#0f172a" : "#f1f5f9"}`,
      `border:1px solid ${isLight ? "#bfdbfe" : "rgba(37, 99, 235, 0.45)"}`,
      "border-left:4px solid #2563eb",
      "padding:12px 18px",
      "border-radius:10px",
      "font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif",
      "font-size:13.5px",
      "font-weight:600",
      "box-shadow:0 12px 30px rgba(0,0,0,0.18)",
      "display:flex",
      "align-items:center",
      "gap:10px"
    ].join(";");

    const icon = document.createElement("span");
    icon.textContent = "✓";
    icon.style.cssText = [
      "display:inline-flex",
      "align-items:center",
      "justify-content:center",
      "width:20px",
      "height:20px",
      "border-radius:999px",
      "background:#2563eb",
      "color:#ffffff",
      "font-size:12px",
      "font-weight:700",
      "flex-shrink:0"
    ].join(";");

    const text = document.createElement("span");
    text.textContent = message;

    el.appendChild(icon);
    el.appendChild(text);
    document.body.appendChild(el);

    globalAlertTimer = setTimeout(() => {
      const node = document.getElementById("cfm-global-save-alert");
      if (node) node.remove();
      globalAlertTimer = null;
    }, 3200);
  } catch {
    /* ignore DOM alert errors */
  }
}

const getSectionIcon = (key, label) => {
  const k = (key || label || "").toLowerCase();
  if (k.includes("detail") || k.includes("main") || k.includes("info") || k.includes("general") || k.includes("overview")) {
    return <FileText size={15} />;
  }
  if (k.includes("address") || k.includes("location") || k.includes("billing") || k.includes("shipping")) {
    return <MapPin size={15} />;
  }
  if (k.includes("contact") || k.includes("user") || k.includes("person") || k.includes("owner")) {
    return <User size={15} />;
  }
  if (k.includes("item") || k.includes("product") || k.includes("org") || k.includes("company") || k.includes("tax") || k.includes("total")) {
    return <Layers size={15} />;
  }
  return <Layout size={15} />;
};

const getFieldTypeIcon = (type) => {
  switch (type) {
    case "Select": return <List size={11} />;
    case "Date":
    case "Datetime": return <Calendar size={11} />;
    case "Check": return <CheckSquare size={11} />;
    case "Int":
    case "Float":
    case "Currency":
    case "Percent": return <Hash size={11} />;
    case "Text":
    case "Text Editor": return <Type size={11} />;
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
    --cfm-primary: #2563eb;
    --cfm-primary-hover: #3b82f6;
    --cfm-primary-glow: rgba(37, 99, 235, 0.25);
    --cfm-primary-tint: rgba(37, 99, 235, 0.12);
    --cfm-primary-tint-strong: rgba(37, 99, 235, 0.18);
    --cfm-primary-border: rgba(37, 99, 235, 0.35);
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
    --cfm-drag-hover-bg: rgba(37, 99, 235, 0.1);
    --cfm-info-callout-bg: rgba(37, 99, 235, 0.12);
    --cfm-info-callout-border: rgba(37, 99, 235, 0.25);
    --cfm-info-callout-text: #60a5fa;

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

  /* Collapsed State: Right-anchored Full-Height Sheet (~83vw) */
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

  /* Expanded State: 100vw x 100vh Fullscreen */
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
    --cfm-primary: #2563eb;
    --cfm-primary-hover: #1d4ed8;
    --cfm-primary-glow: rgba(37, 99, 235, 0.2);
    --cfm-primary-tint: #eff6ff;
    --cfm-primary-tint-strong: #dbeafe;
    --cfm-primary-border: #bfdbfe;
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
    --cfm-drag-hover-bg: rgba(37, 99, 235, 0.04);
    --cfm-info-callout-bg: #eff6ff;
    --cfm-info-callout-border: #bfdbfe;
    --cfm-info-callout-text: #1e40af;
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
    border: 1px solid var(--cfm-primary-border);
    padding: 2px 9px;
    border-radius: 6px;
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
    box-shadow: 0 1px 3px var(--cfm-primary-glow);
  }
  .cfm-btn-primary:hover:not(:disabled) {
    background: var(--cfm-primary-hover);
  }
  html[data-theme="light"] .cfm-btn-primary,
  [data-theme="light"] .cfm-btn-primary {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
    border: 1px solid rgba(255, 255, 255, 0.35);
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.35);
  }
  html[data-theme="light"] .cfm-btn-primary:hover:not(:disabled),
  [data-theme="light"] .cfm-btn-primary:hover:not(:disabled) {
    background-image: linear-gradient(135deg, #2563eb 0%, #1d4ed8 55%, #1e40af 100%);
  }
  .cfm-btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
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
    flex: 1 1 0%;
    min-height: 0;
    height: auto !important;
    max-height: none !important;
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr) 320px;
    width: 100%;
    overflow: hidden;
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
    height: 100%;
    min-height: 0;
    background: var(--cfm-surface);
    border-right: 1px solid var(--cfm-border);
    overflow: hidden;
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
    flex: 1 1 0%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 0 10px 8px;
    overflow-y: auto;
    overflow-x: hidden;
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
    border-color: var(--cfm-primary-border);
    border-left: 3px solid var(--cfm-primary);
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
    background: var(--cfm-primary-tint-strong);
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
    border-color: var(--cfm-primary-border);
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
    border: 1px solid var(--cfm-primary-border);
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
    flex-shrink: 0;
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
    min-height: 0;
    height: 100%;
    width: 100%;
    position: relative;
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
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .cfm-section-wrapper.active-section-box {
    border-color: var(--cfm-primary);
    box-shadow: 0 0 0 1px var(--cfm-primary-tint), var(--cfm-card-shadow);
  }
  .cfm-section-wrapper.is-dragging {
    opacity: 0.45;
  }
  .cfm-section-wrapper.is-drag-over {
    border-color: var(--cfm-primary);
    background: var(--cfm-drag-hover-bg);
  }
  .cfm-section-nav-card.is-dragging {
    opacity: 0.45;
  }
  .cfm-section-nav-card.is-drag-over {
    border-color: var(--cfm-primary);
    background: var(--cfm-drag-hover-bg);
  }
  .cfm-section-nav-card.cfm-tab-drag-target {
    border-color: var(--cfm-primary) !important;
    background: var(--cfm-drag-hover-bg) !important;
    box-shadow: 0 0 0 2px var(--cfm-primary-glow) !important;
    transform: scale(1.02);
    transition: all 0.15s ease;
  }
  .cfm-tab-nav-card.is-drag-over-tab {
    border-color: var(--cfm-primary) !important;
    background: var(--cfm-drag-hover-bg) !important;
    box-shadow: 0 0 0 2px var(--cfm-primary-glow) !important;
    transform: scale(1.02);
    transition: all 0.15s ease;
  }
  .cfm-tab-nav-card.is-dragging {
    opacity: 0.45;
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
  .cfm-builder-grid-scroll {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow: visible;
    box-sizing: border-box;
    padding-bottom: 4px;
  }

  .cfm-builder-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 16px;
    row-gap: 14px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
    align-items: start;
  }

  .cfm-builder-grid.cfm-grid-cols-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 16px;
    row-gap: 14px;
  }

  .cfm-inline-add-form.cfm-inline-add-form--in-col {
    margin-top: 4px;
    padding: 12px;
    width: 100%;
    min-width: 0;
  }

  .cfm-inline-add-form.cfm-inline-add-form--in-col .cfm-form-grid-2 {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .cfm-inline-add-form .cfm-prop-field,
  .cfm-inline-add-form .cfm-text-input,
  .cfm-inline-add-form .cfm-select-input,
  .cfm-inline-add-form .cfm-textarea-input {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
  }

  /* Distinct Column Track for keeping existing columns undisturbed when adding new columns */
  .cfm-column-track {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    background: var(--cfm-input-bg);
    border: 1px dashed var(--cfm-border);
    border-radius: 8px;
    padding: 10px;
    transition: all 0.15s ease;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-column-track {
    padding: 6px;
    gap: 8px;
    overflow-wrap: anywhere;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-column-header-pill {
    font-size: 10px;
    letter-spacing: 0.2px;
    padding: 2px 2px 5px 2px;
    word-break: break-word;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-field-builder-card {
    padding: 6px;
    width: 100%;
    max-width: 100%;
    overflow-wrap: anywhere;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-card-top-row {
    flex-wrap: wrap;
    gap: 4px;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-card-type-pill {
    padding: 1px 4px;
    font-size: 9.5px;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-card-menu-btn {
    width: 18px;
    height: 18px;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-card-preview-input {
    padding: 0 6px;
    font-size: 11.5px;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-empty-column-box {
    padding: 10px 6px;
  }

  .cfm-builder-grid.cfm-grid-compact .cfm-add-field-dropzone {
    padding: 6px 4px;
    font-size: 11px;
  }

  .cfm-column-track.is-col-drag-over {
    border-color: var(--cfm-primary);
    background: var(--cfm-drag-hover-bg);
  }

  .cfm-column-header-pill {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 4px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow: hidden;
    box-sizing: border-box;
    font-size: 11px;
    font-weight: 700;
    color: var(--cfm-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 2px 4px 6px 4px;
    border-bottom: 1px solid var(--cfm-border-subtle);
  }

  .cfm-empty-column-box {
    border: 1.5px dashed var(--cfm-input-border);
    border-radius: 8px;
    padding: 16px 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: var(--cfm-card-bg);
    text-align: center;
    min-height: 90px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .cfm-empty-column-title {
    font-size: 12px;
    font-weight: 600;
    color: var(--cfm-text-secondary);
    word-break: break-word;
  }

  .cfm-empty-column-desc {
    font-size: 11px;
    color: var(--cfm-text-muted);
    word-break: break-word;
  }

  /* Field Card */
  .cfm-field-builder-card {
    background: var(--cfm-card-bg);
    border: 1px solid var(--cfm-border);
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
    max-width: 100%;
    overflow: hidden;
  }
  .cfm-field-builder-card:hover {
    border-color: var(--cfm-input-border);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  }
  .cfm-field-builder-card.is-selected {
    border-color: var(--cfm-primary);
    background: var(--cfm-card-bg);
    box-shadow: 0 0 0 2px var(--cfm-primary-glow);
  }
  .cfm-field-builder-card.is-menu-open {
    z-index: 100;
    overflow: visible;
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
    font-size: 12.5px;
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
    font-size: 13px;
    margin-left: 2px;
    flex-shrink: 0;
  }

  .cfm-card-type-pill {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--cfm-tag-text);
    background: var(--cfm-tag-bg);
    border: 1px solid var(--cfm-border);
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
    background: var(--cfm-input-bg);
    border: 1px solid var(--cfm-input-border);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    font-size: 12.5px;
    color: var(--cfm-text-muted);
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
    border: 1px dashed var(--cfm-border);
    background: var(--cfm-input-bg);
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
    color: var(--cfm-text-muted);
    font-size: 12.5px;
  }

  .cfm-card-menu-btn {
    width: 22px;
    height: 22px;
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
    background: var(--cfm-tag-bg);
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
    background: var(--cfm-input-bg);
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
    max-width: 100%;
    overflow: hidden;
    box-sizing: border-box;
    min-width: 0;
    text-align: center;
    white-space: normal;
    word-break: break-word;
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
    height: 100%;
    min-height: 0;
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

  .cfm-bottom-actions {
    display: flex;
    align-items: center;
    gap: 10px;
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

    .cfm-builder-grid.cfm-grid-multi {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 12px !important;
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
      z-index: 2000006 !important;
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
      z-index: 2000007 !important;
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

// ─── Dynamic Layout Normalization Helpers ────────────────────────────────────

function getColumnIndex(customColumn, fallbackIndex, numCols) {
  if (customColumn && String(customColumn).startsWith("col_")) {
    const parsed = parseInt(String(customColumn).replace("col_", ""), 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed < numCols) {
      return parsed;
    }
  }
  return fallbackIndex % numCols;
}

function buildDynamicChildOptions(parentDocType, resolvedData) {
  const baseLabel = `Main ${parentDocType || "DocType"} Form`;
  const options = [{ label: baseLabel, value: parentDocType }];
  const seenValues = new Set([normKey(parentDocType)]);

  const childTables = Array.isArray(resolvedData?.child_tables) ? resolvedData.child_tables : [];
  if (childTables.length === 0) return options;

  const tableFieldnamesInLayout = new Set();
  (resolvedData?.sections || []).forEach((sec) => {
    (sec?.fields || []).forEach((f) => {
      if (f?.fieldtype === "Table" && f?.fieldname) {
        tableFieldnamesInLayout.add(normKey(f.fieldname));
      }
    });
  });

  childTables.forEach((ct) => {
    const ctFn = normKey(ct?.fieldname);
    const targetRaw = ct?.target_doctype;
    if (!targetRaw) return;
    if (tableFieldnamesInLayout.size > 0 && !tableFieldnamesInLayout.has(ctFn)) return;
    const readableTarget = formatReadableName(targetRaw);
    const normVal = normKey(readableTarget);
    if (!normVal || seenValues.has(normVal)) return;
    seenValues.add(normVal);
    options.push({
      label: ct?.label ? `${ct.label} Table` : `${readableTarget} Table`,
      value: readableTarget
    });
  });

  return options;
}

function normalizeSectionList(rawSections, existingBaseSections = [], isReset = false) {
  const seenFieldnames = new Set();
  const usedSectionKeys = new Set();
  const normalized = [];

  (rawSections || []).forEach((sec, secIdx) => {
    if (!sec || typeof sec !== "object") return;

    let secKey = String(sec.key || `section_${secIdx + 1}`).trim();
    let keyCandidate = secKey;
    let keyCounter = 1;
    while (usedSectionKeys.has(normKey(keyCandidate))) {
      keyCandidate = `${secKey}_${keyCounter}`;
      keyCounter += 1;
    }
    usedSectionKeys.add(normKey(keyCandidate));

    const numCols = Math.min(4, Math.max(1, parseInt(sec.columns, 10) || 2));
    const keyLow = String(keyCandidate).toLowerCase();
    const isCustomSec = Boolean(
      sec.is_custom === true ||
      sec.isCustom === true ||
      keyLow.startsWith("custom_") ||
      keyLow.startsWith("sec_custom") ||
      keyLow.startsWith("custom-sec")
    );

    if (isReset && isCustomSec) return;

    const cleanFields = [];
    (sec.fields || []).forEach((f) => {
      if (!f || !f.fieldname) return;
      const snk = toSnake(f.fieldname);
      const fnNorm = normKey(snk);
      if (!fnNorm || seenFieldnames.has(fnNorm)) return;
      const isCustomField = Boolean(f.is_custom || f.isCustom);
      if (isReset && isCustomField) return;
      seenFieldnames.add(fnNorm);

      cleanFields.push({
        fieldname: snk,
        label: f.label || formatReadableName(snk),
        is_label_customized: Boolean(f.is_label_customized),
        fieldtype: f.fieldtype || "Data",
        options: f.options ?? "",
        placeholder: f.placeholder ?? "",
        default_value: f.default_value ?? "",
        required: Boolean(f.required),
        hidden: Boolean(f.hidden),
        read_only: Boolean(f.read_only),
        is_default: !isCustomField,
        is_custom: isCustomField,
        custom_column: f.custom_column || null,
        id: f.id,
        _dirtyProps: {}
      });
    });

    normalized.push({
      _uid: sec._uid || makeUid(`sec_${keyCandidate}`),
      key: keyCandidate,
      label: sec.label || formatReadableName(keyCandidate) || "Section",
      columns: numCols,
      hidden: Boolean(sec.hidden),
      read_only: Boolean(sec.read_only),
      mandatory: Boolean(sec.mandatory),
      is_custom: isCustomSec,
      is_columns_customized: Boolean(sec.is_columns_customized),
      is_layout_customized: Boolean(sec.is_layout_customized),
      tab: sec.tab || null,
      tab_key: sec.tab_key || null,
      parent_key: sec.parent_key || null,
      is_sub_section: Boolean(sec.is_sub_section || sec.parent_key),
      fields: cleanFields
    });
  });

  return normalized;
}

function resolveTabsAndEnrichSections({
  finalSections,
  discoveredSections = [],
  domTabs = [],
  backendTabs = [],
  isReset = false,
  hasSavedLayout = false
}) {
  const resolvedTabs = [];
  const pushTab = (rawTab) => {
    if (!rawTab) return;
    const tLabel = String(rawTab.label || rawTab.title || rawTab.key || "").trim();
    const tKey = String(rawTab.key || rawTab.id || tLabel).trim();
    const kNorm = normKey(tKey);
    const lNorm = normKey(tLabel);
    if (!kNorm && !lNorm) return;
    if (kNorm === "reviewsave" || lNorm === "reviewsave" || kNorm === "reviewandsave" || lNorm === "reviewandsave") return;
    const existing = resolvedTabs.find((t) => {
      const tk = normKey(t.key);
      const tl = normKey(t.label);
      return (kNorm && (tk === kNorm || tl === kNorm)) || (lNorm && (tk === lNorm || tl === lNorm));
    });
    if (existing) {
      if (Array.isArray(rawTab.section_keys) && rawTab.section_keys.length > 0) {
        const currentKeys = new Set((existing.section_keys || []).map(normKey));
        rawTab.section_keys.forEach((sk) => {
          if (!currentKeys.has(normKey(sk))) {
            if (!Array.isArray(existing.section_keys)) existing.section_keys = [];
            existing.section_keys.push(sk);
            currentKeys.add(normKey(sk));
          }
        });
      }
      return;
    }
    resolvedTabs.push({
      key: tKey || tLabel,
      label: tLabel || tKey,
      section_keys: Array.isArray(rawTab.section_keys) ? [...rawTab.section_keys] : []
    });
  };

  if (isReset) {
    if (domTabs.length > 0) domTabs.forEach(pushTab);
    else backendTabs.forEach(pushTab);
  } else if (hasSavedLayout && backendTabs.length > 0) {
    backendTabs.forEach(pushTab);
  } else if (domTabs.length > 0) {
    domTabs.forEach(pushTab);
    backendTabs.forEach(pushTab);
  } else {
    backendTabs.forEach(pushTab);
  }

  if (resolvedTabs.length === 0) {
    (finalSections || []).forEach((sec) => {
      if (sec.tab || sec.tab_key) {
        pushTab({ key: sec.tab_key || sec.tab, label: sec.tab || sec.tab_key });
      }
    });
  }

  let tabEnrichedSections = finalSections || [];
  if (resolvedTabs.length === 1) {
    const singleTab = resolvedTabs[0];
    tabEnrichedSections = tabEnrichedSections.map((sec) => ({
      ...sec,
      tab: singleTab.label,
      tab_key: singleTab.key
    }));
  } else if (resolvedTabs.length > 1) {
    const allExplicitlyTagged = tabEnrichedSections.length > 0 && tabEnrichedSections.every((sec) => {
      const raw = sec.tab_key || sec.tab;
      if (!raw) return false;
      const norm = normKey(raw);
      return resolvedTabs.some((t) => normKey(t.key) === norm || normKey(t.label) === norm);
    });

    if (allExplicitlyTagged) {
      tabEnrichedSections = tabEnrichedSections.map((sec) => {
        const norm = normKey(sec.tab_key || sec.tab);
        const matched = resolvedTabs.find((t) => normKey(t.key) === norm || normKey(t.label) === norm);
        return { ...sec, tab: matched ? matched.label : resolvedTabs[0].label, tab_key: matched ? matched.key : resolvedTabs[0].key };
      });
    } else {
      const discoveredTabBySecKey = new Map();
      (discoveredSections || []).forEach((dSec) => {
        if (dSec && (dSec.tab || dSec.tab_key)) {
          const kNorm = normKey(dSec.key);
          const lNorm = normKey(dSec.label);
          const tInfo = { tab: dSec.tab, tab_key: dSec.tab_key };
          if (kNorm && !discoveredTabBySecKey.has(kNorm)) discoveredTabBySecKey.set(kNorm, tInfo);
          if (lNorm && !discoveredTabBySecKey.has(lNorm)) discoveredTabBySecKey.set(lNorm, tInfo);
        }
      });

      const findExactTabForSection = (sec) => {
        const secKeyNorm = normKey(sec.key);
        const secLabelNorm = normKey(sec.label);
        for (const t of resolvedTabs) {
          if (Array.isArray(t.section_keys) && t.section_keys.some((k) => normKey(k) === secKeyNorm)) return t;
        }
        if (sec.tab_key || sec.tab) {
          const explicitNorm = normKey(sec.tab_key || sec.tab);
          const matched = resolvedTabs.find((t) => normKey(t.key) === explicitNorm || normKey(t.label) === explicitNorm);
          if (matched) return matched;
        }
        const domTag = discoveredTabBySecKey.get(secKeyNorm) || discoveredTabBySecKey.get(secLabelNorm);
        if (domTag) {
          const domNorm = normKey(domTag.tab_key || domTag.tab);
          const matched = resolvedTabs.find((t) => normKey(t.key) === domNorm || normKey(t.label) === domNorm);
          if (matched) return matched;
        }
        return resolvedTabs.find((t) => {
          const tk = normKey(t.key);
          const tl = normKey(t.label);
          return secKeyNorm === tk || secKeyNorm === tl || secLabelNorm === tk || secLabelNorm === tl;
        }) || null;
      };

      const pass1 = tabEnrichedSections.map((sec) => {
        const matched = findExactTabForSection(sec);
        return matched
          ? { ...sec, tab: matched.label, tab_key: matched.key, _tabResolved: true }
          : { ...sec, _tabResolved: false };
      });
      const tabBySecKey = new Map();
      pass1.forEach((s) => {
        if (s._tabResolved) tabBySecKey.set(normKey(s.key), { tab: s.tab, tab_key: s.tab_key });
      });
      const defaultFirstTab = resolvedTabs[0];
      tabEnrichedSections = pass1.map(({ _tabResolved, ...cleanSec }) => {
        if (_tabResolved) return cleanSec;
        if (cleanSec.parent_key && tabBySecKey.has(normKey(cleanSec.parent_key))) {
          const pTab = tabBySecKey.get(normKey(cleanSec.parent_key));
          return { ...cleanSec, tab: pTab.tab, tab_key: pTab.tab_key };
        }
        return defaultFirstTab
          ? { ...cleanSec, tab: defaultFirstTab.label, tab_key: defaultFirstTab.key }
          : { ...cleanSec, tab: null, tab_key: null };
      });
    }
  }

  return { resolvedTabs, tabEnrichedSections };
}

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
  const doctype = docType || propDocType || doc_type || "DocType";

  const [activeDocType, setActiveDocType] = useState(doctype);
  const [childDocTypeOptions, setChildDocTypeOptions] = useState([
    { label: `Main ${doctype} Form`, value: doctype }
  ]);
  const [sections, setSections] = useState([]);
  const [tabs, setTabs] = useState([]);
  const [activeTabKey, setActiveTabKey] = useState(null);
  const [baseSectionsSnapshot, setBaseSectionsSnapshot] = useState([]);
  const [childTableFieldsMap, setChildTableFieldsMap] = useState({});
  const [selectedChildField, setSelectedChildField] = useState(null);
  const [showAddChildField, setShowAddChildField] = useState(null);
  const [showChildFieldMenu, setShowChildFieldMenu] = useState(null);
  const [dragChildState, setDragChildState] = useState(null);
  const childTableMetaRef = useRef({});
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [selectedField, setSelectedField] = useState(null); // { secUid, fieldname }
  const [showAddField, setShowAddField] = useState(null);
  const [newField, setNewField] = useState({ label: "", fieldtype: "Data", options: "", required: false });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [dragState, setDragState] = useState({ type: null, dragging: null, over: null, overTab: null });
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionLabel, setNewSectionLabel] = useState("");
  const [showAddTab, setShowAddTab] = useState(false);
  const [newTabLabel, setNewTabLabel] = useState("");
  const [editingTabKey, setEditingTabKey] = useState(null);
  const [editingTabLabel, setEditingTabLabel] = useState("");
  const [showSectionMenu, setShowSectionMenu] = useState(null);
  const [showLeftSidebar, setShowLeftSidebar] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 768 : true));
  const [showFieldMenu, setShowFieldMenu] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth <= 768 : false));
  const [showMobileProps, setShowMobileProps] = useState(false);

  const currentDocTypeRef = useRef(doctype);
  const requestSeqRef = useRef(0);
  const layoutRevisionRef = useRef(0);
  const savingInFlightRef = useRef(false);
  const toastTimerRef = useRef(null);
  const builderContainerRef = useRef(null);
  const sectionRefs = useRef({});
  const navItemRefs = useRef({});
  const programmaticScrollRef = useRef(false);
  const programmaticScrollTimerRef = useRef(null);
  const pendingScrollUidRef = useRef(null);
  const pendingFocusSectionUidRef = useRef(null);
  const initialOverridesRef = useRef({});
  const schemaFieldnamesRef = useRef(new Set());
  const defaultFieldOptionsRef = useRef({});

  useEffect(() => {
    setActiveDocType(doctype);
    currentDocTypeRef.current = doctype;
    setChildDocTypeOptions([{ label: `Main ${doctype} Form`, value: doctype }]);
  }, [doctype]);

  useEffect(() => {
    currentDocTypeRef.current = activeDocType;
  }, [activeDocType]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
    setSelectedField(null);
    setShowSectionMenu(null);
    setShowFieldMenu(null);
    setShowAddField(null);
    setShowAddSection(false);
    loadSections(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeDocType]);

  useEffect(() => {
    return () => {
      if (programmaticScrollTimerRef.current) {
        clearTimeout(programmaticScrollTimerRef.current);
      }
    };
  }, []);

  // Scroll to newly added / moved section cleanly after render
  useEffect(() => {
    const uid = pendingScrollUidRef.current;
    if (!uid) return;
    pendingScrollUidRef.current = null;
    requestAnimationFrame(() => {
      scrollToSectionByUid(uid);
      if (pendingFocusSectionUidRef.current === uid) {
        pendingFocusSectionUidRef.current = null;
        const inputEl = sectionRefs.current[uid]?.querySelector(".cfm-section-title-input");
        if (inputEl) {
          inputEl.focus();
          inputEl.select?.();
        }
      }
    });
  }, [sections]);

  const showToast = (msg, ok = true) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ msg, ok });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  };

  const getDiscoveredParentLayout = () => {
    const fromCustom = customization && typeof customization.getDiscoveredLayout === "function"
      ? customization.getDiscoveredLayout()
      : null;
    const candidates = [
      { source: "prop", list: fromCustom },
      { source: "prop", list: defaultSections },
      { source: "prop", list: discoveredSections },
      { source: "prop", list: initialDiscoveredSections }
    ];
    for (const c of candidates) {
      if (Array.isArray(c.list) && c.list.some((s) => Array.isArray(s?.fields) && s.fields.length > 0)) {
        return c;
      }
    }
    if (typeof document !== "undefined") {
      const domDiscovered = discoverFormLayoutFromDOM(document);
      if (Array.isArray(domDiscovered) && domDiscovered.some((s) => Array.isArray(s?.fields) && s.fields.length > 0)) {
        return { source: "dom", list: domDiscovered };
      }
    }
    return { source: "none", list: [] };
  };

  const isCustomSection = (sec) => {
    if (!sec) return false;
    if (sec.is_custom === true || sec.isCustom === true) return true;
    const rawKey = String(sec.key || "").toLowerCase();
    if (rawKey.startsWith("custom_") || rawKey.startsWith("sec_custom") || rawKey.startsWith("custom-sec")) {
      return true;
    }
    return false;
  };

  const scrollToSectionByUid = (uid) => {
    const container = builderContainerRef.current;
    const targetEl = sectionRefs.current[uid];
    if (container && targetEl) {
      programmaticScrollRef.current = true;
      if (programmaticScrollTimerRef.current) clearTimeout(programmaticScrollTimerRef.current);
      const topOffset = targetEl.offsetTop - container.offsetTop - 16;
      container.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
      programmaticScrollTimerRef.current = setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 450);
    }
    const navEl = navItemRefs.current[uid];
    if (navEl && typeof navEl.scrollIntoView === "function") {
      navEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const doesSectionBelongToTab = (sec, tab) => {
    if (!sec || !tab) return false;
    const tKeyNorm = normKey(tab.key);
    const tLabelNorm = normKey(tab.label);
    const secTabKeyNorm = normKey(sec.tab_key);
    const secTabLabelNorm = normKey(sec.tab);
    if (!secTabKeyNorm && !secTabLabelNorm) return false;
    return (
      (secTabKeyNorm && (secTabKeyNorm === tKeyNorm || secTabKeyNorm === tLabelNorm)) ||
      (secTabLabelNorm && (secTabLabelNorm === tKeyNorm || secTabLabelNorm === tLabelNorm))
    );
  };

  const activeTabObj = tabs.length > 0
    ? (tabs.find((t) => normKey(t.key) === normKey(activeTabKey)) || tabs[0])
    : null;

  const visibleSectionEntries = sections
    .map((sec, secIdx) => ({ sec, secIdx }))
    .filter(({ sec }) => {
      if (tabs.length === 0 || !activeTabObj) return true;
      return doesSectionBelongToTab(sec, activeTabObj);
    });

  const handleBuilderScroll = () => {
    if (programmaticScrollRef.current || !builderContainerRef.current || visibleSectionEntries.length === 0) return;
    const container = builderContainerRef.current;
    const containerTop = container.getBoundingClientRect().top + 28;
    let closestIdx = visibleSectionEntries[0].secIdx;
    let smallestDist = Infinity;

    visibleSectionEntries.forEach(({ sec, secIdx }) => {
      const el = sectionRefs.current[sec._uid];
      if (!el) return;
      const dist = Math.abs(el.getBoundingClientRect().top - containerTop);
      if (dist < smallestDist) {
        smallestDist = dist;
        closestIdx = secIdx;
      }
    });

    if (closestIdx !== activeSection) {
      setActiveSection(closestIdx);
    }
  };

  const loadSections = async (resetFlag = false, restoreSelection = null) => {
    const isReset = resetFlag === true;
    const targetDocType = activeDocType;
    const seq = ++requestSeqRef.current;

    setLoading(true);
    setSections([]);
    setTabs([]);
    setActiveTabKey(null);
    setBaseSectionsSnapshot([]);
    setChildTableFieldsMap({});
    childTableMetaRef.current = {};
    setSelectedField(null);
    setSelectedChildField(null);
    setShowAddChildField(null);
    setShowAddTab(false);
    setNewTabLabel("");
    setEditingTabKey(null);
    setEditingTabLabel("");

    const isParentScope = normKey(targetDocType) === normKey(doctype);
    let discoveredInfo = isParentScope ? getDiscoveredParentLayout() : { source: "none", list: [] };

    const abortController = new AbortController();
    const fetchTimeoutId = setTimeout(() => abortController.abort(), 15000);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/customisation/resolve/${encodeURIComponent(targetDocType)}`, {
        cache: "no-store",
        signal: abortController.signal,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (seq !== requestSeqRef.current || normKey(targetDocType) !== normKey(currentDocTypeRef.current)) {
        return;
      }

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.detail || `Failed to load customization metadata (${res.status})`);
      }

      const data = await res.json();
      if (seq !== requestSeqRef.current || normKey(targetDocType) !== normKey(currentDocTypeRef.current)) {
        return;
      }

      const isSchemaV2Preview = Number(data?.schema_version || 1) >= 2;
      const hasSavedPreview = Boolean(data?.has_saved_layout) && Array.isArray(data?.sections) && data.sections.length > 0;
      const hasAuthBackend = Boolean(
        hasSavedPreview || (isSchemaV2Preview && data?.layout_type === "canonical")
      );

      if (!hasAuthBackend && isParentScope && typeof document !== "undefined") {
        const domTabs = discoverFormTabsFromDOM(document);
        const discoveredTabCount = new Set(
          (discoveredInfo.list || [])
            .map((s) => normKey(s?.tab_key || s?.tab || ""))
            .filter(Boolean)
        ).size;
        const needsMultiTabDiscovery =
          domTabs.length > 1 &&
          (discoveredInfo.source !== "prop" ||
            discoveredInfo.list.length < domTabs.length ||
            (discoveredTabCount > 0 && discoveredTabCount < domTabs.length));
        if (needsMultiTabDiscovery) {
          const allTabSecs = await discoverAllTabsLayoutFromDOM(document);
          if (seq !== requestSeqRef.current || normKey(targetDocType) !== normKey(currentDocTypeRef.current)) {
            return;
          }
          if (Array.isArray(allTabSecs) && allTabSecs.length > discoveredInfo.list.length) {
            discoveredInfo = { source: "dom_all_tabs", list: allTabSecs };
          }
        }
      }

      layoutRevisionRef.current = Number(data?.layout_revision ?? 0);

      // Keep Customize Form scoped to the main DocType (child tables render inline under their Table heading)

      // Record initial PropertySetter overrides and native schema fieldnames
      const overridesMap = {};
      Object.entries(data?.property_overrides || {}).forEach(([fn, props]) => {
        overridesMap[toSnake(fn).toLowerCase()] = { ...(props || {}) };
      });
      initialOverridesRef.current = overridesMap;

      const allSchemaFns = new Set();
      const backendFieldsByNorm = new Map();
      const defaultOptsMap = {};
      (data?.fields || []).forEach((f) => {
        if (!f?.fieldname) return;
        const snk = toSnake(f.fieldname).toLowerCase();
        allSchemaFns.add(snk);
        backendFieldsByNorm.set(snk, f);
        backendFieldsByNorm.set(normKey(snk), f);
        if (!f.is_custom && f.options) {
          defaultOptsMap[snk] = f.options;
        }
      });
      (data?.custom_fields || []).forEach((cf) => {
        if (!cf?.fieldname) return;
        const snk = toSnake(cf.fieldname).toLowerCase();
        allSchemaFns.add(snk);
        backendFieldsByNorm.set(snk, { ...cf, is_custom: true });
        backendFieldsByNorm.set(normKey(snk), { ...cf, is_custom: true });
      });
      schemaFieldnamesRef.current = allSchemaFns;
      defaultFieldOptionsRef.current = defaultOptsMap;

      const findBackendField = (fn) => {
        const snk = toSnake(fn).toLowerCase();
        if (backendFieldsByNorm.has(snk)) return backendFieldsByNorm.get(snk);
        if (backendFieldsByNorm.has(normKey(snk))) return backendFieldsByNorm.get(normKey(snk));
        for (const f of data?.fields || []) {
          if (f?.fieldname && matchesFieldname(f.fieldname, fn)) return f;
        }
        return null;
      };

      const isSchemaV2 = Number(data?.schema_version || 1) >= 2;
      const hasSavedLayout = Boolean(data?.has_saved_layout) && Array.isArray(data?.sections) && data.sections.length > 0;
      const hasAuthoritativeBackendLayout = Boolean(
        hasSavedLayout || (isSchemaV2 && data?.layout_type === "canonical")
      );
      const backendSections = Array.isArray(data?.sections) ? data.sections : [];

      const enrichStandardField = (f, placedSet = null) => {
        const snk = toSnake(f.fieldname).toLowerCase();
        if (placedSet) placedSet.add(normKey(snk));
        const backDef = findBackendField(snk);
        const ps = overridesMap[snk] || overridesMap[normKey(snk)] || {};
        const isCust = Boolean(f.is_custom || f.isCustom || backDef?.is_custom);
        const labelCustomized = Boolean(ps.label !== undefined);
        return {
          ...f,
          fieldname: snk,
          label: labelCustomized ? ps.label : (f.label || backDef?.label || formatReadableName(snk)),
          is_label_customized: labelCustomized,
          fieldtype: f.fieldtype || backDef?.fieldtype || "Data",
          options: ps.options !== undefined ? ps.options : (f.options || backDef?.options || ""),
          placeholder: ps.placeholder !== undefined ? ps.placeholder : (backDef?.placeholder ?? ""),
          default_value: ps.default_value !== undefined ? ps.default_value : (backDef?.default_value ?? ""),
          required: ps.required !== undefined ? Boolean(ps.required) : Boolean(f.required ?? backDef?.required),
          hidden: ps.hidden !== undefined ? Boolean(ps.hidden) : Boolean(f.hidden ?? backDef?.hidden),
          read_only: ps.read_only !== undefined ? Boolean(ps.read_only) : Boolean(f.read_only ?? backDef?.read_only),
          custom_column: ps.custom_column || f.custom_column || null,
          is_custom: isCust
        };
      };

      let chosenSections = [];
      let baseSnapshot = [];

      if (hasSavedLayout && !isReset) {
        // Tier 1 saved layout from backend already contains saved section order, column placements,
        // renamed labels, custom fields, and PropertySetter overrides.
        const sourceBackendSections = (!isSchemaV2 && normKey(targetDocType) === "lead" && discoveredInfo.source === "prop" && discoveredInfo.list.length > 0)
          ? sanitizeLeadSavedLayout(backendSections, discoveredInfo.list)
          : backendSections;
        const placedNorm = new Set();
        chosenSections = sourceBackendSections.map((sec) => ({
          ...sec,
          fields: (sec.fields || []).map((f) => {
            const snk = toSnake(f.fieldname).toLowerCase();
            placedNorm.add(normKey(snk));
            const ps = overridesMap[snk] || overridesMap[normKey(snk)] || {};
            const isCust = Boolean(f.is_custom || f.isCustom);
            return {
              ...f,
              fieldname: snk,
              is_custom: isCust,
              is_label_customized: Boolean(f.is_label_customized || ps.label !== undefined),
              custom_column: ps.custom_column || f.custom_column || null,
              placeholder: ps.placeholder !== undefined ? ps.placeholder : (f.placeholder ?? ""),
              default_value: ps.default_value !== undefined ? ps.default_value : (f.default_value ?? "")
            };
          })
        }));

        if (!hasAuthoritativeBackendLayout && discoveredInfo.list.length > 0) {
          baseSnapshot = discoveredInfo.list;
          // Append any newly added in-code standard fields or sections not yet present in saved layout
          discoveredInfo.list.forEach((discSec) => {
            if (!discSec || discSec.is_custom || String(discSec.key || "").toLowerCase().startsWith("custom_")) return;
            const unplacedFields = (discSec.fields || [])
              .filter((f) => f?.fieldname && !(f.is_custom || f.isCustom) && !placedNorm.has(normKey(toSnake(f.fieldname))))
              .map((f) => enrichStandardField(f, placedNorm));

            const matchedTarget = chosenSections.find((s) =>
              normKey(s.key) === normKey(discSec.key) ||
              normKey(s.label) === normKey(discSec.label) ||
              isMatchingSection(s, discSec.key)
            );
            if (matchedTarget) {
              if (unplacedFields.length > 0) {
                matchedTarget.fields = [...(matchedTarget.fields || []), ...unplacedFields];
              }
            } else if (unplacedFields.length > 0 || (discSec.fields || []).length === 0) {
              const secNorm = normKey(discSec.key);
              if (!chosenSections.some((s) => normKey(s.key) === secNorm)) {
                chosenSections.push({ ...discSec, is_custom: false, fields: unplacedFields });
              }
            }
          });
        } else {
          baseSnapshot = backendSections.filter((s) => !s.is_custom);
        }
      } else {
        // Canonical backend layout (e.g., Lead) replaces frontend DOM scraping;
        // generated fallback DocTypes still retain DOM/prop discovery until migrated.
        const useDiscovered =
          !hasAuthoritativeBackendLayout &&
          discoveredInfo.list.length > 0 &&
          (discoveredInfo.source === "prop" ||
            discoveredInfo.source === "dom_all_tabs" ||
            backendSections.length === 0 ||
            discoveredInfo.list.length >= backendSections.length);

        if (useDiscovered) {
          baseSnapshot = discoveredInfo.list.filter(
            (s) => !s.is_custom && !String(s.key || "").toLowerCase().startsWith("custom_")
          );
          const placedNorm = new Set();
          chosenSections = discoveredInfo.list
            .filter((s) => !(isReset && (s.is_custom || String(s.key || "").toLowerCase().startsWith("custom_"))))
            .map((sec) => {
              const enrichedFields = (sec.fields || [])
                .filter((f) => !(isReset && (f.is_custom || f.isCustom)))
                .map((f) => enrichStandardField(f, placedNorm));
              return { ...sec, fields: enrichedFields };
            });

          // Inject any backend custom fields when not resetting
          if (!isReset && Array.isArray(data?.custom_fields) && data.custom_fields.length > 0) {
            data.custom_fields.forEach((cf) => {
              const snk = toSnake(cf.fieldname).toLowerCase();
              if (!snk || placedNorm.has(normKey(snk))) return;
              placedNorm.add(normKey(snk));
              const ps = overridesMap[snk] || {};
              const targetSec =
                chosenSections.find((s) => isMatchingSection(s, cf.section)) ||
                chosenSections[chosenSections.length - 1];
              if (targetSec) {
                targetSec.fields.push({
                  fieldname: snk,
                  label: ps.label || cf.label || formatReadableName(snk),
                  is_label_customized: Boolean(ps.label !== undefined),
                  fieldtype: cf.fieldtype || "Data",
                  options: ps.options !== undefined ? ps.options : (cf.options ?? ""),
                  placeholder: ps.placeholder ?? "",
                  default_value: ps.default_value ?? "",
                  required: ps.required !== undefined ? Boolean(ps.required) : false,
                  hidden: ps.hidden !== undefined ? Boolean(ps.hidden) : false,
                  read_only: ps.read_only !== undefined ? Boolean(ps.read_only) : false,
                  custom_column: ps.custom_column || null,
                  is_custom: true,
                  id: cf.id
                });
              }
            });
          }
        } else {
          // Authoritative backend resolved sections (works dynamically for ALL DocTypes)
          chosenSections = backendSections;
          baseSnapshot = backendSections.filter((s) => !s.is_custom);
        }
      }

      // Prune system_audit / audit_info sections globally (unless explicitly user-created custom section)
      const filteredSections = (chosenSections || []).filter((sec) => {
        const keyNorm = normKey(sec.key || sec.label);
        if (!sec.is_custom && (keyNorm === "systemaudit" || keyNorm === "auditinfo")) {
          return false;
        }
        return true;
      });

      const finalSections = normalizeSectionList(filteredSections, baseSnapshot, isReset);

      const domTabs = isParentScope ? discoverFormTabsFromDOM(document) : [];
      const backendTabs = Array.isArray(data?.tabs) ? data.tabs : [];
      const { resolvedTabs, tabEnrichedSections } = resolveTabsAndEnrichSections({
        finalSections,
        discoveredSections: discoveredInfo.list,
        domTabs,
        backendTabs,
        isReset,
        hasSavedLayout
      });

      setBaseSectionsSnapshot(baseSnapshot);
      setSections(tabEnrichedSections);
      setTabs(resolvedTabs);
      if (resolvedTabs.length > 0) {
        setActiveTabKey(resolvedTabs[0].key);
      }

      // Dynamically resolve individual child-table fields for any Table field in the layout
      const tableFieldsToResolve = [];
      const childTablesMeta = Array.isArray(data?.child_tables) ? [...data.child_tables] : [];
      // Also harvest Table fields from backend data.sections in case child_tables is omitted
      (Array.isArray(data?.sections) ? data.sections : []).forEach((bSec) => {
        (bSec?.fields || []).forEach((bf) => {
          if (bf && bf.fieldtype === "Table" && bf.fieldname) {
            const targetDt = bf.target_doctype || (bf.options && !String(bf.options).includes("\n") ? String(bf.options).trim() : "");
            if (targetDt && !childTablesMeta.some((ct) => normKey(ct?.fieldname) === normKey(bf.fieldname))) {
              childTablesMeta.push({
                fieldname: bf.fieldname,
                label: bf.label || bf.fieldname,
                target_doctype: targetDt,
                fieldtype: "Table"
              });
            }
          }
        });
      });
      const seenTableKeys = new Set();
      const tokenize = (str) =>
        String(str || "")
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((t) => t.length > 1);

      const usedChildTables = new Set();
      const findBestChildTableMeta = (f, sec) => {
        const fnNorm = normKey(f.fieldname);
        const lblNorm = normKey(f.label);
        const rawOpt = f.options && !String(f.options).includes("\n") ? String(f.options).trim() : "";
        const optNorm = normKey(rawOpt);

        // 1. Exact match on options->target_doctype, fieldname, or label
        let match = childTablesMeta.find(
          (ct) =>
            (optNorm && normKey(ct?.target_doctype) === optNorm) ||
            normKey(ct?.fieldname) === fnNorm ||
            (lblNorm && ct?.label && normKey(ct.label) === lblNorm)
        );
        if (match) return match;

        // 2. Token overlap across fieldname, label, and enclosing section
        const sourceTokens = new Set([
          ...tokenize(f.fieldname),
          ...tokenize(f.label),
          ...tokenize(sec?.key),
          ...tokenize(sec?.label)
        ]);
        let bestScore = 0;
        let bestCt = null;
        childTablesMeta.forEach((ct) => {
          if (usedChildTables.has(ct)) return;
          const ctTokens = new Set([
            ...tokenize(ct?.fieldname),
            ...tokenize(ct?.label),
            ...tokenize(ct?.target_doctype)
          ]);
          let overlap = 0;
          sourceTokens.forEach((t) => {
            if (ctTokens.has(t)) overlap += 1;
          });
          if (overlap > bestScore) {
            bestScore = overlap;
            bestCt = ct;
          }
        });
        return bestScore > 0 ? bestCt : null;
      };

      tabEnrichedSections.forEach((sec) => {
        (sec?.fields || []).forEach((f) => {
          if (f && f.fieldtype === "Table" && f.fieldname) {
            const fnNorm = normKey(f.fieldname);
            if (seenTableKeys.has(fnNorm)) return;
            seenTableKeys.add(fnNorm);
            const matchedCt = findBestChildTableMeta(f, sec);
            if (matchedCt) usedChildTables.add(matchedCt);
            const rawOpt = f.options && !String(f.options).includes("\n") ? String(f.options).trim() : "";
            const targetChildDt =
              matchedCt?.target_doctype || f.target_doctype || rawOpt || f.fieldname;
            tableFieldsToResolve.push({
              fnNorm,
              targetChildDt,
              fallbackCols: f.columns || []
            });
          }
        });
      });

      // Positional fallback if a Table field had no direct/token match and counts align
      if (tableFieldsToResolve.length > 0 && childTablesMeta.length > 0) {
        const remainingCts = childTablesMeta.filter((ct) => !usedChildTables.has(ct));
        tableFieldsToResolve.forEach((entry, idx) => {
          const alreadyHasMeta = childTablesMeta.some(
            (ct) => normKey(ct?.target_doctype) === normKey(entry.targetChildDt)
          );
          if (!alreadyHasMeta) {
            if (tableFieldsToResolve.length === 1 && childTablesMeta.length === 1) {
              entry.targetChildDt = childTablesMeta[0].target_doctype || entry.targetChildDt;
            } else if (remainingCts[idx]?.target_doctype) {
              entry.targetChildDt = remainingCts[idx].target_doctype;
            }
          }
        });
      }

      if (tableFieldsToResolve.length > 0) {
        Promise.allSettled(
          tableFieldsToResolve.map(async ({ fnNorm, targetChildDt, fallbackCols }) => {
            try {
              const ctRes = await fetch(
                `${API_BASE_URL}/customisation/resolve/${encodeURIComponent(targetChildDt)}`,
                {
                  cache: "no-store",
                  headers: token ? { Authorization: `Bearer ${token}` } : {}
                }
              );
              if (!ctRes.ok) throw new Error("Failed");
              const ctData = await ctRes.json();

              const ctOverrides = {};
              Object.entries(ctData?.property_overrides || {}).forEach(([fn, props]) => {
                ctOverrides[toSnake(fn).toLowerCase()] = { ...(props || {}) };
              });
              const ctSchemaFns = new Set();
              const ctBaseByNorm = new Map();
              (ctData?.fields || []).forEach((f) => {
                if (!f?.fieldname) return;
                const snk = toSnake(f.fieldname).toLowerCase();
                ctSchemaFns.add(snk);
                ctBaseByNorm.set(snk, f);
              });
              (ctData?.custom_fields || []).forEach((cf) => {
                if (!cf?.fieldname) return;
                const snk = toSnake(cf.fieldname).toLowerCase();
                ctSchemaFns.add(snk);
                ctBaseByNorm.set(snk, { ...cf, is_custom: true });
              });

              const mergedChildFields = [];
              const seenChild = new Set();
              const addChildField = (cf) => {
                if (!cf || !cf.fieldname) return;
                const snk = toSnake(cf.fieldname).toLowerCase();
                if (seenChild.has(snk)) return;
                seenChild.add(snk);
                const ps = ctOverrides[snk] || {};
                const baseDef = ctBaseByNorm.get(snk);
                const isCust = Boolean(cf.is_custom || cf.isCustom || baseDef?.is_custom);
                mergedChildFields.push({
                  ...baseDef,
                  ...cf,
                  fieldname: snk,
                  label: ps.label !== undefined ? ps.label : (cf.label || baseDef?.label || formatReadableName(snk)),
                  fieldtype: ps.fieldtype || cf.fieldtype || baseDef?.fieldtype || "Data",
                  options: ps.options !== undefined ? ps.options : (cf.options ?? baseDef?.options ?? ""),
                  placeholder: ps.placeholder !== undefined ? ps.placeholder : (cf.placeholder ?? baseDef?.placeholder ?? ""),
                  default_value: ps.default_value !== undefined ? ps.default_value : (cf.default_value ?? baseDef?.default_value ?? ""),
                  required: ps.required !== undefined ? Boolean(ps.required) : Boolean(cf.required ?? baseDef?.required),
                  hidden: ps.hidden !== undefined ? Boolean(ps.hidden) : Boolean(cf.hidden ?? baseDef?.hidden),
                  read_only: ps.read_only !== undefined ? Boolean(ps.read_only) : Boolean(cf.read_only ?? baseDef?.read_only),
                  is_custom: isCust,
                  is_default: !isCust,
                  is_label_customized: Boolean(cf.is_label_customized || ps.label !== undefined)
                });
              };

              if (ctData?.has_saved_layout && Array.isArray(ctData?.sections)) {
                ctData.sections.forEach((s) => {
                  if (s && Array.isArray(s.fields)) s.fields.forEach(addChildField);
                });
              }
              if (Array.isArray(ctData?.fields)) {
                ctData.fields.forEach(addChildField);
              }
              if (Array.isArray(ctData?.sections)) {
                ctData.sections.forEach((s) => {
                  if (s && Array.isArray(s.fields)) s.fields.forEach(addChildField);
                });
              }

              return {
                fnNorm,
                targetChildDt: ctData?.doctype || targetChildDt,
                initialOverrides: ctOverrides,
                schemaFieldnames: ctSchemaFns,
                fields: mergedChildFields.length > 0 ? mergedChildFields : fallbackCols
              };
            } catch {
              return { fnNorm, targetChildDt, initialOverrides: {}, schemaFieldnames: new Set(), fields: fallbackCols };
            }
          })
        ).then((results) => {
          if (seq !== requestSeqRef.current) return;
          const nextMap = {};
          const nextMeta = {};
          results.forEach((r) => {
            if (r.status === "fulfilled" && r.value) {
              nextMap[r.value.fnNorm] = r.value.fields;
              nextMeta[r.value.fnNorm] = {
                targetChildDt: r.value.targetChildDt,
                initialOverrides: r.value.initialOverrides,
                schemaFieldnames: r.value.schemaFieldnames,
                dirty: false
              };
            }
          });
          childTableMetaRef.current = nextMeta;
          setChildTableFieldsMap(nextMap);
        });
      } else {
        childTableMetaRef.current = {};
        setChildTableFieldsMap({});
      }
      setActiveTabKey((prevKey) => {
        if (resolvedTabs.length === 0) return null;
        if (!isReset && prevKey && resolvedTabs.some((t) => normKey(t.key) === normKey(prevKey))) {
          return prevKey;
        }
        return resolvedTabs[0].key;
      });

      let nextActiveIdx = 0;
      let nextSelectedField = null;
      if (restoreSelection?.activeKey) {
        const matchIdx = finalSections.findIndex(
          (s) => s.key === restoreSelection.activeKey || s._uid === restoreSelection.activeUid
        );
        if (matchIdx >= 0) {
          nextActiveIdx = matchIdx;
          if (
            restoreSelection.selectedFn &&
            finalSections[matchIdx].fields.some((f) => f.fieldname === restoreSelection.selectedFn)
          ) {
            nextSelectedField = {
              secUid: finalSections[matchIdx]._uid,
              fieldname: restoreSelection.selectedFn
            };
          }
        }
      }

      setActiveSection(nextActiveIdx);
      setSelectedField(nextSelectedField);
      setShowAddField(null);
    } catch (err) {
      if (seq !== requestSeqRef.current || normKey(targetDocType) !== normKey(currentDocTypeRef.current)) {
        return;
      }
      console.error(`[CustomizeFormModal] Failed loading metadata for ${targetDocType}:`, err);
      showToast(`✗ ${err.message || `Could not load metadata for ${targetDocType}`}`, false);
      if (discoveredInfo.list.length > 0 && !isReset) {
        const fallbackNormalized = normalizeSectionList(discoveredInfo.list, discoveredInfo.list, false);
        const domTabs = isParentScope && typeof document !== "undefined" ? discoverFormTabsFromDOM(document) : [];
        const { resolvedTabs, tabEnrichedSections } = resolveTabsAndEnrichSections({
          finalSections: fallbackNormalized,
          discoveredSections: discoveredInfo.list,
          domTabs,
          backendTabs: [],
          isReset: false,
          hasSavedLayout: false
        });
        setBaseSectionsSnapshot(discoveredInfo.list);
        setSections(tabEnrichedSections);
        setTabs(resolvedTabs);
        setActiveTabKey(resolvedTabs[0]?.key || null);
        setActiveSection(0);
      }
    } finally {
      clearTimeout(fetchTimeoutId);
      if (seq === requestSeqRef.current && normKey(targetDocType) === normKey(currentDocTypeRef.current)) {
        setLoading(false);
      }
    }
  };

  // ── Save & Auto-Apply ─────────────────────────────────────────────────────
  const handleSave = async () => {
    if (savingInFlightRef.current) return;
    if (!Array.isArray(sections) || sections.length === 0) {
      showToast("✗ Cannot save an empty layout", false);
      return;
    }

    savingInFlightRef.current = true;
    setSaving(true);
    setToast(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");

      const allCustomFields = [];
      const propertySettersToSave = [];

      const layoutToSave = sections.map((sec, secIdx) => {
        const numCols = Math.min(4, Math.max(1, parseInt(sec.columns, 10) || 2));
        const secKey = sec.key || `sec_${secIdx + 1}`;
        const secLabel = (sec.label || "").trim() || `Section ${secIdx + 1}`;

        const mappedFields = (sec.fields || []).map((f, fIdx) => {
          const snk = toSnake(f.fieldname);
          const isCustom = Boolean(f.is_custom);
          const cIdx = getColumnIndex(f.custom_column, fIdx, numCols);
          const effectiveCol = `col_${cIdx}`;
          const prevOverrides = initialOverridesRef.current[snk] || {};
          const dirtyProps = f._dirtyProps || {};
          const sectionLayoutChanged = Boolean(sec.is_columns_customized || sec.is_layout_customized);

          if (isCustom) {
            allCustomFields.push({
              doctype: activeDocType,
              section: secKey,
              label: f.label || formatReadableName(snk),
              fieldname: snk,
              fieldtype: f.fieldtype || "Data",
              options: f.options || null,
              custom_column: (isCustom || sectionLayoutChanged || dirtyProps.custom_column) ? effectiveCol : null,
              required: Boolean(f.required),
              hidden: Boolean(f.hidden),
              read_only: Boolean(f.read_only),
              idx: fIdx
            });
          }

          // PropertySetter synchronization (including explicit clearing of removed overrides)
          if (f.is_label_customized && f.label && String(f.label).trim() !== "") {
            propertySettersToSave.push({
              doctype: activeDocType,
              fieldname: snk,
              property: "label",
              value: String(f.label)
            });
          } else if (prevOverrides.label !== undefined) {
            propertySettersToSave.push({
              doctype: activeDocType,
              fieldname: snk,
              property: "label",
              value: "",
              delete: true
            });
          }

          ["hidden", "required", "read_only"].forEach((boolProp) => {
            if (isCustom || dirtyProps[boolProp] || prevOverrides[boolProp] !== undefined) {
              propertySettersToSave.push({
                doctype: activeDocType,
                fieldname: snk,
                property: boolProp,
                value: f[boolProp] ? "1" : "0"
              });
            }
          });

          if (isCustom || sectionLayoutChanged || dirtyProps.custom_column || prevOverrides.custom_column !== undefined) {
            propertySettersToSave.push({
              doctype: activeDocType,
              fieldname: snk,
              property: "custom_column",
              value: effectiveCol
            });
          }

          const placeholderVal = f.placeholder !== undefined && f.placeholder !== null ? String(f.placeholder) : "";
          if (placeholderVal !== "") {
            propertySettersToSave.push({
              doctype: activeDocType,
              fieldname: snk,
              property: "placeholder",
              value: placeholderVal
            });
          } else if (prevOverrides.placeholder !== undefined || f._dirtyProps?.placeholder) {
            propertySettersToSave.push({
              doctype: activeDocType,
              fieldname: snk,
              property: "placeholder",
              value: "",
              delete: true
            });
          }

          const defaultVal = f.default_value !== undefined && f.default_value !== null ? String(f.default_value) : "";
          if (defaultVal !== "") {
            propertySettersToSave.push({
              doctype: activeDocType,
              fieldname: snk,
              property: "default_value",
              value: defaultVal
            });
          } else if (prevOverrides.default_value !== undefined || f._dirtyProps?.default_value) {
            propertySettersToSave.push({
              doctype: activeDocType,
              fieldname: snk,
              property: "default_value",
              value: "",
              delete: true
            });
          }

          const optionsVal = f.options !== undefined && f.options !== null ? String(f.options) : "";
          const isOptionsEditable = f.fieldtype === "Select" || (isCustom && (f.fieldtype === "Link" || f.fieldtype === "Table"));
          if (isOptionsEditable || prevOverrides.options !== undefined || f._dirtyProps?.options) {
            if (optionsVal !== "" && (f._dirtyProps?.options || isCustom || prevOverrides.options !== undefined)) {
              propertySettersToSave.push({
                doctype: activeDocType,
                fieldname: snk,
                property: "options",
                value: optionsVal
              });
            } else if (optionsVal === "" && (prevOverrides.options !== undefined || f._dirtyProps?.options)) {
              propertySettersToSave.push({
                doctype: activeDocType,
                fieldname: snk,
                property: "options",
                value: "",
                delete: true
              });
            }
          }

          return {
            fieldname: snk,
            label: f.label || formatReadableName(snk),
            is_label_customized: Boolean(f.is_label_customized),
            is_custom: isCustom,
            fieldtype: f.fieldtype || "Data",
            options: isCustom || f._dirtyProps?.options || prevOverrides.options !== undefined
              ? optionsVal
              : (f.options || ""),
            required: Boolean(f.required),
            hidden: Boolean(f.hidden),
            read_only: Boolean(f.read_only),
            custom_column: (isCustom || sectionLayoutChanged || dirtyProps.custom_column) ? effectiveCol : null,
            order: fIdx + 1
          };
        });

        return {
          key: secKey,
          label: secLabel,
          section_order: secIdx + 1,
          order: secIdx + 1,
          columns: numCols,
          hidden: Boolean(sec.hidden),
          read_only: Boolean(sec.read_only),
          mandatory: Boolean(sec.mandatory),
          is_custom: isCustomSection(sec),
          is_columns_customized: Boolean(sec.is_columns_customized),
          is_layout_customized: Boolean(sec.is_layout_customized),
          tab: sec.tab || null,
          tab_key: sec.tab_key || null,
          parent_key: sec.parent_key || null,
          is_sub_section: Boolean(sec.is_sub_section || sec.parent_key),
          fields: mappedFields
        };
      });

      const dedupedTabsToSave = [];
      tabs.forEach((t) => {
        const k = String(t?.key || t?.label || "").trim();
        const l = String(t?.label || t?.key || "").trim();
        const kn = normKey(k);
        const ln = normKey(l);
        if (!kn && !ln) return;
        const dup = dedupedTabsToSave.some(
          (x) => (kn && (normKey(x.key) === kn || normKey(x.label) === kn)) || (ln && (normKey(x.key) === ln || normKey(x.label) === ln))
        );
        if (!dup) dedupedTabsToSave.push({ key: k, label: l });
      });

      const centralPayload = {
        doctype: activeDocType,
        sections: layoutToSave,
        tabs: dedupedTabsToSave,
        property_setters: propertySettersToSave,
        custom_fields: allCustomFields,
        expected_revision: layoutRevisionRef.current,
        view_type: "form"
      };

      const saveRes = await fetch(`${API_BASE_URL}/customisation/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(centralPayload)
      });

      if (!saveRes.ok) {
        const errData = await saveRes.json().catch(() => ({}));
        if (saveRes.status === 409) {
          throw new Error(
            errData.detail ||
            "This layout was updated by another user. Click 'Reload' to load the latest revision before saving."
          );
        }
        throw new Error(errData.detail || `Failed to save customization (${saveRes.status})`);
      }

      const saveResData = await saveRes.json().catch(() => ({}));
      if (saveResData?.layout_revision !== undefined) {
        layoutRevisionRef.current = Number(saveResData.layout_revision);
      }

      // 0b. Persist any modified child-table DocType customizations globally
      const dirtyChildEntries = Object.entries(childTableMetaRef.current || {}).filter(
        ([, meta]) => meta && meta.dirty && meta.targetChildDt
      );
      for (const [fnNorm, meta] of dirtyChildEntries) {
        const childDt = meta.targetChildDt;
        const childList = childTableFieldsMap[fnNorm] || [];
        const ctCustomFields = [];
        const ctPropSetters = [];
        const ctMappedFields = childList.map((cf, cfIdx) => {
          const snk = toSnake(cf.fieldname).toLowerCase();
          const isCust = Boolean(cf.is_custom || cf.isCustom || !meta.schemaFieldnames?.has(snk));
          const prevOv = meta.initialOverrides?.[snk] || {};

          if (isCust) {
            ctCustomFields.push({
              fieldname: snk,
              label: cf.label || formatReadableName(snk),
              fieldtype: cf.fieldtype || "Data",
              options: cf.options || "",
              placeholder: cf.placeholder || "",
              default_value: cf.default_value || "",
              required: Boolean(cf.required),
              hidden: Boolean(cf.hidden),
              read_only: Boolean(cf.read_only),
              section: "main",
              order: cfIdx + 1
            });
          }

          if (cf.is_label_customized || prevOv.label !== undefined) {
            ctPropSetters.push({ doctype: childDt, fieldname: snk, property: "label", value: cf.label || formatReadableName(snk) });
          }
          ctPropSetters.push(
            { doctype: childDt, fieldname: snk, property: "hidden", value: cf.hidden ? "1" : "0" },
            { doctype: childDt, fieldname: snk, property: "required", value: cf.required ? "1" : "0" },
            { doctype: childDt, fieldname: snk, property: "read_only", value: cf.read_only ? "1" : "0" }
          );
          if ((cf.placeholder ?? "") !== "") {
            ctPropSetters.push({ doctype: childDt, fieldname: snk, property: "placeholder", value: String(cf.placeholder) });
          } else if (prevOv.placeholder !== undefined || cf._dirtyProps?.placeholder) {
            ctPropSetters.push({ doctype: childDt, fieldname: snk, property: "placeholder", value: "", delete: true });
          }
          if ((cf.default_value ?? "") !== "") {
            ctPropSetters.push({ doctype: childDt, fieldname: snk, property: "default_value", value: String(cf.default_value) });
          } else if (prevOv.default_value !== undefined || cf._dirtyProps?.default_value) {
            ctPropSetters.push({ doctype: childDt, fieldname: snk, property: "default_value", value: "", delete: true });
          }
          if (cf._dirtyProps?.options || isCust || prevOv.options !== undefined) {
            if ((cf.options ?? "") !== "") {
              ctPropSetters.push({ doctype: childDt, fieldname: snk, property: "options", value: String(cf.options) });
            } else if (prevOv.options !== undefined || cf._dirtyProps?.options) {
              ctPropSetters.push({ doctype: childDt, fieldname: snk, property: "options", value: "", delete: true });
            }
          }

          return {
            fieldname: snk,
            label: cf.label || formatReadableName(snk),
            is_label_customized: Boolean(cf.is_label_customized),
            is_custom: isCust,
            fieldtype: cf.fieldtype || "Data",
            options: cf.options || "",
            placeholder: cf.placeholder || "",
            default_value: cf.default_value || "",
            required: Boolean(cf.required),
            hidden: Boolean(cf.hidden),
            read_only: Boolean(cf.read_only),
            order: cfIdx + 1
          };
        });

        const ctLayout = [{
          key: "main",
          label: "Details",
          section_order: 1,
          order: 1,
          columns: 2,
          hidden: false,
          read_only: false,
          mandatory: false,
          is_custom: false,
          fields: ctMappedFields
        }];

        const ctSaveRes = await fetch(`${API_BASE_URL}/customisation/save`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            doctype: childDt,
            sections: ctLayout,
            tabs: [],
            property_setters: ctPropSetters,
            custom_fields: ctCustomFields
          })
        });
        if (!ctSaveRes.ok) {
          const errCt = await ctSaveRes.json().catch(() => ({}));
          throw new Error(errCt.detail || `Failed to save child table ${childDt} (${ctSaveRes.status})`);
        }
        meta.dirty = false;
        invalidateDocTypeCustomizationCache(childDt);
        try {
          const ctFreshRes = await fetch(
            `${API_BASE_URL}/customisation/resolve/${encodeURIComponent(childDt)}?_t=${Date.now()}`,
            {
              cache: "no-store",
              headers: token ? { Authorization: `Bearer ${token}`, "Cache-Control": "no-cache" } : { "Cache-Control": "no-cache" }
            }
          );
          if (ctFreshRes.ok) {
            const ctFresh = await ctFreshRes.json();
            primeDocTypeCustomizationCache(childDt, ctFresh);
            window.dispatchEvent(new CustomEvent("crm:layout_updated", {
              detail: { doctype: childDt, sections: ctFresh.sections || ctLayout, resolvedData: ctFresh }
            }));
          }
        } catch {
          window.dispatchEvent(new CustomEvent("crm:layout_updated", {
            detail: { doctype: childDt, sections: ctLayout }
          }));
        }
      }

      // 1. Invalidate existing cached customization state for this DocType
      invalidateDocTypeCustomizationCache(activeDocType);

      // 2. Fetch fresh authoritative configuration from backend so underlying forms receive complete metadata
      let resolvedData = null;
      let fetchedFresh = false;
      try {
        const resolveRes = await fetch(
          `${API_BASE_URL}/customisation/resolve/${encodeURIComponent(activeDocType)}?_t=${Date.now()}`,
          {
            cache: "no-store",
            headers: token ? { Authorization: `Bearer ${token}`, "Cache-Control": "no-cache" } : { "Cache-Control": "no-cache" }
          }
        );
        if (resolveRes.ok) {
          resolvedData = await resolveRes.json();
          fetchedFresh = Boolean(resolvedData && typeof resolvedData === "object");
        }
      } catch {
        /* fallback handled below */
      }

      if (fetchedFresh && resolvedData) {
        if (Array.isArray(resolvedData.sections)) {
          resolvedData.sections = resolvedData.sections.map((s, idx) => {
            const savedMatch = layoutToSave.find((l) => l.key === s.key);
            return {
              ...s,
              tab: s.tab || savedMatch?.tab || null,
              tab_key: s.tab_key || savedMatch?.tab_key || null,
              section_order: s.section_order ?? s.order ?? savedMatch?.section_order ?? (idx + 1),
              order: s.order ?? s.section_order ?? savedMatch?.order ?? (idx + 1)
            };
          });
        }
        if (!resolvedData.tabs || resolvedData.tabs.length === 0) {
          resolvedData.tabs = tabs.map(({ key, label }) => ({ key, label }));
        }
        primeDocTypeCustomizationCache(activeDocType, resolvedData);
      } else {
        resolvedData = {
          doctype: activeDocType,
          sections: layoutToSave,
          layout: layoutToSave,
          tabs: tabs.map(({ key, label }) => ({ key, label })),
          has_saved_layout: true,
          custom_fields: allCustomFields
        };
        primeDocTypeCustomizationCache(activeDocType, resolvedData);
      }

      // 3. Dispatch crm:layout_updated so all mounted forms/hooks apply the saved configuration immediately
      try {
        window.dispatchEvent(new CustomEvent("crm:layout_updated", {
          detail: {
            doctype: activeDocType,
            sections: resolvedData.sections || layoutToSave,
            tabs: resolvedData.tabs || tabs.map(({ key, label }) => ({ key, label })),
            resolvedData: resolvedData
          }
        }));
      } catch {
        /* ignore event dispatch errors */
      }

      // 4. Notify parent callbacks before closing
      await Promise.allSettled([
        Promise.resolve(onSave?.(resolvedData)),
        Promise.resolve(onSaveSuccess?.(resolvedData)),
        Promise.resolve(onLayoutSaved?.(resolvedData)),
        Promise.resolve(onSaveCustomization?.(resolvedData))
      ]);

      // 5. Show success alert & automatically close Customize Form modal
      showGlobalSaveAlert("Changes saved successfully!");
      onClose?.();
    } catch (e) {
      console.error("Save failed:", e);
      // Keep modal open and preserve user's unsaved changes on failure
      showToast(`✗ ${e.message || "Failed to save customization"}`, false);
    } finally {
      savingInFlightRef.current = false;
      setSaving(false);
    }
  };

  // ── Restore Defaults ("layout" vs "all") ──────────────────────────────────
  const handleRestoreDefaults = async (mode = "all") => {
    if (savingInFlightRef.current) return;
    const resetMode = mode === "layout" ? "layout" : "all";
    const targetDoc = activeDocType || doctype;
    const confirmMsg = resetMode === "layout"
      ? `Reset tab, section, and column arrangement for ${targetDoc} to canonical defaults? Your custom fields and label/required overrides will be kept.`
      : `Reset ALL customizations for ${targetDoc}? This will remove saved layout overrides, property setters, and custom fields for ${targetDoc} only.`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    savingInFlightRef.current = true;
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/customisation/reset/${encodeURIComponent(targetDoc)}?mode=${resetMode}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Failed to restore defaults (${res.status})`);
      }

      invalidateDocTypeCustomizationCache(targetDoc);
      layoutRevisionRef.current = 0;
      initialOverridesRef.current = {};
      setSelectedField(null);
      setShowAddField(null);
      setShowAddSection(false);
      setShowSectionMenu(null);
      setShowFieldMenu(null);
      setNewSectionLabel("");
      setNewField({ label: "", fieldtype: "Data", options: "", required: false });
      setDragState({ type: null, dragging: null, over: null, overTab: null });
      setActiveTabKey(null);
      setActiveSection(0);

      try {
        window.dispatchEvent(new CustomEvent("crm:layout_updated", {
          detail: { doctype: targetDoc, restored: true, mode: resetMode }
        }));
      } catch {
        /* ignore event dispatch errors */
      }

      await new Promise((resolve) => setTimeout(resolve, 60));
      await loadSections(resetMode === "all");
      showToast(
        resetMode === "layout"
          ? `✓ ${targetDoc} layout reset to canonical defaults (custom fields preserved)`
          : `✓ ${targetDoc} restored to clean defaults`
      );

      await Promise.allSettled([
        Promise.resolve(onSave?.()),
        Promise.resolve(onSaveSuccess?.()),
        Promise.resolve(onLayoutSaved?.()),
        Promise.resolve(onSaveCustomization?.())
      ]);
    } catch (e) {
      console.error("Restore failed:", e);
      showToast(`✗ ${e.message || "Restore defaults failed"}`, false);
    } finally {
      savingInFlightRef.current = false;
      setSaving(false);
    }
  };

  // ── Field Actions ─────────────────────────────────────────────────────────
  const handleAddField = () => {
    if (!newField.label.trim() || !showAddField) return;
    const rawBase = newField.label
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "")
      .replace(/^_+|_+$/g, "") || "custom_field";

    const existingFieldnames = new Set(schemaFieldnamesRef.current);
    sections.forEach((s) => {
      (s.fields || []).forEach((f) => {
        if (f.fieldname) existingFieldnames.add(String(f.fieldname).toLowerCase());
      });
    });

    // If the generated name collides with an existing standard or custom field, namespace with custom_
    let fieldname = existingFieldnames.has(rawBase.toLowerCase()) ? `custom_${rawBase}` : rawBase;
    let counter = 1;
    while (existingFieldnames.has(fieldname.toLowerCase())) {
      fieldname = `${rawBase}_${counter}`;
      counter += 1;
    }

    const targetSecIdx = showAddField.secIdx;
    const targetSec = sections[targetSecIdx];
    if (!targetSec) return;

    const targetCols = Math.max(1, parseInt(targetSec.columns, 10) || 2);
    const targetColIdx = getColumnIndex(showAddField.targetCustomCol || "col_0", 0, targetCols);
    const resolvedCol = `col_${targetColIdx}`;

    const field = {
      label: newField.label.trim(),
      fieldname,
      fieldtype: newField.fieldtype || "Data",
      options: newField.options || "",
      placeholder: "",
      default_value: "",
      required: Boolean(newField.required),
      hidden: false,
      read_only: false,
      is_custom: true,
      is_default: false,
      is_label_customized: true,
      custom_column: resolvedCol,
      order: (targetSec.fields || []).length + 1,
      _dirtyProps: { label: true, options: true }
    };

    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== targetSecIdx) return s;
        const sCols = Math.max(1, parseInt(s.columns, 10) || 2);
        const pinnedExisting = (s.fields || []).map((existing, idx) => {
          const exColIdx = getColumnIndex(existing.custom_column, idx, sCols);
          return existing.custom_column === `col_${exColIdx}`
            ? existing
            : { ...existing, custom_column: `col_${exColIdx}` };
        });
        return { ...s, is_layout_customized: true, fields: [...pinnedExisting, field] };
      })
    );

    setSelectedField({ secUid: targetSec._uid, fieldname: field.fieldname });
    setNewField({ label: "", fieldtype: "Data", options: "", required: false });
    setShowAddField(null);
    showToast(`✓ "${field.label}" added to Column ${targetColIdx + 1}`);
  };

  const handleDeleteField = (secIdx, fieldIdx) => {
    const sec = sections[secIdx];
    const field = sec?.fields?.[fieldIdx];
    if (!field) return;

    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        const sCols = Math.max(1, parseInt(s.columns, 10) || 2);
        const pinnedRemaining = (s.fields || [])
          .map((existing, idx) => {
            const exColIdx = getColumnIndex(existing.custom_column, idx, sCols);
            return existing.custom_column === `col_${exColIdx}`
              ? existing
              : { ...existing, custom_column: `col_${exColIdx}` };
          })
          .filter((_, fi) => fi !== fieldIdx);
        return { ...s, is_layout_customized: true, fields: pinnedRemaining };
      })
    );

    if (selectedField?.secUid === sec._uid && selectedField?.fieldname === field.fieldname) {
      setSelectedField(null);
    }
    showToast(`"${field.label}" removed`);
  };

  const updateFieldProp = (secIdx, fieldIdx, prop, value) => {
    setSections((prev) =>
      prev.map((sec, sIdx) => {
        if (sIdx !== secIdx) return sec;
        const fields = [...(sec.fields || [])];
        const existing = fields[fieldIdx];
        if (!existing) return sec;

        const nextField = {
          ...existing,
          [prop]: value,
          _dirtyProps: { ...(existing._dirtyProps || {}), [prop]: true },
          ...(prop === "label" ? { is_label_customized: true } : {})
        };
        fields[fieldIdx] = nextField;
        return { ...sec, fields };
      })
    );
  };

  const updateChildFieldProp = (tableFnNorm, childIdx, prop, value) => {
    if (childTableMetaRef.current[tableFnNorm]) {
      childTableMetaRef.current[tableFnNorm].dirty = true;
    }
    setChildTableFieldsMap((prev) => {
      const list = [...(prev[tableFnNorm] || [])];
      const existing = list[childIdx];
      if (!existing) return prev;
      list[childIdx] = {
        ...existing,
        [prop]: value,
        _dirtyProps: { ...(existing._dirtyProps || {}), [prop]: true },
        ...(prop === "label" ? { is_label_customized: true } : {})
      };
      return { ...prev, [tableFnNorm]: list };
    });
  };

  const handleAddChildField = (tableFnNorm) => {
    if (!showAddChildField || showAddChildField.tableFnNorm !== tableFnNorm) return;
    const rawLabel = (showAddChildField.label || "").trim();
    if (!rawLabel) return;
    const rawBase = rawLabel
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "")
      .replace(/^_+|_+$/g, "") || "custom_field";
    const existingList = childTableFieldsMap[tableFnNorm] || [];
    const schemaSet = childTableMetaRef.current[tableFnNorm]?.schemaFieldnames || new Set();
    const existingNames = new Set(schemaSet);
    existingList.forEach((f) => {
      if (f?.fieldname) existingNames.add(String(f.fieldname).toLowerCase());
    });
    let fieldname = existingNames.has(rawBase) ? `custom_${rawBase}` : rawBase;
    let counter = 1;
    while (existingNames.has(fieldname.toLowerCase())) {
      fieldname = `${rawBase}_${counter}`;
      counter += 1;
    }
    const newChild = {
      label: rawLabel,
      fieldname,
      fieldtype: showAddChildField.fieldtype || "Data",
      options: showAddChildField.options || "",
      placeholder: "",
      default_value: "",
      required: Boolean(showAddChildField.required),
      hidden: false,
      read_only: false,
      is_custom: true,
      is_default: false,
      is_label_customized: true,
      _dirtyProps: { label: true, options: true }
    };
    if (childTableMetaRef.current[tableFnNorm]) {
      childTableMetaRef.current[tableFnNorm].dirty = true;
    }
    setChildTableFieldsMap((prev) => ({
      ...prev,
      [tableFnNorm]: [...(prev[tableFnNorm] || []), newChild]
    }));
    setSelectedField(null);
    setSelectedChildField({ tableFnNorm, fieldname: newChild.fieldname });
    setShowAddChildField(null);
    showToast(`✓ "${newChild.label}" added to Table`);
  };

  const handleDeleteChildField = (tableFnNorm, childIdx) => {
    const list = childTableFieldsMap[tableFnNorm] || [];
    const cf = list[childIdx];
    if (!cf) return;
    if (childTableMetaRef.current[tableFnNorm]) {
      childTableMetaRef.current[tableFnNorm].dirty = true;
    }
    setChildTableFieldsMap((prev) => ({
      ...prev,
      [tableFnNorm]: (prev[tableFnNorm] || []).filter((_, i) => i !== childIdx)
    }));
    if (selectedChildField?.tableFnNorm === tableFnNorm && selectedChildField?.fieldname === cf.fieldname) {
      setSelectedChildField(null);
    }
    showToast(`"${cf.label || cf.fieldname}" removed`);
  };

  const handleMoveChildField = (tableFnNorm, fromIdx, toIdx) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    if (childTableMetaRef.current[tableFnNorm]) {
      childTableMetaRef.current[tableFnNorm].dirty = true;
    }
    setChildTableFieldsMap((prev) => {
      const list = [...(prev[tableFnNorm] || [])];
      if (fromIdx >= list.length || toIdx >= list.length) return prev;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...prev, [tableFnNorm]: list };
    });
  };

  // ── Section Actions & Reordering ──────────────────────────────────────────
  const handleRenameSection = (secIdx, newLabel) => {
    setSections((prev) =>
      prev.map((s, i) => (i === secIdx ? { ...s, label: newLabel } : s))
    );
  };

  const handleMoveSection = (secIdx, direction) => {
    const curEntryIdx = visibleSectionEntries.findIndex((e) => e.secIdx === secIdx);
    if (curEntryIdx === -1) return;
    const targetEntry = visibleSectionEntries[curEntryIdx + direction];
    if (!targetEntry) return;

    const targetSecIdx = targetEntry.secIdx;
    const movedUid = sections[secIdx]?._uid;
    const targetUid = sections[targetSecIdx]?._uid;

    setSections((prev) => {
      const next = [...prev];
      const fromIndex = next.findIndex((s) => s._uid === movedUid);
      const toIndex = next.findIndex((s) => s._uid === targetUid);
      if (fromIndex === -1 || toIndex === -1) return prev;

      const [item] = next.splice(fromIndex, 1);
      const newTo = next.findIndex((s) => s._uid === targetUid);
      next.splice(newTo >= 0 ? newTo : toIndex, 0, item);

      return next.map((s, idx) => ({
        ...s,
        section_order: idx + 1,
        order: idx + 1
      }));
    });

    if (movedUid) pendingScrollUidRef.current = movedUid;
    setShowSectionMenu(null);
    showToast(`✓ Section moved ${direction < 0 ? "up" : "down"}`);
  };

  const handleMoveSectionToTab = (secIdx, targetTab) => {
    const moved = sections[secIdx];
    if (!moved || !targetTab) return;

    const destTabKey = normKey(targetTab.key);
    const destTabLabel = targetTab.label;

    setSections((prev) => {
      const next = [...prev];
      const fromIndex = next.findIndex((s) => s._uid === moved._uid);
      if (fromIndex === -1) return prev;

      const [item] = next.splice(fromIndex, 1);
      const updatedItem = {
        ...item,
        tab: destTabLabel,
        tab_key: targetTab.key
      };

      let insertIndex = -1;
      for (let i = next.length - 1; i >= 0; i--) {
        const s = next[i];
        const sTabNorm = normKey(s.tab_key || s.tab);
        if (sTabNorm === destTabKey || sTabNorm === normKey(destTabLabel)) {
          insertIndex = i + 1;
          break;
        }
      }

      if (insertIndex === -1) {
        next.push(updatedItem);
      } else {
        next.splice(insertIndex, 0, updatedItem);
      }

      return next.map((s, idx) => ({
        ...s,
        section_order: idx + 1,
        order: idx + 1
      }));
    });

    setActiveTabKey(targetTab.key);
    if (moved._uid) pendingScrollUidRef.current = moved._uid;
    setShowSectionMenu(null);
    showToast(`✓ "${moved.label}" moved to tab "${destTabLabel}"`);
  };

  const handleDropSectionOnTab = (targetTab) => {
    if (!dragState.dragging || dragState.type !== "section") return;
    const fromSec = dragState.dragging.secIdx;
    handleMoveSectionToTab(fromSec, targetTab);
    setDragState({ type: null, dragging: null, over: null, overTab: null });
  };

  const handleTabDragStart = (tabIdx, e) => {
    e.stopPropagation();
    setDragState({ type: "tab", dragging: { tabIdx }, over: null });
    if (e?.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", `tab:${tabIdx}`);
    }
  };

  const handleTabDragOver = (e, targetTabIdx) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    if (dragState.type === "tab" && dragState.over?.tabIdx !== targetTabIdx) {
      setDragState((prev) => ({ ...prev, over: { tabIdx: targetTabIdx } }));
    }
  };

  const handleDropTab = (targetTabIdx, e) => {
    let fromTabIdx = dragState.dragging?.tabIdx;
    if ((fromTabIdx === undefined || fromTabIdx === null) && e?.dataTransfer) {
      try {
        const text = e.dataTransfer.getData("text/plain") || "";
        if (text.startsWith("tab:")) {
          fromTabIdx = parseInt(text.replace("tab:", ""), 10);
        }
      } catch { }
    }
    if (fromTabIdx === undefined || fromTabIdx === null || isNaN(fromTabIdx) || fromTabIdx === targetTabIdx) {
      setDragState({ type: null, dragging: null, over: null, overTab: null });
      return;
    }

    const nextTabs = [...tabs];
    const [movedTab] = nextTabs.splice(fromTabIdx, 1);
    nextTabs.splice(targetTabIdx, 0, movedTab);

    // Re-order sections according to the new tab sequence, preserving relative intra-tab order
    setSections((prevSecs) => {
      const tabOrderMap = new Map();
      nextTabs.forEach((t, idx) => {
        tabOrderMap.set(normKey(t.key), idx);
        tabOrderMap.set(normKey(t.label), idx);
      });

      const sorted = [...prevSecs].sort((a, b) => {
        const aTabNorm = normKey(a.tab_key || a.tab);
        const bTabNorm = normKey(b.tab_key || b.tab);
        const aTabOrder = tabOrderMap.has(aTabNorm) ? tabOrderMap.get(aTabNorm) : 9999;
        const bTabOrder = tabOrderMap.has(bTabNorm) ? tabOrderMap.get(bTabNorm) : 9999;

        if (aTabOrder !== bTabOrder) {
          return aTabOrder - bTabOrder;
        }
        const aOrder = a.section_order ?? a.order ?? 0;
        const bOrder = b.section_order ?? b.order ?? 0;
        return Number(aOrder) - Number(bOrder);
      });

      return sorted.map((s, idx) => ({
        ...s,
        section_order: idx + 1,
        order: idx + 1
      }));
    });

    setTabs(nextTabs);
    setActiveTabKey(movedTab.key);
    setDragState({ type: null, dragging: null, over: null, overTab: null });
    showToast(`✓ Tab "${movedTab.label}" moved to position ${targetTabIdx + 1}`);
  };

  const makeUniqueSectionKey = (label) => {
    const baseKey = String(label || "")
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_")
      .replace(/^_+|_+$/g, "") || `section_${Date.now()}`;
    const prefixed = baseKey.startsWith("custom_") ? baseKey : `custom_${baseKey}`;
    const existingKeys = new Set(sections.map((s) => normKey(s.key)));
    let candidate = prefixed;
    let counter = 1;
    while (existingKeys.has(normKey(candidate))) {
      candidate = `${prefixed}_${counter}`;
      counter += 1;
    }
    return candidate;
  };

  const handleAddSection = () => {
    if (!newSectionLabel.trim()) return;
    const label = newSectionLabel.trim();
    const cleanKey = makeUniqueSectionKey(label);
    const uid = makeUid(`sec_${cleanKey}`);
    const targetTab = activeTabObj;
    const newSec = {
      _uid: uid,
      key: cleanKey,
      label,
      fields: [],
      columns: 2,
      hidden: false,
      read_only: false,
      mandatory: false,
      is_custom: true,
      tab: targetTab ? targetTab.label : null,
      tab_key: targetTab ? targetTab.key : null
    };
    const nextIdx = sections.length;
    setSections((prev) => [...prev, newSec]);
    setActiveSection(nextIdx);
    setSelectedField(null);
    setShowAddField(null);
    setNewSectionLabel("");
    setShowAddSection(false);
    pendingScrollUidRef.current = uid;
    pendingFocusSectionUidRef.current = uid;
    showToast(`✓ Section "${newSec.label}" added`);
  };

  const handleAddSectionBelow = (secIdx) => {
    const label = "New Section";
    const cleanKey = makeUniqueSectionKey(label);
    const uid = makeUid(`sec_${cleanKey}`);
    const refSec = secIdx >= 0 ? sections[secIdx] : null;
    const targetTab = (refSec && (refSec.tab_key || refSec.tab))
      ? { key: refSec.tab_key || refSec.tab, label: refSec.tab || refSec.tab_key }
      : activeTabObj;
    const newSec = {
      _uid: uid,
      key: cleanKey,
      label,
      fields: [],
      columns: 2,
      hidden: false,
      read_only: false,
      mandatory: false,
      is_custom: true,
      tab: targetTab ? targetTab.label : null,
      tab_key: targetTab ? targetTab.key : null
    };
    setSections((prev) => {
      const next = [...prev];
      next.splice(secIdx + 1, 0, newSec);
      return next;
    });
    setActiveSection(secIdx + 1);
    setSelectedField(null);
    setShowAddField(null);
    setShowSectionMenu(null);
    pendingScrollUidRef.current = uid;
    pendingFocusSectionUidRef.current = uid;
    showToast("✓ Section added");
  };

  const changeSectionColumns = (secIdx, nextColsRaw) => {
    const nextCols = Math.max(1, parseInt(nextColsRaw, 10) || 2);
    setSections((prev) =>
      prev.map((s, i) => {
        if (i !== secIdx) return s;
        const currentCols = Math.max(1, parseInt(s.columns, 10) || 2);
        const updatedFields = (s.fields || []).map((f, idx) => {
          const curIdx = getColumnIndex(f.custom_column, idx, currentCols);
          if (nextCols > currentCols) {
            return f.custom_column ? f : { ...f, custom_column: `col_${curIdx}` };
          }
          if (curIdx >= nextCols) {
            return { ...f, custom_column: "col_0" };
          }
          return f.custom_column ? f : { ...f, custom_column: `col_${curIdx}` };
        });
        return { ...s, columns: nextCols, is_columns_customized: true, is_layout_customized: true, fields: updatedFields };
      })
    );
  };

  const handleAddColumn = (secIdx) => {
    const sec = sections[secIdx];
    const currentCols = Math.max(1, parseInt(sec?.columns, 10) || 2);
    const nextCols = currentCols + 1;
    changeSectionColumns(secIdx, nextCols);
    showToast(`✓ Added Column ${nextCols} to "${sec?.label || "Section"}"`);
  };

  const handleRemoveColumn = (secIdx) => {
    const sec = sections[secIdx];
    const currentCols = sec?.columns || 2;
    if (currentCols <= 1) {
      showToast("Minimum 1 column required per section", false);
      return;
    }
    const colToRemoveIdx = currentCols - 1;
    const fieldsInLastCol = (sec.fields || []).filter(
      (f, idx) => getColumnIndex(f.custom_column, idx, currentCols) === colToRemoveIdx
    );
    if (fieldsInLastCol.length > 0) {
      if (!window.confirm(`Column ${currentCols} contains ${fieldsInLastCol.length} field(s). Move them to Column 1 and remove Column ${currentCols}?`)) {
        return;
      }
    }
    const nextCols = currentCols - 1;
    changeSectionColumns(secIdx, nextCols);
    showToast(`✓ Removed column (now ${nextCols} column${nextCols > 1 ? "s" : ""})`);
  };

  const updateSectionProp = (secIdx, prop, value) => {
    if (prop === "columns") {
      changeSectionColumns(secIdx, value);
      return;
    }
    setSections((prev) =>
      prev.map((s, i) => (i === secIdx ? { ...s, [prop]: value } : s))
    );
  };

  const updateActiveSectionProp = (prop, value) => {
    updateSectionProp(activeSection, prop, value);
  };

  const handleDeleteSection = (secIdx) => {
    const sec = sections[secIdx];
    if (!sec) return;
    if (!isCustomSection(sec)) {
      showToast("Default sections cannot be removed — use Hidden to hide them.", false);
      return;
    }

    const standardFieldsInSec = (sec.fields || []).filter((f) => !f.is_custom);
    const customFieldsCount = (sec.fields || []).filter((f) => f.is_custom).length;
    const msg = standardFieldsInSec.length > 0
      ? `Delete section "${sec.label}"? Its ${customFieldsCount} custom field(s) will be removed and ${standardFieldsInSec.length} standard field(s) will be moved to another section.`
      : `Delete section "${sec.label}" and its custom fields?`;

    if (!window.confirm(msg)) return;

    if (selectedField?.secUid === sec._uid) {
      setSelectedField(null);
    }

    let chosenFallbackIdx = 0;
    setSections((prev) => {
      const remaining = prev.filter((_, i) => i !== secIdx);
      if (remaining.length > 0) {
        // Prefer a sibling section in the same tab so standard fields never jump across tabs
        const sameTabIdx = remaining.findIndex((s) =>
          (sec.tab_key || sec.tab)
            ? normKey(s.tab_key || s.tab) === normKey(sec.tab_key || sec.tab)
            : true
        );
        chosenFallbackIdx = sameTabIdx !== -1 ? sameTabIdx : Math.max(0, Math.min(secIdx - 1, remaining.length - 1));
        if (standardFieldsInSec.length > 0) {
          const fallbackSec = remaining[chosenFallbackIdx];
          const fallbackCols = fallbackSec.columns || 2;
          const existingFns = new Set((fallbackSec.fields || []).map((f) => normKey(f.fieldname)));
          const relocated = standardFieldsInSec
            .filter((f) => !existingFns.has(normKey(f.fieldname)))
            .map((f) => {
              const curCol = getColumnIndex(f.custom_column, 0, fallbackCols);
              return { ...f, custom_column: `col_${curCol}` };
            });
          remaining[chosenFallbackIdx] = {
            ...fallbackSec,
            fields: [...(fallbackSec.fields || []), ...relocated]
          };
        }
      }
      return remaining;
    });

    setActiveSection(chosenFallbackIdx);
    setShowSectionMenu(null);
    showToast(`✓ Section "${sec.label}" deleted`);
  };

  // ── Tab Management (New / Rename / Remove Empty Tab) ──────────────────────
  const handleAddTab = () => {
    const label = newTabLabel.trim();
    if (!label) return;
    const baseKey = toSnake(label) || `custom_tab_${Date.now()}`;
    let key = baseKey;
    let suffix = 1;
    while (tabs.some((t) => normKey(t.key) === normKey(key) || normKey(t.label) === normKey(label))) {
      if (tabs.some((t) => normKey(t.label) === normKey(label))) {
        showToast(`Tab "${label}" already exists`, false);
        return;
      }
      key = `${baseKey}_${suffix++}`;
    }
    const newTab = { key, label, section_keys: [], is_custom: true };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabKey(key);
    setShowAddTab(false);
    setNewTabLabel("");
    showToast(`✓ Tab "${label}" created`);
  };

  const handleCommitRenameTab = (tab) => {
    const nextLabel = editingTabLabel.trim();
    setEditingTabKey(null);
    setEditingTabLabel("");
    if (!nextLabel || nextLabel === tab.label) return;
    const duplicate = tabs.some(
      (t) => normKey(t.key) !== normKey(tab.key) && normKey(t.label) === normKey(nextLabel)
    );
    if (duplicate) {
      showToast(`Tab "${nextLabel}" already exists`, false);
      return;
    }
    setTabs((prev) => prev.map((t) => (normKey(t.key) === normKey(tab.key) ? { ...t, label: nextLabel } : t)));
    setSections((prev) =>
      prev.map((sec) => (doesSectionBelongToTab(sec, tab) ? { ...sec, tab: nextLabel, tab_key: tab.key } : sec))
    );
    showToast(`✓ Tab renamed to "${nextLabel}"`);
  };

  const handleDeleteTab = (tab) => {
    if (!tab) return;
    if (tabs.length <= 1) {
      showToast("At least one tab is required", false);
      return;
    }
    const tabSecCount = sections.filter((sec) => doesSectionBelongToTab(sec, tab)).length;
    if (tabSecCount > 0) {
      showToast("Move or delete sections in this tab before removing it", false);
      return;
    }
    const remaining = tabs.filter((t) => normKey(t.key) !== normKey(tab.key));
    setTabs(remaining);
    if (normKey(activeTabKey) === normKey(tab.key)) {
      const nextTab = remaining[0] || null;
      setActiveTabKey(nextTab?.key || null);
      if (nextTab) {
        const firstIdx = sections.findIndex((s) => doesSectionBelongToTab(s, nextTab));
        if (firstIdx >= 0) setActiveSection(firstIdx);
      }
    }
    showToast(`✓ Tab "${tab.label}" removed`);
  };

  // ── Drag & Drop (Fields & Sections) ──────────────────────────────────────
  const handleDragStart = (secIdx, fieldIdx, e) => {
    e.stopPropagation();
    setDragState({ type: "field", dragging: { secIdx, fieldIdx }, over: null });
    if (e?.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", `${secIdx}:${fieldIdx}`);
    }
  };

  const handleSectionDragStart = (secIdx, e) => {
    e.stopPropagation();
    setDragState({ type: "section", dragging: { secIdx }, over: null });
    if (e?.dataTransfer) {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", `section:${secIdx}`);
    }
  };

  const handleDragOver = (e, secIdx, fieldIdx) => {
    e.preventDefault();
    e.stopPropagation();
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
      const movedSec = sections[fromSec];
      if (!movedSec) return;
      if (fromSec === targetSecIdx) {
        setDragState({ type: null, dragging: null, over: null, overTab: null });
        return;
      }
      const targetSec = sections[targetSecIdx];
      const targetTab = targetSec?.tab || null;
      const targetTabKey = targetSec?.tab_key || null;

      setSections((prev) => {
        const next = [...prev];
        const [moved] = next.splice(fromSec, 1);
        const updatedMoved = {
          ...moved,
          tab: targetTab || moved.tab,
          tab_key: targetTabKey || moved.tab_key
        };

        const targetUid = targetSec?._uid;
        const newTargetIdx = next.findIndex((s) => s._uid === targetUid);
        const insertAt = newTargetIdx >= 0 ? newTargetIdx : targetSecIdx;
        next.splice(insertAt, 0, updatedMoved);

        return next.map((s, idx) => ({
          ...s,
          section_order: idx + 1,
          order: idx + 1
        }));
      });

      const movedUid = movedSec._uid;
      if (movedUid) pendingScrollUidRef.current = movedUid;
      setDragState({ type: null, dragging: null, over: null, overTab: null });
      return;
    }

    const { secIdx: fromSec, fieldIdx: fromField } = dragState.dragging;
    moveDraggedField(fromSec, fromField, targetSecIdx, targetFieldIdx, targetColKey);
  };

  const moveDraggedField = (fromSec, fromField, targetSecIdx, targetFieldIdx, targetColKey = null) => {
    const movedFieldName = sections[fromSec]?.fields?.[fromField]?.fieldname;
    const targetSecUid = sections[targetSecIdx]?._uid;
    const fromSecUid = sections[fromSec]?._uid;

    setSections((prev) => {
      const next = prev.map((s) => ({ ...s, fields: [...(s.fields || [])] }));
      const pinColumns = (section) => {
        const cols = Math.max(1, parseInt(section?.columns, 10) || 2);
        section.fields = section.fields.map((item, idx) =>
          item?.custom_column
            ? { ...item, custom_column: `col_${getColumnIndex(item.custom_column, idx, cols)}` }
            : { ...item, custom_column: `col_${idx % cols}` }
        );
      };

      if (!next[fromSec] || !next[targetSecIdx]) return prev;
      pinColumns(next[fromSec]);
      if (targetSecIdx !== fromSec) {
        pinColumns(next[targetSecIdx]);
      }

      const field = next[fromSec].fields[fromField];
      if (!field) return prev;

      const targetCols = Math.max(1, parseInt(next[targetSecIdx]?.columns, 10) || 2);
      const targetFieldCol = targetFieldIdx !== undefined
        ? next[targetSecIdx].fields[targetFieldIdx]?.custom_column
        : undefined;

      next[fromSec].fields.splice(fromField, 1);

      next[fromSec].is_layout_customized = true;
      next[targetSecIdx].is_layout_customized = true;

      const rawResolvedCol = targetColKey || targetFieldCol || "col_0";
      const clampedColIdx = getColumnIndex(rawResolvedCol, 0, targetCols);
      const fieldToInsert = {
        ...field,
        custom_column: `col_${clampedColIdx}`,
        _dirtyProps: { ...(field._dirtyProps || {}), custom_column: true }
      };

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

    if (movedFieldName && targetSecUid && selectedField?.fieldname === movedFieldName && selectedField?.secUid === fromSecUid) {
      setSelectedField({ secUid: targetSecUid, fieldname: movedFieldName });
    }
    setActiveSection(targetSecIdx);
    setDragState({ type: null, dragging: null, over: null });
  };

  const handleDropToEndOfSection = (e, targetSecIdx, targetColKey = null) => {
    e.preventDefault();
    if (!dragState.dragging || dragState.type !== "field") return;
    const { secIdx: fromSec, fieldIdx: fromField } = dragState.dragging;
    moveDraggedField(fromSec, fromField, targetSecIdx, undefined, targetColKey);
  };

  const handleDragEnd = () => setDragState({ type: null, dragging: null, over: null, overTab: null });

  if (!isOpen) return null;

  const currentSection = sections[activeSection] || null;
  let activeSelectedField = null;
  if (selectedChildField) {
    const cfList = childTableFieldsMap[selectedChildField.tableFnNorm] || [];
    const cIdx = cfList.findIndex((f) => f.fieldname === selectedChildField.fieldname);
    if (cIdx >= 0) {
      activeSelectedField = {
        ...cfList[cIdx],
        isChildField: true,
        tableFnNorm: selectedChildField.tableFnNorm,
        childIdx: cIdx
      };
    }
  } else if (selectedField) {
    const sIdx = sections.findIndex((s) => s._uid === selectedField.secUid);
    if (sIdx >= 0) {
      const fIdx = (sections[sIdx].fields || []).findIndex((f) => f.fieldname === selectedField.fieldname);
      if (fIdx >= 0) {
        activeSelectedField = { ...sections[sIdx].fields[fIdx], secIdx: sIdx, fieldIdx: fIdx };
      }
    }
  }

  const fieldTypeOptions = activeSelectedField && !FIELD_TYPES.includes(activeSelectedField.fieldtype)
    ? [...FIELD_TYPES, activeSelectedField.fieldtype]
    : FIELD_TYPES;

  const modalContent = (
    <>
      <style>{css}</style>

      <div
        className={`cfm-modal-backdrop ${isExpanded ? "cfm-is-expanded" : ""}`}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !savingInFlightRef.current) {
            onClose?.();
          }
        }}
      >
        <div
          className={`cfm-modal-container ${isExpanded ? "cfm-fullscreen" : "cfm-default-modal"}`}
          data-doctype={doctype} // [BRAND_DOCTYPE_EDIT]
          onClick={() => {
            setShowFieldMenu(null);
            setShowSectionMenu(null);
          }}
        >
          {/* ── 1. Top Header (~70px) ── */}
          <div className="cfm-top-header">
            {doctype === "Brand" && (
              <style>{`
                .cfm-modal-container[data-doctype="Brand"] .cfm-module-pill,
                .cfm-modal-container[data-doctype="Brand"] .cfm-btn,
                .cfm-modal-container[data-doctype="Brand"] .cfm-header-icon-btn,
                .cfm-modal-container[data-doctype="Brand"] .cfm-tab-add-btn,
                .cfm-modal-container[data-doctype="Brand"] .cfm-sidebar-add-btn,
                .cfm-modal-container[data-doctype="Brand"] .cfm-add-section-inline,
                .cfm-modal-container[data-doctype="Brand"] .cfm-field-type-badge,
                .cfm-modal-container[data-doctype="Brand"] .cfm-badge,
                .cfm-modal-container[data-doctype="Brand"] .cfm-input,
                .cfm-modal-container[data-doctype="Brand"] .cfm-select,
                .cfm-modal-container[data-doctype="Brand"] button {
                  border-radius: 6px !important;
                }
                .cfm-modal-container[data-doctype="Brand"] .cfm-btn-primary {
                  background: var(--clp-primary, #2563eb) !important;
                  border-color: var(--clp-primary, #2563eb) !important;
                  color: #ffffff !important;
                  box-shadow: 0 2px 6px var(--clp-primary-glow, rgba(37, 99, 235, 0.25)) !important;
                }
                .cfm-modal-container[data-doctype="Brand"] .cfm-btn-primary:hover:not(:disabled) {
                  background: var(--clp-primary-hover, #1d4ed8) !important;
                  border-color: var(--clp-primary-hover, #1d4ed8) !important;
                }
                .cfm-modal-container[data-doctype="Brand"] .cfm-module-pill {
                  background: var(--clp-primary-tint, #eff6ff) !important;
                  color: var(--clp-primary, #2563eb) !important;
                  border-color: var(--clp-primary, #2563eb) !important;
                }
              `}</style>
            )}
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
                  {normKey(activeDocType) !== normKey(doctype) && (
                    <span className="cfm-module-pill" style={{ background: "rgba(37, 99, 235, 0.14)", color: "var(--cfm-primary)", borderColor: "var(--cfm-primary)" }}>
                      {activeDocType}
                    </span>
                  )}
                </div>
                <span className="cfm-header-subtitle">
                  Build and organize the fields to collect {String(activeDocType || doctype).toLowerCase()} information.
                </span>
              </div>
            </div>

            <div className="cfm-header-actions">
              <button
                type="button"
                className="cfm-btn cfm-btn-ghost cfm-desktop-only"
                onClick={() => setIsExpanded((prev) => !prev)}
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

              <button
                type="button"
                className="cfm-btn cfm-btn-ghost"
                onClick={() => handleRestoreDefaults("layout")}
                disabled={saving}
                title="Reset tabs, sections, and columns while keeping custom fields"
              >
                {isMobile ? "Reset Layout" : "↺ Reset Layout"}
              </button>
              <button
                type="button"
                className="cfm-btn cfm-btn-ghost"
                onClick={() => handleRestoreDefaults("all")}
                disabled={saving}
                title="Remove all layout overrides, property setters, and custom fields"
              >
                {isMobile ? "⚠ Reset All" : "⚠ Reset All"}
              </button>
              <button
                type="button"
                className="cfm-btn cfm-btn-ghost"
                disabled={loading || saving}
                onClick={() => loadSections(false)}
                title="Discard unsaved changes"
              >
                ↺ Reload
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
              <button
                type="button"
                className="cfm-close-icon-btn"
                onClick={() => { if (!savingInFlightRef.current) onClose?.(); }}
                disabled={saving}
                title="Close Workspace"
              >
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
                    <span>Tabs</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        className="cfm-btn cfm-btn-ghost"
                        style={{ padding: "2px 6px", fontSize: "11px", height: 22 }}
                        onClick={() => {
                          setShowAddTab((prev) => !prev);
                          setNewTabLabel("");
                        }}
                        title="Add New Tab"
                      >
                        <Plus size={12} /> Tab
                      </button>
                      <span style={{ fontSize: "11px", fontWeight: "600", color: "var(--cfm-text-muted)" }}>
                        {tabs.length}
                      </span>
                      {isMobile && (
                        <button
                          type="button"
                          className="cfm-close-icon-btn cfm-mobile-only"
                          onClick={() => setShowLeftSidebar(false)}
                          title="Close Tabs"
                          style={{ width: 22, height: 22 }}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                  <span className="cfm-sidebar-desc">
                    {tabs.length > 0
                      ? (normKey(activeDocType) === normKey(doctype) ? "Select a form tab to customize" : `${activeDocType} tabs`)
                      : "This form has no tabs"}
                  </span>
                </div>

                {showAddTab && (
                  <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--cfm-border)" }}>
                    <input
                      autoFocus
                      className="cfm-text-input"
                      style={{ width: "100%", marginBottom: 6, height: "30px", fontSize: "12px" }}
                      placeholder="New tab name..."
                      value={newTabLabel}
                      onChange={(e) => setNewTabLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddTab();
                        if (e.key === "Escape") {
                          setShowAddTab(false);
                          setNewTabLabel("");
                        }
                      }}
                    />
                    <div style={{ display: "flex", gap: 5 }}>
                      <button
                        type="button"
                        className="cfm-btn cfm-btn-primary"
                        style={{ flex: 1, fontSize: "11.5px", padding: "4px 6px", justifyContent: "center" }}
                        onClick={handleAddTab}
                      >
                        Add Tab
                      </button>
                      <button
                        type="button"
                        className="cfm-btn cfm-btn-ghost"
                        style={{ flex: 1, fontSize: "11.5px", padding: "4px 6px", justifyContent: "center" }}
                        onClick={() => {
                          setShowAddTab(false);
                          setNewTabLabel("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="cfm-sections-nav-list">
                  {tabs.length === 0 ? (
                    <div
                      className="cfm-no-tabs-placeholder"
                      style={{
                        padding: "28px 12px",
                        textAlign: "center",
                        color: "var(--cfm-text-muted)",
                        fontSize: "12.5px",
                        fontWeight: "500"
                      }}
                    >
                      No Tabs
                    </div>
                  ) : (
                    tabs.map((tab, tIdx) => {
                      const isTabActive = activeTabObj && normKey(tab.key) === normKey(activeTabObj.key);
                      const isSectionDragTarget = dragState.type === "section" && dragState.overTab === tab.key;
                      const isTabDragTarget = dragState.type === "tab" && dragState.over?.tabIdx === tIdx;
                      const isTabDragging = dragState.type === "tab" && dragState.dragging?.tabIdx === tIdx;
                      const tabSecCount = sections.filter((sec) => doesSectionBelongToTab(sec, tab)).length;

                      return (
                        <div
                          key={tab.key || tIdx}
                          draggable={true}
                          onDragStart={(e) => handleTabDragStart(tIdx, e)}
                          onDragEnd={handleDragEnd}
                          className={`cfm-section-nav-card cfm-tab-nav-card ${isTabActive ? "active" : ""} ${isSectionDragTarget ? "cfm-tab-drag-target" : ""} ${isTabDragTarget ? "is-drag-over-tab" : ""} ${isTabDragging ? "is-dragging" : ""}`}
                          role="tab"
                          aria-selected={isTabActive}
                          onDragOver={(e) => {
                            if (dragState.type === "tab") {
                              handleTabDragOver(e, tIdx);
                            } else if (dragState.type === "section") {
                              e.preventDefault();
                              e.stopPropagation();
                              if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                              if (dragState.overTab !== tab.key) {
                                setDragState((prev) => ({ ...prev, overTab: tab.key }));
                              }
                            }
                          }}
                          onDragLeave={(e) => {
                            if (dragState.type === "tab") {
                              e.preventDefault();
                              if (dragState.over?.tabIdx === tIdx) {
                                setDragState((prev) => ({ ...prev, over: null }));
                              }
                            } else if (dragState.type === "section") {
                              e.preventDefault();
                              if (dragState.overTab === tab.key) {
                                setDragState((prev) => ({ ...prev, overTab: null }));
                              }
                            }
                          }}
                          onDrop={(e) => {
                            const isTabDrag = dragState.type === "tab" || Boolean(e.dataTransfer?.getData("text/plain")?.startsWith("tab:"));
                            if (isTabDrag) {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDropTab(tIdx, e);
                            } else if (dragState.type === "section") {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDropSectionOnTab(tab);
                            }
                          }}
                          onClick={() => {
                            setActiveTabKey(tab.key);
                            setSelectedField(null);
                            setShowAddField(null);
                            const firstSecIdx = sections.findIndex((sec) => doesSectionBelongToTab(sec, tab));
                            if (firstSecIdx >= 0) {
                              setActiveSection(firstSecIdx);
                            }
                            if (isMobile) setShowLeftSidebar(false);
                            if (builderContainerRef.current) {
                              builderContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
                            }
                          }}
                        >
                          <span
                            style={{ cursor: "grab", display: "flex", alignItems: "center", color: "var(--cfm-text-muted)", marginRight: 2 }}
                            title="Drag tab to reorder"
                          >
                            <GripVertical size={13} />
                          </span>
                          <span className="cfm-section-number-pill">
                            {String(tIdx + 1).padStart(2, "0")}
                          </span>
                          <span style={{ color: isTabActive ? "var(--cfm-primary)" : "var(--cfm-text-muted)", display: "flex", alignItems: "center" }}>
                            <Layers size={14} />
                          </span>
                          {editingTabKey && normKey(editingTabKey) === normKey(tab.key) ? (
                            <input
                              autoFocus
                              className="cfm-text-input"
                              style={{ flex: 1, minWidth: 0, height: "24px", fontSize: "12px", padding: "2px 6px" }}
                              value={editingTabLabel}
                              onClick={(e) => e.stopPropagation()}
                              onMouseDown={(e) => e.stopPropagation()}
                              onChange={(e) => setEditingTabLabel(e.target.value)}
                              onBlur={() => handleCommitRenameTab(tab)}
                              onKeyDown={(e) => {
                                e.stopPropagation();
                                if (e.key === "Enter") handleCommitRenameTab(tab);
                                if (e.key === "Escape") {
                                  setEditingTabKey(null);
                                  setEditingTabLabel("");
                                }
                              }}
                            />
                          ) : (
                            <span
                              style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                setEditingTabKey(tab.key);
                                setEditingTabLabel(tab.label);
                              }}
                              title="Double-click to rename tab"
                            >
                              {tab.label}
                            </span>
                          )}
                          <button
                            type="button"
                            className="cfm-icon-mini-btn"
                            title="Rename Tab"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingTabKey(tab.key);
                              setEditingTabLabel(tab.label);
                            }}
                            style={{ background: "transparent", border: "none", color: "var(--cfm-text-muted)", padding: 2, cursor: "pointer", display: "flex", alignItems: "center" }}
                          >
                            <Edit3 size={11} />
                          </button>
                          {tabSecCount === 0 && tabs.length > 1 && (
                            <button
                              type="button"
                              className="cfm-icon-mini-btn"
                              title="Remove Empty Tab"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTab(tab);
                              }}
                              style={{ background: "transparent", border: "none", color: "#ef4444", padding: 2, cursor: "pointer", display: "flex", alignItems: "center" }}
                            >
                              <Trash2 size={11} />
                            </button>
                          )}
                          <span className="nav-count-badge" title={`${tabSecCount} section(s)`}>
                            {isSectionDragTarget ? "Drop" : tabSecCount}
                          </span>
                        </div>
                      );
                    })
                  )}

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
                          if (e.key === "Escape") {
                            setShowAddSection(false);
                            setNewSectionLabel("");
                          }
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
                          onClick={() => {
                            setShowAddSection(false);
                            setNewSectionLabel("");
                          }}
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

                <div className="cfm-sidebar-tip-card">
                  <div className="cfm-tip-title">
                    <Lightbulb size={12} /> Tip
                  </div>
                  <div className="cfm-tip-text">
                    Drag sections or fields to reorder. Changes apply globally to all {activeDocType} forms.
                  </div>
                </div>
              </div>
            )}

            {/* ── 3. Center Main Form Field Builder ── */}
            <div
              ref={builderContainerRef}
              className="cfm-main-builder"
              onScroll={handleBuilderScroll}
            >
              {loading ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "350px", color: "var(--cfm-text-muted)", gap: "10px" }}>
                  <Loader2 size={24} style={{ animation: "cfm-spin 1s linear infinite" }} />
                  <span style={{ fontSize: "13px" }}>Loading {activeDocType} fields…</span>
                </div>
              ) : visibleSectionEntries.length === 0 ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "350px", color: "var(--cfm-text-muted)", gap: "10px" }}>
                  <FileText size={28} />
                  <span style={{ fontSize: "13px" }}>
                    {activeTabObj ? `No sections in "${activeTabObj.label}" tab.` : `No fields available for ${activeDocType}.`}
                  </span>
                  <button
                    type="button"
                    className="cfm-btn cfm-btn-primary"
                    onClick={() => handleAddSectionBelow(-1)}
                  >
                    <Plus size={14} /> Add Section
                  </button>
                </div>
              ) : (
                visibleSectionEntries.map(({ sec, secIdx }) => {
                  const isSecActive = activeSection === secIdx;
                  const isCanvasMenuOpen = showSectionMenu?.index === secIdx && showSectionMenu?.source === "canvas";
                  const isSecDragging = dragState.type === "section" && dragState.dragging?.secIdx === secIdx;
                  const isSecOver = dragState.type === "section" && dragState.over?.secIdx === secIdx;
                  const isSubSection = Boolean(sec.is_sub_section || sec.parent_key);

                  const numCols = Math.min(4, Math.max(1, parseInt(sec.columns, 10) || 2));
                  const columnBuckets = Array.from({ length: numCols }, () => []);
                  (sec.fields || []).forEach((field, flatIdx) => {
                    const cIdx = getColumnIndex(field.custom_column, flatIdx, numCols);
                    columnBuckets[cIdx].push({ field, flatIdx });
                  });

                  return (
                    <div
                      key={sec._uid}
                      ref={(el) => {
                        if (el) sectionRefs.current[sec._uid] = el;
                        else delete sectionRefs.current[sec._uid];
                      }}
                      className={`cfm-section-wrapper ${isSecActive ? "active-section-box" : ""} ${isSecDragging ? "is-dragging" : ""} ${isSecOver ? "is-drag-over" : ""}`}
                      onClick={() => setActiveSection(secIdx)}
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
                        opacity: sec.hidden ? 0.55 : 1,
                        ...(isSubSection ? {
                          marginLeft: "18px",
                          borderLeft: "3px solid var(--cfm-primary)"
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
                            {String(secIdx + 1).padStart(2, "0")}
                          </span>
                          <input
                            className="cfm-section-title-input"
                            value={sec.label}
                            size={Math.max(12, (sec.label || "").length + 2)}
                            onChange={(e) => handleRenameSection(secIdx, e.target.value)}
                            title="Click to rename section"
                          />
                          {isSubSection && (
                            <span style={{ fontSize: "10px", color: "var(--cfm-primary)", background: "var(--cfm-primary-tint)", padding: "1px 6px", borderRadius: "4px", fontWeight: "600" }}>
                              Subsection of {sec.parent_key || "Parent"}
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
                          {sec.mandatory && (
                            <span style={{ fontSize: "10.5px", color: "#f59e0b", background: "rgba(245, 158, 11, 0.15)", padding: "1px 6px", borderRadius: "4px", fontWeight: "600" }}>
                              Mandatory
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

                              {(() => {
                                const curEntryIdx = visibleSectionEntries.findIndex((e) => e.secIdx === secIdx);
                                const canMoveUp = curEntryIdx > 0;
                                const canMoveDown = curEntryIdx !== -1 && curEntryIdx < visibleSectionEntries.length - 1;
                                return (
                                  <>
                                    <button
                                      type="button"
                                      className="cfm-menu-action-item"
                                      disabled={!canMoveUp}
                                      onClick={() => { setShowSectionMenu(null); handleMoveSection(secIdx, -1); }}
                                    >
                                      <ArrowUp size={13} /> Move Up
                                    </button>
                                    <button
                                      type="button"
                                      className="cfm-menu-action-item"
                                      disabled={!canMoveDown}
                                      onClick={() => { setShowSectionMenu(null); handleMoveSection(secIdx, 1); }}
                                    >
                                      <ArrowDown size={13} /> Move Down
                                    </button>
                                  </>
                                );
                              })()}

                              {tabs.length > 1 && (
                                <>
                                  <div className="cfm-menu-group-label" style={{ marginTop: 4 }}>MOVE TO TAB</div>
                                  {tabs
                                    .filter((t) => normKey(t.key) !== normKey(sec.tab_key || sec.tab))
                                    .map((t) => (
                                      <button
                                        key={t.key}
                                        type="button"
                                        className="cfm-menu-action-item"
                                        onClick={() => {
                                          setShowSectionMenu(null);
                                          handleMoveSectionToTab(secIdx, t);
                                        }}
                                      >
                                        <Layers size={13} /> {t.label}
                                      </button>
                                    ))}
                                </>
                              )}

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
                              setActiveSection(secIdx);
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
                      <div className="cfm-builder-grid-scroll">
                        <div
                          className={`cfm-builder-grid${numCols >= 2 ? " cfm-grid-multi" : ""}${numCols >= 4 ? " cfm-grid-compact" : ""}`}
                          style={{
                            gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                            columnGap: numCols >= 5 ? "8px" : numCols === 4 ? "12px" : "16px",
                            rowGap: "14px"
                          }}
                        >
                          {columnBuckets.map((colFields, colIdx) => {
                            const colKey = `col_${colIdx}`;
                            const isColDragOver =
                              dragState.type === "field" &&
                              dragState.over?.secIdx === secIdx &&
                              dragState.over?.colIdx === colIdx;
                            const isAddingInThisCol =
                              showAddField?.secIdx === secIdx &&
                              (showAddField?.targetCustomCol || "col_0") === colKey;

                            return (
                              <div
                                key={colKey}
                                data-column-key={colKey}
                                className={`cfm-column-track ${isColDragOver ? "is-col-drag-over" : ""}`}
                                onDragOver={(e) => {
                                  if (dragState.type === "field") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
                                    setDragState((prev) => ({ ...prev, over: { secIdx, colIdx } }));
                                  }
                                }}
                                onDrop={(e) => {
                                  if (dragState.type === "field") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleDropToEndOfSection(e, secIdx, colKey);
                                  }
                                }}
                              >
                                <div className="cfm-column-header-pill">
                                  <span>Column {colIdx + 1}</span>
                                  <span style={{ fontSize: "10px", color: "var(--cfm-text-muted)" }}>
                                    {colFields.length} field{colFields.length !== 1 ? "s" : ""}
                                  </span>
                                </div>

                                {colFields.length === 0 ? (
                                  <div className="cfm-empty-column-box">
                                    <Columns size={16} color="var(--cfm-primary)" style={{ opacity: 0.7 }} />
                                    <div className="cfm-empty-column-title">Empty Column {colIdx + 1}</div>
                                    <div className="cfm-empty-column-desc">Drag fields here or add below</div>
                                  </div>
                                ) : (
                                  colFields.map(({ field, flatIdx: fi }) => {
                                    const isDragging =
                                      dragState.type === "field" &&
                                      dragState.dragging?.secIdx === secIdx &&
                                      dragState.dragging?.fieldIdx === fi;
                                    const isDragOver =
                                      dragState.type === "field" &&
                                      dragState.over?.secIdx === secIdx &&
                                      dragState.over?.fieldIdx === fi;
                                    const isSelected =
                                      selectedField?.secUid === sec._uid &&
                                      selectedField?.fieldname === field.fieldname;
                                    const isMenuOpen =
                                      showFieldMenu?.secIdx === secIdx &&
                                      showFieldMenu?.fieldIdx === fi;
                                    const isCheck = field.fieldtype === "Check";
                                    const isTextarea = ["Text", "Small Text", "Long Text", "Text Editor"].includes(field.fieldtype);
                                    const effectiveReq = Boolean(field.required || sec.mandatory);
                                    const effectiveRo = Boolean(field.read_only || sec.read_only);
                                    const placeholderPreview = field.placeholder
                                      ? field.placeholder
                                      : ["Select", "Link"].includes(field.fieldtype)
                                        ? `Select ${field.label}...`
                                        : `Enter ${String(field.label || "").toLowerCase()}...`;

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
                                          setSelectedField({ secUid: sec._uid, fieldname: field.fieldname });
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
                                            {effectiveReq && (
                                              <span className="cfm-card-req-star" title="Required">*</span>
                                            )}
                                            {effectiveRo && (
                                              <Lock size={10} color="var(--cfm-text-muted)" title="Read Only" style={{ flexShrink: 0 }} />
                                            )}
                                            {field.hidden && (
                                              <EyeOff size={10} color="#ef4444" title="Hidden" style={{ flexShrink: 0 }} />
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
                                                    setActiveSection(secIdx);
                                                    setSelectedField({ secUid: sec._uid, fieldname: field.fieldname });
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

                                        {isCheck ? (
                                          <div className="cfm-card-preview-input is-checkbox">
                                            <input type="checkbox" readOnly style={{ width: 14, height: 14, accentColor: "#0284c7", pointerEvents: "none" }} />
                                            <span style={{ fontSize: "12px", color: "var(--cfm-text-secondary)" }}>{field.label}</span>
                                          </div>
                                        ) : field.fieldtype === "Table" ? (() => {
                                          const fnNorm = normKey(field.fieldname);
                                          const childFields = childTableFieldsMap[fnNorm] || field.columns || [];
                                          const isAddingHere = showAddChildField?.tableFnNorm === fnNorm;
                                          return (
                                            <div
                                              style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "8px",
                                                marginTop: "6px",
                                                paddingTop: "8px",
                                                borderTop: "1px dashed var(--cfm-border)"
                                              }}
                                              onClick={(e) => e.stopPropagation()}
                                            >
                                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--cfm-text-muted)" }}>
                                                  Table
                                                </span>
                                                <button
                                                  type="button"
                                                  className="cfm-btn cfm-btn-ghost"
                                                  style={{ padding: "2px 8px", fontSize: "11px", height: "24px" }}
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setShowAddChildField({
                                                      tableFnNorm: fnNorm,
                                                      label: "",
                                                      fieldtype: "Data",
                                                      options: "",
                                                      required: false
                                                    });
                                                  }}
                                                >
                                                  <Plus size={11} /> Add Field
                                                </button>
                                              </div>

                                              {childFields.length === 0 ? (
                                                <div className="cfm-card-preview-input">
                                                  <span className="cfm-card-preview-text">Table ({field.options || field.label})</span>
                                                </div>
                                              ) : (
                                                childFields.map((cf, cfIdx) => {
                                                  const cfIsCheck = cf.fieldtype === "Check" || cf.fieldtype === "Checkbox";
                                                  const cfIsTextarea = ["Text", "Small Text", "Long Text", "Text Editor"].includes(cf.fieldtype);
                                                  const cfPlaceholder = cf.placeholder
                                                    ? cf.placeholder
                                                    : ["Select", "Link"].includes(cf.fieldtype)
                                                      ? `Select ${cf.label || cf.fieldname}...`
                                                      : `Enter ${String(cf.label || cf.fieldname || "").toLowerCase()}...`;
                                                  const isCfSelected =
                                                    selectedChildField?.tableFnNorm === fnNorm &&
                                                    selectedChildField?.fieldname === cf.fieldname;
                                                  const cfMenuKey = `${fnNorm}:${cf.fieldname}`;
                                                  const isCfMenuOpen = showChildFieldMenu === cfMenuKey;

                                                  return (
                                                    <div
                                                      key={cf.fieldname}
                                                      draggable
                                                      onDragStart={(e) => {
                                                        e.stopPropagation();
                                                        setDragChildState({ tableFnNorm: fnNorm, fromIdx: cfIdx, overIdx: cfIdx });
                                                        e.dataTransfer?.setData("text/plain", `child:${fnNorm}:${cfIdx}`);
                                                      }}
                                                      onDragOver={(e) => {
                                                        if (dragChildState?.tableFnNorm === fnNorm) {
                                                          e.preventDefault();
                                                          e.stopPropagation();
                                                          if (dragChildState.overIdx !== cfIdx) {
                                                            setDragChildState((prev) => ({ ...prev, overIdx: cfIdx }));
                                                          }
                                                        }
                                                      }}
                                                      onDrop={(e) => {
                                                        if (dragChildState?.tableFnNorm === fnNorm) {
                                                          e.preventDefault();
                                                          e.stopPropagation();
                                                          handleMoveChildField(fnNorm, dragChildState.fromIdx, cfIdx);
                                                          setDragChildState(null);
                                                        }
                                                      }}
                                                      onDragEnd={() => setDragChildState(null)}
                                                      className={`cfm-field-builder-card ${isCfSelected ? "selected" : ""} ${
                                                        dragChildState?.tableFnNorm === fnNorm && dragChildState?.overIdx === cfIdx && dragChildState?.fromIdx !== cfIdx
                                                          ? "is-drag-over"
                                                          : ""
                                                      }`}
                                                      style={{
                                                        margin: 0,
                                                        opacity: cf.hidden ? 0.45 : 1,
                                                        cursor: "pointer"
                                                      }}
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedField(null);
                                                        setSelectedChildField({ tableFnNorm: fnNorm, fieldname: cf.fieldname });
                                                        setShowChildFieldMenu(null);
                                                        if (isMobile) setShowMobileProps(true);
                                                      }}
                                                    >
                                                      <div className="cfm-card-top-row">
                                                        <div className="cfm-card-label-box">
                                                          <span className="cfm-card-drag-grip" title="Drag to reorder">
                                                            <GripVertical size={12} />
                                                          </span>
                                                          <span className="cfm-card-label-text" title={cf.label || cf.fieldname}>
                                                            {cf.label || cf.fieldname}
                                                          </span>
                                                          {cf.required && (
                                                            <span className="cfm-card-req-star" title="Required">*</span>
                                                          )}
                                                          {cf.read_only && (
                                                            <Lock size={10} color="var(--cfm-text-muted)" title="Read Only" style={{ flexShrink: 0 }} />
                                                          )}
                                                          {cf.hidden && (
                                                            <EyeOff size={10} color="#ef4444" title="Hidden" style={{ flexShrink: 0 }} />
                                                          )}
                                                        </div>
                                                        <div style={{ display: "flex", alignItems: "center", gap: 4, position: "relative" }}>
                                                          <div className="cfm-card-type-pill">
                                                            {getFieldTypeIcon(cf.fieldtype || "Data")}
                                                            <span>{cf.fieldtype || "Data"}</span>
                                                          </div>
                                                          <button
                                                            type="button"
                                                            className="cfm-card-menu-btn"
                                                            onClick={(e) => {
                                                              e.stopPropagation();
                                                              setShowChildFieldMenu(isCfMenuOpen ? null : cfMenuKey);
                                                            }}
                                                            title="Field actions"
                                                          >
                                                            <MoreVertical size={12} />
                                                          </button>
                                                          {isCfMenuOpen && (
                                                            <div className="cfm-field-action-popover" onClick={(e) => e.stopPropagation()}>
                                                              <button
                                                                type="button"
                                                                className="cfm-menu-action-item"
                                                                onClick={() => {
                                                                  setShowChildFieldMenu(null);
                                                                  setSelectedField(null);
                                                                  setSelectedChildField({ tableFnNorm: fnNorm, fieldname: cf.fieldname });
                                                                  if (isMobile) setShowMobileProps(true);
                                                                }}
                                                              >
                                                                <Edit3 size={12} /> Edit Properties
                                                              </button>
                                                              {cf.is_custom && (
                                                                <button
                                                                  type="button"
                                                                  className="cfm-menu-action-item"
                                                                  style={{ color: "#ef4444" }}
                                                                  onClick={() => {
                                                                    setShowChildFieldMenu(null);
                                                                    handleDeleteChildField(fnNorm, cfIdx);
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
                                                                  setShowChildFieldMenu(null);
                                                                  updateChildFieldProp(fnNorm, cfIdx, "hidden", !cf.hidden);
                                                                }}
                                                              >
                                                                {cf.hidden ? <Eye size={12} /> : <EyeOff size={12} />}
                                                                {cf.hidden ? "Unhide" : "Hide"}
                                                              </button>
                                                              <button
                                                                type="button"
                                                                className="cfm-menu-action-item"
                                                                onClick={() => {
                                                                  setShowChildFieldMenu(null);
                                                                  updateChildFieldProp(fnNorm, cfIdx, "read_only", !cf.read_only);
                                                                }}
                                                              >
                                                                {cf.read_only ? <Unlock size={12} /> : <Lock size={12} />}
                                                                {cf.read_only ? "Remove Read Only" : "Make Read Only"}
                                                              </button>
                                                              <button
                                                                type="button"
                                                                className="cfm-menu-action-item"
                                                                onClick={() => {
                                                                  setShowChildFieldMenu(null);
                                                                  updateChildFieldProp(fnNorm, cfIdx, "required", !cf.required);
                                                                }}
                                                              >
                                                                <CheckSquare size={12} />
                                                                {cf.required ? "Make Optional" : "Make Mandatory"}
                                                              </button>
                                                            </div>
                                                          )}
                                                        </div>
                                                      </div>

                                                      {cfIsCheck ? (
                                                        <div className="cfm-card-preview-input is-checkbox">
                                                          <input type="checkbox" readOnly style={{ width: 14, height: 14, accentColor: "#0284c7", pointerEvents: "none" }} />
                                                          <span style={{ fontSize: "12px", color: "var(--cfm-text-secondary)" }}>{cf.label || cf.fieldname}</span>
                                                        </div>
                                                      ) : cfIsTextarea ? (
                                                        <div className="cfm-card-preview-input is-textarea">
                                                          <span className="cfm-card-preview-text" style={{ fontSize: "12px" }}>{cfPlaceholder}</span>
                                                        </div>
                                                      ) : (
                                                        <div className="cfm-card-preview-input">
                                                          <span className="cfm-card-preview-text">{cfPlaceholder}</span>
                                                          {["Select", "Link"].includes(cf.fieldtype) ? (
                                                            <ChevronDown size={14} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
                                                          ) : cf.fieldtype === "Date" || cf.fieldtype === "Datetime" ? (
                                                            <Calendar size={14} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
                                                          ) : null}
                                                        </div>
                                                      )}
                                                    </div>
                                                  );
                                                })
                                              )}

                                              {isAddingHere && (
                                                <div
                                                  className="cfm-inline-add-box"
                                                  style={{ marginTop: 4 }}
                                                  onClick={(e) => e.stopPropagation()}
                                                >
                                                  <div className="cfm-inline-add-grid">
                                                    <input
                                                      autoFocus
                                                      className="cfm-text-input"
                                                      placeholder="Child field label..."
                                                      value={showAddChildField.label}
                                                      onChange={(e) => setShowAddChildField((prev) => ({ ...prev, label: e.target.value }))}
                                                      onKeyDown={(e) => {
                                                        if (e.key === "Enter") handleAddChildField(fnNorm);
                                                        if (e.key === "Escape") setShowAddChildField(null);
                                                      }}
                                                    />
                                                    <select
                                                      className="cfm-select-input"
                                                      value={showAddChildField.fieldtype}
                                                      onChange={(e) => setShowAddChildField((prev) => ({ ...prev, fieldtype: e.target.value }))}
                                                    >
                                                      {FIELD_TYPES.filter((t) => t !== "Table").map((t) => (
                                                        <option key={t} value={t}>{t}</option>
                                                      ))}
                                                    </select>
                                                  </div>
                                                  {showAddChildField.fieldtype === "Select" && (
                                                    <textarea
                                                      className="cfm-textarea-input"
                                                      style={{ marginTop: 6, minHeight: 54 }}
                                                      placeholder={"Options (one per line)"}
                                                      value={showAddChildField.options}
                                                      onChange={(e) => setShowAddChildField((prev) => ({ ...prev, options: e.target.value }))}
                                                    />
                                                  )}
                                                  {showAddChildField.fieldtype === "Link" && (
                                                    <input
                                                      className="cfm-text-input"
                                                      style={{ marginTop: 6 }}
                                                      placeholder="Target DocType (e.g. Warehouse)"
                                                      value={showAddChildField.options}
                                                      onChange={(e) => setShowAddChildField((prev) => ({ ...prev, options: e.target.value }))}
                                                    />
                                                  )}
                                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                                                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "12px", color: "var(--cfm-text-secondary)" }}>
                                                      <input
                                                        type="checkbox"
                                                        checked={Boolean(showAddChildField.required)}
                                                        onChange={(e) => setShowAddChildField((prev) => ({ ...prev, required: e.target.checked }))}
                                                      />
                                                      Required
                                                    </label>
                                                    <div style={{ display: "flex", gap: 6 }}>
                                                      <button
                                                        type="button"
                                                        className="cfm-btn cfm-btn-ghost"
                                                        style={{ fontSize: "11.5px", padding: "4px 10px" }}
                                                        onClick={() => setShowAddChildField(null)}
                                                      >
                                                        Cancel
                                                      </button>
                                                      <button
                                                        type="button"
                                                        className="cfm-btn cfm-btn-primary"
                                                        style={{ fontSize: "11.5px", padding: "4px 12px" }}
                                                        onClick={() => handleAddChildField(fnNorm)}
                                                      >
                                                        Add
                                                      </button>
                                                    </div>
                                                  </div>
                                                </div>
                                              )}
                                            </div>
                                          );
                                        })() : isTextarea ? (
                                          <div className="cfm-card-preview-input is-textarea">
                                            <span className="cfm-card-preview-text" style={{ fontSize: "12px" }}>{placeholderPreview}</span>
                                          </div>
                                        ) : (
                                          <div className="cfm-card-preview-input">
                                            <span className="cfm-card-preview-text">{placeholderPreview}</span>
                                            {["Select", "Link"].includes(field.fieldtype) ? (
                                              <ChevronDown size={14} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
                                            ) : field.fieldtype === "Date" || field.fieldtype === "Datetime" ? (
                                              <Calendar size={14} color="var(--cfm-text-muted)" style={{ flexShrink: 0, marginLeft: 4 }} />
                                            ) : null}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })
                                )}

                                {isAddingInThisCol ? (
                                  <div className="cfm-inline-add-form cfm-inline-add-form--in-col" onClick={(e) => e.stopPropagation()}>
                                    <div className="cfm-inline-add-title">
                                      <Plus size={15} color="var(--cfm-primary)" /> Add New Custom Field{" "}
                                      {`to Column ${colIdx + 1}`}
                                    </div>

                                    <div className="cfm-form-grid-2">
                                      <div className="cfm-prop-field">
                                        <label className="cfm-prop-label">Field Label *</label>
                                        <input
                                          className="cfm-text-input"
                                          autoFocus
                                          placeholder="e.g. Custom Notes"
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

                                    {newField.fieldtype === "Link" && (
                                      <div className="cfm-prop-field" style={{ marginBottom: 10 }}>
                                        <label className="cfm-prop-label">Target DocType</label>
                                        <input
                                          className="cfm-text-input"
                                          placeholder="e.g. Target DocType"
                                          value={newField.options}
                                          onChange={(e) => setNewField((p) => ({ ...p, options: e.target.value }))}
                                        />
                                      </div>
                                    )}

                                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                                      <input
                                        type="checkbox"
                                        id={`cfm-new-field-req-box-${secIdx}-${colIdx}`}
                                        checked={newField.required}
                                        onChange={(e) => setNewField((p) => ({ ...p, required: e.target.checked }))}
                                        style={{ width: 15, height: 15, accentColor: "var(--cfm-primary)", cursor: "pointer" }}
                                      />
                                      <label htmlFor={`cfm-new-field-req-box-${secIdx}-${colIdx}`} style={{ fontSize: 13, color: "var(--cfm-text-secondary)", cursor: "pointer", fontWeight: 600 }}>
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

                                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" }}>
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
                                ) : (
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
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* ── 4. Right Properties Inspector (~320px) ── */}
            {isMobile && (showMobileProps || activeSelectedField) && (
              <div
                className="cfm-drawer-backdrop"
                onClick={() => {
                  setSelectedField(null);
                  setShowMobileProps(false);
                }}
              />
            )}

            <div className={`cfm-right-properties ${isMobile && !showMobileProps && !activeSelectedField ? "cfm-mobile-props-hidden" : ""}`}>
              {activeSelectedField ? (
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
                        onClick={() => {
                          setSelectedField(null);
                          setSelectedChildField(null);
                        }}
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
                            setSelectedChildField(null);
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
                        onChange={(e) => {
                          if (activeSelectedField.isChildField) {
                            updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "label", e.target.value);
                          } else {
                            updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "label", e.target.value);
                          }
                        }}
                      />
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Field Type</label>
                      <select
                        className="cfm-select-input"
                        value={activeSelectedField.fieldtype || "Data"}
                        onChange={(e) => {
                          if (activeSelectedField.isChildField) {
                            updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "fieldtype", e.target.value);
                          } else {
                            updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "fieldtype", e.target.value);
                          }
                        }}
                      >
                        {fieldTypeOptions.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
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
                          onChange={(e) => {
                            if (activeSelectedField.isChildField) {
                              updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "options", e.target.value);
                            } else {
                              updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "options", e.target.value);
                            }
                          }}
                          placeholder={"Option A\nOption B\nOption C"}
                        />
                      </div>
                    )}

                    {activeSelectedField.fieldtype === "Link" && activeSelectedField.is_custom && (
                      <div className="cfm-prop-field">
                        <label className="cfm-prop-label">Link Target DocType</label>
                        <input
                          className="cfm-text-input"
                          value={activeSelectedField.options || ""}
                          placeholder="e.g. Target DocType"
                          onChange={(e) => {
                            if (activeSelectedField.isChildField) {
                              updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "options", e.target.value);
                            } else {
                              updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "options", e.target.value);
                            }
                          }}
                        />
                      </div>
                    )}

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Placeholder</label>
                      <input
                        className="cfm-text-input"
                        value={activeSelectedField.placeholder || ""}
                        placeholder="e.g. Enter value..."
                        onChange={(e) => {
                          if (activeSelectedField.isChildField) {
                            updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "placeholder", e.target.value);
                          } else {
                            updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "placeholder", e.target.value);
                          }
                        }}
                      />
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Default Value</label>
                      <input
                        className="cfm-text-input"
                        value={activeSelectedField.default_value || ""}
                        placeholder="e.g. Standard"
                        onChange={(e) => {
                          if (activeSelectedField.isChildField) {
                            updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "default_value", e.target.value);
                          } else {
                            updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "default_value", e.target.value);
                          }
                        }}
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
                          onChange={(e) => {
                            if (activeSelectedField.isChildField) {
                              updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "required", e.target.checked);
                            } else {
                              updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "required", e.target.checked);
                            }
                          }}
                        />
                      </label>

                      <label className="cfm-rule-checkbox-row">
                        <span>Read Only</span>
                        <input
                          type="checkbox"
                          checked={!!activeSelectedField.read_only}
                          onChange={(e) => {
                            if (activeSelectedField.isChildField) {
                              updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "read_only", e.target.checked);
                            } else {
                              updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "read_only", e.target.checked);
                            }
                          }}
                        />
                      </label>

                      <label className="cfm-rule-checkbox-row">
                        <span>Hidden</span>
                        <input
                          type="checkbox"
                          checked={!!activeSelectedField.hidden}
                          onChange={(e) => {
                            if (activeSelectedField.isChildField) {
                              updateChildFieldProp(activeSelectedField.tableFnNorm, activeSelectedField.childIdx, "hidden", e.target.checked);
                            } else {
                              updateFieldProp(activeSelectedField.secIdx, activeSelectedField.fieldIdx, "hidden", e.target.checked);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="cfm-info-callout">
                      <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>
                        Changes to field properties will apply globally to this{" "}
                        {activeSelectedField.isChildField
                          ? (childTableMetaRef.current[activeSelectedField.tableFnNorm]?.targetChildDt || "child table")
                          : activeDocType}{" "}
                        form.
                      </span>
                    </div>

                    {activeSelectedField.is_custom && (
                      <button
                        type="button"
                        className="cfm-btn"
                        style={{ background: "#fef2f2", color: "#ef4444", border: "1px solid #fecaca", width: "100%", justifyContent: "center", marginTop: "auto" }}
                        onClick={() => {
                          if (activeSelectedField.isChildField) {
                            handleDeleteChildField(activeSelectedField.tableFnNorm, activeSelectedField.childIdx);
                          } else {
                            handleDeleteField(activeSelectedField.secIdx, activeSelectedField.fieldIdx);
                          }
                        }}
                      >
                        <Trash2 size={13} /> Remove Custom Field
                      </button>
                    )}
                  </div>
                </>
              ) : currentSection ? (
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
                        title="Section Label"
                      />
                    </div>

                    <div className="cfm-prop-field">
                      <label className="cfm-prop-label">Columns</label>
                      <select
                        className="cfm-text-input"
                        title="Section Columns"
                        style={{ cursor: "pointer" }}
                        value={Math.max(1, parseInt(currentSection.columns, 10) || 2)}
                        onChange={(e) => updateActiveSectionProp("columns", parseInt(e.target.value, 10))}
                      >
                        {Array.from(
                          { length: Math.max(4, parseInt(currentSection.columns, 10) || 2) },
                          (_, i) => i + 1
                        ).map((colCount) => (
                          <option key={colCount} value={colCount}>
                            {colCount === 1
                              ? "1 Column (Full Width)"
                              : colCount === 2
                                ? "2 Columns (Default)"
                                : colCount === 3
                                  ? "3 Columns (Compact)"
                                  : colCount === 4
                                    ? "4 Columns (Wide)"
                                    : `${colCount} Columns`}
                          </option>
                        ))}
                      </select>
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
              <span>Changes apply globally to all {activeDocType} forms</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="cfm-toast-msg" style={{ background: toast.ok ? "var(--cfm-card-bg)" : "#dc2626", color: toast.ok ? "var(--cfm-text-primary)" : "#ffffff" }}>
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
