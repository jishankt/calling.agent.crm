import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
    Plus, Search, Trash2, RefreshCw, CheckCircle2, XCircle,
    Package, Building2, Edit3, Eye, Trash, CheckSquare, LayoutList, LayoutGrid,
    MessageCircle, Heart
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemModal from "./ItemModal";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";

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
    flex-shrink: 0;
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
    gap: 8px;
    align-items: center;
  }

  .icon-btn {
    width: 30px;
    height: 30px;
    background: #151b2b;
    border: 1px solid #263044;
    cursor: pointer;
    color: #94a3b8;
    padding: 0;
    border-radius: 8px;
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

  /* View Selector Dropdown */
  .view-dropdown {
    height: 30px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12px;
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
      0 0 0 0 rgba(5, 5, 5, 1),
      0 0 0 0 rgba(5, 5, 5, 0.5),
      0 0 0 0 rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 13px !important;
    height: 30px !important;
    min-height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(
      135deg,
      #1e293b,
      #0f172a
    ) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow:
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
      0 0 0 0 inset rgba(5, 5, 5, 0.1),
      0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
      0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
      0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
      -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5) !important;
    transition:
      box-shadow 300ms ease,
      clip-path 250ms ease,
      background-image 250ms ease,
      transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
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
    letter-spacing: -0.01em;
    font-weight: 700;
    font-size: 11.5px !important;
    color: #ffffff !important;
    display: flex;
    align-items: center;
    gap: 5px !important;
    white-space: nowrap !important;
    word-break: keep-all !important;
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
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
    height: 30px !important;
    min-height: 30px !important;
    padding: 0 13px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.22),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    font-size: 11.5px !important;
    gap: 5px !important;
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
    padding: 0 12px;
    height: 30px;
    font-weight: 600;
    font-size: 11.5px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    white-space: nowrap;
    box-sizing: border-box;
    gap: 5px;
  }
  .bulk-delete-btn:hover {
    background-color: rgba(227, 36, 43, 0.85);
    transform: scale(0.98);
  }

  /* Overflow More Menu */
  .more-menu-wrapper { position: relative; }
  .more-menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    min-width: 200px;
    z-index: 200;
    padding: 6px;
    animation: dropdownFade 0.15s ease;
  }
  @keyframes dropdownFade { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }

  .more-menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 6px;
    font-size: 12.5px;
    font-weight: 500;
    color: #cbd5e1;
    cursor: pointer;
    transition: all 0.15s;
  }
  .more-menu-item:hover { background: #1e293b; color: #ffffff; }
  .more-menu-item.danger { color: #f87171; }
  .more-menu-item.danger:hover { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
  .more-menu-item.disabled { color: #64748b; cursor: not-allowed; }
  .more-menu-item.disabled:hover { background: transparent; }
  .more-menu-divider { height: 1px; background: #1e2638; margin: 4px 0; }

  html[data-theme="light"] .more-menu,
  [data-theme="light"] .more-menu {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 10px 30px rgba(15, 14, 30, 0.12);
  }
  html[data-theme="light"] .more-menu-item,
  [data-theme="light"] .more-menu-item {
    color: #334155;
  }
  html[data-theme="light"] .more-menu-item:hover,
  [data-theme="light"] .more-menu-item:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
  html[data-theme="light"] .more-menu-item.danger:hover,
  [data-theme="light"] .more-menu-item.danger:hover {
    background: #fee2e2;
  }
  html[data-theme="light"] .more-menu-divider,
  [data-theme="light"] .more-menu-divider {
    background: #e2e8f0;
  }

  /* Custom Checkbox */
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

  /* Filter Bar Container */
  .filter-bar {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    min-height: 52px;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  [data-theme="light"] .filter-bar,
  html[data-theme="light"] .filter-bar {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
  }

  .filter-group-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    flex: 1;
    min-width: 0;
  }

  .filter-group-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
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
  .filter-input.id { width: 140px; flex-shrink: 0; }
  .filter-input.name { width: 170px; flex-shrink: 0; }
  .filter-input::placeholder { color: #64748b; }
  .filter-input:focus, .filter-input:focus-visible {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    outline: none;
  }

  .filter-dropdown-select {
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
    min-width: 140px;
    cursor: pointer;
  }
  .filter-dropdown-select:focus {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    outline: none;
  }
  .filter-dropdown-select option {
    background: #131827;
    color: #ffffff;
  }

  /* Search Input Wrapper */
  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 200px;
  }
  .search-input-wrapper .search-icon {
    position: absolute;
    left: 12px;
    color: #64748b;
    pointer-events: none;
  }
  .search-input-wrapper .filter-input.search-input {
    width: 100%;
    padding-left: 34px;
    padding-right: 28px;
  }
  .search-clear-btn {
    position: absolute;
    right: 8px;
    background: transparent;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    border-radius: 4px;
  }
  .search-clear-btn:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.1);
  }

  /* Filter Sort Chips */
  .filter-chip {
    height: 36px;
    padding: 0 12px;
    border: 1px solid #263044;
    border-radius: 8px;
    background: #0b0e17;
    font-size: 12px;
    font-weight: 600;
    color: #cbd5e1;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s;
    user-select: none;
    white-space: nowrap;
  }
  .filter-chip:hover {
    border-color: #d946ef;
    color: #ffffff;
    background: #1a2236;
  }
  .filter-chip.active {
    background: rgba(217, 70, 239, 0.15);
    border-color: #d946ef;
    color: #f472b6;
  }

  /* Has Variants Checkbox Wrapper */
  .has-variants-checkbox-wrapper {
    height: 36px;
    padding: 0 12px;
    border: 1px solid #263044;
    border-radius: 8px;
    background: #0b0e17;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.2s;
    user-select: none;
    font-size: 12px;
    font-weight: 600;
    color: #cbd5e1;
    white-space: nowrap;
  }
  .has-variants-checkbox-wrapper:hover {
    border-color: #d946ef;
  }
  .has-variants-checkbox-wrapper.checked {
    background: rgba(217, 70, 239, 0.15);
    border-color: #d946ef;
    color: #f472b6;
  }

  /* Light mode filter bar styling */
  [data-theme="light"] .filter-input,
  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-dropdown-select,
  html[data-theme="light"] .filter-dropdown-select,
  [data-theme="light"] .filter-chip,
  html[data-theme="light"] .filter-chip,
  [data-theme="light"] .has-variants-checkbox-wrapper,
  html[data-theme="light"] .has-variants-checkbox-wrapper {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  [data-theme="light"] .filter-dropdown-select option,
  html[data-theme="light"] .filter-dropdown-select option {
    background: #ffffff;
    color: #0f172a;
  }
  [data-theme="light"] .filter-chip:hover,
  html[data-theme="light"] .filter-chip:hover {
    border-color: #d946ef;
    background: #f8fafc;
    color: #0f172a;
  }
  [data-theme="light"] .filter-chip.active,
  html[data-theme="light"] .filter-chip.active {
    background: #fdf4ff;
    border-color: #d946ef;
    color: #a21caf;
  }
  [data-theme="light"] .has-variants-checkbox-wrapper.checked,
  html[data-theme="light"] .has-variants-checkbox-wrapper.checked {
    background: #fdf4ff;
    border-color: #d946ef;
    color: #a21caf;
  }
  [data-theme="light"] .search-clear-btn:hover,
  html[data-theme="light"] .search-clear-btn:hover {
    color: #0f172a;
    background: #e2e8f0;
  }

  /* Selection Banner */
  .selection-bar {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 10px;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
  }
  [data-theme="light"] .selection-bar {
    background: #ffffff;
    border-color: #e2e8f0;
  }
  .selected-count {
    font-size: 12.5px;
    color: #cbd5e1;
    font-weight: 600;
  }
  [data-theme="light"] .selected-count {
    color: #334155;
  }
  .btn-cancel-selection {
    padding: 4px 10px;
    border-radius: 6px;
    border: 1px solid #263044;
    background: #131827;
    color: #94a3b8;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn-cancel-selection:hover {
    background: #1e293b;
    color: #ffffff;
  }
  [data-theme="light"] .btn-cancel-selection {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #64748b;
  }
  [data-theme="light"] .btn-cancel-selection:hover {
    background: #f8fafc;
    color: #0f172a;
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
    min-width: 960px;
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

  .data-table th.col-checkbox,
  .data-table td.col-checkbox {
    width: 44px !important;
    min-width: 44px !important;
    max-width: 44px !important;
    padding: 0 !important;
    text-align: center !important;
    vertical-align: middle !important;
  }

  .data-table th.col-actions,
  .data-table td.col-actions {
    width: 80px !important;
    min-width: 80px !important;
    text-align: center !important;
    padding: 0 10px !important;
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

  .data-table tbody tr.selected-row {
    background: #1b1428;
    border-left: 3px solid #d946ef;
  }
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #fdf4ff;
    border-left: 3px solid #d946ef;
  }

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

  .card-item-code {
    font-size: 12px;
    color: #94a3b8;
    margin: 0;
  }
  [data-theme="light"] .card-item-code {
    color: #64748b;
  }

  .item-name-cell {
    font-weight: 600;
    color: #f8fafc;
  }
  [data-theme="light"] .item-name-cell {
    color: #0f172a;
  }


  /* Status Badges */
  .status-badge {
    min-width: 88px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 8px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
    box-sizing: border-box;
    text-align: center;
  }
  .status-template {
    background: rgba(217, 70, 239, 0.15);
    color: #d946ef;
    border: 1px solid rgba(217, 70, 239, 0.3);
  }
  .status-active {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.3);
  }
  .status-inactive {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }

  [data-theme="light"] .status-template {
    background: #fdf4ff;
    color: #a21caf;
    border: 1px solid #f0abfc;
  }
  [data-theme="light"] .status-active {
    background: #dcfce7;
    color: #15803d;
    border: 1px solid #bbf7d0;
  }
  [data-theme="light"] .status-inactive {
    background: #fee2e2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }

  /* Actions */
  .action-cell {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    justify-content: flex-end;
  }
  .action-btn {
    padding: 6px;
    border: none;
    background: transparent;
    cursor: pointer;
    color: #94a3b8;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .action-btn:hover {
    background: #1e293b;
    color: #ffffff;
  }
  .action-btn-delete:hover {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
  }
  [data-theme="light"] .action-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
  [data-theme="light"] .action-btn-delete:hover {
    background: #fee2e2;
    color: #dc2626;
  }

  /* Card Grid View */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
    flex: 1;
    overflow-y: auto;
    padding: 4px;
  }
  .item-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .item-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  }
  [data-theme="light"] .item-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  }
  [data-theme="light"] .item-card:hover {
    border-color: #2563eb;
    box-shadow: 0 8px 20px rgba(15, 14, 30, 0.08);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .card-icon {
    width: 44px;
    height: 44px;
    background: rgba(217, 70, 239, 0.12);
    color: #d946ef;
    border: 1px solid rgba(217, 70, 239, 0.25);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  [data-theme="light"] .card-icon {
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
    border-color: rgba(37, 99, 235, 0.2);
  }
  .card-title h3 {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    margin: 0 0 4px 0;
  }
  [data-theme="light"] .card-title h3 {
    color: #0f172a;
  }

  .card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: rgba(255, 255, 255, 0.02);
    border-radius: 8px;
    padding: 10px;
  }
  [data-theme="light"] .card-details {
    background: #f8fafc;
  }
  .card-detail-label {
    color: #94a3b8;
    margin-bottom: 2px;
    text-transform: uppercase;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.05em;
  }
  [data-theme="light"] .card-detail-label {
    color: #64748b;
  }
  .card-detail-value {
    font-size: 12.5px;
    font-weight: 600;
    color: #e2e8f0;
  }
  [data-theme="light"] .card-detail-value {
    color: #1e293b;
  }

  .card-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid #1e2638;
  }
  [data-theme="light"] .card-footer {
    border-top-color: #e2e8f0;
  }

  /* Kanban View Styles */
  .kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 16px;
    flex: 1;
    min-height: 0;
  }
  .kanban-column {
    flex: 0 0 300px;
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
  .kanban-card-subtitle {
    font-size: 12px;
    color: #94a3b8;
    margin-bottom: 6px;
  }
  html[data-theme="light"] .kanban-card-subtitle,
  [data-theme="light"] .kanban-card-subtitle {
    color: #64748b !important;
  }
  .kanban-card-value {
    font-size: 11px;
    color: #d946ef;
    font-weight: 600;
  }
  html[data-theme="light"] .kanban-card-value,
  [data-theme="light"] .kanban-card-value {
    color: #a21caf !important;
  }
  .delete-btn-small {
    background: transparent;
    border: none;
    cursor: pointer;
    color: #64748b;
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .delete-btn-small:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.15);
  }
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .kanban-card-content {
    flex: 1;
    min-width: 0;
  }

  /* Report View Styles */
  .report-view-container {
    background: #131827;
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

  @media (max-width: 900px) {
    .main-content { padding: 14px; gap: 10px; }
    .page-action-bar { flex-direction: column; align-items: flex-start; gap: 10px; }
    .action-group { width: 100%; justify-content: space-between; }
    .filter-bar { flex-direction: column; align-items: stretch; }
    .filter-group-left, .filter-group-right { width: 100%; flex-wrap: wrap; }
    .filter-input.id, .filter-input.name { width: 100%; }
    .search-input-wrapper { min-width: 100%; }
    .card-grid { grid-template-columns: 1fr; }
  }
`;

export default function ItemList({ currentModule, onModuleChange }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [itemCodeFilter, setItemCodeFilter] = useState("");
    const [itemNameFilter, setItemNameFilter] = useState("");
    const [viewMode, setViewMode] = useState('table');
    const [showCreateModal, setShowCreateModal] = useState(() => {
        return sessionStorage.getItem('navigatingFromItemModal') === 'true' || sessionStorage.getItem('itemModalOpen') === 'true';
    });

    useEffect(() => {
        if (sessionStorage.getItem('navigatingFromItemModal') === 'true' || sessionStorage.getItem('itemModalOpen') === 'true') {
            setShowCreateModal(true);
        }
    }, [location]);

    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [selectedItems, setSelectedItems] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [itemGroups, setItemGroups] = useState([]);
    const [groupFilter, setGroupFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useGlobalPageSize();
    const [totalItems, setTotalItems] = useState(0);

    // Sorting
    const [sortBy, setSortBy] = useState('date');
    const [sortDir, setSortDir] = useState('desc');

    // Has Variants filter — when checked, only items with has_variants are shown
    const [hasVariantsFilter, setHasVariantsFilter] = useState(false);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        fetchItems();
        fetchItemGroups();
    }, []);

    const fetchItemGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setItemGroups(await res.json());
        } catch (err) { console.error(err); }
    };

    const fetchItems = async (page = 1, pSize = 50) => {
        setLoading(true);
        try {
            const skip = (page - 1) * pSize;
            let url = `${API_BASE_URL}/items/?limit=${pSize}&skip=${skip}&paginate=true`;
            const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
            if (response.ok) {
                const data = await response.json();
                const itemsArray = Array.isArray(data) ? data : data.items || [];
                setItems(itemsArray);
                if (!Array.isArray(data) && data.total) {
                    setTotalItems(data.total);
                }
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleDelete = async (itemCode, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(`Delete "${itemCode}"?`)) return;
        try {
            const response = await fetch(`${API_BASE_URL}/items/${itemCode}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
            if (!response.ok) {
                const errData = await response.json();
                alert(errData.detail || `Failed to delete item "${itemCode}".`);
                return;
            }
            fetchItems(currentPage, pageSize);
        } catch (err) {
            console.error(err);
            alert(`An error occurred while deleting the item "${itemCode}".`);
        }
    };

    // Filter items based on active criteria: Item Code, Item Name, Item Group, Status/Type, Has Variants
    const filteredItems = items.filter(item => {
        const matchesItemCode = !itemCodeFilter ||
            item.item_code?.toLowerCase().includes(itemCodeFilter.toLowerCase());
        const matchesItemName = !itemNameFilter ||
            item.item_name?.toLowerCase().includes(itemNameFilter.toLowerCase());
        const matchesGroup = !groupFilter || item.item_group_id === groupFilter;
        const matchesType = typeFilter === 'all' ||
            (typeFilter === 'stock' && item.is_stock_item) ||
            (typeFilter === 'service' && !item.is_stock_item) ||
            (typeFilter === 'active' && !item.disabled) ||
            (typeFilter === 'disabled' && item.disabled);
        const matchesVariantFilter = !hasVariantsFilter || item.has_variants;
        const variantOfParam = searchParams.get('variant_of');
        const matchesVariantOfParam = !variantOfParam || item.variant_of === variantOfParam;
        return matchesItemCode && matchesItemName && matchesGroup && matchesType && matchesVariantFilter && matchesVariantOfParam;
    });

    // Default sort items by created_at or item_name
    const sortedItems = useMemo(() => {
        return [...filteredItems].sort((a, b) => {
            if (a.created_at && b.created_at) {
                return new Date(b.created_at) - new Date(a.created_at);
            }
            return (a.item_name || '').localeCompare(b.item_name || '');
        });
    }, [filteredItems]);

    // Kanban columns grouping
    const kanbanColumns = useMemo(() => {
        const columns = {
            "Active": [],
            "Disabled": [],
            "Template": []
        };
        sortedItems.forEach(item => {
            if (item.has_variants) {
                columns["Template"].push(item);
            } else if (item.disabled) {
                columns["Disabled"].push(item);
            } else {
                columns["Active"].push(item);
            }
        });
        return columns;
    }, [sortedItems]);

    const handleSort = (type) => {
        if (sortBy === type) {
            setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(type);
            setSortDir(type === 'date' ? 'desc' : 'asc');
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedItems(sortedItems.map(i => i.item_code));
            setShowBulkActions(true);
        } else {
            setSelectedItems([]);
            setShowBulkActions(false);
        }
    };

    const handleSelectItem = (itemCode, e) => {
        e.stopPropagation();
        setSelectedItems(prev => {
            const newSelection = prev.includes(itemCode) ? prev.filter(id => id !== itemCode) : [...prev, itemCode];
            setShowBulkActions(newSelection.length > 0);
            return newSelection;
        });
    };

    const handleBulkDelete = async () => {
        if (!window.confirm(`Delete ${selectedItems.length} item(s)?`)) return;
        const failedItems = [];
        for (const code of selectedItems) {
            try {
                const response = await fetch(`${API_BASE_URL}/items/${code}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                if (!response.ok) {
                    const errData = await response.json();
                    failedItems.push({ code, reason: errData.detail || "Failed to delete" });
                }
            } catch (err) {
                failedItems.push({ code, reason: "Network error" });
            }
        }
        fetchItems(currentPage, pageSize);
        setSelectedItems([]);
        setShowBulkActions(false);

        if (failedItems.length > 0) {
            const reasons = failedItems.map(item => `• ${item.code}: ${item.reason}`).join("\n");
            alert(`Some items could not be deleted:\n${reasons}`);
        }
    };

    const getGroupName = (groupId) => {
        const group = itemGroups.find(g => g.id === groupId);
        return group?.name || groupId || '—';
    };

    return (
        <div className="app-container">
            <style>{css}</style>
            <div className="main-content">
                {/* Header Action Bar */}
                <div className="page-action-bar">
                    <div className="header-titles">
                        <h1 className="page-title">{pluralize(getDoctypeAlias('Item'))}</h1>
                        <span className="page-subtitle">Manage inventory items, product catalogs, service units and variant templates</span>
                    </div>

                    <div className="action-group">
                        <button className="icon-btn" onClick={() => fetchItems(currentPage, pageSize)} title="Refresh">
                            <RefreshCw size={14} />
                        </button>

                        <select
                            className="view-dropdown"
                            value={viewMode}
                            onChange={(e) => setViewMode(e.target.value)}
                        >
                            <option value="table">List View</option>
                            <option value="card">Card View</option>
                            <option value="kanban">Kanban View</option>
                            <option value="report">Report View</option>
                        </select>

                        {selectedItems.length > 0 && (
                            <PermissionGuard doctype="Item" action="delete">
                                <button className="bulk-delete-btn" onClick={handleBulkDelete}>
                                    <Trash2 size={13} /> Delete ({selectedItems.length})
                                </button>
                            </PermissionGuard>
                        )}

                        <PermissionGuard doctype="Item" action="create">
                            <button className="primary-btn-3d" onClick={() => { setIsEditing(false); setEditData(null); setShowCreateModal(true); }}>
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <Plus size={13} strokeWidth={3} />
                                            Add Item
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </PermissionGuard>
                    </div>
                </div>

                {/* Filter Bar: Item Code, Item Name, Item Group, Has Variants on Left; All Status on Right */}
                <div className="filter-bar">
                    <div className="filter-group-left">
                        <input
                            type="text"
                            className="filter-input id"
                            placeholder="Item Code"
                            value={itemCodeFilter}
                            onChange={(e) => setItemCodeFilter(e.target.value)}
                        />

                        <input
                            type="text"
                            className="filter-input name"
                            placeholder="Item Name"
                            value={itemNameFilter}
                            onChange={(e) => setItemNameFilter(e.target.value)}
                        />

                        <select
                            className="filter-dropdown-select"
                            value={groupFilter}
                            onChange={(e) => setGroupFilter(e.target.value)}
                        >
                            <option value="">Item Group</option>
                            {itemGroups.map(g => (
                                <option key={g.id} value={g.id}>{g.name}</option>
                            ))}
                        </select>

                        <label className={`has-variants-checkbox-wrapper ${hasVariantsFilter ? 'checked' : ''}`}>
                            <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={hasVariantsFilter}
                                onChange={(e) => setHasVariantsFilter(e.target.checked)}
                            />
                            <span>Has Variants</span>
                        </label>
                    </div>

                    <div className="filter-group-right">
                        <select
                            className="filter-dropdown-select"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="disabled">Disabled</option>
                            <option value="stock">Stock Items</option>
                            <option value="service">Service Items</option>
                        </select>
                    </div>
                </div>


                {/* Main View Area */}
                {loading ? (
                    <div className="table-wrapper">
                        <div className="table-card">
                            <div className="loading-container">
                                <div className="spinner" />
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* 1. TABLE VIEW */}
                        {viewMode === 'table' && (
                            <div className="table-wrapper">
                                <div className="table-card">
                                    <div className="table-scroll-container">
                                        <table className="data-table">
                                            <thead>
                                                <tr>
                                                    <th className="col-checkbox">
                                                        <input
                                                            type="checkbox"
                                                            className="row-checkbox"
                                                            onChange={handleSelectAll}
                                                            checked={sortedItems.length > 0 && selectedItems.length === sortedItems.length}
                                                        />
                                                    </th>
                                                    <th>Item Code</th>
                                                    <th>Item Name</th>
                                                    <th>Item Group</th>
                                                    <th>Stock UOM</th>
                                                    <th>Status</th>
                                                    <th className="col-actions">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {sortedItems.map(item => (
                                                    <tr
                                                        key={item.item_code}
                                                        className={selectedItems.includes(item.item_code) ? 'selected-row' : ''}
                                                        onClick={() => navigate(`/items/${item.item_code}`)}
                                                    >
                                                        <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                className="row-checkbox"
                                                                checked={selectedItems.includes(item.item_code)}
                                                                onChange={(e) => handleSelectItem(item.item_code, e)}
                                                            />
                                                        </td>
                                                        <td>{item.item_code}</td>
                                                        <td>
                                                            <span className="item-name-cell">{item.item_name}</span>
                                                        </td>
                                                        <td>{getGroupName(item.item_group_id)}</td>
                                                        <td>{item.stock_uom_name || item.stock_uom_id || '—'}</td>
                                                        <td>
                                                            {item.has_variants ? (
                                                                <span className="status-badge status-template">Template</span>
                                                            ) : (
                                                                <span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>
                                                                    {!item.disabled ? 'Active' : 'Disabled'}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                                                            <PermissionGuard doctype="Item" action="delete">
                                                                <button
                                                                    className="action-btn action-btn-delete"
                                                                    title="Delete Item"
                                                                    onClick={(e) => handleDelete(item.item_code, e)}
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            </PermissionGuard>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {sortedItems.length === 0 && (
                                            <div className="empty-state">
                                                <Package className="empty-icon" />
                                                <div className="empty-title">No items found</div>
                                                <div className="empty-subtitle">Try adjusting your filters or search keywords</div>
                                            </div>
                                        )}
                                    </div>
                                    {totalItems > 0 && (
                                        <div className="pagination">
                                            <PageSizeSelector
                                                value={pageSize}
                                                onChange={(next) => {
                                                    setPageSize(next);
                                                    setCurrentPage(1);
                                                    fetchItems(1, next);
                                                }}
                                            />
                                            <span>
                                                Showing {Math.min((currentPage - 1) * pageSize + 1, totalItems)} - {Math.min(currentPage * pageSize, totalItems)} of {totalItems} items
                                            </span>
                                            {totalItems > pageSize && (
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button
                                                    className="page-btn"
                                                    disabled={currentPage === 1}
                                                    onClick={() => { setCurrentPage(prev => prev - 1); fetchItems(currentPage - 1, pageSize); }}
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    className="page-btn"
                                                    disabled={currentPage * pageSize >= totalItems}
                                                    onClick={() => { setCurrentPage(prev => prev + 1); fetchItems(currentPage + 1, pageSize); }}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 2. CARD VIEW */}
                        {viewMode === 'card' && (
                            <div className="card-grid">
                                {sortedItems.map(item => (
                                    <div
                                        key={item.item_code}
                                        className="item-card"
                                        onClick={() => navigate(`/items/${item.item_code}`)}
                                    >
                                        <div className="card-header">
                                            <div className="card-icon">
                                                <Package size={22} />
                                            </div>
                                            <div className="card-title">
                                                <h3>{item.item_name}</h3>
                                                <p className="card-item-code">{item.item_code}</p>
                                            </div>
                                        </div>
                                        <div className="card-details">
                                            <div className="card-detail">
                                                <div className="card-detail-label">Group</div>
                                                <div className="card-detail-value">{getGroupName(item.item_group_id)}</div>
                                            </div>
                                            <div className="card-detail">
                                                <div className="card-detail-label">Stock UOM</div>
                                                <div className="card-detail-value">{item.stock_uom_name || item.stock_uom_id || '—'}</div>
                                            </div>
                                            <div className="card-detail">
                                                <div className="card-detail-label">Type</div>
                                                <div className="card-detail-value">{item.is_stock_item ? 'Stock Item' : 'Service'}</div>
                                            </div>
                                            <div className="card-detail">
                                                <div className="card-detail-label">Status</div>
                                                <div className="card-detail-value">
                                                    {item.has_variants ? (
                                                        <span className="status-badge status-template">Template</span>
                                                    ) : (
                                                        <span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>
                                                            {!item.disabled ? 'Active' : 'Disabled'}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="card-footer" onClick={(e) => e.stopPropagation()}>
                                            <PermissionGuard doctype="Item" action="delete">
                                                <button
                                                    className="action-btn action-btn-delete"
                                                    title="Delete Item"
                                                    onClick={(e) => handleDelete(item.item_code, e)}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </PermissionGuard>
                                        </div>
                                    </div>
                                ))}
                                {sortedItems.length === 0 && (
                                    <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                                        <Package className="empty-icon" />
                                        <div className="empty-title">No items found</div>
                                        <div className="empty-subtitle">Try adjusting your filters or search keywords</div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* 3. KANBAN VIEW */}
                        {viewMode === 'kanban' && (
                            sortedItems.length === 0 ? (
                                <div className="empty-state">
                                    <Package className="empty-icon" />
                                    <div className="empty-title">No items found</div>
                                    <div className="empty-subtitle">Try adjusting your filters</div>
                                </div>
                            ) : (
                                <div className="kanban-board">
                                    {Object.entries(kanbanColumns).map(([statusName, statusItems]) => (
                                        <div key={statusName} className="kanban-column">
                                            <div className="column-header">
                                                <span>{statusName}</span>
                                                <span className="column-count">{statusItems.length}</span>
                                            </div>
                                            <div className="column-cards">
                                                {statusItems.length === 0 ? (
                                                    <div style={{ padding: "24px 12px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                                                        No {statusName.toLowerCase()} items
                                                    </div>
                                                ) : (
                                                    statusItems.map(item => (
                                                        <div
                                                            key={item.item_code}
                                                            className="kanban-card"
                                                            onClick={() => navigate(`/items/${item.item_code}`)}
                                                        >
                                                            <div className="kanban-card-header">
                                                                <div className="kanban-card-content">
                                                                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#38bdf8", marginBottom: "4px" }}>
                                                                        {item.item_code}
                                                                    </div>
                                                                    <div className="kanban-card-title">{item.item_name}</div>
                                                                    <div className="kanban-card-subtitle">{getGroupName(item.item_group_id)}</div>
                                                                    <div className="kanban-card-value">
                                                                        {item.stock_uom_name || item.stock_uom_id || "—"} • {item.is_stock_item ? "Stock Item" : "Service"}
                                                                    </div>
                                                                </div>
                                                                <PermissionGuard doctype="Item" action="delete">
                                                                    <button
                                                                        className="delete-btn-small"
                                                                        title="Delete Item"
                                                                        onClick={(e) => { e.stopPropagation(); handleDelete(item.item_code, e); }}
                                                                    >
                                                                        <Trash2 size={13} />
                                                                    </button>
                                                                </PermissionGuard>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )
                        )}

                        {/* 4. REPORT VIEW */}
                        {viewMode === 'report' && (
                            sortedItems.length === 0 ? (
                                <div className="empty-state">
                                    <Package className="empty-icon" />
                                    <div className="empty-title">No items found</div>
                                    <div className="empty-subtitle">Try adjusting your filters</div>
                                </div>
                            ) : (
                                <div className="report-view-container">
                                    <table className="report-table">
                                        <thead>
                                            <tr>
                                                <th>Item Code</th>
                                                <th>Item Name</th>
                                                <th>Item Group</th>
                                                <th>Stock UOM</th>
                                                <th>Item Type</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sortedItems.map(item => (
                                                <tr
                                                    key={item.item_code}
                                                    onClick={() => navigate(`/items/${item.item_code}`)}
                                                    style={{ cursor: "pointer" }}
                                                >
                                                    <td style={{ fontWeight: 600, color: "#f8fafc" }}>{item.item_code}</td>
                                                    <td>{item.item_name}</td>
                                                    <td>{getGroupName(item.item_group_id)}</td>
                                                    <td>{item.stock_uom_name || item.stock_uom_id || "—"}</td>
                                                    <td>{item.is_stock_item ? "Stock Item" : "Service"}</td>
                                                    <td>
                                                        {item.has_variants ? (
                                                            <span className="status-badge status-template">Template</span>
                                                        ) : (
                                                            <span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>
                                                                {!item.disabled ? 'Active' : 'Disabled'}
                                                            </span>
                                                        )}
                                                    </td>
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

            {/* Create / Edit Item Modal */}
            {showCreateModal && (
                <ItemModal
                    isOpen={showCreateModal}
                    onClose={() => {
                        setShowCreateModal(false);
                        sessionStorage.removeItem('navigatingFromItemModal');
                        sessionStorage.removeItem('itemModalOpen');
                        sessionStorage.removeItem('itemModalFormData');
                        sessionStorage.removeItem('itemModalActiveTab');
                        sessionStorage.removeItem('itemModalReturnPath');
                        sessionStorage.removeItem('itemReturnUrl');
                    }}
                    onSubmit={() => {
                        setShowCreateModal(false);
                        sessionStorage.removeItem('navigatingFromItemModal');
                        sessionStorage.removeItem('itemModalOpen');
                        sessionStorage.removeItem('itemModalFormData');
                        sessionStorage.removeItem('itemModalActiveTab');
                        sessionStorage.removeItem('itemModalReturnPath');
                        sessionStorage.removeItem('itemReturnUrl');
                        fetchItems(currentPage, pageSize);
                    }}
                    initialData={editData}
                    isEditing={isEditing}
                />
            )}
        </div>
    );
}
