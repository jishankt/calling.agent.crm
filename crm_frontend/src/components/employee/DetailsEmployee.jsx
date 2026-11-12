import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import {
  Boxes,
  User,
  Phone,
  ShieldCheck,
  Calendar,
  Clock,
  Layers,
  FileText,
  DollarSign,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Settings,
} from "lucide-react";
import RecordSidebar from "../common/RecordSidebar";
import AddToDoModal from "../lead/AddToDoModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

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
    min-height: calc(100vh - 72px);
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
    color-scheme: dark;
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

  /* Header */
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

  /* Back Button (Matching BOM Module) */
  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 98px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px;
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
    padding-left: 20px;
    font-family: 'DM Sans', sans-serif;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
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
  .clp-status-dot, .pl-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #10b981;
    flex-shrink: 0;
  }
  .clp-status-pill.status-submitted, .pl-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.1);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.2);
  }
  .clp-status-pill.status-submitted .clp-status-dot,
  .pl-status-pill.status-submitted .pl-status-dot {
    background: #10b981;
  }
  .clp-status-pill.status-cancelled, .pl-status-pill.status-cancelled {
    background: rgba(239, 68, 68, 0.1);
    color: #dc2626;
    border-color: rgba(239, 68, 68, 0.2);
  }
  .clp-status-pill.status-cancelled .clp-status-dot,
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

  /* 3D Primary Button (Blue in Light Theme, Black/Dark in Dark Theme) */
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

  /* Light theme: 3D Blue Button */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d,
  :root:not([data-theme="dark"]) .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-outer {
    box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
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
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  /* Dark theme: 3D Button */
  html[data-theme="dark"] .primary-btn-3d,
  [data-theme="dark"] .primary-btn-3d {
    background-color: rgba(0, 0, 0, 0.5) !important;
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-outer,
  [data-theme="dark"] .primary-btn-3d .button-outer {
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18) !important;
  }
  html[data-theme="dark"] .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner,
  [data-theme="dark"] .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner span,
  [data-theme="dark"] .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
  }

  /* Stepper Bar / Horizontal Tabs */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar { height: 4px; }
  .clp-stepper-bar::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 4px; }

  .clp-step-item {
    flex: 1 1 0;
    min-width: 0;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 12px;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transform: none !important;
    transition: all 0.15s ease;
    user-select: none;
    white-space: nowrap;
  }
  .clp-step-item:not(.active):hover {
    background: #f8fafc !important;
    border-color: #cbd5e1 !important;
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
    flex-shrink: 0;
  }
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex !important;
    flex-direction: column;
  }
  .clp-step-title {
    display: inline-block !important;
    font-size: 12.5px;
    font-weight: 600;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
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
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title {
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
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
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 24px 28px;
    box-shadow: var(--pl-card-shadow);
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
  }

  .pl-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-number-badge {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 10.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(37, 99, 235, 0.25);
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }
  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
  }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 22px 0;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
  }
  .pl-grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    column-gap: 28px;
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
    width: 100%;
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
    font-size: 11px;
    color: var(--pl-checkbox-desc);
    line-height: 1.35;
    margin-top: 2px;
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
  .pl-input:focus, .pl-input.dropdown-open, .pl-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  html[data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-input.dropdown-open,
  [data-theme="dark"] .pl-input.dropdown-open,
  html[data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .pl-select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }

  /* Native Date Picker Helper */
  .pl-input[type="date"] {
    position: relative;
    cursor: pointer;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    margin-right: -2px;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator:hover {
    opacity: 1 !important;
  }
  html[data-theme="dark"] .pl-input[type="date"],
  [data-theme="dark"] .pl-input[type="date"],
  html[data-theme="dark"] .pl-table-input[type="date"],
  [data-theme="dark"] .pl-table-input[type="date"],
  html[data-theme="dark"] input[type="date"],
  [data-theme="dark"] input[type="date"] {
    color-scheme: dark !important;
  }
  html[data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  html[data-theme="dark"] .pl-table-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-table-input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1) brightness(1.2) !important;
  }

  .pl-table-input[type="date"] {
    position: relative;
    cursor: pointer;
  }
  .pl-table-input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 13px;
  }

  .pl-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

  .pl-textarea {
    min-height: 72px;
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 8px 10px;
    color: var(--pl-input-text);
    font-size: 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    box-sizing: border-box;
    font-family: inherit;
    resize: vertical;
  }
  .pl-textarea:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  html[data-theme="dark"] .pl-textarea:focus,
  [data-theme="dark"] .pl-textarea:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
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
    cursor: pointer;
    accent-color: #2563eb;
    border-radius: 4px;
    margin: 0;
  }
  html[data-theme="dark"] .pl-checkbox,
  [data-theme="dark"] .pl-checkbox {
    accent-color: #00A878 !important;
  }

  /* Table styling */
  .pl-table-wrapper {
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch;
    width: 100%;
    max-width: 100%;
    border: 1px solid var(--pl-table-wrapper-border);
    border-radius: 8px;
    background: var(--pl-table-wrapper-bg);
  }
  .pl-table-wrapper::-webkit-scrollbar { height: 6px; }
  .pl-table-wrapper::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    min-width: 680px;
  }
  .pl-table th {
    background: var(--pl-th-bg);
    color: var(--pl-th-color);
    font-weight: 600;
    padding: 8px 12px;
    border-bottom: 1px solid var(--pl-th-border);
    border-right: 1px solid var(--pl-th-border);
    text-align: left;
    white-space: nowrap;
    font-size: 10.5px;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }
  .pl-table th:last-child { border-right: none; }
  .pl-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--pl-td-border);
    border-right: 1px solid var(--pl-td-border);
    color: var(--pl-td-color);
    vertical-align: middle;
    font-size: 12px;
  }
  .pl-table td:last-child { border-right: none; }
  .pl-table tr:last-child td { border-bottom: none; }
  .pl-table tr:hover td { background: var(--pl-td-hover); }

  .pl-table-input {
    height: 28px;
    background: var(--pl-table-input-bg);
    border: 1px solid var(--pl-table-input-border);
    border-radius: 6px;
    padding: 0 8px;
    color: var(--pl-table-input-text);
    font-size: 11.5px;
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }
  .pl-table-input:focus { border-color: #3b82f6; }
  html[data-theme="dark"] .pl-table-input:focus,
  [data-theme="dark"] .pl-table-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }

  .pl-empty-table {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    color: var(--pl-text-muted);
  }

  .pl-table-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
    flex-wrap: wrap;
    gap: 8px;
  }

  .pl-row-action-btn {
    background: transparent;
    border: none;
    color: var(--pl-text-muted);
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .pl-row-action-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }

  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 28px;
    min-height: 28px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    outline: none;
    white-space: nowrap;
  }
  .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }
  .pl-btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Custom Floating Searchable Dropdown */
  .status-dropdown-compact-wrap {
    position: relative;
    width: 100%;
  }
  .status-dropdown-menu { 
    position: absolute; 
    top: calc(100% + 4px); 
    left: 0;
    min-width: 100%;
    z-index: 9999; 
    background: var(--pl-card-bg); 
    border: 1px solid var(--pl-card-border); 
    border-radius: 8px; 
    box-shadow: 0 8px 24px rgba(0,0,0,0.15); 
    overflow: hidden;
    display: flex; 
    flex-direction: column; 
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu {
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  }
  .status-dropdown-list { 
    overflow-y: auto !important; 
    max-height: 220px !important; 
    display: flex !important; 
    flex-direction: column !important; 
  }
  .status-dropdown-list::-webkit-scrollbar { width: 5px; }
  .status-dropdown-list::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 4px;
  }
  .status-dropdown-option { 
    padding: 8px 12px !important; 
    font-size: 12.5px !important; 
    line-height: 1.4 !important;
    min-height: 34px !important;
    height: auto !important;
    flex-shrink: 0 !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    cursor: pointer; 
    color: var(--pl-text, #f1f5f9) !important; 
    transition: background 0.15s, color 0.15s; 
    background: transparent; 
    white-space: nowrap; 
    text-align: left;
    overflow: hidden; 
    text-overflow: ellipsis; 
  }
  .status-dropdown-option:hover { 
    background: var(--pl-td-hover, rgba(255, 255, 255, 0.06)) !important; 
    color: var(--pl-text, #ffffff) !important;
  }
  .status-dropdown-option.selected { 
    background: #eff6ff !important; 
    color: #2563eb !important; 
    font-weight: 600 !important;
  }
  html[data-theme="dark"] .status-dropdown-option,
  [data-theme="dark"] .status-dropdown-option {
    color: #e2e8f0 !important;
  }
  html[data-theme="dark"] .status-dropdown-option:hover,
  [data-theme="dark"] .status-dropdown-option:hover {
    background: rgba(255, 255, 255, 0.08) !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #34D399 !important;
  }
  .status-dropdown-create-btn {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 8px 12px;
    border-top: 1px solid var(--pl-card-border);
    background: var(--pl-bg);
    color: #2563eb;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
    user-select: none;
    flex-shrink: 0 !important;
  }
  .status-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.08);
    color: #1d4ed8;
  }
  html[data-theme="dark"] .status-dropdown-create-btn,
  [data-theme="dark"] .status-dropdown-create-btn {
    color: #00A878 !important;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34D399 !important;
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
    font-family: monospace;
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
    max-width: 110px;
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

  /* Dark mode for Live Summary */
  html[data-theme="dark"] .ls-panel,
  [data-theme="dark"] .ls-panel {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
  html[data-theme="dark"] .ls-panel-head,
  [data-theme="dark"] .ls-panel-head {
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-panel-heading,
  [data-theme="dark"] .ls-panel-heading {
    color: #ffffff;
  }
  html[data-theme="dark"] .ls-panel-icon,
  [data-theme="dark"] .ls-panel-icon {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-panel-icon svg,
  [data-theme="dark"] .ls-panel-icon svg {
    stroke: #00A878 !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-section,
  [data-theme="dark"] .ls-section {
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-row:hover,
  [data-theme="dark"] .ls-row:hover {
    background: #151d30;
  }
  html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-row-icon svg,
  [data-theme="dark"] .ls-row-icon svg {
    stroke: #00A878 !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-row-label,
  [data-theme="dark"] .ls-row-label {
    color: #cbd5e1;
  }
  html[data-theme="dark"] .ls-row-preview,
  [data-theme="dark"] .ls-row-preview {
    color: #94a3b8;
  }
  html[data-theme="dark"] .ls-body-inner,
  [data-theme="dark"] .ls-body-inner {
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-kv,
  [data-theme="dark"] .ls-kv {
    border-color: #151d30;
  }
  html[data-theme="dark"] .ls-k,
  [data-theme="dark"] .ls-k {
    color: #64748b;
  }
  html[data-theme="dark"] .ls-v,
  [data-theme="dark"] .ls-v {
    color: #f1f5f9;
  }

  /* Record Actions in sidebar */
  .ls-record-wrap {
    background: transparent !important;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: 1px solid #f1f5f9;
  }
  html[data-theme="dark"] .ls-record-wrap,
  [data-theme="dark"] .ls-record-wrap {
    border-color: #1e293b !important;
    background: transparent !important;
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 16px 8px;
    border-bottom: none;
    background: transparent !important;
  }
  html[data-theme="dark"] .ls-record-head,
  [data-theme="dark"] .ls-record-head {
    background: transparent !important;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  html[data-theme="dark"] .ls-record-heading,
  [data-theme="dark"] .ls-record-heading {
    color: #ffffff;
  }
  .ls-record-body {
    padding: 0;
    background: transparent !important;
  }
  html[data-theme="dark"] .ls-record-body,
  [data-theme="dark"] .ls-record-body {
    background: transparent !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-root,
  [data-theme="dark"] .ls-record-body .record-sidebar-root,
  .ls-record-body .record-sidebar-root {
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 16px 8px 16px !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row,
  [data-theme="dark"] .ls-record-body .record-sidebar-row,
  .ls-record-body .record-sidebar-row {
    background: transparent !important;
    padding: 9px 0 !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row,
  [data-theme="dark"] .ls-record-body .record-sidebar-row,
  html[data-theme="dark"] .ls-record-body .record-sidebar-section,
  [data-theme="dark"] .ls-record-body .record-sidebar-section {
    border-bottom-color: #1e293b !important;
    background: transparent !important;
  }

  /* Responsive Rules */
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column;
      gap: 20px;
    }
    .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      position: static;
    }
    .ls-panel {
      max-height: none !important;
    }
  }

  @media (max-width: 900px) {
    .clp-stepper-bar {
      flex-wrap: wrap;
      gap: 6px;
    }
    .clp-step-item {
      min-width: calc(33.333% - 6px);
      flex: 1 1 calc(33.333% - 6px);
      padding: 0 8px;
      height: 34px !important;
    }
    .clp-step-title { font-size: 11.5px; }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 12px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 90px !important;
      min-width: 90px !important;
      height: 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 10.5px !important;
      padding-left: 18px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 20px !important;
      height: 20px !important;
      left: 2.5px !important;
      top: 2.5px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 11px !important;
      height: 11px !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      max-width: 130px !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 6px !important;
    }
    .pl-grid-2, .pl-grid-3 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px;
    }
    .pl-body { padding: 12px 10px 32px !important; gap: 12px; }
    .pl-form-container { padding: 16px 12px !important; border-radius: 10px; }
    .pl-section-divider { margin: 16px 0; }
  }

  @media (max-width: 580px) {
    .clp-header, .pl-header {
      height: 46px !important;
      min-height: 46px !important;
      padding: 0 10px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 86px !important;
      min-width: 86px !important;
      height: 27px !important;
      padding-right: 6px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 10px !important;
      padding-left: 16px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 19px !important;
      height: 19px !important;
      left: 2.5px !important;
      top: 2.5px !important;
      padding-left: 4px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .clp-title, .pl-title {
      font-size: 12.5px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      max-width: 110px !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
      padding: 1.5px 5px !important;
      font-size: 8.5px !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
    }
    .clp-stepper-bar {
      display: flex;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px;
      gap: 6px;
      scrollbar-width: thin;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap;
      padding: 0 10px;
      height: 32px !important;
    }
    .clp-step-title { font-size: 11px; }
    .clp-step-badge { width: 16px; height: 16px; font-size: 9.5px; }
  }

  @media (max-width: 480px) {
    .clp-header, .pl-header {
      padding: 0 10px !important;
      height: 44px !important;
      min-height: 44px !important;
      gap: 6px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 6px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 84px !important;
      min-width: 84px !important;
      height: 26px !important;
      padding-right: 6px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 9.5px !important;
      padding-left: 15px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 19px !important;
      height: 19px !important;
      padding-left: 4px !important;
      left: 2.5px !important;
      top: 2.5px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
    }
    .clp-title, .pl-title {
      font-size: 12px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
      max-width: 100px !important;
    }
    .clp-status-pill, .pl-status-pill {
      padding: 1.5px 5px !important;
      font-size: 8.5px !important;
      flex-shrink: 0 !important;
      white-space: nowrap !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
    }
  }
`;

function StatusStyleDropdown({
  label,
  value,
  options = [],
  placeholder = "Select...",
  onChange,
  onCreateNew,
  createNewText,
  required = false,
  helpText,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const selected = options.find((o) => {
      const optVal = typeof o === "object" ? o.value || o.name || o.id : o;
      return String(optVal) === String(value);
    });
    if (selected) {
      setSearch(typeof selected === "object" ? selected.label || selected.name || selected.value : selected);
    } else {
      setSearch(value || "");
    }
  }, [value, options]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredOptions = options.filter((opt) => {
    if (!search) return true;
    const q = String(search).toLowerCase();
    const optLabel = typeof opt === "object" ? opt.label || opt.name || opt.value || "" : String(opt);
    const sublabel = typeof opt === "object" ? opt.sublabel || "" : "";
    return optLabel.toLowerCase().includes(q) || sublabel.toLowerCase().includes(q);
  });

  return (
    <div className="pl-field-group" ref={ref} style={{ position: "relative", width: "100%", zIndex: open ? 9999 : 1 }}>
      {label && (
        <label className="pl-field-label">
          {label} {required && <span className="req">*</span>}
        </label>
      )}

      <div style={{ position: "relative", width: "100%" }}>
        <input
          type="text"
          className={`pl-input ${open ? "dropdown-open" : ""}`}
          value={search}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => {
            const val = e.target.value;
            setSearch(val);
            onChange(val);
            setOpen(true);
          }}
          onFocus={() => !disabled && setOpen(true)}
          onClick={() => !disabled && setOpen(true)}
          style={{ paddingRight: search ? "22px" : "10px" }}
        />
        {Boolean(search) && !disabled && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              setSearch("");
              onChange("");
            }}
            style={{
              position: "absolute",
              right: "8px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
              color: "var(--pl-text-muted)",
              fontSize: "14px",
              lineHeight: 1,
              zIndex: 2,
            }}
            title="Clear"
          >
            ×
          </span>
        )}
      </div>

      {open && !disabled && (
        <div className="status-dropdown-menu">
          <div className="status-dropdown-list">
            {filteredOptions.length === 0 ? (
              <div style={{ padding: "10px 12px", fontSize: "12px", color: "var(--pl-text-muted)", textAlign: "center" }}>
                No matching records
              </div>
            ) : (
              filteredOptions.slice(0, 30).map((opt, i) => {
                const optVal = typeof opt === "object" ? opt.value ?? opt.name ?? opt.id : opt;
                const optLabel = typeof opt === "object" ? opt.label ?? opt.name ?? opt.value : String(opt);
                const optSub = typeof opt === "object" ? opt.sublabel : null;
                const isSelected = String(optVal) === String(value) || String(optLabel) === String(value);

                return (
                  <div
                    key={optVal || i}
                    className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearch(optLabel);
                      onChange(optVal);
                      setOpen(false);
                    }}
                  >
                    <div style={{ fontWeight: isSelected ? 600 : 500 }}>{optLabel}</div>
                    {optSub && (
                      <div style={{ fontSize: "11px", color: "var(--pl-text-muted)", marginTop: "1px" }}>
                        {optSub}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
          {onCreateNew && (
            <div
              className="status-dropdown-create-btn"
              onMouseDown={(e) => {
                e.preventDefault();
                setOpen(false);
                onCreateNew();
              }}
            >
              <span>+</span>
              <span>{createNewText || `Create ${getDoctypeAlias('New')} Item`}</span>
            </div>
          )}
        </div>
      )}
      {helpText && <span className="pl-field-help">{helpText}</span>}
    </div>
  );
}

const DetailsEmployee = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [activeSection, setActiveSection] = useState("Overview");
  const [openSection, setOpenSection] = useState("overview");
  const [activeSubModal, setActiveSubModal] = useState(null);

  const openSubModal = (modalName) => setActiveSubModal(modalName);
  const closeSubModal = () => setActiveSubModal(null);

  const toggleSidebarSection = (sectionKey) => {
    setOpenSection((prev) => (prev === sectionKey ? null : sectionKey));
  };

  const handleDateClick = (e) => {
    try {
      e.target.showPicker();
    } catch (err) { }
  };

  const [formData, setFormData] = useState({
    series: "HR-EMP-",
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    salutation: "",
    status: "Active",
    user_id: "",
    company: "",
    department: "",
    employment_type: "",
    designation: "",
    reports_to: "",
    branch: "",
    grade: "",
    date_of_joining: "",
    confirmation_date: "",
    notice_days: "",
    job_applicant: "",
    contract_end_date: "",
    date_of_retirement: "",
    offer_date: "",
    mobile: "",
    personal_email: "",
    prefered_contact_email: "",
    personal_mobile_number: "",
    company_email: "",
    unsubscribed: false,
    reference_mobile_number: "",
    current_address: "",
    permanent_address: "",
    current_address_is: "",
    permanent_address_is: "",
    emergency_contact_name: "",
    emergency_phone: "",
    relation: "",
    attendance_device_id: "",
    holiday_list: "",
    default_shift: "",
    expense_approver: "",
    leave_approver: "",
    shift_request_approver: "",
    ctc: "",
    salary_currency: "AED",
    salary_mode: "",
    employee_advance_account: "",
    payroll_cost_center: "",
    basic_salary: "",
    hra: "",
    ta: "",
    marital_status: "",
    blood_group: "",
    family_background: "",
    health_details: "",
    health_insurance_provider: "",
    passport_number: "",
    passport_date_of_issue: "",
    passport_valid_upto: "",
    passport_place_of_issue: "",
    visa_number: "",
    visa_start_date: "",
    visa_valid_upto: "",
    visa_issuing_department: "",
    labour_card_number: "",
    labour_card_starting_date: "",
    labour_card_valid_upto: "",
    labour_card_issuing_department: "",
    driving_licence_number: "",
    driving_licence_issue_date: "",
    driving_licence_expiry_date: "",
    driving_licence_place_of_issue: "",
    emirates_id: "",
    emirates_id_date_of_issue: "",
    emirates_id_valid_upto: "",
    emirates_id_department_of_issue: "",
    visa_attached: false,
    emirates_id_attached: false,
    labour_card_attached: false,
    passport_attached: false,
    driving_license_attached: false,
    insurance_attached: false,
    bio: "",
    resignation_letter_date: "",
    exit_interview_held_on: "",
    leave_encashed: "",
    relieving_date: "",
    new_workplace: "",
    reason_for_leaving: "",
    feedback: "",
    custom_fields: {},
  });

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const actionMenuRef = useRef(null);

  const employeeCustom = useDocTypeCustomization("Employee", {
    entityType: "Employee",
    entityId: id,
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData((prev) => ({
        ...prev,
        custom_fields: typeof nextCustom === "function" ? nextCustom(prev.custom_fields || {}) : nextCustom,
      }));
    },
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    setActionMenuOpen(false);
    try {
      const formEl = document.querySelector(".pl-form-container") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl);
      if (discovered && discovered.length > 0) {
        setDiscoveredSections(discovered);
      }
    } catch (e) {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData((prev) => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value,
      },
    }));
  };

  const renderSectionCustomFields = (sectionKey) => {
    const cfs = employeeCustom?.getCustomFieldsForSection?.(sectionKey) || [];
    if (cfs.length === 0) return null;
    return cfs.map((cf) => (
      <div key={cf.fieldname} className="pl-field-group" data-fieldname={cf.fieldname} data-is-custom="true">
        <DynamicCustomField
          field={cf}
          value={formData.custom_fields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={employeeCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
          labelClassName="pl-field-label"
          inputClassName="pl-input"
        />
      </div>
    ));
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden || sec.is_visible === false) return null;
    const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
    if (customFields.length === 0) return null;

    return (
      <div key={sec.key || sec._uid || sec.name} data-section={sec.name || sec.key}>
        <div className="pl-section-divider" />
        <div className="pl-section-title">
          <div className="clp-section-number-badge">★</div>
          {sec.label || "Custom Section"}
        </div>
        <div className={sec.columns === 1 ? "pl-grid-1" : "pl-grid-2"} style={sec.columns === 1 ? { display: "grid", gridTemplateColumns: "1fr", gap: "16px" } : undefined}>
          {customFields.map((cf) => (
            <div key={cf.fieldname} className="pl-field-group" data-fieldname={cf.fieldname} data-is-custom="true">
              <DynamicCustomField
                field={cf}
                value={formData.custom_fields?.[cf.fieldname]}
                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                disabled={employeeCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                labelClassName="pl-field-label"
                inputClassName="pl-input"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const [eduQualifications, setEduQualifications] = useState([]);
  const [prevWorkExperience, setPrevWorkExperience] = useState([]);
  const [historyInCompany, setHistoryInCompany] = useState([]);

  // Sidebar Feature States
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);

  // Change detection snapshot
  const [initialSnapshot, setInitialSnapshot] = useState(null);

  const hasChanges = () => {
    if (!initialSnapshot) return false;
    const currentSnapshot = JSON.stringify({
      formData,
      eduQualifications,
      prevWorkExperience,
      historyInCompany,
    });
    return currentSnapshot !== initialSnapshot;
  };

  // Dropdown states
  const [genders, setGenders] = useState([]);
  const [salutations, setSalutations] = useState([]);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [namingSeriesList, setNamingSeriesList] = useState([]);
  const DEFAULT_DESIGNATIONS = [
    "Accountant",
    "Business Analyst",
    "Director",
    "General Manager",
    "HR Executive",
    "HR Manager",
    "Lead Developer",
    "Marketing Specialist",
    "Operations Manager",
    "Product Manager",
    "Project Manager",
    "Sales Executive",
    "Sales Manager",
    "Senior Software Engineer",
    "Software Engineer",
    "System Administrator",
    "UI/UX Designer",
  ];
  const [designations, setDesignations] = useState(DEFAULT_DESIGNATIONS);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    const newDept = sessionStorage.getItem("newlyCreatedDepartment");
    if (newDept) {
      setFormData((prev) => ({ ...prev, department: newDept }));
      setDepartments((prev) => {
        if (!prev.includes(newDept)) return [...prev, newDept];
        return prev;
      });
      sessionStorage.removeItem("newlyCreatedDepartment");
      sessionStorage.removeItem("empFormData");
    }
  }, []);

  useEffect(() => {
    const fetchEmployee = async () => {
      const saved = sessionStorage.getItem("empFormData");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setFormData(parsed);
          setInitialSnapshot(
            JSON.stringify({
              formData: parsed,
              eduQualifications: [],
              prevWorkExperience: [],
              historyInCompany: [],
            })
          );
          return;
        } catch (e) { }
      }
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const res = await axios.get(`${API_BASE_URL}/employees/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data;
        const updatedData = {};
        Object.keys(data).forEach((key) => {
          updatedData[key] = data[key] === null ? "" : data[key];
        });
        updatedData.custom_fields = data.custom_fields || {};
        setFormData((prev) => ({ ...prev, ...updatedData }));

        let eduData = [];
        let prevData = [];
        let histData = [];

        if (data.educational_qualifications) {
          try {
            eduData =
              typeof data.educational_qualifications === "string"
                ? JSON.parse(data.educational_qualifications)
                : data.educational_qualifications;
            setEduQualifications(eduData);
          } catch (e) { }
        }
        if (data.previous_work_experience) {
          try {
            prevData =
              typeof data.previous_work_experience === "string"
                ? JSON.parse(data.previous_work_experience)
                : data.previous_work_experience;
            setPrevWorkExperience(prevData);
          } catch (e) { }
        }
        if (data.history_in_company) {
          try {
            histData =
              typeof data.history_in_company === "string"
                ? JSON.parse(data.history_in_company)
                : data.history_in_company;
            setHistoryInCompany(histData);
          } catch (e) { }
        }

        if (data.assigned_to) {
          setAssignedTo(data.assigned_to);
        }
        if (data.tags) {
          setTags(typeof data.tags === "string" ? data.tags.split(",").map((t) => t.trim()).filter(Boolean) : data.tags);
        }

        setInitialSnapshot(
          JSON.stringify({
            formData: { ...formData, ...updatedData },
            eduQualifications: eduData,
            prevWorkExperience: prevData,
            historyInCompany: histData,
          })
        );
      } catch (err) {
        console.error("Failed to fetch employee details:", err);
      }
    };
    if (id) {
      fetchEmployee();
    }
  }, [id]);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const headers = { Authorization: `Bearer ${token}` };

        const [genRes, salRes, usrRes, compRes, costRes, currRes, accRes, namingRes, deptRes] =
          await Promise.all([
            axios.get(`${API_BASE_URL}/genders`, { headers }).catch(() => ({ data: [] })),
            axios.get(`${API_BASE_URL}/salutations`, { headers }).catch(() => ({ data: [] })),
            axios.get(`${API_BASE_URL}/users`, { headers }).catch(() => ({ data: { users: [] } })),
            axios.get(`${API_BASE_URL}/companies`, { headers }).catch(() => ({ data: [] })),
            axios.get(`${API_BASE_URL}/cost-centers`, { headers }).catch(() => ({ data: [] })),
            axios.get(`${API_BASE_URL}/currencies`, { headers }).catch(() => ({ data: [] })),
            axios.get(`${API_BASE_URL}/accounts`, { headers }).catch(() => ({ data: [] })),
            axios.get(`${API_BASE_URL}/naming-series-setup/Employee`, { headers }).catch(() => ({ data: {} })),
            axios.get(`${API_BASE_URL}/departments`, { headers }).catch(() => ({ data: [] })),
          ]);

        setGenders(genRes.data || []);
        setSalutations(salRes.data || []);
        setUsers(usrRes.data?.users || usrRes.data || []);
        setCompanies(compRes.data || []);
        setCostCenters(costRes.data?.data || costRes.data || []);
        setCurrencies(currRes.data?.data || currRes.data || []);
        setAccounts(accRes.data?.data || accRes.data || []);

        if (namingRes.data && namingRes.data.series_list) {
          const seriesArray = namingRes.data.series_list
            .split("\n")
            .map((s) => s.trim())
            .filter((s) => s);
          setNamingSeriesList(seriesArray);
        }

        const userDesigs = (usrRes.data?.users || usrRes.data || [])
          .map((u) => u.designation)
          .filter((d) => Boolean(d && typeof d === "string"));
        const combinedDesigs = Array.from(new Set([...DEFAULT_DESIGNATIONS, ...userDesigs]));
        setDesignations(combinedDesigs);
        setDepartments(deptRes.data?.data || deptRes.data || []);
      } catch (err) {
        console.error("Failed to fetch dropdown data", err);
      }
    };
    fetchDropdowns();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (value === "CREATE_NEW") {
      if (name === "series") {
        navigate("/naming-series", { state: { returnTo: location.pathname } });
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!hasChanges()) {
      alert("No changes to save.");
      navigate("/employee-list");
      return;
    }

    if (employeeCustom?.validateRequiredFields) {
      const err = employeeCustom.validateRequiredFields(formData.custom_fields);
      if (err) {
        alert(err);
        return;
      }
    }

    const requiredFields = [
      { field: "series", name: "Series", tab: "Overview" },
      { field: "first_name", name: "First Name", tab: "Overview" },
      { field: "gender", name: "Gender", tab: "Overview" },
      { field: "date_of_birth", name: "Date of Birth", tab: "Overview" },
      { field: "status", name: "Status", tab: "Overview" },
      { field: "company", name: "Company", tab: "Overview" },
      { field: "date_of_joining", name: "Date of Joining", tab: "Joining" },
      { field: "confirmation_date", name: "Confirmation Date", tab: "Joining" },
      { field: "notice_days", name: "Notice (days)", tab: "Joining" },
      { field: "contract_end_date", name: "Contract End Date", tab: "Joining" },
      { field: "mobile", name: "Mobile", tab: "Address & Contacts" },
      { field: "personal_email", name: "Personal Email", tab: "Address & Contacts" },
      { field: "company_email", name: "Company Email", tab: "Address & Contacts" },
      { field: "emergency_contact_name", name: "Emergency Contact Name", tab: "Address & Contacts" },
      { field: "emergency_phone", name: "Emergency Phone", tab: "Address & Contacts" },
      { field: "relation", name: "Relation", tab: "Address & Contacts" },
    ];

    for (const req of requiredFields) {
      const isReq = employeeCustom?.isFieldRequired ? employeeCustom.isFieldRequired(req.field, true) : true;
      if (isReq && !formData[req.field]) {
        setActiveSection(req.tab);
        alert(`Please fill in the required field: ${employeeCustom?.getFieldLabel?.(req.field, req.name) || req.name}`);
        return;
      }
    }

    const confirmed = window.confirm("Are you sure want to save changes?");
    if (!confirmed) {
      return;
    }

    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const payload = { ...formData };
      Object.keys(payload).forEach((key) => {
        if (payload[key] === "") {
          payload[key] = null;
        }
      });

      payload.educational_qualifications = eduQualifications;
      payload.previous_work_experience = prevWorkExperience;
      payload.history_in_company = historyInCompany;
      payload.custom_fields = formData.custom_fields || {};

      await axios.put(`${API_BASE_URL}/employees/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Employee saved successfully!");
      navigate("/employee-list");
    } catch (error) {
      console.error("Error saving employee:", error);
      alert("Failed to save employee.");
    }
  };

  const tabs = [
    "Overview",
    "Joining",
    "Address & Contacts",
    "Attendance & Leaves",
    "Salary",
    "Personal Details",
    "Profile",
    "Employee Exit",
  ];

  const fullName = [formData.first_name, formData.middle_name, formData.last_name]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Header */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => {
                  if (location.state?.returnUrl) {
                    navigate(location.state.returnUrl);
                  } else {
                    navigate("/employee-list");
                  }
                }}
                title="Go Back to Employee List"
              >
                <div className="green-box back-arrow-box">
                  <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {fullName || getDoctypeAlias("Employee")}
                {id && (
                  <span style={{ opacity: 0.65, fontWeight: 500, fontSize: "12px", marginLeft: "6px" }}>
                    ({id})
                  </span>
                )}
              </h1>

              <div
                className={`clp-status-pill pl-status-pill ${formData.status === "Active" ? "status-submitted" : "status-cancelled"
                  }`}
              >
                <div className="clp-status-dot pl-status-dot" />
                {formData.status || "Active"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="button"
              className="primary-btn-3d"
              onClick={handleSubmit}
              title="Save Employee"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      style={{ width: 11, height: 11 }}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Save
                  </span>
                </div>
              </div>
            </button>
            <div style={{ position: "relative" }} ref={actionMenuRef}>
              <button
                type="button"
                className="pl-btn-secondary"
                style={{ padding: "0 8px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center" }}
                onClick={() => setActionMenuOpen((prev) => !prev)}
                title="More Actions"
              >
                <MoreVertical size={16} />
              </button>
              {actionMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    right: 0,
                    background: "var(--pl-card-bg, #ffffff)",
                    border: "1px solid var(--pl-card-border, #e2e8f0)",
                    borderRadius: "8px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                    zIndex: 1000,
                    minWidth: "160px",
                    padding: "4px 0",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleOpenCustomize}
                    style={{
                      width: "100%",
                      padding: "8px 14px",
                      background: "none",
                      border: "none",
                      textAlign: "left",
                      fontSize: "13px",
                      color: "var(--pl-text, #1e293b)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <Settings size={14} color="#64748b" />
                    Customize Form
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Body Workspace */}
        <div className="pl-body">
          {/* Stepper Tabs Bar */}
          <div className="clp-stepper-bar">
            {tabs.map((tab, idx) => (
              <div
                key={tab}
                className={`clp-step-item ${activeSection === tab ? "active" : ""}`}
                onClick={() => setActiveSection(tab)}
                role="tab"
                aria-selected={activeSection === tab}
              >
                <div className="clp-step-badge">{String(idx + 1).padStart(2, "0")}</div>
                <div className="clp-step-info">
                  <span className="clp-step-title">{tab}</span>
                </div>
              </div>
            ))}
          </div>

          {/* 2-Column Layout */}
          <div className="pl-layout">
            {/* Left: Main Form Cards */}
            <main className="pl-main-column">
              <div className="pl-form-container">
                {/* TAB 1: OVERVIEW */}
                {activeSection === "Overview" && (
                  <form id="employee-overview-form" onSubmit={handleSubmit}>

                    {/* 01 General Details */}
                    {!employeeCustom?.isSectionHidden?.("general_details") && (
  <div data-section="general_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("general_details", `${getDoctypeAlias("General")} Details`) || `${getDoctypeAlias("General")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="series" section="general_details" customization={employeeCustom} label={"Series"} required={true} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("series", "Series") || "Series"}
  {employeeCustom?.isFieldRequired?.("series", true) && <span className="req">*</span>}
</label>
                          <select
                            className="pl-select"
                            name="series"
                            value={formData.series}
                            onChange={handleChange}
                            required
                            disabled={(formData.status === "Submitted" || formData.status === "Cancelled") || employeeCustom?.isFieldReadOnly?.("series", false)}
                          >
                            <option value="" disabled>
                              Select Series
                            </option>
                            {formData.series &&
                              formData.series !== "CREATE_NEW" &&
                              !namingSeriesList.includes(formData.series) && (
                                <option value={formData.series}>{formData.series}</option>
                              )}
                            {namingSeriesList.map((s, idx) => (
                              <option key={idx} value={s}>
                                {s}
                              </option>
                            ))}
                            <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#00A878" }}>
                              + Create a new Naming Series
                            </option>
                          </select>
                        </CustomFormField>

                        <CustomFormField fieldname="first_name" section="general_details" customization={employeeCustom} label={"First Name"} required={true} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("first_name", "First Name") || "First Name"}
  {employeeCustom?.isFieldRequired?.("first_name", true) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleChange}
                            placeholder="First Name"
                            required
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("first_name", false)}
                    />
                        </CustomFormField>

                        <CustomFormField fieldname="middle_name" section="general_details" customization={employeeCustom} label={"Middle Name"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("middle_name", "Middle Name") || "Middle Name"}
  {employeeCustom?.isFieldRequired?.("middle_name", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="middle_name"
                            value={formData.middle_name}
                            onChange={handleChange}
                            placeholder="Middle Name"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("middle_name", false)}
                    />
                        </CustomFormField>

                        <CustomFormField fieldname="last_name" section="general_details" customization={employeeCustom} label={"Last Name"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("last_name", "Last Name") || "Last Name"}
  {employeeCustom?.isFieldRequired?.("last_name", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleChange}
                            placeholder="Last Name"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("last_name", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="gender" section="general_details" customization={employeeCustom} label="Gender" required={true} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={genders.map((g) => (typeof g === "string" ? g : g.name || g.gender))}
                          value={formData.gender}
                          onChange={(val) => setFormData((prev) => ({ ...prev, gender: val }))}
                          placeholder="Select Gender"
                          createNewText={`Create ${getDoctypeAlias("New")} Gender`}
                          onCreateNew={() => openSubModal("new-gender")}
                        />
)}
</CustomFormField>

                        <CustomFormField fieldname="date_of_birth" section="general_details" customization={employeeCustom} label={"Date of Birth"} required={true} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("date_of_birth", "Date of Birth") || "Date of Birth"}
  {employeeCustom?.isFieldRequired?.("date_of_birth", true) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="date_of_birth"
                            value={formData.date_of_birth}
                            onChange={handleChange}
                            onClick={handleDateClick}
                            required
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("date_of_birth", false)}
                    />
                        </CustomFormField>

                        <CustomFormField fieldname="salutation" section="general_details" customization={employeeCustom} label="Salutation" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={salutations.map((s) => (typeof s === "string" ? s : s.name || s.salutation))}
                          value={formData.salutation}
                          onChange={(val) => setFormData((prev) => ({ ...prev, salutation: val }))}
                          placeholder="Select Salutation"
                          createNewText={`Create ${getDoctypeAlias("New")} Salutation`}
                          onCreateNew={() => openSubModal("new-salutation")}
                        />
)}
</CustomFormField>

                        <CustomFormField fieldname="status" section="general_details" customization={employeeCustom} label={"Status"} required={true} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("status", "Status") || "Status"}
  {employeeCustom?.isFieldRequired?.("status", true) && <span className="req">*</span>}
</label>
                          <select
                            className="pl-select"
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            required
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("status", false)}
                    >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 02 User Details */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("general_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("general_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("user_details") && (
  <div data-section="user_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">02</div>
                  {employeeCustom?.getSectionLabel?.("user_details", `${getDoctypeAlias("User")} Details`) || `${getDoctypeAlias("User")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="user_id" section="user_details" customization={employeeCustom} label="User ID" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={users.map((u) => u.email)}
                          value={formData.user_id}
                          onChange={(val) => setFormData((prev) => ({ ...prev, user_id: val }))}
                          placeholder="Select User"
                          createNewText={`Create ${getDoctypeAlias("New")} User`}
                          onCreateNew={() => navigate("/users/create")}
                          helpText="System User (login) ID. If set, it will become default for all HR forms."
                        />
)}
</CustomFormField>
                      </div>
                      <div className="pl-col" style={{ justifyContent: "flex-end", paddingBottom: "4px" }}>
                        <button
                          type="button"
                          className="pl-btn-secondary"
                          style={{ width: "fit-content" }}
                          onClick={() => navigate("/users/create")}
                        >
                          + Create User
                        </button>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 03 Company Details */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("user_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("user_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("company_details") && (
  <div data-section="company_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">03</div>
                  {employeeCustom?.getSectionLabel?.("company_details", `${getDoctypeAlias("Company")} Details`) || `${getDoctypeAlias("Company")} Details`}
                </div>
                    <div className="pl-grid-3">
                      <CustomFormField fieldname="company" section="company_details" customization={employeeCustom} label="Company" required={true} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                        label={dynLabel}
                          disabled={disabled}
                        required={dynReq}
                        options={companies.map((c) => c.company_name || c.name || c.id || c)}
                        value={formData.company}
                        onChange={(val) => setFormData((prev) => ({ ...prev, company: val }))}
                        placeholder="Select Company"
                        createNewText={`Create ${getDoctypeAlias("New")} Company`}
                        onCreateNew={() => navigate("/companies/new")}
                      />
)}
</CustomFormField>

                      <CustomFormField fieldname="designation" section="company_details" customization={employeeCustom} label="Designation" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                        label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                        options={Array.from(
                          new Set([
                            ...designations.map((d) =>
                              typeof d === "string" ? d : d.designation_name || d.name || d.designation
                            ),
                            formData.designation,
                          ].filter(Boolean))
                        )}
                        value={formData.designation}
                        onChange={(val) => setFormData((prev) => ({ ...prev, designation: val }))}
                        placeholder="Select Designation"
                        createNewText={`Create ${getDoctypeAlias("New")} Designation`}
                        onCreateNew={() => navigate("/designations/new")}
                      />
)}
</CustomFormField>

                      <CustomFormField fieldname="branch" section="company_details" customization={employeeCustom} label={"Branch"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("branch", "Branch") || "Branch"}
  {employeeCustom?.isFieldRequired?.("branch", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="branch"
                          value={formData.branch}
                          onChange={handleChange}
                          placeholder="Branch"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("branch", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="department" section="company_details" customization={employeeCustom} label="Department" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                        label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                        options={departments.map((d) =>
                          typeof d === "string" ? d : d.department_name || d.name || d.department
                        )}
                        value={formData.department}
                        onChange={(val) => setFormData((prev) => ({ ...prev, department: val }))}
                        placeholder="Select Department"
                        createNewText={`Create ${getDoctypeAlias("New")} Department`}
                        onCreateNew={() => {
                          sessionStorage.setItem("empFormData", JSON.stringify(formData));
                          navigate("/departments/new", { state: { returnTo: location.pathname } });
                        }}
                      />
)}
</CustomFormField>

                      <CustomFormField fieldname="reports_to" section="company_details" customization={employeeCustom} label={"Reports To"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("reports_to", "Reports To") || "Reports To"}
  {employeeCustom?.isFieldRequired?.("reports_to", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="reports_to"
                          value={formData.reports_to}
                          onChange={handleChange}
                          placeholder="Reports to"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("reports_to", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="grade" section="company_details" customization={employeeCustom} label={"Grade"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("grade", "Grade") || "Grade"}
  {employeeCustom?.isFieldRequired?.("grade", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="grade"
                          value={formData.grade}
                          onChange={handleChange}
                          placeholder="Grade"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("grade", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="employment_type" section="company_details" customization={employeeCustom} label={"Employment Type"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("employment_type", "Employment Type") || "Employment Type"}
  {employeeCustom?.isFieldRequired?.("employment_type", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="employment_type"
                          value={formData.employment_type}
                          onChange={handleChange}
                          placeholder="Employment Type"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("employment_type", false)}
                    />
                      </CustomFormField>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("company_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("company_details")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {/* TAB 2: JOINING */}
                {activeSection === "Joining" && (
                  <form id="employee-joining-form" onSubmit={handleSubmit}>

                    {!employeeCustom?.isSectionHidden?.("joining_details") && (
  <div data-section="joining_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("joining_details", `${getDoctypeAlias("Joining")} Details`) || `${getDoctypeAlias("Joining")} Details`}
                </div>
                    <div className="pl-grid-3">
                      <CustomFormField fieldname="date_of_joining" section="joining_details" customization={employeeCustom} label={"Date of Joining"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("date_of_joining", "Date of Joining") || "Date of Joining"}
  {employeeCustom?.isFieldRequired?.("date_of_joining", true) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="date_of_joining"
                          value={formData.date_of_joining}
                          onChange={handleChange}
                          onClick={handleDateClick}
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("date_of_joining", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="confirmation_date" section="joining_details" customization={employeeCustom} label={"Confirmation Date"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("confirmation_date", "Confirmation Date") || "Confirmation Date"}
  {employeeCustom?.isFieldRequired?.("confirmation_date", true) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="confirmation_date"
                          value={formData.confirmation_date}
                          onChange={handleChange}
                          onClick={handleDateClick}
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("confirmation_date", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="notice_days" section="joining_details" customization={employeeCustom} label={"Notice (days)"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("notice_days", "Notice (days)") || "Notice (days)"}
  {employeeCustom?.isFieldRequired?.("notice_days", true) && <span className="req">*</span>}
</label>
                        <input
                          type="number"
                          className="pl-input"
                          name="notice_days"
                          value={formData.notice_days}
                          onChange={handleChange}
                          placeholder="Notice days"
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("notice_days", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="job_applicant" section="joining_details" customization={employeeCustom} label={"Job Applicant"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("job_applicant", "Job Applicant") || "Job Applicant"}
  {employeeCustom?.isFieldRequired?.("job_applicant", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="job_applicant"
                          value={formData.job_applicant}
                          onChange={handleChange}
                          placeholder="Job Applicant"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("job_applicant", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="contract_end_date" section="joining_details" customization={employeeCustom} label={"Contract End Date"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("contract_end_date", "Contract End Date") || "Contract End Date"}
  {employeeCustom?.isFieldRequired?.("contract_end_date", true) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="contract_end_date"
                          value={formData.contract_end_date}
                          onChange={handleChange}
                          onClick={handleDateClick}
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("contract_end_date", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="date_of_retirement" section="joining_details" customization={employeeCustom} label={"Date Of Retirement"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("date_of_retirement", "Date Of Retirement") || "Date Of Retirement"}
  {employeeCustom?.isFieldRequired?.("date_of_retirement", false) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="date_of_retirement"
                          value={formData.date_of_retirement}
                          onChange={handleChange}
                          onClick={handleDateClick}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("date_of_retirement", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="offer_date" section="joining_details" customization={employeeCustom} label={"Offer Date"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("offer_date", "Offer Date") || "Offer Date"}
  {employeeCustom?.isFieldRequired?.("offer_date", false) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="offer_date"
                          value={formData.offer_date}
                          onChange={handleChange}
                          onClick={handleDateClick}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("offer_date", false)}
                    />
                      </CustomFormField>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("joining_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("joining_details")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {/* TAB 3: ADDRESS & CONTACTS */}
                {activeSection === "Address & Contacts" && (
                  <form id="employee-address-form" onSubmit={handleSubmit}>

                    {/* 01 Contact Details */}
                    {!employeeCustom?.isSectionHidden?.("contact_details") && (
  <div data-section="contact_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("contact_details", `${getDoctypeAlias("Contact")} Details`) || `${getDoctypeAlias("Contact")} Details`}
                </div>
                    <div className="pl-grid-3">
                      <CustomFormField fieldname="mobile" section="contact_details" customization={employeeCustom} label={"Mobile"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("mobile", "Mobile") || "Mobile"}
  {employeeCustom?.isFieldRequired?.("mobile", true) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="mobile"
                          value={formData.mobile}
                          onChange={handleChange}
                          placeholder="Mobile"
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("mobile", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="personal_email" section="contact_details" customization={employeeCustom} label={"Personal Email"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("personal_email", "Personal Email") || "Personal Email"}
  {employeeCustom?.isFieldRequired?.("personal_email", true) && <span className="req">*</span>}
</label>
                        <input
                          type="email"
                          className="pl-input"
                          name="personal_email"
                          value={formData.personal_email}
                          onChange={handleChange}
                          placeholder="Personal Email"
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("personal_email", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="prefered_contact_email" section="contact_details" customization={employeeCustom} label={"Preferred Contact Email"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("prefered_contact_email", "Preferred Contact Email") || "Preferred Contact Email"}
  {employeeCustom?.isFieldRequired?.("prefered_contact_email", false) && <span className="req">*</span>}
</label>
                        <select
                          className="pl-select"
                          name="prefered_contact_email"
                          value={formData.prefered_contact_email}
                          onChange={handleChange}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("prefered_contact_email", false)}
                    >
                          <option value="">Select...</option>
                          <option value="Company Email">Company Email</option>
                          <option value="Personal Email">Personal Email</option>
                        </select>
                      </CustomFormField>

                      <CustomFormField fieldname="personal_mobile_number" section="contact_details" customization={employeeCustom} label={"Personal Mobile Number"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("personal_mobile_number", "Personal Mobile Number") || "Personal Mobile Number"}
  {employeeCustom?.isFieldRequired?.("personal_mobile_number", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="personal_mobile_number"
                          value={formData.personal_mobile_number}
                          onChange={handleChange}
                          placeholder="Personal Mobile"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("personal_mobile_number", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="company_email" section="contact_details" customization={employeeCustom} label={"Company Email"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("company_email", "Company Email") || "Company Email"}
  {employeeCustom?.isFieldRequired?.("company_email", true) && <span className="req">*</span>}
</label>
                        <input
                          type="email"
                          className="pl-input"
                          name="company_email"
                          value={formData.company_email}
                          onChange={handleChange}
                          placeholder="Company Email"
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("company_email", false)}
                    />
                        <span className="pl-field-help">Provide Email Address registered in company</span>
                      </CustomFormField>

                      <CustomFormField fieldname="unsubscribed" section="contact_details" customization={employeeCustom} label={"Unsubscribed"} required={false} showLabel={false} className="pl-field-group" style={{ justifyContent: "center", paddingTop: "18px" }}>
                        <label className="pl-checkbox-label">
                          <input
                            type="checkbox"
                            className="pl-checkbox"
                            name="unsubscribed"
                            checked={formData.unsubscribed}
                            onChange={handleChange}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("unsubscribed", false)}
                    />
                          <span>Unsubscribed</span>
                        </label>
                      </CustomFormField>

                      <CustomFormField fieldname="reference_mobile_number" section="contact_details" customization={employeeCustom} label={"Reference Mobile Number"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("reference_mobile_number", "Reference Mobile Number") || "Reference Mobile Number"}
  {employeeCustom?.isFieldRequired?.("reference_mobile_number", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="reference_mobile_number"
                          value={formData.reference_mobile_number}
                          onChange={handleChange}
                          placeholder="Reference Mobile"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("reference_mobile_number", false)}
                    />
                      </CustomFormField>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 02 Address */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("contact_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("contact_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("address") && (
  <div data-section="address">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">02</div>
                  {employeeCustom?.getSectionLabel?.("address", "Address Details") || "Address Details"}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="current_address" section="address" customization={employeeCustom} label={"Current Address"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("current_address", "Current Address") || "Current Address"}
  {employeeCustom?.isFieldRequired?.("current_address", false) && <span className="req">*</span>}
</label>
                          <textarea
                            className="pl-textarea"
                            name="current_address"
                            value={formData.current_address}
                            onChange={handleChange}
                            placeholder="Current Address..."
                            style={{ minHeight: "100px" }}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("current_address", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="current_address_is" section="address" customization={employeeCustom} label={"Current Address Is"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("current_address_is", "Current Address Is") || "Current Address Is"}
  {employeeCustom?.isFieldRequired?.("current_address_is", false) && <span className="req">*</span>}
</label>
                          <select
                            className="pl-select"
                            name="current_address_is"
                            value={formData.current_address_is}
                            onChange={handleChange}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("current_address_is", false)}
                    >
                            <option value="">Select...</option>
                            <option value="Rented">Rented</option>
                            <option value="Owned">Owned</option>
                          </select>
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="permanent_address" section="address" customization={employeeCustom} label={"Permanent Address"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("permanent_address", "Permanent Address") || "Permanent Address"}
  {employeeCustom?.isFieldRequired?.("permanent_address", false) && <span className="req">*</span>}
</label>
                          <textarea
                            className="pl-textarea"
                            name="permanent_address"
                            value={formData.permanent_address}
                            onChange={handleChange}
                            placeholder="Permanent Address..."
                            style={{ minHeight: "100px" }}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("permanent_address", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="permanent_address_is" section="address" customization={employeeCustom} label={"Permanent Address Is"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("permanent_address_is", "Permanent Address Is") || "Permanent Address Is"}
  {employeeCustom?.isFieldRequired?.("permanent_address_is", false) && <span className="req">*</span>}
</label>
                          <select
                            className="pl-select"
                            name="permanent_address_is"
                            value={formData.permanent_address_is}
                            onChange={handleChange}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("permanent_address_is", false)}
                    >
                            <option value="">Select...</option>
                            <option value="Rented">Rented</option>
                            <option value="Owned">Owned</option>
                          </select>
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 03 Emergency Contact */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("address") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("address")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("emergency_contact") && (
  <div data-section="emergency_contact">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">03</div>
                  {employeeCustom?.getSectionLabel?.("emergency_contact", "Emergency Contact") || "Emergency Contact"}
                </div>
                    <div className="pl-grid-3">
                      <CustomFormField fieldname="emergency_contact_name" section="emergency_contact" customization={employeeCustom} label={"Emergency Contact Name"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("emergency_contact_name", "Emergency Contact Name") || "Emergency Contact Name"}
  {employeeCustom?.isFieldRequired?.("emergency_contact_name", true) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="emergency_contact_name"
                          value={formData.emergency_contact_name}
                          onChange={handleChange}
                          placeholder="Contact Name"
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("emergency_contact_name", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="emergency_phone" section="emergency_contact" customization={employeeCustom} label={"Emergency Phone"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("emergency_phone", "Emergency Phone") || "Emergency Phone"}
  {employeeCustom?.isFieldRequired?.("emergency_phone", true) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="emergency_phone"
                          value={formData.emergency_phone}
                          onChange={handleChange}
                          placeholder="Emergency Phone"
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("emergency_phone", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="relation" section="emergency_contact" customization={employeeCustom} label={"Relation"} required={true} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("relation", "Relation") || "Relation"}
  {employeeCustom?.isFieldRequired?.("relation", true) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="relation"
                          value={formData.relation}
                          onChange={handleChange}
                          placeholder="Relation (e.g. Spouse, Father)"
                          required
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("relation", false)}
                    />
                      </CustomFormField>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("emergency_contact") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("emergency_contact")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {/* TAB 4: ATTENDANCE & LEAVES */}
                {activeSection === "Attendance & Leaves" && (
                  <form id="employee-attendance-form" onSubmit={handleSubmit}>

                    {/* 01 Attendance Details */}
                    {!employeeCustom?.isSectionHidden?.("attendance_details") && (
  <div data-section="attendance_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("attendance_details", `${getDoctypeAlias("Attendance")} Details`) || `${getDoctypeAlias("Attendance")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="attendance_device_id" section="attendance_details" customization={employeeCustom} label={"Attendance Device ID (Biometric/RF tag ID)"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("attendance_device_id", "Attendance Device ID (Biometric/RF tag ID)") || "Attendance Device ID (Biometric/RF tag ID)"}
  {employeeCustom?.isFieldRequired?.("attendance_device_id", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="attendance_device_id"
                            value={formData.attendance_device_id}
                            onChange={handleChange}
                            placeholder="Device ID"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("attendance_device_id", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="holiday_list" section="attendance_details" customization={employeeCustom} label={"Holiday List"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("holiday_list", "Holiday List") || "Holiday List"}
  {employeeCustom?.isFieldRequired?.("holiday_list", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="holiday_list"
                            value={formData.holiday_list}
                            onChange={handleChange}
                            placeholder="Applicable Holiday List"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("holiday_list", false)}
                    />
                        </CustomFormField>

                        <CustomFormField fieldname="default_shift" section="attendance_details" customization={employeeCustom} label={"Default Shift"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("default_shift", "Default Shift") || "Default Shift"}
  {employeeCustom?.isFieldRequired?.("default_shift", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="default_shift"
                            value={formData.default_shift}
                            onChange={handleChange}
                            placeholder="Default Shift"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("default_shift", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 02 Approvers */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("attendance_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("attendance_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("approvers") && (
  <div data-section="approvers">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">02</div>
                  {employeeCustom?.getSectionLabel?.("approvers", "Approvers") || "Approvers"}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="expense_approver" section="approvers" customization={employeeCustom} label="Expense Approver" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={users.map((u) => u.email)}
                          value={formData.expense_approver}
                          onChange={(val) => setFormData((prev) => ({ ...prev, expense_approver: val }))}
                          placeholder="Select Expense Approver"
                          createNewText={`Create ${getDoctypeAlias("New")} User`}
                          onCreateNew={() => navigate("/users/create")}
                        />
)}
</CustomFormField>

                        <CustomFormField fieldname="leave_approver" section="approvers" customization={employeeCustom} label="Leave Approver" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={users.map((u) => u.email)}
                          value={formData.leave_approver}
                          onChange={(val) => setFormData((prev) => ({ ...prev, leave_approver: val }))}
                          placeholder="Select Leave Approver"
                          createNewText={`Create ${getDoctypeAlias("New")} User`}
                          onCreateNew={() => navigate("/users/create")}
                        />
)}
</CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="shift_request_approver" section="approvers" customization={employeeCustom} label="Shift Request Approver" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={users.map((u) => u.email)}
                          value={formData.shift_request_approver}
                          onChange={(val) => setFormData((prev) => ({ ...prev, shift_request_approver: val }))}
                          placeholder="Select Shift Approver"
                          createNewText={`Create ${getDoctypeAlias("New")} User`}
                          onCreateNew={() => navigate("/users/create")}
                        />
)}
</CustomFormField>
                      </div>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("approvers") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("approvers")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {/* TAB 5: SALARY */}
                {activeSection === "Salary" && (
                  <form id="employee-salary-form" onSubmit={handleSubmit}>

                    {!employeeCustom?.isSectionHidden?.("salary_details") && (
  <div data-section="salary_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("salary_details", `${getDoctypeAlias("Salary")} Details`) || `${getDoctypeAlias("Salary")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="ctc" section="salary_details" customization={employeeCustom} label={"Cost to Company (CTC)"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("ctc", "Cost to Company (CTC)") || "Cost to Company (CTC)"}
  {employeeCustom?.isFieldRequired?.("ctc", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="ctc"
                            value={formData.ctc}
                            onChange={handleChange}
                            placeholder="CTC"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("ctc", false)}
                    />
                        </CustomFormField>

                        <CustomFormField fieldname="payroll_cost_center" section="salary_details" customization={employeeCustom} label="Payroll Cost Center" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={costCenters.map(
                            (c) => c.cost_center_name || c.costCenterName || c.name || c.id || c
                          )}
                          value={formData.payroll_cost_center}
                          onChange={(val) => setFormData((prev) => ({ ...prev, payroll_cost_center: val }))}
                          placeholder="Select Payroll Cost Center"
                          createNewText={`Create ${getDoctypeAlias("New")} Cost Center`}
                          onCreateNew={() => navigate("/cost-centers/new")}
                        />
)}
</CustomFormField>

                        <CustomFormField fieldname="salary_currency" section="salary_details" customization={employeeCustom} label="Salary Currency" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={currencies.map((c) => c.name || c.currency_name || c.id || c)}
                          value={formData.salary_currency}
                          onChange={(val) => setFormData((prev) => ({ ...prev, salary_currency: val }))}
                          placeholder="Select Currency"
                          createNewText={`Create ${getDoctypeAlias("New")} Currency`}
                          onCreateNew={() => navigate("/currencies/new")}
                        />
)}
</CustomFormField>

                        <CustomFormField fieldname="basic_salary" section="salary_details" customization={employeeCustom} label={"Basic Salary"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("basic_salary", "Basic Salary") || "Basic Salary"}
  {employeeCustom?.isFieldRequired?.("basic_salary", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="basic_salary"
                            value={formData.basic_salary}
                            onChange={handleChange}
                            placeholder="Basic Salary"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("basic_salary", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="salary_mode" section="salary_details" customization={employeeCustom} label={"Salary Mode"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("salary_mode", "Salary Mode") || "Salary Mode"}
  {employeeCustom?.isFieldRequired?.("salary_mode", false) && <span className="req">*</span>}
</label>
                          <select
                            className="pl-select"
                            name="salary_mode"
                            value={formData.salary_mode}
                            onChange={handleChange}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("salary_mode", false)}
                    >
                            <option value="">Select...</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="Cash">Cash</option>
                            <option value="Cheque">Cheque</option>
                          </select>
                        </CustomFormField>

                        <CustomFormField fieldname="hra" section="salary_details" customization={employeeCustom} label={"HRA"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("hra", "HRA") || "HRA"}
  {employeeCustom?.isFieldRequired?.("hra", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="hra"
                            value={formData.hra}
                            onChange={handleChange}
                            placeholder="HRA"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("hra", false)}
                    />
                        </CustomFormField>

                        <CustomFormField fieldname="employee_advance_account" section="salary_details" customization={employeeCustom} label="Employee Advance Account" required={false} showLabel={false} className="pl-field-group">
{({ disabled, required: dynReq, label: dynLabel }) => (
<StatusStyleDropdown
                          label={dynLabel}
                          disabled={disabled}
                          required={dynReq}
                          options={accounts.map((c) => c.account_name || c.name || c.account_head || c.id || c)}
                          value={formData.employee_advance_account}
                          onChange={(val) => setFormData((prev) => ({ ...prev, employee_advance_account: val }))}
                          placeholder="Select Account"
                          createNewText={`Create ${getDoctypeAlias("New")} Account`}
                          onCreateNew={() => navigate("/accounts/new")}
                        />
)}
</CustomFormField>

                        <CustomFormField fieldname="ta" section="salary_details" customization={employeeCustom} label={"TA"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("ta", "TA") || "TA"}
  {employeeCustom?.isFieldRequired?.("ta", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="ta"
                            value={formData.ta}
                            onChange={handleChange}
                            placeholder="TA"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("ta", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("salary_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("salary_details")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {/* TAB 6: PERSONAL DETAILS */}
                {activeSection === "Personal Details" && (
                  <form id="employee-personal-form" onSubmit={handleSubmit}>

                    {/* 01 Personal Details */}
                    {!employeeCustom?.isSectionHidden?.("personal_details") && (
  <div data-section="personal_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("personal_details", `${getDoctypeAlias("Personal")} Details`) || `${getDoctypeAlias("Personal")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="marital_status" section="personal_details" customization={employeeCustom} label={"Marital Status"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("marital_status", "Marital Status") || "Marital Status"}
  {employeeCustom?.isFieldRequired?.("marital_status", false) && <span className="req">*</span>}
</label>
                          <select
                            className="pl-select"
                            name="marital_status"
                            value={formData.marital_status}
                            onChange={handleChange}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("marital_status", false)}
                    >
                            <option value="">Select...</option>
                            <option value="Single">Single</option>
                            <option value="Married">Married</option>
                          </select>
                        </CustomFormField>

                        <CustomFormField fieldname="blood_group" section="personal_details" customization={employeeCustom} label={"Blood Group"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("blood_group", "Blood Group") || "Blood Group"}
  {employeeCustom?.isFieldRequired?.("blood_group", false) && <span className="req">*</span>}
</label>
                          <select
                            className="pl-select"
                            name="blood_group"
                            value={formData.blood_group}
                            onChange={handleChange}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("blood_group", false)}
                    >
                            <option value="">Select...</option>
                            <option value="A+">A+</option>
                            <option value="O+">O+</option>
                            <option value="B+">B+</option>
                            <option value="AB+">AB+</option>
                            <option value="A-">A-</option>
                            <option value="O-">O-</option>
                            <option value="B-">B-</option>
                            <option value="AB-">AB-</option>
                          </select>
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="family_background" section="personal_details" customization={employeeCustom} label={"Family Background"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("family_background", "Family Background") || "Family Background"}
  {employeeCustom?.isFieldRequired?.("family_background", false) && <span className="req">*</span>}
</label>
                          <textarea
                            className="pl-textarea"
                            name="family_background"
                            value={formData.family_background}
                            onChange={handleChange}
                            placeholder="Family details..."
                            style={{ minHeight: "80px" }}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("family_background", false)}
                    />
                        </CustomFormField>

                        <CustomFormField fieldname="health_details" section="personal_details" customization={employeeCustom} label={`${getDoctypeAlias("Health")} Details`} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("health_details", `${getDoctypeAlias("Health")} Details`) || `${getDoctypeAlias("Health")} Details`}
  {employeeCustom?.isFieldRequired?.("health_details", false) && <span className="req">*</span>}
</label>
                          <textarea
                            className="pl-textarea"
                            name="health_details"
                            value={formData.health_details}
                            onChange={handleChange}
                            placeholder="Health details..."
                            style={{ minHeight: "80px" }}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("health_details", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 02 Health Insurance */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("personal_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("personal_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("health_insurance") && (
  <div data-section="health_insurance">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">02</div>
                  {employeeCustom?.getSectionLabel?.("health_insurance", "Health Insurance") || "Health Insurance"}
                </div>
                    <div className="pl-grid-2">
                      <CustomFormField fieldname="health_insurance_provider" section="health_insurance" customization={employeeCustom} label={"Health Insurance Provider"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("health_insurance_provider", "Health Insurance Provider") || "Health Insurance Provider"}
  {employeeCustom?.isFieldRequired?.("health_insurance_provider", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="health_insurance_provider"
                          value={formData.health_insurance_provider}
                          onChange={handleChange}
                          placeholder="Insurance Provider"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("health_insurance_provider", false)}
                    />
                      </CustomFormField>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 03 Passport Details */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("health_insurance") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("health_insurance")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("passport_details") && (
  <div data-section="passport_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">03</div>
                  {employeeCustom?.getSectionLabel?.("passport_details", `${getDoctypeAlias("Passport")} Details`) || `${getDoctypeAlias("Passport")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="passport_number" section="passport_details" customization={employeeCustom} label={"Passport Number"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("passport_number", "Passport Number") || "Passport Number"}
  {employeeCustom?.isFieldRequired?.("passport_number", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="passport_number"
                            value={formData.passport_number}
                            onChange={handleChange}
                            placeholder="Passport Number"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("passport_number", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="passport_date_of_issue" section="passport_details" customization={employeeCustom} label={"Date of Issue"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("passport_date_of_issue", "Date of Issue") || "Date of Issue"}
  {employeeCustom?.isFieldRequired?.("passport_date_of_issue", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="passport_date_of_issue"
                            value={formData.passport_date_of_issue}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("passport_date_of_issue", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="passport_valid_upto" section="passport_details" customization={employeeCustom} label={"Valid Upto"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("passport_valid_upto", "Valid Upto") || "Valid Upto"}
  {employeeCustom?.isFieldRequired?.("passport_valid_upto", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="passport_valid_upto"
                            value={formData.passport_valid_upto}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("passport_valid_upto", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="passport_place_of_issue" section="passport_details" customization={employeeCustom} label={"Place of Issue"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("passport_place_of_issue", "Place of Issue") || "Place of Issue"}
  {employeeCustom?.isFieldRequired?.("passport_place_of_issue", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="passport_place_of_issue"
                            value={formData.passport_place_of_issue}
                            onChange={handleChange}
                            placeholder="Place of Issue"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("passport_place_of_issue", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 04 Visa Details */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("passport_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("passport_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("visa") && (
  <div data-section="visa">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">04</div>
                  {employeeCustom?.getSectionLabel?.("visa", "Visa Details") || "Visa Details"}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="visa_number" section="visa" customization={employeeCustom} label={"Visa Number"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("visa_number", "Visa Number") || "Visa Number"}
  {employeeCustom?.isFieldRequired?.("visa_number", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="visa_number"
                            value={formData.visa_number}
                            onChange={handleChange}
                            placeholder="Visa Number"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("visa_number", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="visa_start_date" section="visa" customization={employeeCustom} label={"Visa Start Date"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("visa_start_date", "Visa Start Date") || "Visa Start Date"}
  {employeeCustom?.isFieldRequired?.("visa_start_date", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="visa_start_date"
                            value={formData.visa_start_date}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("visa_start_date", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="visa_valid_upto" section="visa" customization={employeeCustom} label={"Visa Valid Upto"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("visa_valid_upto", "Visa Valid Upto") || "Visa Valid Upto"}
  {employeeCustom?.isFieldRequired?.("visa_valid_upto", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="visa_valid_upto"
                            value={formData.visa_valid_upto}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("visa_valid_upto", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="visa_issuing_department" section="visa" customization={employeeCustom} label={"Visa Issuing Department"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("visa_issuing_department", "Visa Issuing Department") || "Visa Issuing Department"}
  {employeeCustom?.isFieldRequired?.("visa_issuing_department", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="visa_issuing_department"
                            value={formData.visa_issuing_department}
                            onChange={handleChange}
                            placeholder="Issuing Department"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("visa_issuing_department", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 05 Labour Card Details */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("visa") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("visa")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("labour_card") && (
  <div data-section="labour_card">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">05</div>
                  {employeeCustom?.getSectionLabel?.("labour_card", "Labour Card Details") || "Labour Card Details"}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="labour_card_number" section="labour_card" customization={employeeCustom} label={"Labour Card Number"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("labour_card_number", "Labour Card Number") || "Labour Card Number"}
  {employeeCustom?.isFieldRequired?.("labour_card_number", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="labour_card_number"
                            value={formData.labour_card_number}
                            onChange={handleChange}
                            placeholder="Labour Card Number"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("labour_card_number", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="labour_card_starting_date" section="labour_card" customization={employeeCustom} label={"Labour Card Starting Date"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("labour_card_starting_date", "Labour Card Starting Date") || "Labour Card Starting Date"}
  {employeeCustom?.isFieldRequired?.("labour_card_starting_date", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="labour_card_starting_date"
                            value={formData.labour_card_starting_date}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("labour_card_starting_date", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="labour_card_valid_upto" section="labour_card" customization={employeeCustom} label={"Labour Card Valid Upto"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("labour_card_valid_upto", "Labour Card Valid Upto") || "Labour Card Valid Upto"}
  {employeeCustom?.isFieldRequired?.("labour_card_valid_upto", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="labour_card_valid_upto"
                            value={formData.labour_card_valid_upto}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("labour_card_valid_upto", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="labour_card_issuing_department" section="labour_card" customization={employeeCustom} label={"Labour Card Issuing Department"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("labour_card_issuing_department", "Labour Card Issuing Department") || "Labour Card Issuing Department"}
  {employeeCustom?.isFieldRequired?.("labour_card_issuing_department", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="labour_card_issuing_department"
                            value={formData.labour_card_issuing_department}
                            onChange={handleChange}
                            placeholder="Issuing Department"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("labour_card_issuing_department", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 06 Driving Licence Details */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("labour_card") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("labour_card")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("driving_licence_details") && (
  <div data-section="driving_licence_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">06</div>
                  {employeeCustom?.getSectionLabel?.("driving_licence_details", `${getDoctypeAlias("Driving Licence")} Details`) || `${getDoctypeAlias("Driving Licence")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="driving_licence_number" section="driving_licence_details" customization={employeeCustom} label={"Driving Licence Number"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("driving_licence_number", "Driving Licence Number") || "Driving Licence Number"}
  {employeeCustom?.isFieldRequired?.("driving_licence_number", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="driving_licence_number"
                            value={formData.driving_licence_number}
                            onChange={handleChange}
                            placeholder="Licence Number"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("driving_licence_number", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="driving_licence_issue_date" section="driving_licence_details" customization={employeeCustom} label={"Driving Licence Issue Date"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("driving_licence_issue_date", "Driving Licence Issue Date") || "Driving Licence Issue Date"}
  {employeeCustom?.isFieldRequired?.("driving_licence_issue_date", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="driving_licence_issue_date"
                            value={formData.driving_licence_issue_date}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("driving_licence_issue_date", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="driving_licence_expiry_date" section="driving_licence_details" customization={employeeCustom} label={"Driving Licence Expiry Date"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("driving_licence_expiry_date", "Driving Licence Expiry Date") || "Driving Licence Expiry Date"}
  {employeeCustom?.isFieldRequired?.("driving_licence_expiry_date", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="driving_licence_expiry_date"
                            value={formData.driving_licence_expiry_date}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("driving_licence_expiry_date", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="driving_licence_place_of_issue" section="driving_licence_details" customization={employeeCustom} label={"Driving Licence Place Of Issue"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("driving_licence_place_of_issue", "Driving Licence Place Of Issue") || "Driving Licence Place Of Issue"}
  {employeeCustom?.isFieldRequired?.("driving_licence_place_of_issue", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="driving_licence_place_of_issue"
                            value={formData.driving_licence_place_of_issue}
                            onChange={handleChange}
                            placeholder="Place of Issue"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("driving_licence_place_of_issue", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 07 Emirates ID Details */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("driving_licence_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("driving_licence_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("emirates_id_details") && (
  <div data-section="emirates_id_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">07</div>
                  {employeeCustom?.getSectionLabel?.("emirates_id_details", `${getDoctypeAlias("Emirates ID")} Details`) || `${getDoctypeAlias("Emirates ID")} Details`}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <CustomFormField fieldname="emirates_id" section="emirates_id_details" customization={employeeCustom} label={"Emirates ID"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("emirates_id", "Emirates ID") || "Emirates ID"}
  {employeeCustom?.isFieldRequired?.("emirates_id", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="emirates_id"
                            value={formData.emirates_id}
                            onChange={handleChange}
                            placeholder="Emirates ID"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("emirates_id", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="emirates_id_date_of_issue" section="emirates_id_details" customization={employeeCustom} label={"Emirates ID Date Of Issue"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("emirates_id_date_of_issue", "Emirates ID Date Of Issue") || "Emirates ID Date Of Issue"}
  {employeeCustom?.isFieldRequired?.("emirates_id_date_of_issue", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="emirates_id_date_of_issue"
                            value={formData.emirates_id_date_of_issue}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("emirates_id_date_of_issue", false)}
                    />
                        </CustomFormField>
                      </div>

                      <div className="pl-col">
                        <CustomFormField fieldname="emirates_id_valid_upto" section="emirates_id_details" customization={employeeCustom} label={"Emirates ID Valid Upto"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("emirates_id_valid_upto", "Emirates ID Valid Upto") || "Emirates ID Valid Upto"}
  {employeeCustom?.isFieldRequired?.("emirates_id_valid_upto", false) && <span className="req">*</span>}
</label>
                          <input
                            type="date"
                            className="pl-input"
                            name="emirates_id_valid_upto"
                            value={formData.emirates_id_valid_upto}
                            onChange={handleChange}
                            onClick={handleDateClick}
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("emirates_id_valid_upto", false)}
                    />
                        </CustomFormField>
                        <CustomFormField fieldname="emirates_id_department_of_issue" section="emirates_id_details" customization={employeeCustom} label={"Department Of Issue"} required={false} showLabel={false} className="pl-field-group">
                          <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("emirates_id_department_of_issue", "Department Of Issue") || "Department Of Issue"}
  {employeeCustom?.isFieldRequired?.("emirates_id_department_of_issue", false) && <span className="req">*</span>}
</label>
                          <input
                            type="text"
                            className="pl-input"
                            name="emirates_id_department_of_issue"
                            value={formData.emirates_id_department_of_issue}
                            onChange={handleChange}
                            placeholder="Department of Issue"
                          
                      disabled={employeeCustom?.isFieldReadOnly?.("emirates_id_department_of_issue", false)}
                    />
                        </CustomFormField>
                      </div>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 08 Proofs & Attachments Checklist */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("emirates_id_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("emirates_id_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("proofs") && (
  <div data-section="proofs">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">08</div>
                  {employeeCustom?.getSectionLabel?.("proofs", "Proofs &amp; Verification Checklist") || "Proofs &amp; Verification Checklist"}
                </div>
                    <div className="pl-grid-2">
                      <div className="pl-col" style={{ gap: "14px" }}>
                        {[
                          { label: "Passport Attachment", key: "passport_attached" },
                          { label: "Visa Attachment", key: "visa_attached" },
                          { label: "Emirates ID Attachment", key: "emirates_id_attached" },
                        ].map((item) => (
                          <div
                            key={item.key}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "8px 12px",
                              background: "var(--pl-bg)",
                              border: "1px solid var(--pl-card-border)",
                              borderRadius: "7px",
                            }}
                          >
                            <span style={{ fontSize: "12px", fontWeight: 600 }}>{item.label}</span>
                            <label className="pl-checkbox-label">
                              <input
                                type="checkbox"
                                className="pl-checkbox"
                                name={item.key}
                                checked={formData[item.key]}
                                onChange={handleChange}
                              />
                              <span>Verified</span>
                            </label>
                          </div>
                        ))}
                      </div>

                      <div className="pl-col" style={{ gap: "14px" }}>
                        {[
                          { label: "Labour Card Attachment", key: "labour_card_attached" },
                          { label: "Driving License Attachment", key: "driving_license_attached" },
                          { label: "Insurance Attachment", key: "insurance_attached" },
                        ].map((item) => (
                          <div
                            key={item.key}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "8px 12px",
                              background: "var(--pl-bg)",
                              border: "1px solid var(--pl-card-border)",
                              borderRadius: "7px",
                            }}
                          >
                            <span style={{ fontSize: "12px", fontWeight: 600 }}>{item.label}</span>
                            <label className="pl-checkbox-label">
                              <input
                                type="checkbox"
                                className="pl-checkbox"
                                name={item.key}
                                checked={formData[item.key]}
                                onChange={handleChange}
                              />
                              <span>Verified</span>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("proofs") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("proofs")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {/* TAB 7: PROFILE */}
                {activeSection === "Profile" && (
                  <form id="employee-profile-form" onSubmit={handleSubmit}>

                    {/* 01 Bio / Cover Letter */}
                    {!employeeCustom?.isSectionHidden?.("bio_cover_letter") && (
  <div data-section="bio_cover_letter">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("bio_cover_letter", "Bio / Cover Letter") || "Bio / Cover Letter"}
                </div>
                    <CustomFormField fieldname="bio" section="bio_cover_letter" customization={employeeCustom} label={"Bio"} required={false} showLabel={false} className="pl-field-group">
                      <textarea
                        className="pl-textarea"
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        placeholder="Short biography for website and other publications..."
                        style={{ minHeight: "130px" }}
                      
                      disabled={employeeCustom?.isFieldReadOnly?.("bio", false)}
                    />
                    </CustomFormField>

                    <div className="pl-section-divider" />

                    {/* 02 Educational Qualification */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("bio_cover_letter") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("bio_cover_letter")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("educational_qualification") && (
  <div data-section="educational_qualification">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">02</div>
                  {employeeCustom?.getSectionLabel?.("educational_qualification", "Educational Qualification") || "Educational Qualification"}
                </div>
                    <div className="pl-table-wrapper">
                      <table className="pl-table">
                        <thead>
                          <tr>
                            <th style={{ width: "40px" }}>
                              <input type="checkbox" className="pl-checkbox" />
                            </th>
                            <th style={{ width: "50px" }}>No.</th>
                            <th>School/University</th>
                            <th>Qualification</th>
                            <th>Level</th>
                            <th>Year of Passing</th>
                            <th style={{ width: "40px", textAlign: "center" }}>✕</th>
                          </tr>
                        </thead>
                        <tbody>
                          {eduQualifications.length === 0 ? (
                            <tr>
                              <td colSpan="7">
                                <div className="pl-empty-table">
                                  <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                  </svg>
                                  <span style={{ fontSize: "12px", marginTop: "4px" }}>
                                    No qualifications added yet
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            eduQualifications.map((row, index) => (
                              <tr key={index}>
                                <td>
                                  <input type="checkbox" className="pl-checkbox" />
                                </td>
                                <td>{index + 1}</td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.school || ""}
                                    placeholder="School / University"
                                    onChange={(e) => {
                                      const newRows = [...eduQualifications];
                                      newRows[index] = { ...newRows[index], school: e.target.value };
                                      setEduQualifications(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.qualification || ""}
                                    placeholder="Degree / Qualification"
                                    onChange={(e) => {
                                      const newRows = [...eduQualifications];
                                      newRows[index] = { ...newRows[index], qualification: e.target.value };
                                      setEduQualifications(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.level || ""}
                                    placeholder="Level (e.g. Bachelor)"
                                    onChange={(e) => {
                                      const newRows = [...eduQualifications];
                                      newRows[index] = { ...newRows[index], level: e.target.value };
                                      setEduQualifications(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.year || ""}
                                    placeholder="Year"
                                    onChange={(e) => {
                                      const newRows = [...eduQualifications];
                                      newRows[index] = { ...newRows[index], year: e.target.value };
                                      setEduQualifications(newRows);
                                    }}
                                  />
                                </td>
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    type="button"
                                    className="pl-row-action-btn"
                                    onClick={() =>
                                      setEduQualifications(eduQualifications.filter((_, i) => i !== index))
                                    }
                                  >
                                    &times;
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="pl-table-footer">
                      <button
                        type="button"
                        className="pl-btn-secondary"
                        onClick={() =>
                          setEduQualifications([
                            ...eduQualifications,
                            { school: "", qualification: "", level: "", year: "" },
                          ])
                        }
                      >
                        + Add Row
                      </button>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 03 Previous Work Experience */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("educational_qualification") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("educational_qualification")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("previous_work_experience") && (
  <div data-section="previous_work_experience">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">03</div>
                  {employeeCustom?.getSectionLabel?.("previous_work_experience", "Previous Work Experience") || "Previous Work Experience"}
                </div>
                    <div className="pl-table-wrapper">
                      <table className="pl-table">
                        <thead>
                          <tr>
                            <th style={{ width: "40px" }}>
                              <input type="checkbox" className="pl-checkbox" />
                            </th>
                            <th style={{ width: "50px" }}>No.</th>
                            <th>Company</th>
                            <th>Designation</th>
                            <th>Salary</th>
                            <th>Address</th>
                            <th style={{ width: "40px", textAlign: "center" }}>✕</th>
                          </tr>
                        </thead>
                        <tbody>
                          {prevWorkExperience.length === 0 ? (
                            <tr>
                              <td colSpan="7">
                                <div className="pl-empty-table">
                                  <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                  </svg>
                                  <span style={{ fontSize: "12px", marginTop: "4px" }}>
                                    No previous experience added
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            prevWorkExperience.map((row, index) => (
                              <tr key={index}>
                                <td>
                                  <input type="checkbox" className="pl-checkbox" />
                                </td>
                                <td>{index + 1}</td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.company || ""}
                                    placeholder="Company Name"
                                    onChange={(e) => {
                                      const newRows = [...prevWorkExperience];
                                      newRows[index] = { ...newRows[index], company: e.target.value };
                                      setPrevWorkExperience(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.designation || ""}
                                    placeholder="Designation"
                                    onChange={(e) => {
                                      const newRows = [...prevWorkExperience];
                                      newRows[index] = { ...newRows[index], designation: e.target.value };
                                      setPrevWorkExperience(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.salary || ""}
                                    placeholder="Salary"
                                    onChange={(e) => {
                                      const newRows = [...prevWorkExperience];
                                      newRows[index] = { ...newRows[index], salary: e.target.value };
                                      setPrevWorkExperience(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.address || ""}
                                    placeholder="Address / Location"
                                    onChange={(e) => {
                                      const newRows = [...prevWorkExperience];
                                      newRows[index] = { ...newRows[index], address: e.target.value };
                                      setPrevWorkExperience(newRows);
                                    }}
                                  />
                                </td>
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    type="button"
                                    className="pl-row-action-btn"
                                    onClick={() =>
                                      setPrevWorkExperience(prevWorkExperience.filter((_, i) => i !== index))
                                    }
                                  >
                                    &times;
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="pl-table-footer">
                      <button
                        type="button"
                        className="pl-btn-secondary"
                        onClick={() =>
                          setPrevWorkExperience([
                            ...prevWorkExperience,
                            { company: "", designation: "", salary: "", address: "" },
                          ])
                        }
                      >
                        + Add Row
                      </button>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 04 History In Company */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("previous_work_experience") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("previous_work_experience")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("history_in_company") && (
  <div data-section="history_in_company">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">04</div>
                  {employeeCustom?.getSectionLabel?.("history_in_company", "History In Company") || "History In Company"}
                </div>
                    <div className="pl-table-wrapper">
                      <table className="pl-table">
                        <thead>
                          <tr>
                            <th style={{ width: "40px" }}>
                              <input type="checkbox" className="pl-checkbox" />
                            </th>
                            <th style={{ width: "50px" }}>No.</th>
                            <th>Branch</th>
                            <th>Department</th>
                            <th>Designation</th>
                            <th>From Date</th>
                            <th>To Date</th>
                            <th style={{ width: "40px", textAlign: "center" }}>✕</th>
                          </tr>
                        </thead>
                        <tbody>
                          {historyInCompany.length === 0 ? (
                            <tr>
                              <td colSpan="8">
                                <div className="pl-empty-table">
                                  <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                  </svg>
                                  <span style={{ fontSize: "12px", marginTop: "4px" }}>
                                    No internal history records
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            historyInCompany.map((row, index) => (
                              <tr key={index}>
                                <td>
                                  <input type="checkbox" className="pl-checkbox" />
                                </td>
                                <td>{index + 1}</td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.branch || ""}
                                    placeholder="Branch"
                                    onChange={(e) => {
                                      const newRows = [...historyInCompany];
                                      newRows[index] = { ...newRows[index], branch: e.target.value };
                                      setHistoryInCompany(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.department || ""}
                                    placeholder="Department"
                                    onChange={(e) => {
                                      const newRows = [...historyInCompany];
                                      newRows[index] = { ...newRows[index], department: e.target.value };
                                      setHistoryInCompany(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="pl-table-input"
                                    value={row.designation || ""}
                                    placeholder="Designation"
                                    onChange={(e) => {
                                      const newRows = [...historyInCompany];
                                      newRows[index] = { ...newRows[index], designation: e.target.value };
                                      setHistoryInCompany(newRows);
                                    }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="date"
                                    className="pl-table-input"
                                    value={row.from_date || ""}
                                    onChange={(e) => {
                                      const newRows = [...historyInCompany];
                                      newRows[index] = { ...newRows[index], from_date: e.target.value };
                                      setHistoryInCompany(newRows);
                                    }}
                                    onClick={handleDateClick}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="date"
                                    className="pl-table-input"
                                    value={row.to_date || ""}
                                    onChange={(e) => {
                                      const newRows = [...historyInCompany];
                                      newRows[index] = { ...newRows[index], to_date: e.target.value };
                                      setHistoryInCompany(newRows);
                                    }}
                                    onClick={handleDateClick}
                                  />
                                </td>
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    type="button"
                                    className="pl-row-action-btn"
                                    onClick={() =>
                                      setHistoryInCompany(historyInCompany.filter((_, i) => i !== index))
                                    }
                                  >
                                    &times;
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="pl-table-footer">
                      <button
                        type="button"
                        className="pl-btn-secondary"
                        onClick={() =>
                          setHistoryInCompany([
                            ...historyInCompany,
                            { branch: "", department: "", designation: "", from_date: "", to_date: "" },
                          ])
                        }
                      >
                        + Add Row
                      </button>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("history_in_company") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("history_in_company")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {/* TAB 8: EMPLOYEE EXIT */}
                {activeSection === "Employee Exit" && (
                  <form id="employee-exit-form" onSubmit={handleSubmit}>

                    {/* 01 Exit Details */}
                    {!employeeCustom?.isSectionHidden?.("exit_details") && (
  <div data-section="exit_details">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">01</div>
                  {employeeCustom?.getSectionLabel?.("exit_details", `${getDoctypeAlias("Exit")} Details`) || `${getDoctypeAlias("Exit")} Details`}
                </div>
                    <div className="pl-grid-3">
                      <CustomFormField fieldname="resignation_letter_date" section="exit_details" customization={employeeCustom} label={"Resignation Letter Date"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("resignation_letter_date", "Resignation Letter Date") || "Resignation Letter Date"}
  {employeeCustom?.isFieldRequired?.("resignation_letter_date", false) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="resignation_letter_date"
                          value={formData.resignation_letter_date}
                          onChange={handleChange}
                          onClick={handleDateClick}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("resignation_letter_date", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="exit_interview_held_on" section="exit_details" customization={employeeCustom} label={"Exit Interview Held On"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("exit_interview_held_on", "Exit Interview Held On") || "Exit Interview Held On"}
  {employeeCustom?.isFieldRequired?.("exit_interview_held_on", false) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="exit_interview_held_on"
                          value={formData.exit_interview_held_on}
                          onChange={handleChange}
                          onClick={handleDateClick}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("exit_interview_held_on", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="leave_encashed" section="exit_details" customization={employeeCustom} label={"Leave Encashed?"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("leave_encashed", "Leave Encashed?") || "Leave Encashed?"}
  {employeeCustom?.isFieldRequired?.("leave_encashed", false) && <span className="req">*</span>}
</label>
                        <select
                          className="pl-select"
                          name="leave_encashed"
                          value={formData.leave_encashed}
                          onChange={handleChange}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("leave_encashed", false)}
                    >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </CustomFormField>

                      <CustomFormField fieldname="relieving_date" section="exit_details" customization={employeeCustom} label={"Relieving Date"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("relieving_date", "Relieving Date") || "Relieving Date"}
  {employeeCustom?.isFieldRequired?.("relieving_date", false) && <span className="req">*</span>}
</label>
                        <input
                          type="date"
                          className="pl-input"
                          name="relieving_date"
                          value={formData.relieving_date}
                          onChange={handleChange}
                          onClick={handleDateClick}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("relieving_date", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="new_workplace" section="exit_details" customization={employeeCustom} label={"New Workplace"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("new_workplace", "New Workplace") || "New Workplace"}
  {employeeCustom?.isFieldRequired?.("new_workplace", false) && <span className="req">*</span>}
</label>
                        <input
                          type="text"
                          className="pl-input"
                          name="new_workplace"
                          value={formData.new_workplace}
                          onChange={handleChange}
                          placeholder="New Workplace"
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("new_workplace", false)}
                    />
                      </CustomFormField>
                    </div>

                    <div className="pl-section-divider" />

                    {/* 02 Feedback */}
                    
                {(employeeCustom?.getCustomFieldsForSection?.("exit_details") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("exit_details")}
                  </div>
                )}
  </div>
)}
{!employeeCustom?.isSectionHidden?.("feedback") && (
  <div data-section="feedback">
<div className="pl-section-title">
                      <div className="clp-section-number-badge">02</div>
                  {employeeCustom?.getSectionLabel?.("feedback", "Exit Feedback") || "Exit Feedback"}
                </div>
                    <div className="pl-grid-2">
                      <CustomFormField fieldname="reason_for_leaving" section="feedback" customization={employeeCustom} label={"Reason for Leaving"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("reason_for_leaving", "Reason for Leaving") || "Reason for Leaving"}
  {employeeCustom?.isFieldRequired?.("reason_for_leaving", false) && <span className="req">*</span>}
</label>
                        <textarea
                          className="pl-textarea"
                          name="reason_for_leaving"
                          value={formData.reason_for_leaving}
                          onChange={handleChange}
                          placeholder="Reason for leaving..."
                          style={{ minHeight: "120px" }}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("reason_for_leaving", false)}
                    />
                      </CustomFormField>

                      <CustomFormField fieldname="feedback" section="feedback" customization={employeeCustom} label={"Feedback"} required={false} showLabel={false} className="pl-field-group">
                        <label className="pl-field-label">
  {employeeCustom?.getFieldLabel?.("feedback", "Feedback") || "Feedback"}
  {employeeCustom?.isFieldRequired?.("feedback", false) && <span className="req">*</span>}
</label>
                        <textarea
                          className="pl-textarea"
                          name="feedback"
                          value={formData.feedback}
                          onChange={handleChange}
                          placeholder="Employee feedback..."
                          style={{ minHeight: "120px" }}
                        
                      disabled={employeeCustom?.isFieldReadOnly?.("feedback", false)}
                    />
                      </CustomFormField>
                    </div>
                  
                {(employeeCustom?.getCustomFieldsForSection?.("feedback") || []).length > 0 && (
                  <div className="pl-grid-2" style={{ marginTop: "14px" }}>
                    {renderSectionCustomFields("feedback")}
                  </div>
                )}
  </div>
)}
</form>
                )}

                {employeeCustom?.getCustomSections?.()?.map(renderCustomSection)}
              </div>
            </main>

            {/* Right: Live Summary Sidebar (Accordion Style matching BOMDetail) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon">
                      <Boxes size={13} />
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id">{id}</span>
                </div>

                {/* Accordion 1: Quick Overview */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection("overview")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <User size={12} />
                      </div>
                      <span className="ls-row-label">Overview</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.status || "Active"}</span>
                      <svg
                        className={`ls-chevron ${openSection === "overview" ? "open" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>

                  <div className={`ls-body ${openSection === "overview" ? "open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span
                          className={`pl-status-pill ${formData.status === "Active" ? "status-submitted" : "status-cancelled"
                            }`}
                          style={{ fontSize: "8.5px", padding: "1px 6px" }}
                        >
                          {formData.status || "Active"}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Employee</span>
                        <span className="ls-v">{fullName || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Department</span>
                        <span className="ls-v">{formData.department || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Designation</span>
                        <span className="ls-v">{formData.designation || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company</span>
                        <span className="ls-v">{formData.company || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Branch</span>
                        <span className="ls-v">{formData.branch || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Reports To</span>
                        <span className="ls-v">{formData.reports_to || "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Contact & Org */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection("contact")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <Phone size={12} />
                      </div>
                      <span className="ls-row-label">Contact &amp; Org</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.mobile || "—"}</span>
                      <svg
                        className={`ls-chevron ${openSection === "contact" ? "open" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>

                  <div className={`ls-body ${openSection === "contact" ? "open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Mobile</span>
                        <span className="ls-v">{formData.mobile || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company Email</span>
                        <span className="ls-v">{formData.company_email || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Personal Email</span>
                        <span className="ls-v">{formData.personal_email || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Preferred</span>
                        <span className="ls-v">{formData.prefered_contact_email || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Emergency Name</span>
                        <span className="ls-v">{formData.emergency_contact_name || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Emergency Phone</span>
                        <span className="ls-v">{formData.emergency_phone || "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 3: Identity & Compliance */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection("compliance")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <ShieldCheck size={12} />
                      </div>
                      <span className="ls-row-label">Identity &amp; Compliance</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">
                        {formData.emirates_id || formData.passport_number || "—"}
                      </span>
                      <svg
                        className={`ls-chevron ${openSection === "compliance" ? "open" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>

                  <div className={`ls-body ${openSection === "compliance" ? "open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Emirates ID</span>
                        <span className="ls-v">{formData.emirates_id || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Passport No</span>
                        <span className="ls-v">{formData.passport_number || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Labour Card</span>
                        <span className="ls-v">{formData.labour_card_number || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Visa No</span>
                        <span className="ls-v">{formData.visa_number || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Driving Licence</span>
                        <span className="ls-v">{formData.driving_licence_number || "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 4: Timeline & Dates */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSidebarSection("timeline")}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <Calendar size={12} />
                      </div>
                      <span className="ls-row-label">Timeline &amp; Dates</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.date_of_joining || "—"}</span>
                      <svg
                        className={`ls-chevron ${openSection === "timeline" ? "open" : ""}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>

                  <div className={`ls-body ${openSection === "timeline" ? "open" : ""}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Joining Date</span>
                        <span className="ls-v">{formData.date_of_joining || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Confirmation</span>
                        <span className="ls-v">{formData.confirmation_date || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Contract End</span>
                        <span className="ls-v">{formData.contract_end_date || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Retirement</span>
                        <span className="ls-v">{formData.date_of_retirement || "—"}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Relieving</span>
                        <span className="ls-v">{formData.relieving_date || "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Record Actions: RecordSidebar */}
                <div className="ls-record-wrap">
                  <div className="ls-record-head">
                    <div className="ls-panel-icon">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        style={{ width: 13, height: 13 }}
                      >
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
                      doctype="employees"
                      docId={id}
                      assignedTo={assignedTo || ""}
                      onAssignedTo={(email) => setAssignedTo(email)}
                      ownerOptions={users.map((u) => ({
                        email: u.email,
                        name: u.full_name || u.email,
                      }))}
                      tags={Array.isArray(tags) ? tags.join(", ") : tags || ""}
                      onTagsChange={(newTags) => {
                        setTags(
                          typeof newTags === "string"
                            ? newTags
                              .split(",")
                              .map((t) => t.trim())
                              .filter(Boolean)
                            : newTags
                        );
                      }}
                    />
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* SUB-MODALS */}
      {activeSubModal === "new-gender" && (
        <div
          className="modal-overlay"
          onClick={closeSubModal}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              borderRadius: "8px",
              padding: "20px",
              minWidth: "400px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <NewGenderPage
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newGender) => {
                try {
                  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
                  const res = await axios.get(`${API_BASE_URL}/genders`, {
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  setGenders(res.data || []);
                } catch (e) { }
                setFormData((prev) => ({ ...prev, gender: newGender }));
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}

      {activeSubModal === "new-salutation" && (
        <div
          className="modal-overlay"
          onClick={closeSubModal}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              borderRadius: "8px",
              padding: "20px",
              minWidth: "400px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <AddSalutation
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newSal) => {
                try {
                  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
                  const res = await axios.get(`${API_BASE_URL}/salutations`, {
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  setSalutations(res.data || []);
                } catch (e) { }
                setFormData((prev) => ({ ...prev, salutation: newSal }));
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Employee"
        discoveredSections={discoveredSections}
        onLayoutSaved={() => employeeCustom?.refresh?.()}
      />
    </>
  );
};

export default DetailsEmployee;
