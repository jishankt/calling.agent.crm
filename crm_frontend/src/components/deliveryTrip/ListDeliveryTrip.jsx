import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useSearchParams } from "react-router-dom";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import PermissionGuard from "../PermissionGuard";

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
      box-sizing: border-box;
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
      width: 140px;
      flex-shrink: 0;
    }

    .filter-input.driver {
      width: 170px;
      flex-shrink: 0;
    }

    .filter-input.vehicle {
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
      font-size: 12.5px; 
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
      padding: 9px 14px; 
      font-size: 12.5px; 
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
    html[data-theme="light"] .status-dropdown-menu,
    [data-theme="light"] .status-dropdown-menu { 
      background: #ffffff; 
      border-color: #e2e8f0; 
      box-shadow: 0 4px 16px rgba(0,0,0,0.12); 
    }
    html[data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb,
    [data-theme="light"] .status-dropdown-menu::-webkit-scrollbar-thumb { 
      background: #cbd5e1; 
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
      font-size: 11.5px;
      font-weight: 600;
      color: #94a3b8;
      background: #0b0e17;
      padding: 2px 7px;
      border-radius: 6px;
      border: 1px solid #1e2638;
      display: inline-block;
    }

    [data-theme="light"] .lead-id-code {
      background: #f1f5f9;
      border-color: #e2e8f0;
      color: #475569;
    }

    /* Stops Badge */
    .stops-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      background: rgba(148, 163, 184, 0.12);
      color: #cbd5e1;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }
    html[data-theme="light"] .stops-badge,
    [data-theme="light"] .stops-badge {
      background: #f1f5f9;
      color: #475569;
      border-color: #e2e8f0;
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

    .status-submitted {
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.3);
    }
    .status-completed {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .status-cancelled {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }
    .status-in-transit, .status-scheduled {
      background: rgba(245, 158, 11, 0.15);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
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
    [data-theme="light"] .status-completed {
      background: #dcfce7;
      color: #15803d;
      border: 1px solid #bbf7d0;
    }
    [data-theme="light"] .status-cancelled {
      background: #fee2e2;
      color: #dc2626;
      border: 1px solid #fecaca;
    }
    [data-theme="light"] .status-in-transit,
    [data-theme="light"] .status-scheduled {
      background: #fef3c7;
      color: #d97706;
      border: 1px solid #fde68a;
    }
    [data-theme="light"] .status-draft {
      background: #f1f5f9;
      color: #64748b;
      border: 1px solid #e2e8f0;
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
      color: #38bdf8;
      font-weight: 600;
    }
    html[data-theme="light"] .kanban-card-value,
    [data-theme="light"] .kanban-card-value {
      color: #0284c7 !important;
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

    /* Card View Styles */
    .card-view-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      padding: 16px;
      width: 100%;
      box-sizing: border-box;
    }
    .trip-card {
      background: #151b2b;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .trip-card:hover {
      transform: translateY(-2px);
      border-color: #3b82f6;
      box-shadow: 0 8px 20px rgba(0,0,0,0.2);
    }
    html[data-theme="light"] .trip-card,
    [data-theme="light"] .trip-card {
      background: #ffffff !important;
      border: 1px solid #e2e8f0 !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
    }
    html[data-theme="light"] .trip-card:hover,
    [data-theme="light"] .trip-card:hover {
      border-color: #3b82f6 !important;
      box-shadow: 0 6px 16px rgba(0,0,0,0.1) !important;
    }
    .trip-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }
    .trip-card-id {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #94a3b8;
      font-weight: 600;
    }
    .trip-card-title {
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 4px;
    }
    html[data-theme="light"] .trip-card-title,
    [data-theme="light"] .trip-card-title { color: #0f172a !important; }

    .trip-card-detail {
      font-size: 12px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    html[data-theme="light"] .trip-card-detail,
    [data-theme="light"] .trip-card-detail { color: #64748b !important; }

    .trip-card-footer {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #1e2638;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    html[data-theme="light"] .trip-card-footer,
    [data-theme="light"] .trip-card-footer { border-top-color: #e2e8f0 !important; }

    .trip-card-stops {
      font-size: 12px;
      font-weight: 700;
      color: #10b981;
    }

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
      .filter-input.driver,
      .filter-input.vehicle,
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
        <div
          className="status-dropdown-menu"
          style={align === "right" ? { right: 0, left: "auto" } : { left: 0, right: "auto" }}
        >
          {options.map((o) => (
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

const ListDeliveryTrip = () => {
  const navigate = useNavigate();

  // Filters & Search
  const [idFilter, setIdFilter] = useState("");
  const [driverFilter, setDriverFilter] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [viewMode, setViewMode] = useState("table");

  // Data & State
  const [trips, setTrips] = useState([]);
  const [selectedTrips, setSelectedTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination
  const [searchParams] = useSearchParams();
  const deliveryNoteIdFilter = searchParams.get("delivery_note_id");
  const deliveryNotePkFilter = searchParams.get("delivery_note_pk");
  const projectParam = (searchParams.get("project") || "").trim().toLowerCase();
  const projectIdParam = (searchParams.get("project_id") || "").trim().toLowerCase();
  const [pageSize, setPageSize] = useGlobalPageSize();
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch delivery trips");
      }
      const data = await response.json();
      setTrips(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to fetch delivery trips");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTrip = (e, id) => {
    e.stopPropagation();
    setSelectedTrips((prev) =>
      prev.includes(id) ? prev.filter((tId) => tId !== id) : [...prev, id]
    );
  };

  const deleteTrip = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this trip?")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to delete");
      setTrips((prev) => prev.filter((t) => t.id !== id));
      setSelectedTrips((prev) => prev.filter((tId) => tId !== id));
    } catch (err) {
      console.error("Error deleting trip:", err);
      alert("Failed to delete trip");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedTrips.length} selected items?`)) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      await Promise.all(
        selectedTrips.map((id) =>
          fetch(`${API_BASE_URL}/delivery-trips/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${token}` }
          })
        )
      );
      setTrips((prev) => prev.filter((t) => !selectedTrips.includes(t.id)));
      setSelectedTrips([]);
    } catch (err) {
      console.error("Error deleting trips:", err);
      alert("Failed to delete some trips");
    }
  };

  // Status Filter Options
  const statusOptions = [
    { label: "All Status", value: "All Status" },
    { label: "Draft", value: "Draft" },
    { label: "Submitted", value: "Submitted" },
    { label: "Cancelled", value: "Cancelled" },
  ];

  // Filtered trips
  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      if (deliveryNoteIdFilter || deliveryNotePkFilter) {
        if (String(trip.status || "").trim() !== "Submitted") return false;
        const stops = Array.isArray(trip.stops)
          ? trip.stops
          : (Array.isArray(trip.delivery_stops) ? trip.delivery_stops : []);
        const hasDn = stops.some((s) => {
          const dn = String(s.delivery_note || "").trim();
          return (deliveryNoteIdFilter && dn === String(deliveryNoteIdFilter).trim()) ||
            (deliveryNotePkFilter && dn === String(deliveryNotePkFilter).trim());
        });
        if (!hasDn) return false;
      }
      // 1. ID / Series Filter
      if (idFilter.trim()) {
        const term = idFilter.trim().toLowerCase();
        const tripSeries = String(trip.series || "").toLowerCase();
        const tripId = String(trip.id || "").toLowerCase();
        if (!tripSeries.includes(term) && !tripId.includes(term)) {
          return false;
        }
      }

      // 2. Driver Filter
      if (driverFilter.trim()) {
        const term = driverFilter.trim().toLowerCase();
        const tripDriver = String(trip.driver || "").toLowerCase();
        if (!tripDriver.includes(term)) {
          return false;
        }
      }

      // 3. Vehicle or Company Filter
      if (vehicleFilter.trim()) {
        const term = vehicleFilter.trim().toLowerCase();
        const tripVehicle = String(trip.vehicle || "").toLowerCase();
        const tripCompany = String(trip.company || "").toLowerCase();
        if (!tripVehicle.includes(term) && !tripCompany.includes(term)) {
          return false;
        }
      }

      // 4. Status Filter
      if (statusFilter && statusFilter !== "All Status" && statusFilter !== "All") {
        const tripStatus = String(trip.status || "Draft").trim().toLowerCase();
        const filterVal = statusFilter.trim().toLowerCase();
        if (
          tripStatus !== filterVal &&
          !(filterVal === "submit" && tripStatus === "submitted") &&
          !(filterVal === "submitted" && tripStatus === "submit") &&
          !(filterVal === "cancel" && tripStatus === "cancelled") &&
          !(filterVal === "cancelled" && tripStatus === "cancel")
        ) {
          return false;
        }
      }

      return true;
    }).filter((trip) => {
      if (!projectParam) return true;
      const p = String(trip.project || "").trim().toLowerCase();
      return p === projectParam || (projectIdParam && p === projectIdParam);
    });
  }, [trips, idFilter, driverFilter, vehicleFilter, statusFilter, deliveryNoteIdFilter, deliveryNotePkFilter, projectParam, projectIdParam]);

  // Paginated subset
  const totalPages = Math.max(1, Math.ceil(filteredTrips.length / pageSize));
  const paginatedTrips = useMemo(() => {
    const start = page * pageSize;
    return filteredTrips.slice(start, start + pageSize);
  }, [filteredTrips, page, pageSize]);

  // Select all for current page
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const pageIds = paginatedTrips.map((t) => t.id);
      setSelectedTrips((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageIds = new Set(paginatedTrips.map((t) => t.id));
      setSelectedTrips((prev) => prev.filter((id) => !pageIds.has(id)));
    }
  };

  // Kanban columns grouped by status
  const kanbanColumns = useMemo(() => ({
    Draft: filteredTrips.filter((t) => (t.status || "Draft").toLowerCase() === "draft"),
    Submitted: filteredTrips.filter((t) => (t.status || "").toLowerCase() === "submitted"),
    Cancelled: filteredTrips.filter((t) => (t.status || "").toLowerCase() === "cancelled"),
  }), [filteredTrips]);

  // Status badge class
  const getStatusClass = (status) => {
    const s = String(status || "Draft").trim().toLowerCase().replace(/\s+/g, "-");
    switch (s) {
      case "submitted":
        return "status-submitted";
      case "completed":
        return "status-completed";
      case "cancelled":
        return "status-cancelled";
      case "in-transit":
      case "scheduled":
        return "status-in-transit";
      case "draft":
      default:
        return "status-draft";
    }
  };

  // Safe date formatting
  const formatDepartureTime = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="app-container">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="main-content">
        {/* Header Section */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">{pluralize(getDoctypeAlias("Delivery Trip"))}</h1>
            <span className="page-subtitle">
              Manage and view all your {pluralize(getDoctypeAlias("Delivery Trip"))}.
            </span>
          </div>

          <div className="action-group">
            <button className="icon-btn" onClick={fetchTrips} title="Refresh">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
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

            {selectedTrips.length > 0 && (
              <PermissionGuard doctype="Delivery Trip" action="delete">
                <button
                  title="Delete Selected"
                  onClick={handleDeleteSelected}
                  className="bulk-delete-btn"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  Delete ({selectedTrips.length})
                </button>
              </PermissionGuard>
            )}

            <PermissionGuard doctype="Delivery Trip" action="create">
              <button className="primary-btn-3d" onClick={() => navigate("/delivery-trips/new")}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      New {getDoctypeAlias("Trip")}
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </div>

        {/* Filter Bar: ID, Driver, Vehicle on Left; Status on Far Right */}
        <div className="filter-bar">
          <div className="filter-group-left">
            <input
              type="text"
              placeholder="ID / Series..."
              className="filter-input id"
              value={idFilter}
              onChange={(e) => {
                setIdFilter(e.target.value);
                setPage(0);
              }}
            />

            <input
              type="text"
              placeholder="Driver..."
              className="filter-input driver"
              value={driverFilter}
              onChange={(e) => {
                setDriverFilter(e.target.value);
                setPage(0);
              }}
            />

            <input
              type="text"
              placeholder="Vehicle / Company..."
              className="filter-input vehicle"
              value={vehicleFilter}
              onChange={(e) => {
                setVehicleFilter(e.target.value);
                setPage(0);
              }}
            />
          </div>

          <div className="filter-group-right">
            <FilterDropdown
              value={statusFilter}
              options={statusOptions}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(0);
              }}
              minWidth="140px"
              align="right"
              className="status-dropdown"
            />
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div style={{ background: "rgba(239, 68, 68, 0.15)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "8px", padding: "10px 14px", color: "#f87171", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "13px" }}>
            <span>{error}</span>
            <button onClick={fetchTrips} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", padding: "3px 8px", cursor: "pointer", fontSize: "11px", fontWeight: 600 }}>
              Retry
            </button>
          </div>
        )}

        {/* Table / Content Card */}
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
                              checked={paginatedTrips.length > 0 && paginatedTrips.every((t) => selectedTrips.includes(t.id))}
                            />
                          </th>
                          <th style={{ width: "16%" }}>ID</th>
                          <th style={{ width: "12%" }}>Status</th>
                          <th style={{ width: "18%" }}>Company</th>
                          <th style={{ width: "15%" }}>Driver</th>
                          <th style={{ width: "13%" }}>Vehicle</th>
                          <th style={{ width: "16%" }}>Departure Time</th>
                          <th style={{ width: "10%" }}>Stops</th>
                          <th className="col-actions">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedTrips.length === 0 ? (
                          <tr>
                            <td colSpan="9">
                              <div className="empty-state">
                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                  <rect x="1" y="3" width="15" height="13" />
                                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                                  <circle cx="5.5" cy="18.5" r="2.5" />
                                  <circle cx="18.5" cy="18.5" r="2.5" />
                                </svg>
                                <span className="empty-title">No delivery trips found</span>
                                <span className="empty-subtitle">
                                  {idFilter || driverFilter || vehicleFilter || (statusFilter && statusFilter !== "All Status")
                                    ? "No matching Delivery Trips found for current filters."
                                    : 'Click "New Trip" to create your first delivery trip.'}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          paginatedTrips.map((trip) => (
                            <tr
                              key={trip.id}
                              onClick={() => navigate(`/delivery-trips/${trip.id}`)}
                            >
                              <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={selectedTrips.includes(trip.id)}
                                  onChange={(e) => handleSelectTrip(e, trip.id)}
                                />
                              </td>
                              <td>
                                <span className="lead-id-code">{trip.series || `DT-${trip.id}`}</span>
                              </td>
                              <td>
                                <span className={`status-badge ${getStatusClass(trip.status)}`}>
                                  {trip.status || "Draft"}
                                </span>
                              </td>
                              <td style={{ fontWeight: 600 }}>{trip.company || "—"}</td>
                              <td>{trip.driver || "—"}</td>
                              <td>{trip.vehicle || "—"}</td>
                              <td>{formatDepartureTime(trip.departure_time)}</td>
                              <td>
                                <span className="stops-badge">
                                  {trip.stops && trip.stops.length > 0 ? `${trip.stops.length} stop${trip.stops.length > 1 ? "s" : ""}` : "0 stops"}
                                </span>
                              </td>
                              <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                                <PermissionGuard doctype="Delivery Trip" action="delete">
                                  <button
                                    className="trash-btn"
                                    title="Delete Trip"
                                    onClick={(e) => deleteTrip(e, trip.id)}
                                  >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                  </button>
                                </PermissionGuard>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  )}

                  {/* 2. CARD VIEW */}
                  {viewMode === "card" && (
                    filteredTrips.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="1" y="3" width="15" height="13" />
                          <polygon points="16 8 20 8 23 11 23 16 16 16 8" />
                          <circle cx="5.5" cy="18.5" r="2.5" />
                          <circle cx="18.5" cy="18.5" r="2.5" />
                        </svg>
                        <span className="empty-title">No delivery trips found</span>
                        <span className="empty-subtitle">
                          {idFilter || driverFilter || vehicleFilter || (statusFilter && statusFilter !== "All Status")
                            ? "No matching Delivery Trips found for current filters."
                            : 'Click "New Trip" to create your first delivery trip.'}
                        </span>
                      </div>
                    ) : (
                      <div className="card-view-grid">
                        {filteredTrips.map((trip) => (
                          <div
                            key={trip.id}
                            className="trip-card"
                            onClick={() => navigate(`/delivery-trips/${trip.id}`)}
                          >
                            <div className="trip-card-header">
                              <div>
                                <div className="trip-card-id">{trip.series || `DT-${trip.id}`}</div>
                                <div className="trip-card-title">{trip.company || "No Company"}</div>
                              </div>
                              <span className={`status-badge ${getStatusClass(trip.status)}`}>
                                {trip.status || "Draft"}
                              </span>
                            </div>
                            <div className="trip-card-detail">
                              <span>Driver:</span>
                              <span style={{ fontWeight: 600 }}>{trip.driver || "—"}</span>
                            </div>
                            <div className="trip-card-detail">
                              <span>Vehicle:</span>
                              <span>{trip.vehicle || "—"}</span>
                            </div>
                            <div className="trip-card-detail">
                              <span>Departure:</span>
                              <span>{formatDepartureTime(trip.departure_time)}</span>
                            </div>
                            <div className="trip-card-detail">
                              <span>Stops:</span>
                              <span>{trip.stops ? trip.stops.length : 0}</span>
                            </div>
                            <div className="trip-card-footer">
                              <span className="trip-card-stops">
                                {trip.stops && trip.stops.length > 0 ? `${trip.stops.length} stop${trip.stops.length > 1 ? "s" : ""}` : "0 stops"}
                              </span>
                              <PermissionGuard doctype="Delivery Trip" action="delete">
                                <button
                                  className="trash-btn"
                                  title="Delete Trip"
                                  onClick={(e) => deleteTrip(e, trip.id)}
                                >
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                  </svg>
                                </button>
                              </PermissionGuard>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}

                  {/* 3. KANBAN VIEW */}
                  {viewMode === "kanban" && (
                    filteredTrips.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="1" y="3" width="15" height="13" />
                          <polygon points="16 8 20 8 23 11 23 16 16 16 8" />
                          <circle cx="5.5" cy="18.5" r="2.5" />
                          <circle cx="18.5" cy="18.5" r="2.5" />
                        </svg>
                        <span className="empty-title">No delivery trips found</span>
                        <span className="empty-subtitle">
                          {idFilter || driverFilter || vehicleFilter || (statusFilter && statusFilter !== "All Status")
                            ? "No matching Delivery Trips found for current filters."
                            : 'Click "New Trip" to create your first delivery trip.'}
                        </span>
                      </div>
                    ) : (
                      <div className="kanban-board">
                        {Object.entries(kanbanColumns).map(([statusName, statusTrips]) => (
                          <div key={statusName} className="kanban-column">
                            <div className="column-header">
                              <span>{statusName}</span>
                              <span className="column-count">{statusTrips.length}</span>
                            </div>
                            <div className="column-cards">
                              {statusTrips.length === 0 ? (
                                <div style={{ padding: "24px 12px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                                  No {statusName.toLowerCase()} trips
                                </div>
                              ) : (
                                statusTrips.map((trip) => (
                                  <div
                                    key={trip.id}
                                    className="kanban-card"
                                    onClick={() => navigate(`/delivery-trips/${trip.id}`)}
                                  >
                                    <div className="kanban-card-header">
                                      <div className="kanban-card-content">
                                        <div className="lead-id-code" style={{ marginBottom: "6px" }}>
                                          {trip.series || `DT-${trip.id}`}
                                        </div>
                                        <div className="kanban-card-title">{trip.driver || trip.company || "No Driver"}</div>
                                        <div className="kanban-card-subtitle">{trip.vehicle || "No Vehicle"}</div>
                                        <div className="kanban-card-value">
                                          {formatDepartureTime(trip.departure_time)}
                                        </div>
                                      </div>
                                      <PermissionGuard doctype="Delivery Trip" action="delete">
                                        <button
                                          className="delete-btn-small"
                                          title="Delete Trip"
                                          onClick={(e) => deleteTrip(e, trip.id)}
                                        >
                                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                          </svg>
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
                  {viewMode === "report" && (
                    filteredTrips.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="1" y="3" width="15" height="13" />
                          <polygon points="16 8 20 8 23 11 23 16 16 16 8" />
                          <circle cx="5.5" cy="18.5" r="2.5" />
                          <circle cx="18.5" cy="18.5" r="2.5" />
                        </svg>
                        <span className="empty-title">No delivery trips found</span>
                        <span className="empty-subtitle">
                          {idFilter || driverFilter || vehicleFilter || (statusFilter && statusFilter !== "All Status")
                            ? "No matching Delivery Trips found for current filters."
                            : 'Click "New Trip" to create your first delivery trip.'}
                        </span>
                      </div>
                    ) : (
                      <div className="report-view-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Company</th>
                              <th>Driver</th>
                              <th>Vehicle</th>
                              <th>Departure Time</th>
                              <th>Stops</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredTrips.map((trip) => (
                              <tr
                                key={trip.id}
                                onClick={() => navigate(`/delivery-trips/${trip.id}`)}
                                style={{ cursor: "pointer" }}
                              >
                                <td>
                                  <span className="lead-id-code">{trip.series || `DT-${trip.id}`}</span>
                                </td>
                                <td style={{ fontWeight: 600 }}>{trip.company || "—"}</td>
                                <td>{trip.driver || "—"}</td>
                                <td>{trip.vehicle || "—"}</td>
                                <td>{formatDepartureTime(trip.departure_time)}</td>
                                <td style={{ color: "#10b981", fontWeight: 600 }}>
                                  {trip.stops ? trip.stops.length : 0}
                                </td>
                                <td>
                                  <span className={`status-badge ${getStatusClass(trip.status)}`}>
                                    {trip.status || "Draft"}
                                  </span>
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

            {/* Pagination Bar (only in table view) */}
            {viewMode === "table" && (
              <div className="pagination">
                  <PageSizeSelector value={pageSize} onChange={setPageSize} onPageReset={() => setPage(0)} />
                <span>
                  Showing {paginatedTrips.length > 0 ? page * pageSize + 1 : 0} -{" "}
                  {Math.min((page + 1) * pageSize, filteredTrips.length)} of {filteredTrips.length} entries (Page {page + 1} of {totalPages})
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className="page-btn"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Previous
                  </button>
                  <button
                    className="page-btn"
                    disabled={page + 1 >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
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
};

export default ListDeliveryTrip;
