import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MoreVertical, RotateCcw, FileSpreadsheet } from "lucide-react";
import ExportReportModal from "../common/ExportReportModal";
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
      width: 28px;
      height: 28px;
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
    .icon-btn:hover,
    .icon-btn.active { background: #1e293b; color: #ffffff; border-color: #3b4d6e; }

    html[data-theme="light"] .icon-btn,
    [data-theme="light"] .icon-btn {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #64748b;
    }
    html[data-theme="light"] .icon-btn:hover,
    html[data-theme="light"] .icon-btn.active,
    [data-theme="light"] .icon-btn:hover,
    [data-theme="light"] .icon-btn.active {
      background: #f8fafc;
      color: #0f172a;
      border-color: #94a3b8;
    }

    /* 3-Dots More Options Dropdown */
    .more-dropdown-menu {
      position: absolute;
      top: 100%;
      right: 0;
      z-index: 9999;
      background: #151b2b;
      border: 1px solid #263044;
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
      margin-top: 4px;
      min-width: 140px;
      width: max-content;
      display: flex;
      flex-direction: column;
      padding: 4px;
    }

    html[data-theme="light"] .more-dropdown-menu,
    [data-theme="light"] .more-dropdown-menu {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    }

    /* Signature 3D Primary Button (Exact from CustomerListScreen.jsx) */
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

    .primary-btn-3d:hover .button-inner span,
    .primary-btn-3d:active .button-inner span {
      transform: scale(0.975);
    }

    .primary-btn-3d:active .button-inner {
      transform: scale(0.975);
    }

    html[data-theme="light"] .primary-btn-3d,
    [data-theme="light"] .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.25) !important;
      box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
    }

    html[data-theme="light"] .primary-btn-3d .button-outer,
    [data-theme="light"] .primary-btn-3d .button-outer {
      box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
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

    /* View Selector Dropdown */
    .view-dropdown {
      height: 28px;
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
    .view-dropdown:hover { border-color: #3b82f6; background: #1a2236; }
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
      border-color: #3b82f6 !important;
    }
    html[data-theme="light"] .view-dropdown option,
    [data-theme="light"] .view-dropdown option {
      background: #ffffff !important;
      color: #0f172a !important;
    }

    /* Bulk Delete Button */
    .bulk-delete-btn {
      background-color: #e3242b;
      color: #ffffff;
      border: none;
      border-radius: 6px;
      padding: 0 10px;
      height: 28px;
      font-weight: 600;
      font-size: 11.5px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      transition: all 0.2s ease;
      white-space: nowrap;
      box-shadow: 0 2px 6px rgba(227, 36, 43, 0.25);
    }

    .bulk-delete-btn:hover {
      background-color: rgba(227, 36, 43, 0.88);
      transform: translateY(-1px);
      box-shadow: 0 3px 8px rgba(227, 36, 43, 0.4);
    }

    .bulk-delete-btn:active {
      transform: translateY(0);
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
      border-color: #00A878;
      background-color: #1e2638;
    }

    .row-checkbox:checked {
      background-color: #00A878;
      border-color: #00A878;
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
      box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25);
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
      width: 100px;
      flex-shrink: 0;
    }

    .filter-input.name {
      width: 220px;
      flex-shrink: 0;
    }

    .filter-input.parent {
      width: 190px;
      flex-shrink: 0;
    }

    /* Custom Floating Dropdown Styles */
    .status-dropdown-trigger { 
      width: 100%; 
      height: 36px; 
      padding: 0 12px; 
      border: 1px solid #263044; 
      border-radius: 8px; 
      font-size: 12.5px; 
      background: #0b0e17; 
      display: flex; 
      align-items: center; 
      justify-content: space-between; 
      cursor: pointer; 
      box-sizing: border-box; 
      transition: border-color 0.2s, box-shadow 0.2s; 
      user-select: none;
      color: #f8fafc;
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
    [data-theme="light"] .status-dropdown-trigger {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #0f172a;
    }
    [data-theme="light"] .status-dropdown-trigger.open {
      background: #ffffff !important;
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
      box-shadow: 0 8px 24px rgba(0,0,0,0.5); 
      margin-top: 4px; 
      overflow-y: auto; 
      max-height: 260px;
      display: flex; 
      flex-direction: column; 
      min-width: 100%; 
      width: max-content; 
    }
    [data-theme="light"] .status-dropdown-menu {
      background: #ffffff;
      border-color: #cbd5e1;
      box-shadow: 0 8px 24px rgba(0,0,0,0.12);
    }
    .status-dropdown-menu::-webkit-scrollbar {
      width: 5px;
    }
    .status-dropdown-menu::-webkit-scrollbar-thumb {
      background: #334155;
      border-radius: 4px;
    }
    .status-dropdown-option { 
      padding: 9px 13px; 
      font-size: 12.5px; 
      cursor: pointer; 
      color: #cbd5e1; 
      transition: background 0.15s, color 0.15s; 
      background: transparent; 
      white-space: nowrap; 
      text-align: left;
    }
    .status-dropdown-option:hover {
      background: #1e293b;
      color: #ffffff;
    }
    .status-dropdown-option.selected {
      background: rgba(59, 130, 246, 0.15);
      color: #60a5fa;
      font-weight: 600;
    }
    [data-theme="light"] .status-dropdown-option {
      color: #334155;
    }
    [data-theme="light"] .status-dropdown-option:hover {
      background: #f1f5f9;
      color: #0f172a;
    }
    [data-theme="light"] .status-dropdown-option.selected {
      background: #eff6ff;
      color: #2563eb;
    }

    .clear-filter-btn {
      height: 36px;
      padding: 0 12px;
      background: transparent;
      border: 1px dashed #ef4444;
      color: #ef4444;
      border-radius: 8px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: all 0.15s ease;
      white-space: nowrap;
    }
    .clear-filter-btn:hover {
      background: rgba(239, 68, 68, 0.1);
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
      min-width: 860px;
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

    .data-table th.sortable {
      cursor: pointer;
      user-select: none;
    }
    .data-table th.sortable:hover {
      color: #3b82f6;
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
      text-decoration: none;
    }

    [data-theme="light"] .lead-id-code {
      background: #f1f5f9;
      border-color: #e2e8f0;
      color: #2563eb;
    }

    /* Group cell styling */
    .group-name-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .group-icon-badge {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .group-icon-folder {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }

    .group-icon-leaf {
      background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
      border: 1px solid rgba(59, 130, 246, 0.3);
    }

    .group-name-text {
      font-weight: 600;
      color: #ffffff;
      font-size: 13px;
    }
    [data-theme="light"] .group-name-text {
      color: #0f172a;
    }

    /* Type badge */
    .struct-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 600;
      text-transform: capitalize;
    }
    .struct-badge.folder {
      background: rgba(245, 158, 11, 0.15);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.35);
    }
    .struct-badge.leaf {
      background: rgba(59, 130, 246, 0.15);
      color: #60a5fa;
      border: 1px solid rgba(59, 130, 246, 0.35);
    }
    [data-theme="light"] .struct-badge.folder {
      background: #fef3c7;
      color: #b45309;
      border-color: #fde68a;
    }
    [data-theme="light"] .struct-badge.leaf {
      background: #eff6ff;
      color: #1d4ed8;
      border-color: #bfdbfe;
    }

    /* Action Buttons */
    .action-cell-btns {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .edit-icon-btn {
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
    .edit-icon-btn:hover { color: #3b82f6; background: rgba(59, 130, 246, 0.15); }
    [data-theme="light"] .edit-icon-btn:hover { background: #dbeafe; color: #1d4ed8; }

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
    .trash-btn svg, .edit-icon-btn svg { width: 15px; height: 15px; }

    html[data-theme="light"] .trash-btn,
    [data-theme="light"] .trash-btn {
      color: #94a3b8;
    }
    html[data-theme="light"] .trash-btn:hover,
    [data-theme="light"] .trash-btn:hover {
      color: #ef4444;
      background: #fee2e2;
    }

    /* Loaders & Empty State */
    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 260px;
    }
    .spinner {
      border: 3px solid #1e2638;
      border-top: 3px solid #3b82f6;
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
      background: #151b2b;
      border: 1px solid #263044;
      border-radius: 6px;
      color: #f8fafc;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .page-btn:hover:not(:disabled) {
      background: #1e293b;
      border-color: #3b82f6;
    }

    .page-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    [data-theme="light"] .page-btn {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;
    }
    [data-theme="light"] .page-btn:hover:not(:disabled) {
      background: #e2e8f0;
      border-color: #94a3b8;
    }

    .page-size-select {
      height: 26px;
      background: #151b2b;
      border: 1px solid #263044;
      border-radius: 6px;
      padding: 0 6px;
      font-size: 11.5px;
      color: #f8fafc;
      outline: none;
      cursor: pointer;
    }
    [data-theme="light"] .page-size-select {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;
    }

    /* CARD VIEW GRID */
    .card-view-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 16px;
      padding: 18px;
    }

    .group-card {
      background: #151d2b;
      border: 1px solid #222d42;
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .group-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
      border-color: #3b82f6;
    }

    [data-theme="light"] .group-card {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
    }
    [data-theme="light"] .group-card:hover {
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
      border-color: #3b82f6;
    }

    .group-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }

    .group-card-title {
      font-size: 14px;
      font-weight: 700;
      color: #ffffff;
      margin-top: 3px;
    }
    [data-theme="light"] .group-card-title {
      color: #0f172a;
    }

    .group-card-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #94a3b8;
    }
    .group-card-val {
      font-weight: 600;
      color: #f1f5f9;
    }
    [data-theme="light"] .group-card-val {
      color: #1e293b;
    }

    .group-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 10px;
      border-top: 1px solid #1e2638;
      font-size: 11.5px;
      color: #64748b;
    }
    [data-theme="light"] .group-card-footer {
      border-top-color: #f1f5f9;
    }

    /* KANBAN VIEW */
    .kanban-board {
      display: flex;
      gap: 18px;
      padding: 18px;
      overflow-x: auto;
      flex: 1;
      align-items: flex-start;
    }

    .kanban-column {
      flex: 1;
      min-width: 320px;
      background: #0f1422;
      border: 1px solid #1e2638;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      max-height: 100%;
      overflow: hidden;
    }
    [data-theme="light"] .kanban-column {
      background: #f8fafc;
      border-color: #e2e8f0;
    }

    .kanban-col-header {
      padding: 14px 16px;
      border-bottom: 1px solid #1e2638;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
      font-size: 13px;
      color: #f8fafc;
    }
    [data-theme="light"] .kanban-col-header {
      border-bottom-color: #e2e8f0;
      color: #0f172a;
    }

    .kanban-col-count {
      background: #1e2638;
      color: #94a3b8;
      font-size: 11px;
      padding: 2px 7px;
      border-radius: 10px;
      font-weight: 700;
    }
    [data-theme="light"] .kanban-col-count {
      background: #e2e8f0;
      color: #475569;
    }

    .kanban-cards {
      padding: 12px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .kanban-card {
      background: #151d2b;
      border: 1px solid #222d42;
      border-radius: 10px;
      padding: 12px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .kanban-card:hover {
      border-color: #3b82f6;
      transform: translateY(-1px);
    }
    [data-theme="light"] .kanban-card {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }

    /* REPORT VIEW */
    .report-view-container {
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .report-summary-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
    }

    .summary-chip {
      background: #151d2b;
      border: 1px solid #222d42;
      border-radius: 10px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    [data-theme="light"] .summary-chip {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }

    .summary-chip-label {
      font-size: 11px;
      font-weight: 600;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .summary-chip-value {
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      font-family: 'Sora', sans-serif;
    }
    [data-theme="light"] .summary-chip-value {
      color: #0f172a;
    }

    .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
    }
    .report-table th {
      background: #0f1422;
      color: #94a3b8;
      padding: 10px 14px;
      text-align: left;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      border-bottom: 1px solid #1e2638;
    }
    [data-theme="light"] .report-table th {
      background: #f8fafc;
      color: #64748b;
      border-bottom-color: #e2e8f0;
    }
    .report-table td {
      padding: 10px 14px;
      border-bottom: 1px solid #1a2234;
      color: #e2e8f0;
    }
    [data-theme="light"] .report-table td {
      border-bottom-color: #f1f5f9;
      color: #334155;
    }

    @media (max-width: 900px) {
      .filter-bar {
        flex-wrap: wrap;
        height: auto;
        padding: 10px;
      }
      .filter-group-left, .filter-group-right {
        width: 100%;
        flex-wrap: wrap;
      }
      .filter-input.id, .filter-input.name, .filter-input.parent {
        width: 100%;
      }
      .page-action-bar {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      .action-group {
        width: 100%;
        justify-content: space-between;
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

export default function CustomerGroupList({ currentModule, onModuleChange }) {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [idFilter, setIdFilter] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [parentFilter, setParentFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  // Sorting & View
  const [sortField, setSortField] = useState("group_name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [viewMode, setViewMode] = useState("table");

  // Selection & Pagination
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // 3-Dots Action Menu
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const moreMenuRef = useRef(null);

  // Close 3-dots dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Permissions & Error
  const [error, setError] = useState("");

  const [canCreate, setCanCreate] = useState(true);
  const [canWrite, setCanWrite] = useState(true);
  const [canDelete, setCanDelete] = useState(true);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  // Permissions check matching standard pattern
  useEffect(() => {
    const checkPermissions = async () => {
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find(p => p.doctype === "CustomerGroup");
          if (perm) {
            setCanCreate(perm.can_create !== undefined ? perm.can_create : true);
            setCanWrite(perm.can_write !== undefined ? perm.can_write : true);
            setCanDelete(perm.can_delete !== undefined ? perm.can_delete : true);
          }
        }
      } catch (err) {
        console.error("Permission check failed:", err);
      } finally {
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, [token]);

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/customer-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const sorted = data.sort((a, b) => {
          if (a.group_name === "All Customer Groups") return -1;
          if (b.group_name === "All Customer Groups") return 1;
          return a.group_name.localeCompare(b.group_name);
        });
        setGroups(sorted);
        setSelectedGroups([]);
      } else {
        setError('Failed to fetch customer groups');
      }
    } catch (err) {
      console.error(err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  // Clear any stale modal session storage
  useEffect(() => {
    sessionStorage.removeItem('customerGroupModalIsOpen');
    sessionStorage.removeItem('navigatingFromCustomerGroupModal');
    sessionStorage.removeItem('customerGroupModalFormData');
    sessionStorage.removeItem('customerGroupModalPath');
  }, []);

  const handleDelete = async (id, name, e) => {
    if (e) e.stopPropagation();
    if (permissionsLoaded && !canDelete) {
      alert("You do not have permission to delete customer groups.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setSelectedGroups(prev => prev.filter(g => g !== id));
        fetchGroups();
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.detail || 'Failed to delete');
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting customer group');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedGroups.length === 0) return;
    if (permissionsLoaded && !canDelete) {
      alert("You do not have permission to delete customer groups.");
      return;
    }
    if (!window.confirm(`Delete ${selectedGroups.length} selected group(s)?`)) return;

    try {
      let hasError = false;
      for (const id of selectedGroups) {
        const response = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
          method: "DELETE",
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) hasError = true;
      }
      if (hasError) {
        setError('Some groups could not be deleted');
      }
      fetchGroups();
      setSelectedGroups([]);
    } catch (err) {
      console.error(err);
      setError('Error deleting groups');
    }
  };

  const getParentName = useCallback((parentId) => {
    if (!parentId) return "—";
    const parent = groups.find(g => g.id === parentId);
    return parent ? parent.group_name : "—";
  }, [groups]);

  const formatRelativeTime = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Stable Unique ID Map for each customer group (unique to that data, permanent across sorting/filtering)
  const groupIdMap = useMemo(() => {
    const map = new Map();
    const sortedByCreation = [...groups].sort((a, b) => {
      const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
      if (timeA !== timeB) return timeA - timeB;
      return String(a.id || "").localeCompare(String(b.id || ""));
    });
    sortedByCreation.forEach((grp, idx) => {
      map.set(grp.id, String(idx + 1).padStart(2, "0"));
    });
    return map;
  }, [groups]);

  const handleRowClick = (group) => {
    const customId = groupIdMap.get(group.id) || "01";
    navigate(`/customer-groups/${group.id}`, { state: { displayId: customId } });
  };

  // Filter & Sort
  const filteredGroups = useMemo(() => {
    const result = groups.filter(group => {
      // 1. ID Filter
      if (idFilter.trim()) {
        const term = idFilter.trim().toLowerCase().replace("#", "");
        const idStr = String(group.id || "").toLowerCase();
        const customId = groupIdMap.get(group.id) || "";
        const rawNum = String(parseInt(customId, 10) || "");
        if (!idStr.includes(term) && !customId.includes(term) && !rawNum.includes(term)) return false;
      }

      // 2. Name Filter
      if (nameFilter.trim()) {
        const term = nameFilter.trim().toLowerCase();
        const nameStr = String(group.group_name || "").toLowerCase();
        if (!nameStr.includes(term)) return false;
      }

      // 3. Parent Filter
      if (parentFilter.trim()) {
        const term = parentFilter.trim().toLowerCase();
        const pName = getParentName(group.parent_group_id).toLowerCase();
        if (!pName.includes(term)) return false;
      }

      // 4. Type Filter
      if (typeFilter === "Folder") {
        if (!group.is_group) return false;
      } else if (typeFilter === "Leaf") {
        if (group.is_group) return false;
      }

      return true;
    });

    // Stable default order with "All Customer Groups" at top
    result.sort((a, b) => {
      if (a.group_name === "All Customer Groups") return -1;
      if (b.group_name === "All Customer Groups") return 1;
      const idA = parseInt(groupIdMap.get(a.id) || "0", 10);
      const idB = parseInt(groupIdMap.get(b.id) || "0", 10);
      return idA - idB;
    });

    return result;
  }, [groups, idFilter, nameFilter, parentFilter, typeFilter, groupIdMap]);

  // Reset pagination on filter change
  useEffect(() => {
    setPage(0);
  }, [idFilter, nameFilter, parentFilter, typeFilter]);

  // Paginated records
  const totalPages = Math.max(1, Math.ceil(filteredGroups.length / pageSize));
  const paginatedGroups = useMemo(() => {
    const start = page * pageSize;
    return filteredGroups.slice(start, start + pageSize);
  }, [filteredGroups, page, pageSize]);

  // Select all
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedGroups(paginatedGroups.map(g => g.id));
    } else {
      setSelectedGroups([]);
    }
  };

  const toggleSelect = (id, e) => {
    if (e) e.stopPropagation();
    setSelectedGroups(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  // Sort handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Clear filters
  const hasActiveFilters = Boolean(idFilter || nameFilter || parentFilter || typeFilter !== "All");
  const handleClearFilters = () => {
    setIdFilter("");
    setNameFilter("");
    setParentFilter("");
    setTypeFilter("All");
    setPage(0);
  };

  // CSV Export
  const handleExport = () => {
    const headers = ["ID", "Group Name", "Parent Group", "Type", "Default Price List", "Default Payment Terms", "Last Updated"];
    const rows = filteredGroups.map(g => [
      `${groupIdMap.get(g.id) || "01"}`,
      g.group_name || "",
      getParentName(g.parent_group_id),
      g.is_group ? "Folder" : "Leaf",
      g.default_price_list || "",
      g.default_payment_terms || "",
      formatRelativeTime(g.updated_at || g.created_at)
    ]);
    const csvContent = [headers, ...rows]
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customer_groups_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Type filter options
  const typeOptions = [
    { label: "All Types", value: "All" },
    { label: "Folder (Group)", value: "Folder" },
    { label: "Leaf", value: "Leaf" },
  ];

  // Kanban columns
  const kanbanColumns = useMemo(() => {
    return {
      "Folder (Groups)": filteredGroups.filter(g => g.is_group),
      "Leaf Groups": filteredGroups.filter(g => !g.is_group),
    };
  }, [filteredGroups]);

  return (
    <div className="app-container">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="main-content">
        {/* Top Action Bar */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">{pluralize(getDoctypeAlias('Customer Group'))}</h1>
            <span className="page-subtitle">Manage customer segmentation, hierarchy, and categories</span>
          </div>

          <div className="action-group">
            <select
              className="view-dropdown desktop-only"
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value)}
              title="Select View"
            >
              <option value="table">List View</option>
              <option value="card">Card View</option>
              <option value="kanban">Kanban View</option>
              <option value="report">Report View</option>
            </select>

            {/* 3-Dots Action Menu (Refresh, Export) */}
            <div ref={moreMenuRef} style={{ position: "relative" }}>
              <button
                type="button"
                className={`icon-btn ${showMoreMenu ? "active" : ""}`}
                onClick={() => setShowMoreMenu((v) => !v)}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>

              {showMoreMenu && (
                <div className="more-dropdown-menu">
                  <div
                    className="status-dropdown-option"
                    onClick={() => {
                      setShowMoreMenu(false);
                      fetchGroups();
                    }}
                    style={{ display: "flex", alignItems: "center", gap: "8px", borderRadius: "6px" }}
                  >
                    <RotateCcw size={14} />
                    <span>Refresh</span>
                  </div>
                  {viewMode === "report" && (
                    <div
                      className="status-dropdown-option"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowExportModal(true);
                      }}
                      style={{ display: "flex", alignItems: "center", gap: "8px", borderRadius: "6px" }}
                    >
                      <FileSpreadsheet size={14} />
                      <span>Export</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {selectedGroups.length > 0 && (!permissionsLoaded || canDelete) && (
              <button
                type="button"
                title="Delete Selected"
                onClick={handleBulkDelete}
                className="bulk-delete-btn"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                Delete ({selectedGroups.length})
              </button>
            )}

            {(!permissionsLoaded || canCreate) && (
              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => navigate('/customer-groups/new')}
                title="Create New Customer Group"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Add Customer Group
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-group-left">
            {/* ID Filter */}
            <input
              type="text"
              placeholder="ID..."
              className="filter-input id"
              value={idFilter}
              onChange={(e) => setIdFilter(e.target.value)}
            />

            {/* Name Filter */}
            <input
              type="text"
              placeholder="Group Name..."
              className="filter-input name"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
            />

            {/* Parent Group Filter */}
            <input
              type="text"
              placeholder="Parent Group..."
              className="filter-input parent"
              value={parentFilter}
              onChange={(e) => setParentFilter(e.target.value)}
            />
          </div>

          <div className="filter-group-right">
            {/* Type Dropdown */}
            <FilterDropdown
              value={typeFilter}
              options={typeOptions}
              onChange={(val) => setTypeFilter(val)}
              minWidth="140px"
              align="right"
            />

            {hasActiveFilters && (
              <button className="clear-filter-btn" onClick={handleClearFilters} title="Clear Filters">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Clear
              </button>
            )}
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
            <span>⚠️ {error}</span>
            <button
              onClick={fetchGroups}
              style={{
                background: '#ef4444',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 10px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: 600
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Table Container Card */}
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
                              checked={paginatedGroups.length > 0 && paginatedGroups.every(g => selectedGroups.includes(g.id))}
                              onChange={handleSelectAll}
                            />
                          </th>
                          <th style={{ width: "90px" }}>
                            ID
                          </th>
                          <th style={{ width: "30%" }}>
                            Group Name
                          </th>
                          <th style={{ width: "24%" }}>
                            Parent Group
                          </th>
                          <th style={{ width: "15%" }}>
                            Type
                          </th>
                          <th style={{ width: "16%" }}>
                            Last Updated
                          </th>
                          <th style={{ width: "95px", minWidth: "95px", textAlign: "center" }}>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredGroups.length === 0 ? (
                          <tr>
                            <td colSpan="7">
                              <div className="empty-state">
                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                                <span className="empty-title">No customer groups found</span>
                                <span className="empty-subtitle">
                                  {hasActiveFilters
                                    ? "No matching customer groups found for current filters."
                                    : 'Click "Add Customer Group" to create your first customer group.'}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          paginatedGroups.map((group) => (
                            <tr
                              key={group.id}
                              onClick={() => handleRowClick(group)}
                            >
                              <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={selectedGroups.includes(group.id)}
                                  onChange={(e) => toggleSelect(group.id, e)}
                                />
                              </td>

                              {/* ID */}
                              <td>
                                <span className="lead-id-code">{groupIdMap.get(group.id) || "01"}</span>
                              </td>

                              {/* Group Name */}
                              <td>
                                <span className="group-name-text">{group.group_name}</span>
                              </td>

                              {/* Parent Group */}
                              <td>
                                <span style={{ color: group.parent_group_id ? undefined : "#64748b" }}>
                                  {getParentName(group.parent_group_id)}
                                </span>
                              </td>

                              {/* Type */}
                              <td>
                                <span className={`struct-badge ${group.is_group ? 'folder' : 'leaf'}`}>
                                  {group.is_group ? "Folder" : "Leaf"}
                                </span>
                              </td>

                              {/* Last Updated */}
                              <td>
                                <span style={{ color: "#94a3b8", fontSize: "12.5px" }}>
                                  {formatRelativeTime(group.updated_at || group.created_at)}
                                </span>
                              </td>

                              {/* Actions */}
                              <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                <div className="action-cell-btns">
                                  {(!permissionsLoaded || canDelete) && (
                                    <button
                                      type="button"
                                      className="trash-btn"
                                      title="Delete Customer Group"
                                      onClick={(e) => handleDelete(group.id, group.group_name, e)}
                                    >
                                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                      </svg>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  )}

                  {/* 2. CARD VIEW */}
                  {viewMode === "card" && (
                    filteredGroups.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                        <span className="empty-title">No customer groups found</span>
                        <span className="empty-subtitle">Click "Add Customer Group" to create one.</span>
                      </div>
                    ) : (
                      <div className="card-view-grid">
                        {filteredGroups.map((group) => (
                          <div
                            key={group.id}
                            className="group-card"
                            onClick={() => handleRowClick(group)}
                          >
                            <div className="group-card-header">
                              <div>
                                <div className="group-card-title">{group.group_name}</div>
                                <span className="lead-id-code" style={{ marginTop: '3px' }}>{groupIdMap.get(group.id) || "01"}</span>
                              </div>
                              <span className={`struct-badge ${group.is_group ? 'folder' : 'leaf'}`}>
                                {group.is_group ? "Folder" : "Leaf"}
                              </span>
                            </div>

                            <div className="group-card-row">
                              <span>Parent Group:</span>
                              <span className="group-card-val">{getParentName(group.parent_group_id)}</span>
                            </div>

                            {group.default_price_list && (
                              <div className="group-card-row">
                                <span>Price List:</span>
                                <span className="group-card-val">{group.default_price_list}</span>
                              </div>
                            )}

                            <div className="group-card-footer">
                              <span>Updated: {formatRelativeTime(group.updated_at || group.created_at)}</span>
                              <div style={{ display: 'flex', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                                {(!permissionsLoaded || canDelete) && (
                                  <button
                                    type="button"
                                    className="trash-btn"
                                    title="Delete"
                                    onClick={(e) => handleDelete(group.id, group.group_name, e)}
                                  >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                  </button>
                                )}
                              </div>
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
                          <div className="kanban-col-header">
                            <span>{colName}</span>
                            <span className="kanban-col-count">{colGroups.length}</span>
                          </div>
                          <div className="kanban-cards">
                            {colGroups.length === 0 ? (
                              <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                                No groups in this category
                              </div>
                            ) : (
                              colGroups.map((group) => (
                                <div
                                  key={group.id}
                                  className="kanban-card"
                                  onClick={() => handleRowClick(group)}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                                    <span className="group-name-text">{group.group_name}</span>
                                    <span className="lead-id-code">{groupIdMap.get(group.id) || "01"}</span>
                                  </div>
                                  <div style={{ fontSize: '11.5px', color: '#94a3b8', marginBottom: '6px' }}>
                                    Parent: {getParentName(group.parent_group_id)}
                                  </div>
                                  <div style={{ fontSize: '11px', color: '#64748b' }}>
                                    {formatRelativeTime(group.updated_at || group.created_at)}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 4. REPORT VIEW */}
                  {viewMode === "report" && (
                    <div className="report-view-container">
                      <div className="report-summary-bar">
                        <div className="summary-chip">
                          <span className="summary-chip-label">Total Groups</span>
                          <span className="summary-chip-value">{filteredGroups.length}</span>
                        </div>
                        <div className="summary-chip">
                          <span className="summary-chip-label">Folder Groups</span>
                          <span className="summary-chip-value">{filteredGroups.filter(g => g.is_group).length}</span>
                        </div>
                        <div className="summary-chip">
                          <span className="summary-chip-label">Leaf Groups</span>
                          <span className="summary-chip-value">{filteredGroups.filter(g => !g.is_group).length}</span>
                        </div>
                        <div className="summary-chip">
                          <span className="summary-chip-label">With Parent</span>
                          <span className="summary-chip-value">{filteredGroups.filter(g => g.parent_group_id).length}</span>
                        </div>
                      </div>

                      <table className="report-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Group Name</th>
                            <th>Parent Group</th>
                            <th>Type</th>
                            <th>Default Price List</th>
                            <th>Payment Terms</th>
                            <th>Last Updated</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredGroups.map((group) => (
                            <tr
                              key={group.id}
                              onClick={() => handleRowClick(group)}
                              style={{ cursor: "pointer" }}
                            >
                              <td><span className="lead-id-code">{groupIdMap.get(group.id) || "01"}</span></td>
                              <td className="group-name-text">{group.group_name}</td>
                              <td>{getParentName(group.parent_group_id)}</td>
                              <td>
                                <span className={`struct-badge ${group.is_group ? 'folder' : 'leaf'}`}>
                                  {group.is_group ? "Folder" : "Leaf"}
                                </span>
                              </td>
                              <td>{group.default_price_list || "—"}</td>
                              <td>{group.default_payment_terms || "—"}</td>
                              <td>{formatRelativeTime(group.updated_at || group.created_at)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Pagination Bar (only in table view) */}
            {viewMode === "table" && (
              <div className="pagination">
                <span>
                  Showing {paginatedGroups.length > 0 ? page * pageSize + 1 : 0} -{" "}
                  {Math.min((page + 1) * pageSize, filteredGroups.length)} of {filteredGroups.length} entries (Page {page + 1} of {totalPages})
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <select
                    className="page-size-select"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(0);
                    }}
                    title="Rows per page"
                  >
                    <option value={10}>10 per page</option>
                    <option value={25}>25 per page</option>
                    <option value={50}>50 per page</option>
                    <option value={100}>100 per page</option>
                  </select>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={page === 0}
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={page + 1 >= totalPages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Customer Group"
        data={filteredGroups}
        totalCount={groups.length}
      />
    </div>
  );
}
