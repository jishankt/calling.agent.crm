import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";
import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
  Layers,
  CreditCard,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  FolderTree,
  FileText
} from "lucide-react";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Sora:wght@400;600;700;800&display=swap');

  /* --- KyleCRM Dark Theme Default --- */
  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }

  /* Main Layout */
  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #0b0e17;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
  }

  html[data-theme="light"] .app-container,
  [data-theme="light"] .app-container,
  html[data-theme="light"] .main-content,
  [data-theme="light"] .main-content {
    background: #f4f5fa;
    color: #0f172a;
  }

  /* Page Header */
  .page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    background: transparent;
    padding: 0;
    min-height: 48px;
  }

  .header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
  }

  .page-subtitle {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
  }

  html[data-theme="light"] .page-title,
  [data-theme="light"] .page-title {
    color: #0f172a;
  }

  html[data-theme="light"] .page-subtitle,
  [data-theme="light"] .page-subtitle {
    color: #64748b;
  }

  .action-group {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .icon-btn {
    width: 26px;
    height: 26px;
    background: #151b2b;
    border: 1px solid #263044;
    cursor: pointer;
    color: #94a3b8;
    padding: 0;
    border-radius: 6px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }

  html[data-theme="light"] .icon-btn,
  [data-theme="light"] .icon-btn {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #64748b;
  }
  html[data-theme="light"] .icon-btn:hover,
  [data-theme="light"] .icon-btn:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #94a3b8;
  }

  /* 3D Primary Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow:
      -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18),
      0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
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
    opacity: 0.15;
    mix-blend-mode: multiply;
  }

  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    will-change: box-shadow;
    box-shadow:
      0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35),
      0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
  }

  .primary-btn-3d:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(5, 5, 5, 0.7),
      0 0 0 0 rgba(5, 5, 5, 0.35),
      0 0 0 0 rgba(5, 5, 5, 0.18);
  }

  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 10px !important;
    height: 26px !important;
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
    clip-path: inset(0 0 0 0 round 6px);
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
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px
    );
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 11px !important;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 4px !important;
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

  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow:
      -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2),
      0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer {
    box-shadow:
      0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25),
      0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }

  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(30, 58, 138, 0.35),
      0 0 0 0 rgba(30, 58, 138, 0.25),
      0 0 0 0 rgba(37, 99, 235, 0.15) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    height: 26px !important;
    padding: 0 10px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.22),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 4px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
    font-weight: 700 !important;
  }

  /* Bulk Delete Button */
  .bulk-delete-btn {
    background-color: #e3242b;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 0 10px;
    height: 26px;
    font-weight: 500;
    font-size: 12px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    white-space: nowrap;
  }

  .bulk-delete-btn:hover {
    background-color: rgba(227, 36, 43, 0.85);
    transform: scale(0.98);
  }

  /* Checkbox styles */
  .row-checkbox {
    appearance: none;
    -webkit-appearance: none;
    width: 16px;
    height: 16px;
    background-color: #151b28;
    border: 1.5px solid #2d3748;
    border-radius: 4px;
    cursor: pointer;
    vertical-align: middle;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: all 0.15s ease;
    margin: 0;
  }

  .row-checkbox:hover {
    border-color: #2563eb;
    background-color: #1e2638;
  }

  .row-checkbox:checked {
    background-color: #2563eb;
    border-color: #2563eb;
  }

  .row-checkbox:checked::after {
    content: '';
    display: block;
    width: 4px;
    height: 8px;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
    position: absolute;
    top: 1px;
    left: 4.5px;
  }

  .row-checkbox:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
  }

  html[data-theme="light"] .row-checkbox,
  [data-theme="light"] .row-checkbox {
    background-color: #ffffff;
    border-color: #cbd5e1;
  }

  html[data-theme="light"] .row-checkbox:hover,
  [data-theme="light"] .row-checkbox:hover {
    background-color: #f8fafc;
    border-color: #2563eb;
  }

  html[data-theme="light"] .row-checkbox:checked,
  [data-theme="light"] .row-checkbox:checked {
    background-color: #2563eb;
    border-color: #2563eb;
  }

  /* Checkbox Column */
  .data-table th.col-checkbox,
  .data-table td.col-checkbox {
    width: 44px !important;
    min-width: 44px !important;
    max-width: 44px !important;
    padding: 0 !important;
    text-align: center !important;
    vertical-align: middle !important;
    overflow: visible !important;
    text-overflow: clip !important;
    white-space: nowrap !important;
  }

  .col-checkbox .row-checkbox {
    display: inline-block;
    vertical-align: middle;
    margin: 0 auto;
  }

  /* Filter Bar */
  .filter-bar {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: nowrap;
    gap: 10px;
    min-height: 52px;
  }

  [data-theme="light"] .filter-bar,
  html[data-theme="light"] .filter-bar,
  body[data-theme="light"] .filter-bar {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
  }

  .filter-group-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
    flex: 1;
    min-width: 0;
  }

  .filter-group-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    margin-left: auto;
  }

  .filter-input {
    height: 36px;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    background: #0b0e17;
    color: #f8fafc;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    padding: 0 12px;
  }

  [data-theme="light"] .filter-input,
  html[data-theme="light"] .filter-input {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }

  .filter-input::placeholder { color: #64748b; }

  .filter-input:focus, 
  .filter-input:focus-visible { 
    border-color: #d946ef !important; 
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important; 
    outline: none;
  }

  [data-theme="light"] .filter-input:focus,
  [data-theme="light"] .filter-input:focus-visible,
  html[data-theme="light"] .filter-input:focus,
  html[data-theme="light"] .filter-input:focus-visible {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    outline: none;
  }

  .filter-input.id {
    width: 170px;
    flex-shrink: 0;
  }

  .filter-input.company {
    width: 170px;
    flex-shrink: 0;
  }

  /* Custom Floating Dropdown Styles */
  .status-dropdown-trigger { 
    width: 100%; 
    height: 36px; 
    padding: 0 12px; 
    border: 1px solid #263044; 
    border-radius: 8px; 
    font-size: 13px; 
    background: #0b0e17; 
    display: flex; 
    align-items: center; 
    justify-content: space-between; 
    cursor: pointer; 
    box-sizing: border-box; 
    transition: border-color 0.2s, box-shadow 0.2s; 
    user-select: none;
  }
  .status-dropdown-trigger:hover {
    border-color: #3b4d6e;
  }
  .status-dropdown-trigger.open { 
    border-color: #d946ef !important; 
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important; 
    background: #0b0e17 !important; 
    outline: none;
  }
  .status-dropdown-trigger svg { 
    color: #94a3b8; 
    flex-shrink: 0; 
    margin-left: 6px; 
    transition: transform 0.15s ease;
  }
  .status-dropdown-trigger.open svg { 
    transform: rotate(180deg);
  }
  .status-dropdown-text { 
    color: #f8fafc; 
    font-weight: 500; 
    white-space: nowrap; 
    overflow: hidden; 
    text-overflow: ellipsis; 
  }
  
  .status-dropdown-menu { 
    position: absolute; 
    top: 100%; 
    z-index: 9999; 
    background: #151b2b; 
    border: 1px solid #263044; 
    border-radius: 8px; 
    box-shadow: 0 4px 16px rgba(0,0,0,0.5); 
    margin-top: 4px; 
    overflow-y: auto; 
    max-height: 260px;
    display: flex; 
    flex-direction: column; 
    min-width: 100%; 
    width: max-content; 
  }
  .status-dropdown-menu::-webkit-scrollbar {
    width: 5px;
  }
  .status-dropdown-menu::-webkit-scrollbar-thumb {
    background: #334155;
    border-radius: 4px;
  }
  .status-dropdown-option { 
    padding: 10px 14px; 
    font-size: 13px; 
    cursor: pointer; 
    color: #cbd5e1; 
    transition: background 0.15s; 
    background: transparent; 
    white-space: nowrap; 
    text-align: left;
  }
  .status-dropdown-option:hover { 
    background: #1e293b; 
    color: #ffffff;
  }
  .status-dropdown-option.selected { 
    background: #263445; 
    color: #ffffff;
    font-weight: 600;
  }
  .status-dropdown-option.selected:hover { 
    background: #334155; 
  }
  
  /* Light Theme Support for Dropdowns */
  html[data-theme="light"] .status-dropdown-trigger,
  [data-theme="light"] .status-dropdown-trigger { 
    background: #ffffff; 
    border-color: #cbd5e1; 
  }
  html[data-theme="light"] .status-dropdown-trigger:hover,
  [data-theme="light"] .status-dropdown-trigger:hover { 
    border-color: #94a3b8; 
  }
  html[data-theme="light"] .status-dropdown-trigger.open,
  [data-theme="light"] .status-dropdown-trigger.open { 
    border-color: #d946ef !important; 
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important; 
    background: #ffffff !important; 
    outline: none;
  }
  html[data-theme="light"] .status-dropdown-text,
  [data-theme="light"] .status-dropdown-text { 
    color: #0f172a; 
  }
  html[data-theme="light"] .status-dropdown-trigger svg,
  [data-theme="light"] .status-dropdown-trigger svg { 
    color: #64748b; 
  }
  html[data-theme="light"] .status-dropdown-trigger.open svg,
  [data-theme="light"] .status-dropdown-trigger.open svg { 
    color: #64748b; 
    transform: rotate(180deg);
  }
  html[data-theme="light"] .status-dropdown-menu,
  [data-theme="light"] .status-dropdown-menu { 
    background: #ffffff; 
    border-color: #e2e8f0; 
    box-shadow: 0 4px 16px rgba(0,0,0,0.12); 
  }
  html[data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb,
  [data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb { 
    background: #cbd5e1; 
    border-radius: 4px; 
  }
  html[data-theme="light"] .status-dropdown-option,
  [data-theme="light"] .status-dropdown-option { 
    color: #334155; 
  }
  html[data-theme="light"] .status-dropdown-option:hover,
  [data-theme="light"] .status-dropdown-option:hover { 
    background: #f1f5f9; 
    color: #0f172a;
  }
  html[data-theme="light"] .status-dropdown-option.selected,
  [data-theme="light"] .status-dropdown-option.selected { 
    background: #e2e8f0; 
    color: #0f172a;
    font-weight: 600;
  }
  html[data-theme="light"] .status-dropdown-option.selected:hover,
  [data-theme="light"] .status-dropdown-option.selected:hover { 
    background: #cbd5e1; 
  }

  /* Table Container */
  .table-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .table-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  [data-theme="light"] .table-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
  }

  .table-scroll-container {
    overflow-y: auto;
    overflow-x: auto;
    flex: 1;
    min-height: 0;
    position: relative;
    display: flex;
    flex-direction: column;
  }
  .table-scroll-container::-webkit-scrollbar { width: 6px; height: 6px; }
  .table-scroll-container::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 3px; }

  /* Data Table */
  .data-table {
    width: 100%;
    min-width: 850px;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
    table-layout: fixed;
  }

  .data-table thead {
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  [data-theme="light"] .data-table thead {
    background: #f8fafc;
    border-bottom-color: #e2e8f0;
  }

  .data-table th {
    position: sticky;
    top: 0;
    background: #0f1422;
    z-index: 10;
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-theme="light"] .data-table th {
    background: #f8fafc;
    color: #64748b;
  }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: all 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 52px;
  }

  [data-theme="light"] .data-table tbody tr {
    background: #ffffff;
    border-bottom-color: #f1f5f9;
  }

  .data-table tbody tr:hover { background: #171e30; }
  [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

  .data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-theme="light"] .data-table td {
    color: #334155;
  }

  /* ID Code Badge */
  .lead-id-code {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    color: #94a3b8;
    background: #0b0e17;
    padding: 2px 7px;
    border-radius: 6px;
    border: 1px solid #1e2638;
    display: inline-block;
    width: 78px;
    min-width: 78px;
    max-width: 78px;
    box-sizing: border-box;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: center;
    vertical-align: middle;
  }

  [data-theme="light"] .lead-id-code {
    background: #f1f5f9;
    border-color: #e2e8f0;
    color: #475569;
  }

  /* Status Badges */
  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
    padding: 0 10px;
    border-radius: 9999px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }

  .status-submitted {
    background: rgba(56, 189, 248, 0.15);
    color: #38bdf8;
    border: 1px solid rgba(56, 189, 248, 0.3);
  }
  .status-cancelled {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
  .status-draft {
    background: rgba(100, 116, 139, 0.2);
    color: #94a3b8;
    border: 1px solid rgba(100, 116, 139, 0.3);
  }

  [data-theme="light"] .status-submitted {
    background: #e0f2fe;
    color: #0284c7;
    border: 1px solid #bae6fd;
  }
  [data-theme="light"] .status-cancelled {
    background: #fee2e2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
  [data-theme="light"] .status-draft {
    background: #f1f5f9;
    color: #64748b;
    border: 1px solid #e2e8f0;
  }

  /* Uniform Neutral Node Badge */
  .node-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 68px;
    min-width: 68px;
    max-width: 68px;
    height: 25px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    background: #151b28;
    border: 1px solid #263044;
    color: #94a3b8;
    box-sizing: border-box;
    text-align: center;
    user-select: none;
  }

  html[data-theme="light"] .node-badge,
  [data-theme="light"] .node-badge {
    background: #f1f5f9;
    border-color: #cbd5e1;
    color: #475569;
  }

  /* Trash Action Button */
  .trash-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: #94a3b8;
    padding: 6px;
    border-radius: 6px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }
  .trash-btn svg { width: 16px; height: 16px; }

  html[data-theme="light"] .trash-btn,
  [data-theme="light"] .trash-btn {
    color: #94a3b8;
  }
  html[data-theme="light"] .trash-btn:hover,
  [data-theme="light"] .trash-btn:hover {
    color: #ef4444;
    background: #fee2e2;
  }
  html[data-theme="dark"] .trash-btn,
  [data-theme="dark"] .trash-btn {
    color: #94a3b8;
  }
  html[data-theme="dark"] .trash-btn:hover,
  [data-theme="dark"] .trash-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.18);
  }

  /* Loaders & Empty State */
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 250px;
  }
  .spinner {
    border: 3px solid #1e2638;
    border-top: 3px solid #d946ef;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

  [data-theme="light"] .spinner {
    border-color: #e2e8f0;
    border-top-color: #d946ef;
  }

  .empty-state {
    padding: 60px 20px;
    text-align: center;
    color: #64748b;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .empty-icon {
    width: 48px;
    height: 48px;
    color: #334155;
    margin-bottom: 4px;
  }

  [data-theme="light"] .empty-icon { color: #94a3b8; }

  .empty-title {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
  }

  [data-theme="light"] .empty-title { color: #0f172a; }

  .empty-subtitle {
    font-size: 12.5px;
    color: #64748b;
  }

  /* Pagination */
  .pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid #1e2638;
    background: #0f1422;
    font-size: 12px;
    color: #94a3b8;
  }

  [data-theme="light"] .pagination {
    background: #ffffff;
    border-top-color: #e2e8f0;
    color: #64748b;
  }

  .page-btn {
    padding: 5px 12px;
    border: 1px solid #263044;
    background: #131827;
    border-radius: 6px;
    color: #94a3b8;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: all 0.2s;
  }

  .page-btn:hover:not(:disabled) {
    background: #1e293b;
    color: #ffffff;
    border-color: #d946ef;
  }

  [data-theme="light"] .page-btn {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #334155;
  }

  [data-theme="light"] .page-btn:hover:not(:disabled) {
    background: #f8fafc;
    color: #0f172a;
    border-color: #d946ef;
  }

  .page-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  /* View Selector Dropdown */
  .view-dropdown {
    height: 26px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 6px;
    padding: 0 8px;
    font-size: 11.5px;
    font-weight: 600;
    color: #f8fafc;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
  }
  .view-dropdown:hover { border-color: #d946ef; background: #1a2236; }
  .view-dropdown option { background: #131827; color: #ffffff; }

  html[data-theme="light"] .view-dropdown,
  [data-theme="light"] .view-dropdown {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #334155 !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
  }
  html[data-theme="light"] .view-dropdown:hover,
  [data-theme="light"] .view-dropdown:hover {
    background: #f8fafc !important;
    border-color: #d946ef !important;
  }
  html[data-theme="light"] .view-dropdown option,
  [data-theme="light"] .view-dropdown option {
    background: #ffffff !important;
    color: #0f172a !important;
  }

  /* Kanban View Styles (Light & Dark) */
  .kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 16px;
    flex: 1;
    min-height: 0;
  }
  .kanban-column {
    flex: 0 0 320px;
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
    overflow: hidden;
  }
  html[data-theme="light"] .kanban-column,
  [data-theme="light"] .kanban-column {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }
  .column-header {
    padding: 12px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 700;
    font-size: 13px;
    border-bottom: 1px solid #1e2638;
    color: #ffffff;
  }
  html[data-theme="light"] .column-header,
  [data-theme="light"] .column-header {
    border-bottom: 1px solid #e2e8f0 !important;
    color: #0f172a !important;
    background: #f8fafc !important;
  }
  .column-count {
    background: rgba(255, 255, 255, 0.1);
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    color: #94a3b8;
  }
  html[data-theme="light"] .column-count,
  [data-theme="light"] .column-count {
    background: #e2e8f0 !important;
    color: #475569 !important;
  }
  .column-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
    flex: 1;
  }
  .kanban-card {
    background: #182032;
    border: 1px solid #232d42;
    border-radius: 10px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .kanban-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  }
  html[data-theme="light"] .kanban-card,
  [data-theme="light"] .kanban-card {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .kanban-card:hover,
  [data-theme="light"] .kanban-card:hover {
    background: #ffffff !important;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08) !important;
  }
  .kanban-card-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 4px;
  }
  html[data-theme="light"] .kanban-card-title,
  [data-theme="light"] .kanban-card-title {
    color: #0f172a !important;
  }
  .kanban-card-company {
    font-size: 12px;
    color: #94a3b8;
    margin-bottom: 6px;
  }
  html[data-theme="light"] .kanban-card-company,
  [data-theme="light"] .kanban-card-company {
    color: #64748b !important;
  }
  .kanban-card-value {
    font-size: 11px;
    color: #38bdf8;
    font-weight: 600;
  }
  html[data-theme="light"] .kanban-card-value,
  [data-theme="light"] .kanban-card-value {
    color: #0284c7 !important;
  }

  /* Card View Styles */
  .card-view-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 16px;
    width: 100%;
    box-sizing: border-box;
  }
  .order-card {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .order-card:hover {
    transform: translateY(-2px);
    border-color: #3b82f6;
    box-shadow: 0 8px 20px rgba(0,0,0,0.2);
  }
  html[data-theme="light"] .order-card,
  [data-theme="light"] .order-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
  }
  html[data-theme="light"] .order-card:hover,
  [data-theme="light"] .order-card:hover {
    border-color: #3b82f6 !important;
    box-shadow: 0 6px 16px rgba(0,0,0,0.1) !important;
  }
  .order-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }
  .order-card-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    color: #94a3b8;
    font-weight: 600;
  }
  .order-card-customer {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 4px;
  }
  html[data-theme="light"] .order-card-customer,
  [data-theme="light"] .order-card-customer { color: #0f172a !important; }

  .order-card-detail {
    font-size: 12px;
    color: #94a3b8;
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  html[data-theme="light"] .order-card-detail,
  [data-theme="light"] .order-card-detail { color: #64748b !important; }

  .order-card-footer {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #1e2638;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  html[data-theme="light"] .order-card-footer,
  [data-theme="light"] .order-card-footer { border-top-color: #e2e8f0 !important; }

  /* Report View Styles */
  .report-view-container {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    overflow-x: auto;
    width: 100%;
    box-sizing: border-box;
    flex: 1;
  }
  html[data-theme="light"] .report-view-container,
  [data-theme="light"] .report-view-container {
    background: #ffffff !important;
    border-color: #e2e8f0 !important;
  }
  .report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    white-space: nowrap;
  }
  .report-table th, .report-table td {
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid #1e2638;
    color: #94a3b8;
  }
  html[data-theme="light"] .report-table th,
  html[data-theme="light"] .report-table td,
  [data-theme="light"] .report-table th,
  [data-theme="light"] .report-table td {
    border-bottom-color: #e2e8f0 !important;
    color: #475569 !important;
  }
  .report-table th {
    font-weight: 700;
    color: #ffffff;
    text-transform: uppercase;
    font-size: 11px;
    letter-spacing: 0.05em;
  }
  html[data-theme="light"] .report-table th,
  [data-theme="light"] .report-table th { color: #0f172a !important; }

  .report-table tr:hover td {
    background: rgba(255,255,255,0.02);
  }
  html[data-theme="light"] .report-table tr:hover td,
  [data-theme="light"] .report-table tr:hover td { background: #f8fafc !important; }

  /* Responsive Grid */
  @media (max-width: 1023px) {
    .filter-bar {
      padding: 12px;
      gap: 10px;
      border-radius: 10px;
      display: grid !important;
      grid-template-columns: 1fr 1fr !important;
      height: auto;
    }
    .filter-group-left,
    .filter-group-right {
      display: contents !important;
    }
    .filter-input.id,
    .filter-input.company,
    .filter-dropdown-wrapper {
      width: 100% !important;
      min-width: 0 !important;
      grid-column: span 1 !important;
    }
    .status-dropdown-menu {
      width: 100% !important;
    }
  }

  @media (max-width: 768px) {
    .desktop-only { display: none !important; }
    .main-content { padding: 14px; gap: 12px; }
    .page-action-bar { 
      flex-direction: row !important; 
      align-items: center !important; 
      justify-content: space-between !important; 
      gap: 10px; 
    }
    .page-title { font-size: 20px; }
    .page-subtitle { font-size: 12px; }
  }

  @media (max-width: 599px) {
    .main-content { padding: 10px 8px; gap: 10px; }
    .page-title { font-size: 17px; }
    .primary-btn-3d .button-inner { height: 28px !important; padding: 0 10px !important; }
    .primary-btn-3d .button-inner span { font-size: 11px !important; gap: 4px !important; }
    .filter-bar { 
      grid-template-columns: 1fr !important;
      padding: 10px; 
      gap: 8px; 
    }
  }
`;

function FilterDropdown({ value, options, onChange, minWidth = "140px", align = "left", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find(o => o.value === value) || options[0] || { label: value, value };

  return (
    <div ref={ref} className={`filter-dropdown-wrapper ${className}`} style={{ position: "relative", minWidth }}>
      <div
        onClick={() => setOpen(v => !v)}
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
      >
        <span className="status-dropdown-text">{selected.label}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {open && (
        <div
          className="status-dropdown-menu"
          style={align === "right" ? { right: 0, left: "auto" } : { left: 0, right: "auto" }}
        >
          {options.map(o => (
            <div
              key={o.value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={`status-dropdown-option ${o.value === value ? "selected" : ""}`}
            >
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SupplierGroupList() {
  const navigate = useNavigate();

  const [supplierGroups, setSupplierGroups] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("table");
  const [selectedGroups, setSelectedGroups] = useState([]);

  // Search & filter states
  const [nameFilter, setNameFilter] = useState("");
  const [parentFilter, setParentFilter] = useState("");
  const [nodeTypeFilter, setNodeTypeFilter] = useState("All Nodes");

  // Pagination state (25 items per page standard)
  const [skip, setSkip] = useState(0);
  const [limit, setLimit] = useGlobalPageSize();

  // Fetch Supplier Groups from backend
  const fetchSupplierGroups = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/supplier-groups?skip=${skip}&limit=${limit}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 403) throw new Error("Access Denied: Read privileges refused.");
        throw new Error("Failed to fetch supplier group registry records.");
      }

      const result = await response.json();
      setSupplierGroups(result.data || []);
      setTotalRecords(result.total_records || (result.data ? result.data.length : 0));
    } catch (err) {
      setError(err.message || "Failed to load supplier groups.");
    } finally {
      setLoading(false);
    }
  }, [skip, limit]);

  useEffect(() => {
    fetchSupplierGroups();
  }, [fetchSupplierGroups]);

  // Client-side filtering logic matching input criteria
  const filteredSupplierGroups = useMemo(() => {
    return supplierGroups.filter((group) => {
      // 1. Name or ID Filter
      if (nameFilter.trim()) {
        const term = nameFilter.trim().toLowerCase();
        const groupName = String(group.supplier_group_name || "").toLowerCase();
        const groupId = String(group.id || "").toLowerCase();
        if (!groupName.includes(term) && !groupId.includes(term)) {
          return false;
        }
      }

      // 2. Parent Group Filter
      if (parentFilter.trim()) {
        const term = parentFilter.trim().toLowerCase();
        const parentName = String(group.parent_supplier_group || "").toLowerCase();
        if (!parentName.includes(term)) {
          return false;
        }
      }

      // 3. Node Type Filter
      if (nodeTypeFilter && nodeTypeFilter !== "All Nodes" && nodeTypeFilter !== "All") {
        if (nodeTypeFilter === "Group" && !group.is_group) return false;
        if (nodeTypeFilter === "Leaf" && group.is_group) return false;
      }

      return true;
    });
  }, [supplierGroups, nameFilter, parentFilter, nodeTypeFilter]);

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedGroups(filteredSupplierGroups.map((g) => g.id));
    } else {
      setSelectedGroups([]);
    }
  };

  const handleSelectRow = (id, e) => {
    e.stopPropagation();
    setSelectedGroups((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedGroups.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedGroups.length} selected ${getDoctypeAlias('Supplier Group')}(s)?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      await Promise.all(
        selectedGroups.map((id) =>
          fetch(`${API_BASE_URL}/supplier-groups/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          })
        )
      );
      setSelectedGroups([]);
      fetchSupplierGroups();
    } catch (err) {
      alert(`Failed to delete selected supplier groups: ${err.message}`);
    }
  };

  // Single Delete
  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete ${getDoctypeAlias('Supplier Group')} "${name || id}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/supplier-groups/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setSelectedGroups((prev) => prev.filter((item) => item !== id));
        fetchSupplierGroups();
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.detail || "Failed to delete supplier group.");
      }
    } catch (err) {
      alert(`Failed to delete supplier group: ${err.message}`);
    }
  };

  const handleNavigate = (group) => {
    navigate(`/supplier-group-list/${group.id}`);
  };

  // Filter Dropdown Options
  const nodeTypeOptions = [
    { label: "All Nodes", value: "All Nodes" },
    { label: "Group", value: "Group" },
    { label: "Leaf", value: "Leaf" },
  ];

  // Pagination calculations
  const currentPage = Math.floor(skip / limit) + 1;
  const totalPages = Math.ceil(totalRecords / limit) || 1;

  const handleNext = () => {
    if (currentPage < totalPages) setSkip(skip + limit);
  };

  const handlePrev = () => {
    if (skip > 0) setSkip(Math.max(0, skip - limit));
  };

  // Kanban columns grouped by Node Class Type
  const kanbanColumns = useMemo(() => ({
    "Group": filteredSupplierGroups.filter(g => Boolean(g.is_group)),
    "Leaf": filteredSupplierGroups.filter(g => !g.is_group),
    "Top Level (No Parent)": filteredSupplierGroups.filter(g => !g.parent_supplier_group),
  }), [filteredSupplierGroups]);

  return (
    <div className="app-container">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="main-content">
        {/* Top Page Action Bar matching ShippingRuleList */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">{pluralize(getDoctypeAlias('Supplier Group'))}</h1>
            <span className="page-subtitle">Supplier classification hierarchy, node classes & default payment terms mapping</span>
          </div>

          <div className="action-group">
            <button className="icon-btn" onClick={fetchSupplierGroups} title="Refresh">
              <RefreshCw size={13} />
            </button>

            <select
              className="view-dropdown desktop-only"
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
            >
              <option value="table">List View</option>
              <option value="card">Card View</option>
              <option value="kanban">Kanban View</option>
              <option value="report">Report View</option>
            </select>

            {selectedGroups.length > 0 && (
              <button
                title="Delete Selected"
                onClick={handleBulkDelete}
                className="bulk-delete-btn"
              >
                Delete ({selectedGroups.length})
              </button>
            )}

            <button className="primary-btn-3d" onClick={() => navigate('/create-supplier-group')}>
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={11} strokeWidth={3} />
                    Add {getDoctypeAlias('Supplier Group')}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Filter Bar: Group/ID, Parent Group on Left; All Nodes Dropdown on Far Right */}
        <div className="filter-bar">
          <div className="filter-group-left">
            {/* 1. Name or ID Filter */}
            <input
              type="text"
              placeholder="Search name or ID..."
              className="filter-input id"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
            />

            {/* 2. Parent Group Filter */}
            <input
              type="text"
              placeholder="Parent group..."
              className="filter-input company"
              value={parentFilter}
              onChange={(e) => setParentFilter(e.target.value)}
            />
          </div>

          {/* 3. Node Type Filter Aligned to Far Right */}
          <div className="filter-group-right">
            <FilterDropdown
              value={nodeTypeFilter}
              options={nodeTypeOptions}
              onChange={setNodeTypeFilter}
              minWidth="140px"
              align="right"
              className="status-dropdown"
            />
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            padding: '10px 14px',
            color: '#f87171',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px'
          }}>
            <span>{error}</span>
            <button
              onClick={fetchSupplierGroups}
              style={{
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                padding: '3px 8px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 600
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Table Container */}
        <div className="table-wrapper">
          <div className="table-card">
            <div className="table-scroll-container">
              {loading ? (
                <div className="loading-container">
                  <div className="spinner" />
                </div>
              ) : (
                <>
                  {/* 1. TABLE VIEW */}
                  {viewMode === "table" && (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox">
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              onChange={handleSelectAll}
                              checked={
                                filteredSupplierGroups.length > 0 &&
                                filteredSupplierGroups.every((g) => selectedGroups.includes(g.id))
                              }
                            />
                          </th>
                          <th style={{ width: '14%' }}>Database ID</th>
                          <th style={{ width: '28%' }}>Group Name</th>
                          <th style={{ width: '18%' }}>Node Class</th>
                          <th style={{ width: '20%' }}>Parent Group</th>
                          <th style={{ width: '20%' }}>Default Payment Terms</th>
                          <th style={{ width: '8%', minWidth: '70px', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSupplierGroups.length === 0 ? (
                          <tr>
                            <td colSpan="7">
                              <div className="empty-state">
                                <LayoutGrid className="empty-icon" />
                                <span className="empty-title">No supplier groups found</span>
                                <span className="empty-subtitle">
                                  {nameFilter || parentFilter || (nodeTypeFilter && nodeTypeFilter !== "All Nodes")
                                    ? "No matching supplier groups found for the current filters."
                                    : `Click "Add ${getDoctypeAlias('Supplier Group')}" to create your first supplier group.`}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredSupplierGroups.map((group) => (
                            <tr
                              key={group.id}
                              onClick={() => handleNavigate(group)}
                            >
                              <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={selectedGroups.includes(group.id)}
                                  onChange={(e) => handleSelectRow(group.id, e)}
                                />
                              </td>

                              {/* 1. Database ID */}
                              <td>
                                <span className="lead-id-code" title={group.id}>
                                  {group.id}
                                </span>
                              </td>

                              {/* 2. Group Name */}
                              <td style={{ fontWeight: 600 }}>
                                {group.supplier_group_name}
                              </td>

                              {/* 3. Node Class Type */}
                              <td>
                                <span className="node-badge">
                                  {group.is_group ? "Group" : "Leaf"}
                                </span>
                              </td>

                              {/* 4. Parent Group */}
                              <td>
                                {group.parent_supplier_group ? (
                                  <span>{group.parent_supplier_group}</span>
                                ) : (
                                  <span style={{ color: '#94a3b8' }}>None (Top Level)</span>
                                )}
                              </td>

                              {/* 5. Default Payment Terms */}
                              <td>
                                {group.default_payment_terms || (
                                  <span style={{ color: '#94a3b8' }}>Unconfigured</span>
                                )}
                              </td>

                              {/* 6. Row Action Button */}
                              <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                                <button
                                  className="trash-btn"
                                  title={`Delete ${getDoctypeAlias('Supplier Group')}`}
                                  onClick={(e) => handleDelete(e, group.id, group.supplier_group_name)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  )}

                  {/* 2. CARD VIEW */}
                  {viewMode === "card" && (
                    filteredSupplierGroups.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <LayoutGrid className="empty-icon" />
                        <span className="empty-title">No supplier groups found</span>
                        <span className="empty-subtitle">Click "Add {getDoctypeAlias('Supplier Group')}" to create your first supplier group.</span>
                      </div>
                    ) : (
                      <div className="card-view-grid">
                        {filteredSupplierGroups.map((group) => (
                          <div
                            key={group.id}
                            className="order-card"
                            onClick={() => handleNavigate(group)}
                          >
                            <div className="order-card-header">
                              <div>
                                <div className="order-card-id">{group.id}</div>
                                <div className="order-card-customer">{group.supplier_group_name}</div>
                              </div>
                              <span className="node-badge">
                                {group.is_group ? "Group" : "Leaf"}
                              </span>
                            </div>
                            <div className="order-card-detail">
                              <span>Parent Group:</span>
                              <span style={{ fontWeight: 600 }}>{group.parent_supplier_group || "None (Top Level)"}</span>
                            </div>
                            <div className="order-card-detail">
                              <span>Default Payment Terms:</span>
                              <span>{group.default_payment_terms || "Unconfigured"}</span>
                            </div>
                            <div className="order-card-footer">
                              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Node Type:</span>
                              <span className="node-badge">
                                {group.is_group ? "Group" : "Leaf"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}

                  {/* 3. KANBAN VIEW */}
                  {viewMode === "kanban" && (
                    <div className="kanban-board">
                      {Object.entries(kanbanColumns).map(([colName, colGroups]) => (
                        <div key={colName} className="kanban-column">
                          <div className="column-header">
                            <span>{colName}</span>
                            <span className="column-count">{colGroups.length}</span>
                          </div>
                          <div className="column-cards">
                            {colGroups.map((group) => (
                              <div
                                key={group.id}
                                className="kanban-card"
                                onClick={() => handleNavigate(group)}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                  <div>
                                    <div className="kanban-card-title">{group.supplier_group_name}</div>
                                    <div className="kanban-card-company">
                                      Parent: {group.parent_supplier_group || "None"}
                                    </div>
                                    <div className="kanban-card-value">
                                      {group.default_payment_terms || "No payment terms"}
                                    </div>
                                  </div>
                                  <button
                                    className="trash-btn"
                                    title="Delete Group"
                                    onClick={(e) => handleDelete(e, group.id, group.supplier_group_name)}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 4. REPORT VIEW */}
                  {viewMode === "report" && (
                    filteredSupplierGroups.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <LayoutGrid className="empty-icon" />
                        <span className="empty-title">No supplier groups found</span>
                        <span className="empty-subtitle">Click "Add {getDoctypeAlias('Supplier Group')}" to create your first supplier group.</span>
                      </div>
                    ) : (
                      <div className="report-view-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>Database ID</th>
                              <th>Group Name</th>
                              <th>Node Class Type</th>
                              <th>Parent Anchor Node</th>
                              <th>Default Payment Terms</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredSupplierGroups.map((group) => (
                              <tr
                                key={group.id}
                                onClick={() => handleNavigate(group)}
                                style={{ cursor: "pointer" }}
                              >
                                <td><span className="lead-id-code">{group.id}</span></td>
                                <td style={{ fontWeight: 600 }}>{group.supplier_group_name}</td>
                                <td>
                                  <span className="node-badge">
                                    {group.is_group ? "Group" : "Leaf"}
                                  </span>
                                </td>
                                <td>{group.parent_supplier_group || "None (Top Level)"}</td>
                                <td>{group.default_payment_terms || "Unconfigured"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  )}
                </>
              )}
            </div>

            {/* Pagination Bar (only in table view) */}
            {viewMode === "table" && (
              <div className="pagination">
                <PageSizeSelector value={limit} onChange={setLimit} onPageReset={() => setSkip(0)} />
                <span>
                  Showing {filteredSupplierGroups.length > 0 ? skip + 1 : 0} -{" "}
                  {Math.min(skip + limit, totalRecords || filteredSupplierGroups.length)} of {totalRecords || filteredSupplierGroups.length} entries (Page {currentPage} of {totalPages})
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="page-btn"
                    disabled={skip === 0 || loading}
                    onClick={handlePrev}
                  >
                    Previous
                  </button>
                  <button
                    className="page-btn"
                    disabled={currentPage >= totalPages || loading}
                    onClick={handleNext}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
