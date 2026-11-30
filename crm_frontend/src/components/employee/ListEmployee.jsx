import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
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

    /* Checkbox Column to eliminate overflow ellipsis */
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

    /* Actions Column to ensure full visibility and eliminate truncation */
    .data-table th.col-actions,
    .data-table td.col-actions {
      width: 100px !important;
      min-width: 100px !important;
      padding: 8px 20px 8px 8px !important;
      text-align: center !important;
      vertical-align: middle !important;
      overflow: visible !important;
      text-overflow: clip !important;
      white-space: nowrap !important;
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
      border-radius: 12px !important;
      padding: 8px 14px !important;
      min-height: 52px !important;
      gap: 10px !important;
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
      height: 36px !important;
      font-size: 12px !important;
      border-radius: 8px !important;
      padding: 0 12px !important;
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
      width: 130px;
      flex-shrink: 0;
    }

    .filter-input.name {
      width: 200px;
      flex-shrink: 0;
    }

    .filter-input.dept {
      width: 180px;
      flex-shrink: 0;
    }

    /* Custom Floating Dropdown Styles */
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
    
    /* Light Theme Support for Dropdowns */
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
      padding: 8px 12px;
      font-size: 12px;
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

    .table-scroll-container,
    div.table-scroll-container {
      overflow-y: auto;
      overflow-x: auto;
      flex: 1;
      min-height: 0;
      position: relative;
      display: flex;
      flex-direction: column;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(148, 163, 184, 0.25) transparent !important;
    }
    .table-scroll-container::-webkit-scrollbar,
    div.table-scroll-container::-webkit-scrollbar { width: 4px !important; height: 4px !important; }
    .table-scroll-container::-webkit-scrollbar-track,
    div.table-scroll-container::-webkit-scrollbar-track { background: transparent !important; }
    .table-scroll-container::-webkit-scrollbar-thumb,
    div.table-scroll-container::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.25) !important; border-radius: 4px !important; }
    .table-scroll-container::-webkit-scrollbar-thumb:hover,
    div.table-scroll-container::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.4) !important; }

    /* Data Table */
    .data-table {
      width: 100%;
      min-width: 800px;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
      table-layout: fixed;
    }

    .data-table thead {
      background: #0f1422;
      border-bottom: 1px solid #1e2638;
      height: 40px;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    [data-theme="light"] .data-table thead {
      background: #f8fafc;
      border-bottom-color: #e2e8f0;
      height: 40px;
    }

    .data-table th {
      position: sticky;
      top: 0;
      background: #0f1422;
      z-index: 10;
      padding: 8px 12px;
      font-size: 11px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    [data-theme="light"] .data-table th {
      background: #f8fafc;
      color: #64748b;
      padding: 8px 12px;
      font-size: 11px;
      font-weight: 700;
    }

    .data-table tbody tr {
      border-bottom: 1px solid #1a2234;
      transition: all 0.15s ease;
      cursor: pointer;
      background: #131827;
      height: 46px;
    }

    [data-theme="light"] .data-table tbody tr {
      background: #ffffff;
      border-bottom-color: #f1f5f9;
      height: 46px;
    }

    .data-table tbody tr:hover { background: #171e30; }
    [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

    .data-table td {
      padding: 8px 12px;
      font-size: 12.5px;
      color: #e2e8f0;
      vertical-align: middle;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    [data-theme="light"] .data-table td {
      color: #334155;
      padding: 8px 12px;
      font-size: 12.5px;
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

    .status-active {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .status-inactive {
      background: rgba(100, 116, 139, 0.2);
      color: #94a3b8;
      border: 1px solid rgba(100, 116, 139, 0.3);
    }
    .status-suspended {
      background: rgba(245, 158, 11, 0.15);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }
    .status-left {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    [data-theme="light"] .status-active {
      background: #dcfce7;
      color: #15803d;
      border: 1px solid #bbf7d0;
    }
    [data-theme="light"] .status-inactive {
      background: #f1f5f9;
      color: #64748b;
      border: 1px solid #e2e8f0;
    }
    [data-theme="light"] .status-suspended {
      background: #fef3c7;
      color: #d97706;
      border: 1px solid #fde68a;
    }
    [data-theme="light"] .status-left {
      background: #fee2e2;
      color: #dc2626;
      border: 1px solid #fecaca;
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
      padding: 8px 14px;
      border-top: 1px solid #1e2638;
      background: #0f1422;
      font-size: 11.5px;
      color: #94a3b8;
    }

    [data-theme="light"] .pagination {
      background: #ffffff;
      border-top-color: #e2e8f0;
      color: #64748b;
      padding: 8px 14px;
      font-size: 11.5px;
    }

    .page-btn {
      padding: 0 10px;
      height: 26px;
      border: 1px solid #263044;
      background: #131827;
      border-radius: 6px;
      color: #94a3b8;
      cursor: pointer;
      font-size: 11.5px;
      font-weight: 600;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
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
      padding: 0 10px;
      height: 26px;
      font-size: 11.5px;
      border-radius: 6px;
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

    /* Card View Styles */
    .card-view-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      padding: 16px;
      width: 100%;
      box-sizing: border-box;
      overflow-y: auto;
      flex: 1;
    }
    .order-card {
      background: #151b2b;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      flex-direction: column;
      gap: 8px;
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
      margin-bottom: 4px;
    }
    .order-card-id {
      font-size: 13.5px;
      font-weight: 700;
      color: #38bdf8;
      font-family: 'JetBrains Mono', monospace;
    }
    html[data-theme="light"] .order-card-id,
    [data-theme="light"] .order-card-id {
      color: #0284c7 !important;
    }
    .order-card-customer {
      font-size: 13.5px;
      font-weight: 700;
      color: #ffffff;
      margin-top: 2px;
    }
    html[data-theme="light"] .order-card-customer,
    [data-theme="light"] .order-card-customer {
      color: #0f172a !important;
    }
    .order-card-detail {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #94a3b8;
    }
    html[data-theme="light"] .order-card-detail,
    [data-theme="light"] .order-card-detail {
      color: #64748b !important;
    }
    .order-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 6px;
      padding-top: 10px;
      border-top: 1px solid #1e2638;
    }
    html[data-theme="light"] .order-card-footer,
    [data-theme="light"] .order-card-footer {
      border-top-color: #f1f5f9 !important;
    }
    .order-card-total {
      font-size: 12px;
      font-weight: 700;
      color: #10b981;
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
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #1e2638;
      background: #0f1422;
      font-weight: 700;
      font-size: 13px;
      color: #f8fafc;
    }
    html[data-theme="light"] .column-header,
    [data-theme="light"] .column-header {
      background: #f8fafc !important;
      border-bottom-color: #e2e8f0 !important;
      color: #0f172a !important;
    }
    .column-count {
      background: #1e2638;
      color: #94a3b8;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 700;
    }
    html[data-theme="light"] .column-count,
    [data-theme="light"] .column-count {
      background: #e2e8f0 !important;
      color: #64748b !important;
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

    /* Report View Styles */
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

    /* ================================================================
       RESPONSIVE BREAKPOINTS (Desktop, Tablet, Mobile)
       ================================================================ */
    @media (max-width: 1024px) {
      .main-content {
        padding: 14px 16px;
        gap: 12px;
      }
      .filter-bar,
      html[data-theme="light"] .filter-bar,
      [data-theme="light"] .filter-bar {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        align-items: center !important;
        padding: 10px 12px !important;
        gap: 8px !important;
        height: auto !important;
        min-height: auto !important;
      }
      .filter-group-left,
      .filter-group-right {
        display: contents !important;
      }
      .filter-input.id,
      .filter-input.name,
      .filter-input.dept,
      .filter-dropdown-wrapper.status-dropdown {
        width: 100% !important;
        min-width: 0 !important;
        grid-column: span 1 !important;
        box-sizing: border-box !important;
      }
      .status-dropdown-menu {
        width: 100% !important;
      }
    }

    @media (max-width: 768px) {
      .desktop-only {
        display: none !important;
      }
      .app-container {
        height: auto !important;
        min-height: calc(100vh - 72px) !important;
        overflow-y: auto !important;
        width: 100% !important;
        max-width: 100vw !important;
      }
      .main-content {
        padding: 12px 10px 24px !important;
        gap: 10px !important;
        height: auto !important;
        min-height: calc(100vh - 72px) !important;
        overflow: visible !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      .page-action-bar {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        min-height: auto !important;
        width: 100% !important;
      }
      .header-titles {
        flex: 1 !important;
        min-width: 0 !important;
        gap: 1px !important;
      }
      .page-title {
        font-size: 18px !important;
        letter-spacing: -0.01em;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .page-subtitle {
        font-size: 11px !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .action-group {
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        flex-shrink: 0 !important;
      }
      .primary-btn-3d .button-inner {
        height: 28px !important;
        min-height: 28px !important;
        padding: 0 10px !important;
      }
      .primary-btn-3d .button-inner span {
        font-size: 11px !important;
        gap: 4px !important;
      }

      /* Unified Filter Bar 2-Column Grid */
      .filter-bar,
      html[data-theme="light"] .filter-bar,
      [data-theme="light"] .filter-bar {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        align-items: center !important;
        padding: 8px 10px !important;
        gap: 6px !important;
        border-radius: 10px !important;
        min-height: auto !important;
        box-sizing: border-box !important;
      }
      .filter-group-left,
      .filter-group-right {
        display: contents !important;
      }
      .filter-input.id,
      html[data-theme="light"] .filter-input.id,
      [data-theme="light"] .filter-input.id {
        grid-column: 1 !important;
        width: 100% !important;
        height: 32px !important;
        font-size: 11px !important;
        padding: 0 8px !important;
        box-sizing: border-box !important;
      }
      .filter-input.name,
      html[data-theme="light"] .filter-input.name,
      [data-theme="light"] .filter-input.name {
        grid-column: 2 !important;
        width: 100% !important;
        height: 32px !important;
        font-size: 11px !important;
        padding: 0 8px !important;
        box-sizing: border-box !important;
      }
      .filter-input.dept,
      html[data-theme="light"] .filter-input.dept,
      [data-theme="light"] .filter-input.dept {
        grid-column: 1 !important;
        width: 100% !important;
        height: 32px !important;
        font-size: 11px !important;
        padding: 0 8px !important;
        box-sizing: border-box !important;
      }
      .filter-dropdown-wrapper.status-dropdown,
      html[data-theme="light"] .filter-dropdown-wrapper.status-dropdown,
      [data-theme="light"] .filter-dropdown-wrapper.status-dropdown {
        grid-column: 2 !important;
        width: 100% !important;
        min-width: 0 !important;
        box-sizing: border-box !important;
      }
      .status-dropdown-trigger,
      html[data-theme="light"] .status-dropdown-trigger,
      [data-theme="light"] .status-dropdown-trigger {
        height: 32px !important;
        font-size: 11px !important;
        padding: 0 8px !important;
        box-sizing: border-box !important;
      }
      .status-dropdown-text,
      html[data-theme="light"] .status-dropdown-text,
      [data-theme="light"] .status-dropdown-text {
        font-size: 11px !important;
      }

      /* Unified Table Dimensions */
      .table-wrapper {
        min-height: 320px;
        flex: 1 1 auto;
        width: 100% !important;
        max-width: 100% !important;
        overflow: hidden;
      }
      .table-card {
        border-radius: 10px;
        width: 100% !important;
        max-width: 100% !important;
        overflow: hidden;
      }
      .table-scroll-container,
      div.table-scroll-container {
        max-height: 60vh;
        overflow-x: auto !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        width: 100% !important;
        scrollbar-width: thin !important;
        scrollbar-color: rgba(148, 163, 184, 0.2) transparent !important;
      }
      .table-scroll-container::-webkit-scrollbar,
      div.table-scroll-container::-webkit-scrollbar {
        width: 3px !important;
        height: 3px !important;
      }
      .table-scroll-container::-webkit-scrollbar-thumb,
      div.table-scroll-container::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.2) !important;
        border-radius: 4px !important;
      }
      .table-scroll-container::-webkit-scrollbar-track,
      div.table-scroll-container::-webkit-scrollbar-track {
        background: transparent !important;
      }

      .data-table {
        min-width: 720px !important;
        width: 100% !important;
      }
      .data-table th,
      html[data-theme="light"] .data-table th,
      [data-theme="light"] .data-table th {
        padding: 6px 8px !important;
        font-size: 9.5px !important;
      }
      .data-table tbody tr,
      html[data-theme="light"] .data-table tbody tr,
      [data-theme="light"] .data-table tbody tr {
        height: 44px !important;
      }
      .data-table td,
      html[data-theme="light"] .data-table td,
      [data-theme="light"] .data-table td {
        padding: 6px 8px !important;
        font-size: 11px !important;
      }
      .lead-id-code,
      html[data-theme="light"] .lead-id-code,
      [data-theme="light"] .lead-id-code {
        font-size: 9.5px !important;
        padding: 1px 5px !important;
      }
      .status-badge,
      html[data-theme="light"] .status-badge,
      [data-theme="light"] .status-badge {
        height: 22px !important;
        padding: 0 6px !important;
        font-size: 9px !important;
      }

      .card-view-grid {
        grid-template-columns: 1fr !important;
        padding: 10px !important;
        gap: 10px !important;
      }
      .kanban-board {
        padding: 10px !important;
        gap: 10px !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
      }
      .kanban-column {
        flex: 0 0 260px !important;
      }
      .report-view-container {
        padding: 10px !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
      }

      /* Unified Pagination */
      .pagination,
      html[data-theme="light"] .pagination,
      [data-theme="light"] .pagination {
        padding: 8px 10px !important;
        font-size: 11px !important;
        gap: 6px !important;
        flex-wrap: wrap !important;
      }
      .page-btn,
      html[data-theme="light"] .page-btn,
      [data-theme="light"] .page-btn {
        padding: 2px 8px !important;
        height: 26px !important;
        font-size: 10.5px !important;
      }
    }

    @media (max-width: 599px) {
      .main-content {
        padding: 10px 8px 20px !important;
        gap: 8px !important;
      }
      .page-title {
        font-size: 16px !important;
      }
      .page-subtitle {
        display: none !important;
      }
      .primary-btn-3d .button-inner {
        height: 28px !important;
        min-height: 28px !important;
        padding: 0 8px !important;
      }
      .primary-btn-3d .button-inner span {
        font-size: 10px !important;
        gap: 3px !important;
      }
      .filter-bar,
      html[data-theme="light"] .filter-bar,
      [data-theme="light"] .filter-bar {
        grid-template-columns: 1fr !important;
        padding: 8px !important;
        gap: 6px !important;
      }
      .filter-input.id,
      .filter-input.name,
      .filter-input.dept,
      .filter-dropdown-wrapper.status-dropdown {
        grid-column: 1 !important;
        width: 100% !important;
        height: 32px !important;
        font-size: 11px !important;
      }
      .pagination,
      html[data-theme="light"] .pagination,
      [data-theme="light"] .pagination {
        flex-direction: column !important;
        gap: 8px !important;
        align-items: center !important;
        padding: 8px !important;
        text-align: center !important;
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

export default function ListEmployee() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("table"); // "table", "card", "kanban", "report"
  const [selectedEmployees, setSelectedEmployees] = useState([]);

  // Filters: ID, Name, Department, Status
  const [idFilter, setIdFilter] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");

  // Pagination
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useGlobalPageSize();

  // Fetch Employees
  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_BASE_URL}/employees/`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 1000 }
      });
      const list = Array.isArray(response.data) ? response.data : response.data?.data || [];
      setEmployees(list);
      setSelectedEmployees([]);
    } catch (err) {
      console.error("Failed to fetch employees:", err);
      const msg = err.response?.data?.detail || err.message || "Failed to load employees.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleSelectRow = (id, e) => {
    e.stopPropagation();
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const pageIds = paginatedEmployees.map((d) => d.id);
      setSelectedEmployees(Array.from(new Set([...selectedEmployees, ...pageIds])));
    } else {
      const pageIds = new Set(paginatedEmployees.map((d) => d.id));
      setSelectedEmployees(selectedEmployees.filter((id) => !pageIds.has(id)));
    }
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete employee '${id}'? This action cannot be undone.`)) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/employees/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedEmployees((prev) => prev.filter((item) => item !== id));
      fetchEmployees();
    } catch (err) {
      console.error("Error deleting employee:", err);
      alert(`Failed to delete employee: ${err.response?.data?.detail || err.message}`);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedEmployees.length === 0) return;

    if (!window.confirm(`Delete ${selectedEmployees.length} selected employee record(s)? This action cannot be undone.`)) return;

    try {
      const token = localStorage.getItem("token");
      const results = await Promise.allSettled(
        selectedEmployees.map((id) =>
          axios.delete(`${API_BASE_URL}/employees/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );
      const rejected = results.filter((r) => r.status === "rejected");
      if (rejected.length > 0) {
        alert(`Failed to delete some employees: ${rejected.length} failed`);
      }
      setSelectedEmployees([]);
      fetchEmployees();
    } catch (err) {
      alert(`Failed to delete selected employees: ${err.message}`);
    }
  };

  const handleNavigate = (emp) => {
    navigate(`/employee-details/${emp.id}`);
  };

  const getStatusClass = (status) => {
    switch ((status || "").toLowerCase()) {
      case "active":
        return "status-active";
      case "inactive":
        return "status-inactive";
      case "suspended":
        return "status-suspended";
      case "left":
        return "status-left";
      default:
        return "status-active";
    }
  };

  // Status Filter Options
  const statusOptions = [
    { label: "All Status", value: "All Status" },
    { label: "Active", value: "Active" },
    { label: "Inactive", value: "Inactive" },
    { label: "Suspended", value: "Suspended" },
    { label: "Left", value: "Left" },
  ];

  // Filter handlers
  const handleIdChange = (e) => {
    setIdFilter(e.target.value);
    setPage(0);
  };

  const handleNameChange = (e) => {
    setNameFilter(e.target.value);
    setPage(0);
  };

  const handleDeptChange = (e) => {
    setDeptFilter(e.target.value);
    setPage(0);
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setPage(0);
  };

  // Filtered result set
  const filteredEmployees = useMemo(() => {
    return employees.filter((item) => {
      // 1. ID Filter
      if (idFilter.trim()) {
        const term = idFilter.trim().toLowerCase();
        const itemId = String(item.id || "").toLowerCase();
        const itemSeries = String(item.series || "").toLowerCase();
        if (!itemId.includes(term) && !itemSeries.includes(term)) {
          return false;
        }
      }

      // 2. Name Filter (matches first_name, middle_name, last_name)
      if (nameFilter.trim()) {
        const term = nameFilter.trim().toLowerCase();
        const fullName = `${item.first_name || ""} ${item.middle_name || ""} ${item.last_name || ""}`.toLowerCase();
        if (!fullName.includes(term)) {
          return false;
        }
      }

      // 3. Department Filter
      if (deptFilter.trim()) {
        const term = deptFilter.trim().toLowerCase();
        const dept = String(item.department || "").toLowerCase();
        const designation = String(item.designation || "").toLowerCase();
        if (!dept.includes(term) && !designation.includes(term)) {
          return false;
        }
      }

      // 4. Status Filter
      if (statusFilter && statusFilter !== "All Status") {
        if (String(item.status || "Active").trim().toLowerCase() !== statusFilter.trim().toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [employees, idFilter, nameFilter, deptFilter, statusFilter]);

  // Kanban columns grouped by status
  const kanbanColumns = useMemo(() => {
    const cols = {
      Active: [],
      Inactive: [],
      Suspended: [],
      Left: [],
    };
    filteredEmployees.forEach((emp) => {
      const rawStatus = emp.status || "Active";
      // Normalize capitalisation to match keys if possible
      const matchedKey = Object.keys(cols).find(
        (k) => k.toLowerCase() === rawStatus.toLowerCase()
      );
      if (matchedKey) {
        cols[matchedKey].push(emp);
      } else {
        if (!cols[rawStatus]) cols[rawStatus] = [];
        cols[rawStatus].push(emp);
      }
    });
    return cols;
  }, [filteredEmployees]);

  // Paginated subset
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const paginatedEmployees = useMemo(() => {
    const start = page * pageSize;
    return filteredEmployees.slice(start, start + pageSize);
  }, [filteredEmployees, page, pageSize]);

  return (
    <div className="app-container">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="main-content">
        {/* Header */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">{getDoctypeAlias("Employee") || "Employees"}</h1>
            <span className="page-subtitle">Manage employee profiles, designations, departments &amp; employment details</span>
          </div>

          <div className="action-group">
            <button className="icon-btn" onClick={fetchEmployees} title="Refresh">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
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

            {selectedEmployees.length > 0 && (
              <button
                title="Delete Selected"
                onClick={handleDeleteSelected}
                className="bulk-delete-btn"
              >
                Delete
              </button>
            )}

            <button className="primary-btn-3d" onClick={() => navigate("/employee-create")}>
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Employee
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Filter Bar: ID, Name, Department on Left; Status on Far Right */}
        <div className="filter-bar">
          <div className="filter-group-left">
            {/* 1. ID Filter */}
            <input
              type="text"
              placeholder="ID..."
              className="filter-input id"
              value={idFilter}
              onChange={handleIdChange}
            />

            {/* 2. Employee Name Filter */}
            <input
              type="text"
              placeholder="Employee Name..."
              className="filter-input name"
              value={nameFilter}
              onChange={handleNameChange}
            />

            {/* 3. Department / Designation Filter */}
            <input
              type="text"
              placeholder="Department..."
              className="filter-input dept"
              value={deptFilter}
              onChange={handleDeptChange}
            />
          </div>

          {/* 4. Status Filter */}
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
          <div style={{ background: "rgba(239, 68, 68, 0.15)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "8px", padding: "10px 14px", color: "#f87171", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "13px" }}>
            <span>{error}</span>
            <button onClick={fetchEmployees} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: "4px", padding: "3px 8px", cursor: "pointer", fontSize: "11px", fontWeight: 600 }}>Retry</button>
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
                  {/* 1. LIST VIEW (Table with exact KyleCRM BOM patterns) */}
                  {viewMode === "table" && (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox">
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              onChange={handleSelectAll}
                              checked={paginatedEmployees.length > 0 && paginatedEmployees.every((doc) => selectedEmployees.includes(doc.id))}
                            />
                          </th>
                          <th style={{ width: "16%", minWidth: "90px" }}>ID</th>
                          <th style={{ width: "14%", minWidth: "85px" }}>Status</th>
                          <th style={{ width: "26%", minWidth: "150px" }}>Employee Name</th>
                          <th style={{ width: "18%", minWidth: "110px" }}>Department</th>
                          <th style={{ width: "18%", minWidth: "110px" }}>Designation</th>
                          <th className="col-actions">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedEmployees.length === 0 ? (
                          <tr>
                            <td colSpan="7">
                              <div className="empty-state">
                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                                <span className="empty-title">No employees found</span>
                                <span className="empty-subtitle">
                                  {idFilter || nameFilter || deptFilter || (statusFilter && statusFilter !== "All Status")
                                    ? "No matching employee records found for the current filters."
                                    : 'Click "+ Add Employee" to create your first employee record.'}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          paginatedEmployees.map((emp) => (
                            <tr
                              key={emp.id}
                              onClick={() => handleNavigate(emp)}
                            >
                              <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={selectedEmployees.includes(emp.id)}
                                  onChange={(e) => handleSelectRow(emp.id, e)}
                                />
                              </td>

                              {/* 1. ID */}
                              <td>
                                <span className="lead-id-code" title={emp.id}>
                                  {emp.id}
                                </span>
                              </td>

                              {/* 2. Status */}
                              <td>
                                <span className={`status-badge ${getStatusClass(emp.status)}`}>
                                  {emp.status || "Active"}
                                </span>
                              </td>

                              {/* 3. Employee Name */}
                              <td>
                                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                  <span style={{ fontWeight: 600, color: "var(--emp-text, inherit)" }}>
                                    {emp.first_name} {emp.middle_name ? `${emp.middle_name} ` : ""}{emp.last_name || ""}
                                  </span>
                                  {(emp.company_email || emp.personal_email) && (
                                    <span style={{ color: "#94a3b8", fontSize: "11.5px" }}>
                                      {emp.company_email || emp.personal_email}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* 4. Department */}
                              <td>
                                <span style={{ color: "#94a3b8" }}>
                                  {emp.department || "—"}
                                </span>
                              </td>

                              {/* 5. Designation */}
                              <td>
                                <span style={{ color: "#94a3b8" }}>
                                  {emp.designation || "—"}
                                </span>
                              </td>

                              {/* Actions */}
                              <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                                <button
                                  className="trash-btn"
                                  title="Delete Employee"
                                  onClick={(e) => handleDelete(emp.id, e)}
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
                    filteredEmployees.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        <span className="empty-title">No employees found</span>
                        <span className="empty-subtitle">
                          {idFilter || nameFilter || deptFilter || (statusFilter && statusFilter !== "All Status")
                            ? "No matching employee records found for the current filters."
                            : 'Click "+ Add Employee" to create your first employee record.'}
                        </span>
                      </div>
                    ) : (
                      <div className="card-view-grid">
                        {filteredEmployees.map((emp) => (
                          <div
                            key={emp.id}
                            className="order-card"
                            onClick={() => handleNavigate(emp)}
                          >
                            <div className="order-card-header">
                              <div>
                                <div className="order-card-id">{emp.id}</div>
                                <div className="order-card-customer">
                                  {emp.first_name} {emp.middle_name ? `${emp.middle_name} ` : ""}{emp.last_name || ""}
                                </div>
                              </div>
                              <span className={`status-badge ${getStatusClass(emp.status)}`}>
                                {emp.status || "Active"}
                              </span>
                            </div>

                            {emp.department && (
                              <div className="order-card-detail">
                                <span>Department:</span>
                                <span style={{ fontWeight: 600 }}>{emp.department}</span>
                              </div>
                            )}

                            {emp.designation && (
                              <div className="order-card-detail">
                                <span>Designation:</span>
                                <span>{emp.designation}</span>
                              </div>
                            )}

                            <div className="order-card-detail">
                              <span>Type:</span>
                              <span>{emp.employment_type || "Full-time"}</span>
                            </div>

                            {(emp.company_email || emp.personal_email) && (
                              <div className="order-card-detail">
                                <span>Email:</span>
                                <span>{emp.company_email || emp.personal_email}</span>
                              </div>
                            )}

                            {emp.mobile && (
                              <div className="order-card-detail">
                                <span>Mobile:</span>
                                <span>{emp.mobile}</span>
                              </div>
                            )}

                            <div className="order-card-footer">
                              <span className="order-card-total">
                                {emp.branch || emp.company || "Employee"}
                              </span>
                              <button
                                className="trash-btn"
                                title="Delete Employee"
                                onClick={(e) => handleDelete(emp.id, e)}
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
                    filteredEmployees.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        <span className="empty-title">No employees found</span>
                        <span className="empty-subtitle">
                          {idFilter || nameFilter || deptFilter || (statusFilter && statusFilter !== "All Status")
                            ? "No matching employee records found for the current filters."
                            : 'Click "+ Add Employee" to create your first employee record.'}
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
                                <div style={{ padding: "24px 12px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                                  No {status.toLowerCase()} employees
                                </div>
                              ) : (
                                statusLists.map((emp) => (
                                  <div
                                    key={emp.id}
                                    className="kanban-card"
                                    onClick={() => handleNavigate(emp)}
                                  >
                                    <div className="kanban-card-header">
                                      <div className="kanban-card-content">
                                        <div className="order-card-id" style={{ marginBottom: "4px" }}>{emp.id}</div>
                                        <div className="kanban-card-title">
                                          {emp.first_name} {emp.last_name || ""}
                                        </div>
                                        <div className="kanban-card-company">
                                          {emp.department ? `${emp.department} • ` : ""}{emp.designation || ""}
                                        </div>
                                        <div className="kanban-card-value">
                                          {emp.company_email || emp.mobile || emp.employment_type || "Employee"}
                                        </div>
                                      </div>
                                      <button
                                        className="delete-btn-small"
                                        title="Delete Employee"
                                        onClick={(e) => handleDelete(emp.id, e)}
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
                    filteredEmployees.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: "320px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                        <span className="empty-title">No employees found</span>
                        <span className="empty-subtitle">
                          {idFilter || nameFilter || deptFilter || (statusFilter && statusFilter !== "All Status")
                            ? "No matching employee records found for the current filters."
                            : 'Click "+ Add Employee" to create your first employee record.'}
                        </span>
                      </div>
                    ) : (
                      <div className="report-view-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Employee Name</th>
                              <th>Status</th>
                              <th>Department</th>
                              <th>Designation</th>
                              <th>Employment Type</th>
                              <th>Company Email</th>
                              <th>Mobile</th>
                              <th>Date of Joining</th>
                              <th>Branch / Company</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredEmployees.map((emp) => (
                              <tr
                                key={emp.id}
                                onClick={() => handleNavigate(emp)}
                                style={{ cursor: "pointer" }}
                              >
                                <td><span className="lead-id-code">{emp.id}</span></td>
                                <td style={{ fontWeight: 600 }}>
                                  {emp.first_name} {emp.middle_name ? `${emp.middle_name} ` : ""}{emp.last_name || ""}
                                </td>
                                <td>
                                  <span className={`status-badge ${getStatusClass(emp.status)}`}>
                                    {emp.status || "Active"}
                                  </span>
                                </td>
                                <td>{emp.department || "—"}</td>
                                <td>{emp.designation || "—"}</td>
                                <td>{emp.employment_type || "—"}</td>
                                <td>{emp.company_email || emp.personal_email || "—"}</td>
                                <td>{emp.mobile || emp.personal_mobile_number || "—"}</td>
                                <td style={{ color: "#94a3b8", fontSize: "11px" }}>
                                  {emp.date_of_joining ? new Date(emp.date_of_joining).toLocaleDateString() : "—"}
                                </td>
                                <td>{emp.branch || emp.company || "—"}</td>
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
                  Showing {paginatedEmployees.length > 0 ? page * pageSize + 1 : 0} -{" "}
                  {Math.min((page + 1) * pageSize, filteredEmployees.length)} of {filteredEmployees.length} entries (Page {page + 1} of {totalPages})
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
}
