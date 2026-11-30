import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getPickLists, deletePickList, cancelPickList } from "../../services/pickListService";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

const css = `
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
      padding: 0 13px !important;
      height: 30px !important;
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
      font-size: 12px !important;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 5px !important;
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
      padding: 0 12px;
      height: 28px;
      font-weight: 500;
      font-size: 13px;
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

    /* Checkbox Column to eliminate overflow ellipsis (3 dots) */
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

    /* Violet focus for text inputs */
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
      width: 120px;
      flex-shrink: 0;
    }

    .filter-input.company {
      width: 170px;
      flex-shrink: 0;
    }

    /* Custom Floating Dropdown Styles (Dark Base Default) */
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
    
    /* Light Theme Support for Dropdowns (Violet Border Only on Open) */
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
      min-width: 900px;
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

    .order-card-total {
      font-size: 13px;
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

export default function PickListList() {
    const navigate = useNavigate();
    const [allPickLists, setAllPickLists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState("table");
    const [selectedPickLists, setSelectedPickLists] = useState([]);

    // Filters
    const [idFilter, setIdFilter] = useState("");
    const [companyFilter, setCompanyFilter] = useState("");
    const [purposeFilter, setPurposeFilter] = useState("All Purposes");
    const [statusFilter, setStatusFilter] = useState("All Status");

    // Pagination
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useGlobalPageSize();

    // Fetch pick lists
    const fetchPickLists = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getPickLists({ limit: 1000 });
            setAllPickLists(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to fetch pick lists", err);
            setError(err.message || "Failed to load Pick Lists.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPickLists();
    }, [fetchPickLists]);

    // Selection handlers
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedPickLists(paginatedPickLists.map((p) => p.id));
        } else {
            setSelectedPickLists([]);
        }
    };

    const handleSelectRow = (id, e) => {
        e.stopPropagation();
        setSelectedPickLists((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleDeleteSelected = async () => {
        if (selectedPickLists.length === 0) return;

        const selectedObjs = allPickLists.filter((p) => selectedPickLists.includes(p.id));
        const hasSubmitted = selectedObjs.some((p) => p.status === "Submitted");
        if (hasSubmitted) {
            alert("Submitted Pick Lists cannot be deleted. Please deselect submitted Pick Lists.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedPickLists.length} selected Pick List(s)?`)) {
            return;
        }

        try {
            await Promise.all(selectedPickLists.map((id) => deletePickList(id)));
            setSelectedPickLists([]);
            fetchPickLists();
        } catch (err) {
            alert(`Failed to delete selected Pick Lists: ${err.message}`);
        }
    };

    // Delete handler
    const handleDelete = async (e, id, status) => {
        e.stopPropagation();
        if (status === "Submitted") {
            if (window.confirm(`Pick List '${id}' is Submitted. Do you want to cancel and delete it?`)) {
                try {
                    await cancelPickList(id);
                    await deletePickList(id);
                    setSelectedPickLists((prev) => prev.filter((item) => item !== id));
                    fetchPickLists();
                } catch (err) {
                    alert(`Failed to cancel and delete: ${err.message}`);
                }
            }
            return;
        }
        if (window.confirm(`Are you sure you want to delete Pick List '${id}'?`)) {
            try {
                await deletePickList(id);
                setSelectedPickLists((prev) => prev.filter((item) => item !== id));
                fetchPickLists();
            } catch (err) {
                alert(`Failed to delete: ${err.message}`);
            }
        }
    };

    const handleNavigate = (doc) => {
        if (doc.status === "Draft") {
            navigate(`/pick-lists/edit/${encodeURIComponent(doc.id)}`);
        } else {
            navigate(`/pick-lists/${encodeURIComponent(doc.id)}`);
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "Submitted": return "status-submitted";
            case "Cancelled": return "status-cancelled";
            default: return "status-draft";
        }
    };

    // Purpose Options
    const purposeOptions = [
        { label: "All Purposes", value: "All Purposes" },
        { label: "Material Transfer for Manufacture", value: "Material Transfer for Manufacture" },
        { label: "Material Transfer", value: "Material Transfer" },
        { label: "Delivery", value: "Delivery" },
    ];

    // Status Options
    const statusOptions = [
        { label: "All Status", value: "All Status" },
        { label: "Draft", value: "Draft" },
        { label: "Submitted", value: "Submitted" },
        { label: "Cancelled", value: "Cancelled" },
    ];

    // Filter handlers that reset pagination to first page
    const handleIdChange = (e) => {
        setIdFilter(e.target.value);
        setPage(0);
    };

    const handleCompanyChange = (e) => {
        setCompanyFilter(e.target.value);
        setPage(0);
    };

    const handlePurposeChange = (val) => {
        setPurposeFilter(val);
        setPage(0);
    };

    const handleStatusChange = (val) => {
        setStatusFilter(val);
        setPage(0);
    };

    // Set of document IDs that have been superseded by an amended document
    const supersededIds = useMemo(() => {
        const set = new Set();
        allPickLists.forEach(item => {
            if (item.amended_from) {
                set.add(String(item.amended_from).trim());
            }
        });
        return set;
    }, [allPickLists]);

    // Map each document to all ancestor IDs in its amendment chain
    const ancestorMap = useMemo(() => {
        const parentMap = new Map();
        allPickLists.forEach(p => {
            if (p.id && p.amended_from) {
                parentMap.set(String(p.id).trim(), String(p.amended_from).trim());
            }
        });

        const map = new Map();
        allPickLists.forEach(p => {
            const ancestors = new Set();
            let curr = p.amended_from ? String(p.amended_from).trim() : null;
            while (curr && !ancestors.has(curr)) {
                ancestors.add(curr);
                curr = parentMap.get(curr);
            }
            map.set(String(p.id).trim(), ancestors);
        });
        return map;
    }, [allPickLists]);

    // Filtered result set: excludes superseded amended copies + applies search/filters
    const filteredPickLists = useMemo(() => {
        return allPickLists.filter((item) => {
            // Exclude old cancelled records that have been amended into a newer document
            if (supersededIds.has(String(item.id || "").trim())) {
                return false;
            }

            // 1. ID Filter (case-insensitive search, also matches previous amended IDs in this chain)
            if (idFilter.trim()) {
                const term = idFilter.trim().toLowerCase();
                const itemId = String(item.id || "").toLowerCase();
                const itemSeries = String(item.naming_series || "").toLowerCase();
                const ancestors = ancestorMap.get(String(item.id || "").trim());
                const matchesAncestor = ancestors && Array.from(ancestors).some(a => String(a).toLowerCase().includes(term));
                if (!itemId.includes(term) && !itemSeries.includes(term) && !matchesAncestor) {
                    return false;
                }
            }

            // 2. Company Filter (case-insensitive partial name match)
            if (companyFilter.trim()) {
                const term = companyFilter.trim().toLowerCase();
                const itemCompany = String(item.company || "").toLowerCase();
                if (!itemCompany.includes(term)) {
                    return false;
                }
            }

            // 3. Purpose Filter
            if (purposeFilter && purposeFilter !== "All Purposes" && purposeFilter !== "All") {
                if (String(item.purpose || "").trim().toLowerCase() !== purposeFilter.trim().toLowerCase()) {
                    return false;
                }
            }

            // 4. Status Filter
            if (statusFilter && statusFilter !== "All Status" && statusFilter !== "All Statuses" && statusFilter !== "All") {
                if (String(item.status || "").trim().toLowerCase() !== statusFilter.trim().toLowerCase()) {
                    return false;
                }
            }

            return true;
        });
    }, [allPickLists, supersededIds, ancestorMap, idFilter, companyFilter, purposeFilter, statusFilter]);

    // Kanban columns grouped by lifecycle status
    const kanbanColumns = useMemo(() => ({
        Draft: filteredPickLists.filter(r => (r.status || 'Draft') === 'Draft'),
        Submitted: filteredPickLists.filter(r => r.status === 'Submitted'),
        Cancelled: filteredPickLists.filter(r => r.status === 'Cancelled'),
    }), [filteredPickLists]);

    // Paginated subset
    const totalPages = Math.max(1, Math.ceil(filteredPickLists.length / pageSize));
    const paginatedPickLists = useMemo(() => {
        const start = page * pageSize;
        return filteredPickLists.slice(start, start + pageSize);
    }, [filteredPickLists, page, pageSize]);

    return (
        <div className="app-container">
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="main-content">
                {/* Header */}
                <div className="page-action-bar">
                    <div className="header-titles">
                        <h1 className="page-title">Pick Lists</h1>
                        <span className="page-subtitle">Warehouse picking orders & item locations</span>
                    </div>

                    <div className="action-group">
                        <button className="icon-btn" onClick={fetchPickLists} title="Refresh">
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

                        {selectedPickLists.length > 0 && (
                            <button
                                title="Delete Selected"
                                onClick={handleDeleteSelected}
                                className="bulk-delete-btn"
                            >
                                Delete
                            </button>
                        )}

                        <button className="primary-btn-3d" onClick={() => navigate('/pick-lists/new')}>
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="12" y1="5" x2="12" y2="19" />
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                        </svg>
                                        New Pick List
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Filter Bar: ID, Company, Purpose on Left; Status on Far Right */}
                <div className="filter-bar">
                    <div className="filter-group-left">
                        {/* 1. ID Filter — searchable text input */}
                        <input
                            type="text"
                            placeholder="ID..."
                            className="filter-input id"
                            value={idFilter}
                            onChange={handleIdChange}
                        />

                        {/* 2. Company Filter — searchable text input */}
                        <input
                            type="text"
                            placeholder="Company..."
                            className="filter-input company"
                            value={companyFilter}
                            onChange={handleCompanyChange}
                        />

                        {/* 3. Purpose Filter — dropdown filter */}
                        <FilterDropdown
                            value={purposeFilter}
                            options={purposeOptions}
                            onChange={handlePurposeChange}
                            minWidth="230px"
                            align="left"
                            className="purpose-dropdown"
                        />
                    </div>

                    {/* 4. Status Filter — dropdown aligned to far right */}
                    <div className="filter-group-right">
                        <FilterDropdown
                            value={statusFilter}
                            options={statusOptions}
                            onChange={handleStatusChange}
                            minWidth="130px"
                            align="right"
                            className="status-dropdown"
                        />
                    </div>
                </div>

                {/* Error Banner */}
                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', color: '#f87171', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                        <span>{error}</span>
                        <button onClick={fetchPickLists} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', padding: '3px 8px', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}>Retry</button>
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
                                                    <th className="col-checkbox"><input type="checkbox" className="row-checkbox" onChange={handleSelectAll} checked={paginatedPickLists.length > 0 && paginatedPickLists.every((doc) => selectedPickLists.includes(doc.id))} /></th>
                                                    <th style={{ width: '15%' }}>ID</th>
                                                    <th style={{ width: '13%' }}>Status</th>
                                                    <th style={{ width: '21%' }}>Company</th>
                                                    <th style={{ width: '22%' }}>Purpose</th>
                                                    <th style={{ width: '18%' }}>Customer</th>
                                                    <th style={{ width: '11%', minWidth: '90px', textAlign: 'center' }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {paginatedPickLists.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="7">
                                                            <div className="empty-state">
                                                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                                                </svg>
                                                                <span className="empty-title">No pick lists found</span>
                                                                <span className="empty-subtitle">
                                                                    {idFilter || companyFilter || (purposeFilter && purposeFilter !== "All Purposes") || (statusFilter && statusFilter !== "All Status")
                                                                        ? "No matching Pick Lists found for the current filters."
                                                                        : 'Click "New Pick List" to create your first pick order.'}
                                                                </span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    paginatedPickLists.map((doc) => (
                                                        <tr
                                                            key={doc.id}
                                                            onClick={() => handleNavigate(doc)}
                                                        >
                                                            <td className="col-checkbox" onClick={(e) => e.stopPropagation()}><input type="checkbox" className="row-checkbox" checked={selectedPickLists.includes(doc.id)} onChange={(e) => handleSelectRow(doc.id, e)} /></td>

                                                            {/* 1. ID */}
                                                            <td>
                                                                <span className="lead-id-code" title={doc.amended_from ? `Amended from ${doc.amended_from}` : doc.id}>{doc.id}</span>
                                                            </td>

                                                            {/* 2. Status */}
                                                            <td>
                                                                <span className={`status-badge ${getStatusClass(doc.status)}`}>
                                                                    {doc.status || "Draft"}
                                                                </span>
                                                            </td>

                                                            {/* 3. Company */}
                                                            <td style={{ fontWeight: 600 }}>{doc.company || "—"}</td>

                                                            {/* 4. Purpose */}
                                                            <td>{doc.purpose || "—"}</td>

                                                            {/* 5. Customer */}
                                                            <td>{doc.customer || doc.customer_name || "—"}</td>

                                                            {/* Actions */}
                                                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                                                                <button
                                                                    className="trash-btn"
                                                                    title="Delete Pick List"
                                                                    onClick={(e) => handleDelete(e, doc.id, doc.status)}
                                                                >
                                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                        <polyline points="3 6 5 6 21 6" />
                                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                                    </svg>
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
                                        filteredPickLists.length === 0 ? (
                                            <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                                </svg>
                                                <span className="empty-title">No pick lists found</span>
                                                <span className="empty-subtitle">
                                                    {idFilter || companyFilter || (purposeFilter && purposeFilter !== "All Purposes") || (statusFilter && statusFilter !== "All Status")
                                                        ? "No matching Pick Lists found for the current filters."
                                                        : 'Click "New Pick List" to create your first pick order.'}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="card-view-grid">
                                                {filteredPickLists.map((doc) => (
                                                    <div
                                                        key={doc.id}
                                                        className="order-card"
                                                        onClick={() => handleNavigate(doc)}
                                                    >
                                                        <div className="order-card-header">
                                                            <div>
                                                                <div className="order-card-id">{doc.id}</div>
                                                                <div className="order-card-customer">{doc.company || "No Company"}</div>
                                                            </div>
                                                            <span className={`status-badge ${getStatusClass(doc.status)}`}>
                                                                {doc.status || "Draft"}
                                                            </span>
                                                        </div>
                                                        <div className="order-card-detail">
                                                            <span>Purpose:</span>
                                                            <span style={{ fontWeight: 600 }}>{doc.purpose || "—"}</span>
                                                        </div>
                                                        <div className="order-card-detail">
                                                            <span>Customer:</span>
                                                            <span>{doc.customer || doc.customer_name || "—"}</span>
                                                        </div>
                                                        <div className="order-card-detail">
                                                            <span>Warehouse:</span>
                                                            <span>{doc.warehouse || (doc.items && doc.items.length > 0 ? (doc.items[0].warehouse || doc.items[0].source_warehouse || "—") : "—")}</span>
                                                        </div>
                                                        <div className="order-card-detail">
                                                            <span>Items:</span>
                                                            <span>{doc.items ? doc.items.length : 0}</span>
                                                        </div>
                                                        <div className="order-card-footer">
                                                            <span className="order-card-total">{doc.items ? doc.items.length : 0} item(s)</span>
                                                            <button
                                                                className="trash-btn"
                                                                title="Delete Pick List"
                                                                onClick={(e) => handleDelete(e, doc.id, doc.status)}
                                                            >
                                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <polyline points="3 6 5 6 21 6" />
                                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )
                                    )}

                                    {/* 3. KANBAN VIEW */}
                                    {viewMode === "kanban" && (
                                        filteredPickLists.length === 0 ? (
                                            <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                                </svg>
                                                <span className="empty-title">No pick lists found</span>
                                                <span className="empty-subtitle">
                                                    {idFilter || companyFilter || (purposeFilter && purposeFilter !== "All Purposes") || (statusFilter && statusFilter !== "All Status")
                                                        ? "No matching Pick Lists found for the current filters."
                                                        : 'Click "New Pick List" to create your first pick order.'}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="kanban-board">
                                                {Object.entries(kanbanColumns).map(([status, statusLists]) => (
                                                    <div key={status} className="kanban-column">
                                                        <div className="column-header">
                                                            <span>{status}</span>
                                                            <span className="column-count">{statusLists.length}</span>
                                                        </div>
                                                        <div className="column-cards">
                                                            {statusLists.length === 0 ? (
                                                                <div style={{ padding: '24px 12px', textAlign: 'center', color: '#64748b', fontSize: '12px' }}>
                                                                    No {status.toLowerCase()} pick lists
                                                                </div>
                                                            ) : (
                                                                statusLists.map((doc) => (
                                                                    <div
                                                                        key={doc.id}
                                                                        className="kanban-card"
                                                                        onClick={() => handleNavigate(doc)}
                                                                    >
                                                                        <div className="kanban-card-header">
                                                                            <div className="kanban-card-content">
                                                                                <div className="order-card-id" style={{ marginBottom: '4px' }}>{doc.id}</div>
                                                                                <div className="kanban-card-title">{doc.company || "No Company"}</div>
                                                                                <div className="kanban-card-company">{doc.purpose || "—"}</div>
                                                                                <div className="kanban-card-value">
                                                                                    {doc.customer ? `Customer: ${doc.customer}` : (doc.warehouse ? `Warehouse: ${doc.warehouse}` : `${doc.items ? doc.items.length : 0} item(s)`)}
                                                                                </div>
                                                                            </div>
                                                                                <button
                                                                                    className="delete-btn-small"
                                                                                    title="Delete Pick List"
                                                                                    onClick={(e) => handleDelete(e, doc.id, doc.status)}
                                                                                >
                                                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                                                    </svg>
                                                                                </button>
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
                                        filteredPickLists.length === 0 ? (
                                            <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                                </svg>
                                                <span className="empty-title">No pick lists found</span>
                                                <span className="empty-subtitle">
                                                    {idFilter || companyFilter || (purposeFilter && purposeFilter !== "All Purposes") || (statusFilter && statusFilter !== "All Status")
                                                        ? "No matching Pick Lists found for the current filters."
                                                        : 'Click "New Pick List" to create your first pick order.'}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="report-view-container">
                                                <table className="report-table">
                                                    <thead>
                                                        <tr>
                                                            <th>ID</th>
                                                            <th>Company</th>
                                                            <th>Purpose</th>
                                                            <th>Status</th>
                                                            <th>Customer</th>
                                                            <th>Warehouse</th>
                                                            <th>Items</th>
                                                            <th>Created Date</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {filteredPickLists.map((doc) => (
                                                            <tr
                                                                key={doc.id}
                                                                onClick={() => handleNavigate(doc)}
                                                                style={{ cursor: "pointer" }}
                                                            >
                                                                <td><span className="lead-id-code">{doc.id}</span></td>
                                                                <td style={{ fontWeight: 600 }}>{doc.company || "—"}</td>
                                                                <td>{doc.purpose || "—"}</td>
                                                                <td>
                                                                    <span className={`status-badge ${getStatusClass(doc.status)}`}>
                                                                        {doc.status || "Draft"}
                                                                    </span>
                                                                </td>
                                                                <td>{doc.customer || doc.customer_name || "—"}</td>
                                                                <td>{doc.warehouse || (doc.items && doc.items.length > 0 ? (doc.items[0].warehouse || doc.items[0].source_warehouse || "—") : "—")}</td>
                                                                <td style={{ color: '#10b981', fontWeight: 600 }}>{doc.items ? doc.items.length : 0}</td>
                                                                <td style={{ color: '#94a3b8', fontSize: '11px' }}>
                                                                    {doc.created_at ? new Date(doc.created_at).toLocaleDateString() : (doc.creation ? new Date(doc.creation).toLocaleDateString() : '—')}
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
                                    Showing {paginatedPickLists.length > 0 ? page * pageSize + 1 : 0} -{" "}
                                    {Math.min((page + 1) * pageSize, filteredPickLists.length)} of {filteredPickLists.length} entries (Page {page + 1} of {totalPages})
                                </span>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        className="page-btn"
                                        disabled={page === 0}
                                        onClick={() => setPage(p => Math.max(0, p - 1))}
                                    >
                                        Previous
                                    </button>
                                    <button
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
        </div>
    );
}
