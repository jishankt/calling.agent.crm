import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus, Search, Trash2, RefreshCw, CheckCircle2, XCircle,
    User, Users, Shield, ArrowDownUp, Filter, ArrowUp, ArrowDown,
    Edit3, Eye, Trash, CheckSquare, LayoutList, LayoutGrid,
    MoreHorizontal, Settings, X, MessageCircle, Heart
} from "lucide-react";
import CreateUserModal from "./CreateUserModal";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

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

  .universal-customize-col-btn,
  #btn-universal-customize-columns {
    order: 9999 !important;
  }

  .icon-btn {
    width: 28px;
    height: 28px;
    background: #151b2b;
    border: 1px solid #263044;
    cursor: pointer;
    color: #94a3b8;
    padding: 0;
    border-radius: 7px;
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
    width: 28px;
    height: 28px;
    background: #ffffff;
    border-color: #cbd5e1;
    color: #64748b;
    border-radius: 7px;
  }
  html[data-theme="light"] .icon-btn:hover,
  [data-theme="light"] .icon-btn:hover {
    background: #f8fafc;
    color: #0f172a;
    border-color: #94a3b8;
  }

  /* View Selector Dropdown */
  .view-dropdown {
    height: 28px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 7px;
    padding: 0 8px;
    font-size: 11px;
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
    height: 28px !important;
    padding: 0 8px !important;
    font-size: 11px !important;
    border-radius: 7px !important;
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

  /* 3D Primary Button (Exact from BOMList) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.35);
    box-shadow:
      -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12),
      0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06);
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
      0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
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
    padding: 0 11px !important;
    height: 28px !important;
    min-height: 28px !important;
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
      -0.05em -0.15em 0.15em 0.05em inset rgba(5, 5, 5, 0.28) !important;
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
    font-size: 11px !important;
    color: #ffffff !important;
    display: flex;
    align-items: center;
    gap: 4px !important;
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
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow:
      -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18),
      0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer {
    box-shadow:
      0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
  }

  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(30, 58, 138, 0.6),
      0 0 0 0 rgba(30, 58, 138, 0.4),
      0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    height: 28px !important;
    min-height: 28px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.3),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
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
    padding: 0 11px;
    height: 28px;
    font-weight: 600;
    font-size: 11px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    white-space: nowrap;
    box-sizing: border-box;
  }
  .bulk-delete-btn:hover {
    background-color: rgba(227, 36, 43, 0.85);
    transform: scale(0.98);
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
    border-color: #10b981;
    background-color: #1e2638;
  }
  .row-checkbox:checked {
    background-color: #10b981;
    border-color: #10b981;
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
    box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.25);
  }

  html[data-theme="dark"] .row-checkbox:hover,
  [data-theme="dark"] .row-checkbox:hover {
    border-color: #10b981;
  }
  html[data-theme="dark"] .row-checkbox:checked,
  [data-theme="dark"] .row-checkbox:checked {
    background-color: #10b981;
    border-color: #10b981;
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
  .filter-input.name { width: 180px; flex-shrink: 0; }
  .filter-input.email { width: 180px; flex-shrink: 0; }
  .filter-input::placeholder { color: #64748b; }
  .filter-input:focus, .filter-input:focus-visible {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
    outline: none;
  }

  /* Custom Floating Dropdown Styles (BOMList Style) */
  .status-dropdown-trigger { 
    width: 100%; 
    height: 36px; 
    padding: 0 12px; 
    border: 1px solid #263044; 
    border-radius: 8px; 
    font-size: 12px; 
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
    font-size: 12px;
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
    border-color: #2563eb !important;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2) !important;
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
    border-color: #2563eb;
    color: #ffffff;
    background: #1a2236;
  }
  .filter-chip.active {
    background: rgba(37, 99, 235, 0.15);
    border-color: #2563eb;
    color: #60a5fa;
  }

  /* Light mode filter bar styling */
  [data-theme="light"] .filter-input,
  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-dropdown-select,
  html[data-theme="light"] .filter-dropdown-select,
  [data-theme="light"] .filter-chip,
  html[data-theme="light"] .filter-chip {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  [data-theme="light"] .filter-dropdown-select option,
  html[data-theme="light"] .filter-dropdown-select option {
    background: #ffffff;
    color: #0f172a;
  }
  html[data-theme="light"] .status-dropdown-trigger,
  [data-theme="light"] .status-dropdown-trigger { 
    background: #ffffff; 
    border-color: #cbd5e1; 
    height: 36px !important;
    font-size: 12px !important;
    border-radius: 8px !important;
    padding: 0 12px !important;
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
    font-size: 12px;
    font-weight: 500;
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
  [data-theme="light"] .status-dropdown-menu,
  body[data-theme="light"] .status-dropdown-menu { 
    background: #ffffff !important; 
    border-color: #e2e8f0 !important; 
    box-shadow: 0 4px 16px rgba(0,0,0,0.12) !important; 
  }
  html[data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb,
  [data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb,
  body[data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb { 
    background: #cbd5e1 !important; 
    border-radius: 4px;
  }
  html[data-theme="light"] .status-dropdown-option,
  [data-theme="light"] .status-dropdown-option,
  body[data-theme="light"] .status-dropdown-option { 
    color: #334155 !important; 
    padding: 8px 12px;
    font-size: 12px;
  }
  html[data-theme="light"] .status-dropdown-option:hover,
  [data-theme="light"] .status-dropdown-option:hover,
  body[data-theme="light"] .status-dropdown-option:hover { 
    background: #f1f5f9 !important; 
    color: #0f172a !important;
  }
  html[data-theme="light"] .status-dropdown-option.selected,
  [data-theme="light"] .status-dropdown-option.selected,
  body[data-theme="light"] .status-dropdown-option.selected { 
    background: #e2e8f0 !important; 
    color: #0f172a !important;
    font-weight: 600;
  }
  html[data-theme="light"] .status-dropdown-option.selected:hover,
  [data-theme="light"] .status-dropdown-option.selected:hover,
  body[data-theme="light"] .status-dropdown-option.selected:hover { 
    background: #cbd5e1 !important; 
    color: #0f172a !important;
  }
  [data-theme="light"] .filter-chip:hover,
  html[data-theme="light"] .filter-chip:hover {
    border-color: #2563eb;
    background: #f8fafc;
    color: #0f172a;
  }
  [data-theme="light"] .filter-chip.active,
  html[data-theme="light"] .filter-chip.active {
    background: #eff6ff;
    border-color: #2563eb;
    color: #1d4ed8;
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

  /* Report View Styles (Matching BOMList report-table) */
  .report-view-container {
    background: #131827;
    padding: 16px;
    overflow-x: auto;
    width: 100%;
    box-sizing: border-box;
    flex: 1;
  }
  html[data-theme="light"] .report-view-container,
  [data-theme="light"] .report-view-container {
    background: #ffffff !important;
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
    user-select: none;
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
    width: 110px !important;
    min-width: 110px !important;
    text-align: right !important;
    padding: 0 14px !important;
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
    border-left: 3px solid #2563eb;
  }
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #eff6ff;
    border-left: 3px solid #2563eb;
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
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  [data-theme="light"] .item-name-cell {
    color: #0f172a;
  }

  /* User Avatar Badge */
  .user-avatar-badge {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #2563eb;
    color: #ffffff;
    font-weight: 700;
    font-size: 11px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-transform: uppercase;
  }

  /* Status Badges */
  .status-badge {
    min-width: 80px;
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
  .status-suspended {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.3);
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
  [data-theme="light"] .status-suspended {
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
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
    border-color: #2563eb;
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
    background: rgba(37, 99, 235, 0.12);
    color: #3b82f6;
    border: 1px solid rgba(37, 99, 235, 0.25);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 16px;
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
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [data-theme="light"] .card-detail-value {
    color: #1e293b;
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 10px;
    border-top: 1px solid #1e2638;
    font-size: 11px;
    color: #64748b;
  }
  [data-theme="light"] .card-footer {
    border-top-color: #e2e8f0;
  }

  /* Kanban View Styles */
  .kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 4px;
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
    border-color: #2563eb;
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
    color: #3b82f6;
    font-weight: 600;
  }
  html[data-theme="light"] .kanban-card-value,
  [data-theme="light"] .kanban-card-value {
    color: #2563eb !important;
  }
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  /* Loaders & Empty State */
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 250px;
    flex: 1;
  }
  .spinner {
    border: 3px solid #1e2638;
    border-top: 3px solid #2563eb;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  [data-theme="light"] .spinner {
    border-color: #e2e8f0;
    border-top-color: #2563eb;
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
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }
  .page-btn:hover:not(:disabled) {
    background: #1e293b;
    border-color: #2563eb;
    color: #ffffff;
  }
  .page-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .page-btn.active {
    background: #2563eb;
    border-color: #2563eb;
    color: #ffffff;
  }
  [data-theme="light"] .page-btn {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #475569;
  }
  [data-theme="light"] .page-btn:hover:not(:disabled) {
    background: #f8fafc;
    border-color: #2563eb;
    color: #0f172a;
  }
  [data-theme="light"] .page-btn.active {
    background: #2563eb;
    border-color: #2563eb;
    color: #ffffff;
  }

  /* Success Toast */
  .success-toast {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #10b981;
    color: #ffffff;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
    z-index: 999999;
    animation: fadeIn 0.2s ease;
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

    const selected = options.find((o) => o.value === value) || options[0] || { label: value, value };

    return (
        <div ref={ref} className={`filter-dropdown-wrapper ${className}`} style={{ position: "relative", minWidth }}>
            <div
                onClick={() => setOpen((v) => !v)}
                className={`status-dropdown-trigger ${open ? "open" : ""}`}
            >
                <span className="status-dropdown-text">{selected.label}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </div>
            {open && (
                <div className="status-dropdown-menu" style={{ right: align === "right" ? 0 : "auto", left: align === "right" ? "auto" : 0 }}>
                    {options.map((opt) => (
                        <div
                            key={opt.value}
                            className={`status-dropdown-option ${value === opt.value ? "selected" : ""}`}
                            onClick={() => {
                                onChange(opt.value);
                                setOpen(false);
                            }}
                        >
                            {opt.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const userTypeOptions = [
    { label: "All User Types", value: "" },
    { label: "Admin", value: "Admin" },
    { label: "Manager", value: "Manager" },
    { label: "User", value: "User" },
    { label: "Full-time", value: "Full-time" },
    { label: "Part-time", value: "Part-time" },
    { label: "Contract", value: "Contract" },
    { label: "Intern", value: "Intern" },
];

export default function UserListScreen({ currentModule }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('table');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState('modified');
    const [sortDirection, setSortDirection] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [filters, setFilters] = useState({ name: '', email: '', user_type: '' });
    const [isFilterActive, setIsFilterActive] = useState(false);
    const [favorites, setFavorites] = useState({});
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Permission states
    const [currentUser, setCurrentUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
    const navigate = useNavigate();

    // Get current user info
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                setCurrentUser({
                    id: decoded.user_id,
                    email: decoded.sub,
                    role: decoded.role
                });
                setIsAdmin(decoded.role === 'super_admin' || decoded.role === 'admin' || decoded.role === 'Administrator' || decoded.role === 'System Admin');
            } catch (err) {
                console.error('Error decoding token:', err);
            }
        }
    }, []);

    const toast = (msg) => {
        setSuccessMessage(msg);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    const handleCreateUser = async (newUser) => {
        try {
            await fetchUsers();
            setIsCreateModalOpen(false);
            toast('User created successfully');
        } catch (err) {
            console.error('Error creating user:', err);
            setError(err.message);
        }
    };

    const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            if (!token) {
                throw new Error("No token found. Please login again.");
            }

            const payload = JSON.parse(atob(token.split('.')[1]));
            const isSuperAdmin = payload.role === 'super_admin';

            const endpoint = isSuperAdmin
                ? `${API_BASE_URL}/admin/master/users`
                : `${API_BASE_URL}/users`;

            const response = await fetch(endpoint, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error(`Failed to fetch users: ${response.status}`);
            const result = await response.json();

            let rawUsers = [];
            if (isSuperAdmin) {
                rawUsers = result.data || result.users || result;
            } else {
                rawUsers = result.users || result.data || result;
            }

            if (!Array.isArray(rawUsers) && typeof rawUsers === 'object') {
                rawUsers = rawUsers.users || rawUsers.data || [];
            }

            let mappedUsers = Array.isArray(rawUsers) ? rawUsers.map(mapUser) : [];

            mappedUsers = mappedUsers.map((u, index) => {
                const schema = isSuperAdmin ? (rawUsers[index].company_schema || 'public') : 'tenant';
                return {
                    ...u,
                    company_schema: isSuperAdmin ? schema : null,
                    uniqueKey: `${schema}-${u.id}`
                };
            });

            const currentUserEmailInToken = payload.sub;
            const currentUserExists = mappedUsers.some(u => u.email === currentUserEmailInToken);
            const systemAdminExists = mappedUsers.some(u => u.email === "admin@example.com" || u.id === 0);

            if (!systemAdminExists && isAdmin && currentUserEmailInToken === 'admin') {
                const adminUser = {
                    id: 0,
                    uniqueKey: 'system-admin-0',
                    email: "admin@example.com",
                    full_name: "Admin User",
                    username: "admin",
                    user_type: "Super Admin",
                    role: "super_admin",
                    status: "Active",
                    modified: new Date().toISOString(),
                    modified_raw: Date.now(),
                    timeElapsed: "Just now",
                    commentCount: 0,
                };
                mappedUsers = [adminUser, ...mappedUsers];
            }

            if (!currentUserExists && currentUserEmailInToken !== 'admin') {
                const nameFromEmail = currentUserEmailInToken.split('@')[0]
                    .split(/[._]/)
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');
                const loggedInUser = {
                    id: payload.user_id || 'admin-01',
                    uniqueKey: `logged-in-${payload.user_id}`,
                    email: currentUserEmailInToken,
                    full_name: payload.name || nameFromEmail || "Admin User",
                    username: currentUserEmailInToken.split('@')[0],
                    user_type: "Admin",
                    role: "admin",
                    status: "Active",
                    modified: new Date().toISOString(),
                    modified_raw: Date.now(),
                    timeElapsed: "Just now",
                    commentCount: 0,
                };
                mappedUsers = [loggedInUser, ...mappedUsers];
            }

            setUsers(mappedUsers);
        } catch (err) {
            console.error('Error fetching users:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const mapUser = (raw) => {
        let modifiedDate = null;
        let timestamp = null;

        const possibleDateFields = [
            'updated_at', 'updatedAt', 'modified', 'modified_at',
            'last_modified', 'updated', 'last_updated', 'changed',
            'created_at', 'createdAt', 'creation', 'created'
        ];

        for (const field of possibleDateFields) {
            if (raw[field]) {
                modifiedDate = raw[field];
                break;
            }
        }

        if (modifiedDate) {
            try {
                const date = new Date(modifiedDate);
                if (!isNaN(date.getTime())) {
                    timestamp = date.getTime();
                }
            } catch (e) {
                console.warn('Date parsing error for:', modifiedDate);
            }
        }

        if (!timestamp) {
            timestamp = Date.now();
        }

        let userType = 'User';
        if (raw.role === 'admin' || raw.role === 'Administrator' || raw.role === 'super_admin') {
            userType = 'Admin';
        } else if (raw.role === 'manager') {
            userType = 'Manager';
        } else if (raw.employee_type) {
            userType = raw.employee_type;
        } else if (raw.user_type) {
            userType = raw.user_type;
        } else if (raw.role && raw.role !== 'user') {
            userType = raw.role;
        }

        return {
            id: raw.id || '',
            full_name: raw.full_name || `${raw.first_name || raw.firstName || ''} ${raw.last_name || raw.lastName || ''}`.trim(),
            username: raw.email || raw.username || '',
            email: raw.email || '',
            user_type: userType,
            role: raw.role || 'user',
            employee_type: raw.employee_type || '',
            status: raw.is_active === false || raw.status === 'Inactive' ? 'Inactive' : 'Active',
            modified: modifiedDate || new Date().toISOString(),
            modified_raw: timestamp,
            creation: raw.created_at || raw.createdAt || raw.creation,
            timeElapsed: calculateTimeElapsed(timestamp),
            commentCount: 0,
        };
    };

    const calculateTimeElapsed = (timestamp) => {
        if (!timestamp) return 'N/A';
        try {
            const now = Date.now();
            const diffMins = Math.floor((now - timestamp) / (1000 * 60));
            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins}m`;
            const diffHours = Math.floor(diffMins / 60);
            if (diffHours < 24) return `${diffHours}h`;
            const diffDays = Math.floor(diffHours / 24);
            if (diffDays < 7) return `${diffDays}d`;
            if (diffDays < 30) return `${Math.floor(diffDays / 7)}w`;
            return `${Math.floor(diffDays / 30)}mo`;
        } catch (e) {
            return 'N/A';
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedUsers(paginatedUsers.map(u => u.id));
            setShowBulkActions(true);
        } else {
            setSelectedUsers([]);
            setShowBulkActions(false);
        }
    };

    const handleSelectUser = (userId, e) => {
        e.stopPropagation();
        setSelectedUsers(prev => {
            const next = prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId];
            setShowBulkActions(next.length > 0);
            return next;
        });
    };

    const handleDeleteUser = async (userId, event) => {
        if (event) event.stopPropagation();

        if (userId === 0 || userId === "0") {
            toast('Cannot delete the system admin user');
            return;
        }

        const token = localStorage.getItem('token');
        let currentUserId = null;
        let userIsAdmin = false;

        if (token) {
            try {
                const decoded = JSON.parse(atob(token.split('.')[1]));
                currentUserId = decoded.user_id;
                userIsAdmin = decoded.role === 'super_admin' || decoded.role === 'admin' || decoded.role === 'Administrator' || decoded.role === 'System Admin';
            } catch (err) {
                console.error('Error decoding token:', err);
            }
        }

        const isDeletingSelf = currentUserId === userId;

        if (!userIsAdmin && !isDeletingSelf) {
            toast('You can only delete your own account');
            return;
        }

        const confirmMessage = isDeletingSelf
            ? 'Are you sure you want to delete your own account? This action cannot be undone and you will be logged out.'
            : 'Are you sure you want to delete this user?';

        if (!window.confirm(confirmMessage)) return;

        setDeleteLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || `Failed to delete user: ${response.status}`);
            }

            setUsers(prev => prev.filter(u => u.id !== userId));
            toast(isDeletingSelf ? 'Your account has been deleted' : 'User deleted successfully');

            if (isDeletingSelf) {
                localStorage.clear();
                setTimeout(() => {
                    window.location.href = '/';
                }, 2000);
            }
        } catch (err) {
            console.error('Error deleting user:', err);
            setError(err.message);
            toast(err.message);
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleBulkDelete = async () => {
        if (!window.confirm(`Delete ${selectedUsers.length} users?`)) return;
        setDeleteLoading(true);
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            for (const uid of selectedUsers) {
                if (uid === 0) continue;
                await fetch(`${API_BASE_URL}/users/${uid}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
            }
            setUsers(prev => prev.filter(u => !selectedUsers.includes(u.id)));
            setSelectedUsers([]);
            setShowBulkActions(false);
            toast(`${selectedUsers.length} users deleted successfully`);
        } catch (err) {
            setError(err.message);
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        const next = { ...filters, [name]: value };
        setFilters(next);
        setIsFilterActive(Object.values(next).some(v => v !== ''));
        setCurrentPage(1);
    };

    const handleUserTypeChange = (val) => {
        const next = { ...filters, user_type: val };
        setFilters(next);
        setIsFilterActive(Object.values(next).some(v => v !== ''));
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setFilters({ name: '', email: '', user_type: '' });
        setIsFilterActive(false);
        setCurrentPage(1);
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const toggleFavorite = (userId, e) => {
        e.stopPropagation();
        setFavorites(prev => ({ ...prev, [userId]: !prev[userId] }));
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Active': return 'status-active';
            case 'Inactive': return 'status-inactive';
            case 'Suspended': return 'status-suspended';
            default: return 'status-active';
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter(u => {
            const matchesName = !filters.name ||
                (u.full_name && u.full_name.toLowerCase().includes(filters.name.toLowerCase())) ||
                (u.username && u.username.toLowerCase().includes(filters.name.toLowerCase()));

            const matchesEmail = !filters.email ||
                (u.email && u.email.toLowerCase().includes(filters.email.toLowerCase()));

            const matchesType = !filters.user_type ||
                ((u.user_type || '').toLowerCase() === filters.user_type.toLowerCase());

            return matchesName && matchesEmail && matchesType;
        });
    }, [users, filters]);

    const sortedUsers = useMemo(() => {
        return [...filteredUsers].sort((a, b) => {
            if (sortField === 'modified') {
                const aTime = a.modified_raw || 0;
                const bTime = b.modified_raw || 0;
                return sortDirection === 'asc' ? aTime - bTime : bTime - aTime;
            } else if (sortField === 'full_name') {
                const aVal = (a.full_name || '').toLowerCase();
                const bVal = (b.full_name || '').toLowerCase();
                return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            } else if (sortField === 'user_type') {
                const aVal = (a.user_type || '').toLowerCase();
                const bVal = (b.user_type || '').toLowerCase();
                return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            } else if (sortField === 'email') {
                const aVal = (a.email || '').toLowerCase();
                const bVal = (b.email || '').toLowerCase();
                return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            } else if (sortField === 'id') {
                const aVal = parseInt(a.id) || 0;
                const bVal = parseInt(b.id) || 0;
                return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
            } else if (sortField === 'status') {
                const aVal = (a.status || '').toLowerCase();
                const bVal = (b.status || '').toLowerCase();
                return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            }
            return 0;
        });
    }, [filteredUsers, sortField, sortDirection]);

    const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
    const paginatedUsers = useMemo(() => {
        return sortedUsers.slice(
            (currentPage - 1) * itemsPerPage,
            currentPage * itemsPerPage
        );
    }, [sortedUsers, currentPage, itemsPerPage]);

    const activeFilterCount = Object.values(filters).filter(Boolean).length;

    const kanbanColumns = useMemo(() => {
        return {
            'Active': paginatedUsers.filter(u => u.status === 'Active'),
            'Inactive': paginatedUsers.filter(u => u.status === 'Inactive'),
            'Suspended': paginatedUsers.filter(u => u.status === 'Suspended'),
        };
    }, [paginatedUsers]);

    const canDeleteUser = (userId) => {
        if (userId === 0) return false;
        if (isAdmin) return true;
        return currentUser?.id === userId;
    };

    if (loading) {
        return (
            <>
                <style>{css}</style>
                <div className="app-container">
                    <div className="main-content">
                        <div className="loading-container"><div className="spinner" /></div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                <div className="main-content">
                    {/* Header Action Bar */}
                    <div className="page-action-bar">
                        <div className="header-titles">
                            <h1 className="page-title">Users</h1>
                            <span className="page-subtitle">
                                {users.length} {users.length === 1 ? 'user registered' : 'users registered'}
                            </span>
                        </div>
                        <div className="action-group">
                            <button
                                type="button"
                                className="icon-btn"
                                onClick={fetchUsers}
                                title="Refresh"
                            >
                                <RefreshCw size={14} />
                            </button>

                            {/* View selector with 4 options matching BOMList */}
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

                            {selectedUsers.length > 0 && isAdmin && (
                                <button
                                    title="Delete Selected"
                                    onClick={handleBulkDelete}
                                    disabled={deleteLoading}
                                    className="bulk-delete-btn"
                                >
                                    Delete
                                </button>
                            )}

                            {isAdmin && (
                                <button
                                    type="button"
                                    className="primary-btn-3d"
                                    onClick={() => navigate("/users/create")}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <Plus size={12} strokeWidth={2.5} />
                                                Add User
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            )}
                        </div>
                    </div>


                    {/* Filter Bar: Name, Email on Left; All User Types on Far Right */}
                    <div className="filter-bar">
                        <div className="filter-group-left">
                            {/* 1. Name Filter */}
                            <input
                                type="text"
                                name="name"
                                placeholder="Name..."
                                className="filter-input name"
                                value={filters.name}
                                onChange={handleFilterChange}
                            />

                            {/* 2. Email Filter */}
                            <input
                                type="text"
                                name="email"
                                placeholder="Email..."
                                className="filter-input email"
                                value={filters.email}
                                onChange={handleFilterChange}
                            />

                            {isFilterActive && (
                                <button
                                    type="button"
                                    className="filter-chip active"
                                    onClick={clearFilters}
                                    title="Clear all filters"
                                >
                                    <X size={12} />
                                    <span>Reset ({activeFilterCount})</span>
                                </button>
                            )}
                        </div>

                        {/* 3. All User Types Filter aligned to far right */}
                        <div className="filter-group-right">
                            <FilterDropdown
                                value={filters.user_type}
                                options={userTypeOptions}
                                onChange={handleUserTypeChange}
                                minWidth="140px"
                                align="right"
                                className="status-dropdown"
                            />
                        </div>
                    </div>

                    {/* Table View */}
                    {viewMode === 'table' && (
                        <div className="table-wrapper">
                            <div className="table-card">
                                <div className="table-scroll-container">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                {isAdmin && (
                                                    <th className="col-checkbox">
                                                        <input
                                                            type="checkbox"
                                                            className="row-checkbox"
                                                            onChange={handleSelectAll}
                                                            checked={paginatedUsers.length > 0 && selectedUsers.length === paginatedUsers.length}
                                                        />
                                                    </th>
                                                )}
                                                <th onClick={() => handleSort('full_name')} style={{ cursor: 'pointer', width: '22%' }}>Full Name</th>
                                                <th onClick={() => handleSort('status')} style={{ cursor: 'pointer', width: '13%' }}>Status</th>
                                                <th onClick={() => handleSort('user_type')} style={{ cursor: 'pointer', width: '15%' }}>User Type</th>
                                                <th onClick={() => handleSort('email')} style={{ cursor: 'pointer', width: '25%' }}>Email</th>
                                                <th onClick={() => handleSort('modified')} style={{ cursor: 'pointer', width: '15%' }}>Last Updated</th>
                                                <th className="col-actions">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedUsers.length === 0 ? (
                                                <tr>
                                                    <td colSpan={isAdmin ? 7 : 6}>
                                                        <div className="empty-state">
                                                            <Users className="empty-icon" />
                                                            <div className="empty-title">No users found</div>
                                                            <div className="empty-subtitle">
                                                                Try adjusting your search criteria or add a new user.
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedUsers.map((user) => {
                                                    const isSelected = selectedUsers.includes(user.id);
                                                    return (
                                                        <tr
                                                            key={user.uniqueKey}
                                                            className={isSelected ? 'selected-row' : ''}
                                                            onClick={() => navigate(`/users/${user.id}`)}
                                                        >
                                                            {isAdmin && (
                                                                <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                                                    <input
                                                                        type="checkbox"
                                                                        className="row-checkbox"
                                                                        checked={isSelected}
                                                                        onChange={(e) => handleSelectUser(user.id, e)}
                                                                    />
                                                                </td>
                                                            )}
                                                            <td>
                                                                <div className="item-name-cell">
                                                                    <span className="user-avatar-badge">
                                                                        {user.full_name?.charAt(0) || 'U'}
                                                                    </span>
                                                                    <span>{user.full_name}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className={`status-badge ${getStatusClass(user.status)}`}>
                                                                    {user.status}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span style={{ fontWeight: 500 }}>{user.user_type}</span>
                                                            </td>
                                                            <td>
                                                                <span className="card-item-code">{user.email || '—'}</span>
                                                            </td>
                                                            <td>
                                                                <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                                                                    {user.modified ? new Date(user.modified).toLocaleDateString() : '—'}
                                                                </span>
                                                            </td>
                                                            <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                                                                <div className="action-cell">
                                                                    {canDeleteUser(user.id) && (
                                                                        <button
                                                                            type="button"
                                                                            className="action-btn action-btn-delete"
                                                                            onClick={(e) => handleDeleteUser(user.id, e)}
                                                                            disabled={deleteLoading}
                                                                            title="Delete user"
                                                                        >
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                      {totalPages > 1 && (<>
                                        <button
                                            type="button"
                                            className="page-btn"
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                        >
                                            Previous
                                        </button>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            {[...Array(totalPages)].map((_, i) => (
                                                <button
                                                    key={i}
                                                    type="button"
                                                    className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                                    onClick={() => setCurrentPage(i + 1)}
                                                >
                                                    {i + 1}
                                                </button>
                                            ))}
                                        </div>
                                        <button
                                            type="button"
                                            className="page-btn"
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                        >
                                            Next
                                        </button>
                                    
                                      </>)}
                                    </div>
                            </div>
                        </div>
                    )}

                    {/* Card Grid View */}
                    {viewMode === 'card' && (
                        <div className="card-grid">
                            {paginatedUsers.map((user) => (
                                <div
                                    key={user.uniqueKey || user.id}
                                    className="item-card"
                                    onClick={() => navigate(`/users/${user.id}`)}
                                >
                                    <div className="card-header">
                                        <div className="card-icon">
                                            {user.full_name?.charAt(0) || 'U'}
                                        </div>
                                        <div className="card-title" style={{ flex: 1, minWidth: 0 }}>
                                            <h3 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {user.full_name}
                                            </h3>
                                            <p className="card-item-code">@{user.username}</p>
                                        </div>
                                        <span className={`status-badge ${getStatusClass(user.status)}`}>
                                            {user.status}
                                        </span>
                                    </div>

                                    <div className="card-details">
                                        <div>
                                            <div className="card-detail-label">Email</div>
                                            <div className="card-detail-value" title={user.email}>{user.email || '—'}</div>
                                        </div>
                                        <div>
                                            <div className="card-detail-label">User Type</div>
                                            <div className="card-detail-value">{user.user_type}</div>
                                        </div>
                                        <div>
                                            <div className="card-detail-label">Role</div>
                                            <div className="card-detail-value">{user.role}</div>
                                        </div>
                                        <div>
                                            <div className="card-detail-label">Updated</div>
                                            <div className="card-detail-value">{user.modified ? new Date(user.modified).toLocaleDateString() : '—'}</div>
                                        </div>
                                    </div>

                                    <div className="card-footer" onClick={(e) => e.stopPropagation()}>
                                        <span style={{ fontSize: '11px', color: '#64748b' }}>ID: {user.id}</span>
                                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                            {canDeleteUser(user.id) && (
                                                <button
                                                    type="button"
                                                    className="action-btn action-btn-delete"
                                                    onClick={(e) => handleDeleteUser(user.id, e)}
                                                    disabled={deleteLoading}
                                                    title="Delete user"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="pagination" style={{ gridColumn: '1 / -1', borderRadius: '10px' }}>
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                  {totalPages > 1 && (<>
                                    <button
                                        type="button"
                                        className="page-btn"
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        Previous
                                    </button>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        {[...Array(totalPages)].map((_, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                                onClick={() => setCurrentPage(i + 1)}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        className="page-btn"
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                    </button>
                                
                                  </>)}
                                </div>
                        </div>
                    )}

                    {/* Kanban Board View */}
                    {viewMode === 'kanban' && (
                        <div className="kanban-board">
                            {Object.entries(kanbanColumns).map(([status, statusUsers]) => (
                                <div key={status} className="kanban-column">
                                    <div className="column-header">
                                        <span>{status}</span>
                                        <span className="column-count">{statusUsers.length}</span>
                                    </div>
                                    <div className="column-cards">
                                        {statusUsers.length === 0 ? (
                                            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                                                No {status.toLowerCase()} users
                                            </div>
                                        ) : (
                                            statusUsers.map(user => (
                                                <div
                                                    key={user.uniqueKey || user.id}
                                                    className="kanban-card"
                                                    onClick={() => navigate(`/users/${user.id}`)}
                                                >
                                                    <div className="kanban-card-header">
                                                        <div className="kanban-card-title">{user.full_name}</div>
                                                        {canDeleteUser(user.id) && (
                                                            <button
                                                                type="button"
                                                                className="action-btn action-btn-delete"
                                                                style={{ padding: '2px' }}
                                                                onClick={(e) => handleDeleteUser(user.id, e)}
                                                                disabled={deleteLoading}
                                                                title="Delete user"
                                                            >
                                                                <Trash2 size={13} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="kanban-card-subtitle">@{user.username}</div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                                                        <span className="kanban-card-value">{user.user_type}</span>
                                                        <span style={{ fontSize: '11px', color: '#64748b' }}>{user.modified ? new Date(user.modified).toLocaleDateString() : '—'}</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Report View */}
                    {viewMode === 'report' && (
                        filteredUsers.length === 0 ? (
                            <div className="table-wrapper">
                                <div className="table-card">
                                    <div className="empty-state">
                                        <Users size={40} className="empty-icon" />
                                        <span className="empty-title">No Users found</span>
                                        <span className="empty-subtitle">
                                            {filters.name || filters.email || filters.user_type
                                                ? "No matching user records found for the current filters."
                                                : 'Click "Add User" to create your first user.'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="table-wrapper">
                                <div className="table-card">
                                    <div className="report-view-container">
                                        <table className="report-table">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Full Name</th>
                                                    <th>Username</th>
                                                    <th>Email</th>
                                                    <th>User Type</th>
                                                    <th>Status</th>
                                                    <th>Last Updated</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {paginatedUsers.map((user) => (
                                                    <tr key={user.uniqueKey || user.id} onClick={() => navigate(`/users/${user.id}`)} style={{ cursor: 'pointer' }}>
                                                        <td><span className="card-item-code">{user.id}</span></td>
                                                        <td style={{ fontWeight: 600 }}>{user.full_name || '—'}</td>
                                                        <td>{user.username || '—'}</td>
                                                        <td>{user.email || '—'}</td>
                                                        <td><span className="user-type-tag">{user.user_type || '—'}</span></td>
                                                        <td><span className={`status-pill ${getStatusClass(user.status)}`}>{user.status}</span></td>
                                                        <td>{user.modified ? new Date(user.modified).toLocaleDateString() : '—'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                      {totalPages > 1 && (<>
                                        <span>Page {currentPage} of {totalPages}</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <button
                                                type="button"
                                                className="page-btn"
                                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                disabled={currentPage === 1}
                                            >
                                                Previous
                                            </button>
                                            <button
                                                type="button"
                                                className="page-btn"
                                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                disabled={currentPage === totalPages}
                                            >
                                                Next
                                            </button>
                                        </div>
                                    
                                      </>)}
                                    </div>
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* Create User Modal */}
            <CreateUserModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateUser}
                isEditing={false}
            />

            {/* Success Toast */}
            {showSuccess && (
                <div className="success-toast">
                    {successMessage}
                </div>
            )}
        </>
    );
}
