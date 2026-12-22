import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { RefreshCw, MoreVertical, Settings } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { API_BASE_URL } from "../../config";
import { getMaterialRequests, deleteMaterialRequest } from "../../services/materialRequestService";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";

const css = `
    /* --- KyleCRM Dark Theme (Linear / Shopify Admin Inspired Density) --- */
    .app-container {
      display: flex;
      height: calc(100vh - 72px);
      background: #0b0e17;
      color: #f8fafc;
      overflow: hidden;
      font-family: 'Inter', sans-serif;
    }

    /* Main Layout */
    .pagination {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 16px;
      border-top: 1px solid #1e2638;
      background: #0f1422;
      font-size: 12px;
      color: #94a3b8;
      flex-shrink: 0;
    }

    html[data-theme="light"] .pagination,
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

    html[data-theme="light"] .page-btn,
    [data-theme="light"] .page-btn {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #334155;
    }

    html[data-theme="light"] .page-btn:hover:not(:disabled),
    [data-theme="light"] .page-btn:hover:not(:disabled) {
      background: #f8fafc;
      color: #0f172a;
      border-color: #d946ef;
    }

    .page-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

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
    [data-theme="light"] .icon-btn { background: #ffffff; border-color: #cbd5e1; color: #475569; }
    [data-theme="light"] .icon-btn:hover { background: #f1f5f9; color: #0f172a; border-color: #94a3b8; }

    .mr-more-dropdown {
      position: absolute;
      right: 0;
      top: calc(100% + 6px);
      min-width: 165px;
      background: #151b2b;
      border: 1px solid #263044;
      border-radius: 10px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
      padding: 6px;
      z-index: 50;
    }
    [data-theme="light"] .mr-more-dropdown {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12);
    }
    .mr-more-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border: none;
      background: transparent;
      color: #e2e8f0;
      font-size: 12.5px;
      font-weight: 500;
      border-radius: 6px;
      cursor: pointer;
      text-align: left;
    }
    .mr-more-item:hover { background: rgba(59, 130, 246, 0.15); color: #ffffff; }
    [data-theme="light"] .mr-more-item { color: #334155; }
    [data-theme="light"] .mr-more-item:hover { background: #f1f5f9; color: #0f172a; }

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

    .btn-primary-pill svg {
      width: 15px;
      height: 15px;
      stroke-width: 2.5px;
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
    }

    .filter-input, 
    .status-select, 
    .sort-select {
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
    [data-theme="light"] .status-select,
    [data-theme="light"] .sort-select {
      background: #ffffff;
      color: #0f172a;
      border-color: #cbd5e1;
    }

    .filter-input::placeholder { color: #64748b; }

    .filter-input:focus, 
    .status-select:focus, 
    .sort-select:focus { 
      border-color: #d946ef; 
      box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2); 
    }

    .filter-input.id { width: 100px; flex-shrink: 1; min-width: 80px; }
    .filter-input.name { width: 150px; flex-shrink: 1; min-width: 100px; }
    .filter-input.org { width: 150px; flex-shrink: 1; min-width: 100px; }
    .filter-input.date { width: 130px; flex-shrink: 1; min-width: 110px; }

    .filter-input.date::-webkit-calendar-picker-indicator {
      filter: invert(1);
      cursor: pointer;
    }

    [data-theme="light"] .filter-input.date::-webkit-calendar-picker-indicator {
      filter: none;
    }

    .status-select {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 10px center;
      background-size: 14px;
      appearance: none;
      padding-right: 28px;
    }

    .status-select { min-width: 130px; color-scheme: dark; }
    [data-theme="light"] .status-select,
    [data-theme="light"] .sort-select { color-scheme: light; }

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

    /* Table Design */
    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
      table-layout: auto;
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
    }

    [data-theme="light"] .data-table th {
      background: #f8fafc;
      color: #64748b;
    }

    .data-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .data-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }

    .data-table tbody tr {
      border-bottom: 1px solid #1a2234;
      transition: all 0.15s ease;
      cursor: pointer;
      background: #131827;
      height: 56px;
    }

    [data-theme="light"] .data-table tbody tr {
      background: #ffffff;
      border-bottom-color: #f1f5f9;
    }

    .data-table tbody tr:last-child { border-bottom: none; }
    .data-table tbody tr:hover { background: #171e30; }
    
    [data-theme="light"] .data-table tbody tr:hover { background: #f8fafc; }

    .data-table td {
      padding: 10px 14px;
      font-size: 13px;
      color: #e2e8f0;
      vertical-align: middle;
    }

    [data-theme="light"] .data-table td {
      color: #334155;
    }

    .data-table td:first-child { padding-left: 16px; }
    .data-table td:last-child { text-align: center; padding-right: 16px; }

    /* Checkbox */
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

    .row-checkbox:hover { border-color: #d946ef; background-color: #1e2638; }
    .row-checkbox:checked { background-color: #d946ef; border-color: #d946ef; }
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
    .row-checkbox:focus { outline: none; box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25); }

    html[data-theme="light"] .row-checkbox,
    [data-theme="light"] .row-checkbox {
      background-color: #ffffff;
      border-color: #cbd5e1;
    }

    html[data-theme="light"] .row-checkbox:hover,
    [data-theme="light"] .row-checkbox:hover {
      background-color: #f8fafc;
      border-color: #d946ef;
    }

    html[data-theme="light"] .row-checkbox:checked,
    [data-theme="light"] .row-checkbox:checked {
      background-color: #d946ef;
      border-color: #d946ef;
    }

    /* ID Badge */
    .lead-id-code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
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

    /* Customer Details */
    .customer-name {
      font-weight: 600;
      color: #ffffff;
      font-size: 13.5px;
    }

    [data-theme="light"] .customer-name {
      color: #0f172a;
    }

    /* Status Badges */
    .status-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 26px;
      min-width: 136px;
      padding: 0 14px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .status-completed { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
    .status-submitted { background: rgba(14, 165, 233, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.35); }
    .status-cancelled { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }
    .status-draft { background: rgba(100, 116, 139, 0.2); color: #94a3b8; border: 1px solid rgba(100, 116, 139, 0.3); }
    html[data-theme="light"] .status-submitted, [data-theme="light"] .status-submitted { background: #e0f7ff; color: #0284c7; border-color: #7dd3fc; }
    html[data-theme="light"] .status-cancelled, [data-theme="light"] .status-cancelled { background: #fef2f2; color: #dc2626; border-color: #fca5a5; }
    html[data-theme="light"] .status-draft, [data-theme="light"] .status-draft { background: #f8fafc; color: #475569; border-color: #cbd5e1; }

    .trash-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      color: #64748b;
      padding: 5px;
      border-radius: 6px;
      transition: all 0.2s;
      display: inline-flex;
    }
    .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }
    .trash-btn svg { width: 15px; height: 15px; }

    /* Advanced Filters */
    .advanced-filter-panel {
      background: #131827;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 16px;
      margin-top: -4px;
      animation: slideDown 0.2s ease-out;
    }
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    html[data-theme="light"] .advanced-filter-panel,
    [data-theme="light"] .advanced-filter-panel {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    .af-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .af-title {
      font-size: 14px;
      font-weight: 700;
      color: #ffffff;
      margin: 0;
    }
    html[data-theme="light"] .af-title,
    [data-theme="light"] .af-title { color: #0f172a; }
    .af-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 20px;
      cursor: pointer;
    }
    .af-close:hover { color: #f8fafc; }
    html[data-theme="light"] .af-close:hover,
    [data-theme="light"] .af-close:hover { color: #0f172a; }
    
    .af-empty {
      font-size: 13px;
      color: #64748b;
      margin-bottom: 12px;
    }
    .af-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .af-row {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    @media (max-width: 600px) {
      .af-row { flex-wrap: wrap; }
      .af-row > * { flex: 1; min-width: 120px; }
      .af-remove { flex: 0 0 36px !important; }
    }
    .af-select, .af-input {
      height: 36px;
      background: #0b0e17;
      border: 1px solid #263044;
      border-radius: 8px;
      color: #f8fafc;
      font-size: 13px;
      padding: 0 10px;
      outline: none;
    }
    .af-select:focus, .af-input:focus { border-color: #d946ef; }
    html[data-theme="light"] .af-select,
    html[data-theme="light"] .af-input,
    [data-theme="light"] .af-select,
    [data-theme="light"] .af-input {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #0f172a;
    }
    .af-select option { background: #131827; color: #fff; }
    html[data-theme="light"] .af-select option,
    [data-theme="light"] .af-select option { background: #fff; color: #0f172a; }

    .af-remove {
      width: 36px;
      height: 36px;
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .af-remove:hover { background: #ef4444; color: #fff; }
    .af-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .af-add-btn {
      background: transparent;
      color: #38bdf8;
      border: 1px dashed #38bdf8;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .af-add-btn:hover { background: rgba(56, 189, 248, 0.1); }
    .af-clear-btn {
      background: transparent;
      color: #ef4444;
      border: none;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .af-clear-btn:hover { text-decoration: underline; }

    /* View Dropdown Styles */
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
    .view-dropdown:hover { border-color: #3b4d6e; background: #1a2236; }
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
      border-color: #94a3b8 !important;
    }

    /* Kanban View Styles (Light & Dark) */
    .kanban-board {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 16px;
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
      padding: 10px 0;
      width: 100%;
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
      font-size: 14px;
      font-weight: 700;
      color: #10b981;
    }

    /* Report View Styles */
    .report-view-container {
      background: #151b2b;
      border: 1px solid #1e2638;
      border-radius: 12px;
      padding: 20px;
      overflow-x: auto;
      width: 100%;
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
    }
    .report-table th, .report-table td {
      padding: 10px 12px;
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
    .loading-container { display: flex; justify-content: center; align-items: center; min-height: 250px; }
    .spinner { border: 3px solid #1e2638; border-top: 3px solid #d946ef; border-radius: 50%; width: 36px; height: 36px; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    
    [data-theme="light"] .spinner { border-color: #e2e8f0; border-top-color: #d946ef; }

    .empty-state {
      padding: 60px 20px;
      text-align: center;
      color: #64748b;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .empty-icon {
      width: 48px;
      height: 48px;
      color: #334155;
      margin-bottom: 8px;
    }

    [data-theme="light"] .empty-icon { color: #94a3b8; }
    
    .mobile-tablet-only { display: none; }

    /* Responsive */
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
      .filter-input.name,
      .filter-input.org,
      .filter-input.date,
      .status-select,
      .filter-group-right button {
        width: 100% !important;
        min-width: 0 !important;
        grid-column: span 1 !important;
        justify-content: center;
        font-size: 13px !important;
      }
      .desktop-only { display: none !important; }
      .mobile-tablet-only { display: block !important; }
    }

    @media (max-width: 768px) {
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
      .primary-btn-3d .button-inner { height: 29px !important; padding: 0 10px !important; }
      .primary-btn-3d .button-inner span { font-size: 11px !important; gap: 4px !important; }
      .filter-bar { 
        padding: 10px; 
        gap: 8px; 
      }
    }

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
    }
    
    .bulk-delete-btn:hover {
      background-color: rgba(227, 36, 43, 0.8);
      transform: scale(0.98);
    }
  `;

function StatusDropdown({ value, onChange }) {
    const [open, setOpen] = React.useState(false);
    const ref = React.useRef(null);

    React.useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const options = [
        { label: 'All Statuses', value: '' },
        { label: 'Draft', value: 'Draft' },
        { label: 'Submitted', value: 'Submitted' },
        { label: 'Cancelled', value: 'Cancelled' },
    ];

    const selected = options.find(o => o.value === value) || options[0];

    return (
        <div ref={ref} style={{ position: 'relative', width: '100%' }}>
            <div
                onClick={() => setOpen(v => !v)}
                className={`status-dropdown-trigger ${open ? 'open' : ''}`}
            >
                <span className="status-dropdown-text">{selected.label}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
            </div>
            {open && (
                <div className="status-dropdown-menu">
                    {options.map(o => (
                        <div
                            key={o.value}
                            onClick={() => { onChange(o.value); setOpen(false); }}
                            className={`status-dropdown-option ${o.value === value ? 'selected' : ''}`}
                        >
                            {o.label}
                        </div>
                    ))}
                </div>
            )}
            <style>{`
        .status-dropdown-trigger { width: 100%; height: 36px; padding: 0 12px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; background: #fff; display: flex; align-items: center; justify-content: space-between; cursor: pointer; box-sizing: border-box; transition: border-color 0.15s, background 0.15s; }
        .status-dropdown-trigger.open { border: 1.5px solid #93c5fd; background: #eff6ff; }
        .status-dropdown-trigger svg { color: #64748b; flex-shrink: 0; margin-left: 6px; }
        .status-dropdown-text { color: #0f172a; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        
        .status-dropdown-menu { position: absolute; top: 100%; right: 0; z-index: 9999; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.12); margin-top: 4px; overflow: hidden; display: flex; flex-direction: column; min-width: 100%; width: max-content; }
        .status-dropdown-option { padding: 10px 14px; font-size: 13px; cursor: pointer; color: #334155; transition: background 0.15s; background: transparent; white-space: nowrap; }
        .status-dropdown-option:hover { background: #f1f5f9; }
        .status-dropdown-option.selected { background: #e2e8f0; }
        .status-dropdown-option.selected:hover { background: #cbd5e1; }
        
        /* Dark Theme Support */
        html[data-theme="dark"] .status-dropdown-trigger, [data-theme="dark"] .status-dropdown-trigger { background: #182330; border-color: #263445; }
        html[data-theme="dark"] .status-dropdown-trigger.open, [data-theme="dark"] .status-dropdown-trigger.open { background: #1E293B; border-color: #3b82f6; }
        html[data-theme="dark"] .status-dropdown-text, [data-theme="dark"] .status-dropdown-text { color: #F1F5F9; }
        html[data-theme="dark"] .status-dropdown-menu, [data-theme="dark"] .status-dropdown-menu { background: #182330; border-color: #263445; box-shadow: 0 4px 16px rgba(0,0,0,0.5); }
        html[data-theme="dark"] .status-dropdown-option, [data-theme="dark"] .status-dropdown-option { color: #CBD5E1; }
        html[data-theme="dark"] .status-dropdown-option:hover, [data-theme="dark"] .status-dropdown-option:hover { background: #223042; color: #F1F5F9; }
        html[data-theme="dark"] .status-dropdown-option.selected, [data-theme="dark"] .status-dropdown-option.selected { background: #263445; color: #F1F5F9; }
        html[data-theme="dark"] .status-dropdown-option.selected:hover, [data-theme="dark"] .status-dropdown-option.selected:hover { background: #334155; }
      `}</style>
        </div>
    );
}

const MaterialRequestList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const projectParam = (searchParams.get("project") || "").trim().toLowerCase();
    const projectIdParam = (searchParams.get("project_id") || "").trim().toLowerCase();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedRequests, setSelectedRequests] = useState([]);
    const [viewMode, setViewMode] = useState("table");
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const moreMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const [filters, setFilters] = useState({
        id: "",
        title: "",
        purpose: "",
        warehouse: "",
        status: ""
    });

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/material-requests`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                cache: "no-store"
            });
            if (response.ok) {
                const data = await response.json();
                setRequests([...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
            } else {
                setError("Failed to fetch material requests from server.");
            }
        } catch (err) {
            setError("Failed to load Material Requests");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedRequests(filteredRequests.map((r) => r.id));
        } else {
            setSelectedRequests([]);
        }
    };

    const handleSelectRequest = (id, e) => {
        e.stopPropagation();
        setSelectedRequests((prev) =>
            prev.includes(id) ? prev.filter((requestId) => requestId !== id) : [...prev, id]
        );
    };

    const handleDeleteSelected = async () => {
        const selectedObjs = requests.filter(r => selectedRequests.includes(r.id));
        if (selectedObjs.some(r => r.status === "Submitted" || r.doc_status === "Submitted")) {
            alert("Cannot delete a submitted document.");
            return;
        }
        if (selectedRequests.length === 0) return;
        
        const hasSubmitted = requests.some(r => selectedRequests.includes(r.id) && (r.status || '').toLowerCase() === 'submitted');
        if (hasSubmitted) {
            alert("One or more selected documents are submitted and cannot be deleted");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedRequests.length} selected requests?`)) return;

        try {
            await Promise.all(selectedRequests.map(id => deleteMaterialRequest(id)));
            setRequests(requests.filter(r => !selectedRequests.includes(r.id)));
            setSelectedRequests([]);
        } catch (err) {
            alert("Network error while deleting.");
        }
    };

    const filteredRequests = requests.filter((r) => {
        if (filters.id && !String(r.id).toLowerCase().includes(filters.id.toLowerCase())) return false;
        if (filters.title && !String(r.series || r.id).toLowerCase().includes(filters.title.toLowerCase())) return false;
        if (filters.purpose && !String(r.purpose || "").toLowerCase().includes(filters.purpose.toLowerCase())) return false;
        if (filters.warehouse) {
            const w = r.items && r.items.length > 0 ? (r.items[0].target_warehouse || "") : "";
            if (!w.toLowerCase().includes(filters.warehouse.toLowerCase())) return false;
        }
        if (filters.status && (r.status || "Draft").toLowerCase() !== filters.status.toLowerCase()) return false;
        if (projectParam) {
            const p = String(r.project || "").trim().toLowerCase();
            if (p !== projectParam && !(projectIdParam && p === projectIdParam)) return false;
        }
        return true;
    });

    const getStatusColorClass = (status) => {
        switch ((status || 'Draft').toLowerCase()) {
            case 'submitted': return 'status-submitted';
            case 'cancelled': return 'status-cancelled';
            case 'draft': return 'status-draft';
            default: return 'status-draft';
        }
    };

    const kanbanColumns = {
        Draft: filteredRequests.filter(r => (r.doc_status || r.status || 'Draft') === 'Draft'),
        Submitted: filteredRequests.filter(r => (r.doc_status || r.status || '') === 'Submitted'),
        Cancelled: filteredRequests.filter(r => (r.doc_status || r.status || '') === 'Cancelled'),
    };

    const handleDelete = (e, req) => {
        e.stopPropagation();
        const status = req.status || req.doc_status || '';
        if (status.toLowerCase() === 'submitted') {
            alert("Submitted documents cannot be deleted");
            return;
        }
        if (window.confirm('Delete this request?')) {
            deleteMaterialRequest(req.id)
                .then(() => setRequests(prev => prev.filter(r => r.id !== req.id)))
                .catch(err => alert(err.message));
        }
    };

    return (
        <div className="app-container">
            <style>{css}</style>
            <div className="main-content">
                {/* Header */}
                <div className="page-action-bar">
                    <div className="header-titles">
                        <h1 className="page-title">Material Requests</h1>
                        <span className="page-subtitle">Manage and view all your Material Requests.</span>
                    </div>
                    <div className="action-group">
                        <select className="view-dropdown desktop-only" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                            <option value="table">List View</option>
                            <option value="card">Card View</option>
                            <option value="kanban">Kanban View</option>
                            <option value="report">Report View</option>
                        </select>
                        {selectedRequests.length > 0 && (
                            <button
                                title="Delete Selected"
                                onClick={handleDeleteSelected}
                                className="bulk-delete-btn"
                            >
                                Delete
                            </button>
                        )}

                        <button type="button" className="icon-btn" onClick={fetchRequests} title="Refresh">
                            <RefreshCw size={14} />
                        </button>
                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button type="button" className="icon-btn" onClick={() => setShowMoreMenu((prev) => !prev)} title="More Options">
                                <MoreVertical size={14} />
                            </button>
                            {showMoreMenu && (
                                <div className="mr-more-dropdown">
                                    <button
                                        type="button"
                                        className="mr-more-item"
                                        onClick={() => {
                                            setShowMoreMenu(false);
                                            setShowCustomizeModal(true);
                                        }}
                                    >
                                        <Settings size={14} />
                                        <span>Customize</span>
                                    </button>
                                </div>
                            )}
                        </div>
                        <button className="primary-btn-3d" onClick={() => navigate("/material-requests/new")}>
                            <div className="button-outer"><div className="button-inner"><span>+ Add Material Request</span></div></div>
                        </button>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="filter-bar">
                    <div className="filter-group-left">
                        <input type="text" placeholder="ID..." className="filter-input id" value={filters.id} onChange={(e) => setFilters({ ...filters, id: e.target.value })} />
                        <input type="text" placeholder="Title..." className="filter-input name" value={filters.title} onChange={(e) => setFilters({ ...filters, title: e.target.value })} />
                        <input type="text" placeholder="Purpose..." className="filter-input org" value={filters.purpose} onChange={(e) => setFilters({ ...filters, purpose: e.target.value })} />
                        <input type="text" placeholder="Target Warehouse..." className="filter-input org" value={filters.warehouse} onChange={(e) => setFilters({ ...filters, warehouse: e.target.value })} />
                    </div>
                    <div className="filter-group-right">
                        <StatusDropdown value={filters.status} onChange={val => setFilters({ ...filters, status: val })} />
                    </div>
                </div>

                <div className="table-wrapper">
                    <div className="table-card">
                        <div className="table-scroll-container">
                            {loading ? (
                                <div className="loading-container"><div className="spinner"></div></div>
                            ) : error ? (
                                <div className="empty-state" style={{ color: "#ef4444" }}>{error}</div>
                            ) : (
                                <>
                                    {/* TABLE VIEW */}
                                    {viewMode === 'table' && (
                                        <>
<table className="data-table">
                                            <thead>
                                                <tr>
                                                    <th style={{ width: '40px' }}>
                                                        <input type="checkbox" className="row-checkbox" onChange={handleSelectAll} checked={filteredRequests.length > 0 && selectedRequests.length === filteredRequests.length} />
                                                    </th>
                                                    <th>ID</th>
                                                    <th>Status</th>
                                                    <th>Purpose</th>
                                                    <th>Required By</th>
                                                    <th>Target Warehouse</th>
                                                    <th></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredRequests.length === 0 ? (
                                                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>No material requests found.</td></tr>
                                                ) : (
                                                    paginateItems(filteredRequests, __pgPage, __pgSize).map(req => (
                                                        <tr key={req.id} className="data-row" onClick={() => navigate(`/material-requests/${req.id}`)} style={{ cursor: 'pointer' }}>
                                                            <td onClick={(e) => e.stopPropagation()}>
                                                                <input type="checkbox" className="row-checkbox" checked={selectedRequests.includes(req.id)} onChange={(e) => handleSelectRequest(req.id, e)} />
                                                            </td>
                                                            <td><span className="lead-id-code">{req.series || req.id}</span></td>
                                                            <td><span className={`status-badge ${getStatusColorClass(req.doc_status || req.status)}`}>{req.doc_status || req.status || 'Draft'}</span></td>
                                                            <td style={{ color: '#94a3b8' }}>{req.purpose || '-'}</td>
                                                            <td style={{ color: '#94a3b8' }}>{req.required_by ? new Date(req.required_by).toLocaleDateString() : '-'}</td>
                                                            <td style={{ color: '#94a3b8' }}>{req.items && req.items.length > 0 ? req.items[0].target_warehouse || '-' : '-'}</td>
                                                            <td>
                                                                <button className="trash-btn" onClick={(e) => handleDelete(e, req)} title="Delete">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
</>
                                    )}

                                    {/* KANBAN VIEW */}
                                    {viewMode === 'kanban' && filteredRequests.length > 0 && (
                                        <div className="kanban-board">
                                            {Object.entries(kanbanColumns).map(([status, statusReqs]) => (
                                                <div key={status} className="kanban-column">
                                                    <div className="column-header">
                                                        <span>{status}</span>
                                                        <span className="column-count">{statusReqs.length}</span>
                                                    </div>
                                                    <div className="column-cards">
                                                        {statusReqs.map(req => (
                                                            <div key={req.id} className="kanban-card" onClick={() => navigate(`/material-requests/${req.id}`)}>
                                                                <div className="kanban-card-header">
                                                                    <div className="kanban-card-content">
                                                                        <div className="order-card-id" style={{ marginBottom: '4px' }}>{req.id}</div>
                                                                        <div className="kanban-card-title">{req.purpose || 'No Purpose'}</div>
                                                                        <div className="kanban-card-company">{req.items && req.items.length > 0 ? req.items[0].target_warehouse || '' : ''}</div>
                                                                        <div className="kanban-card-value">Required: {req.required_by ? new Date(req.required_by).toLocaleDateString() : '-'}</div>
                                                                    </div>
                                                                    <button className="delete-btn-small" onClick={(e) => handleDelete(e, req)}>
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v5M14 11v5" /></svg>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* CARD VIEW */}
                                    {viewMode === 'card' && filteredRequests.length > 0 && (
                                        <div className="card-view-grid">
                                            {filteredRequests.map(req => (
                                                <div key={req.id} className="order-card" onClick={() => navigate(`/material-requests/${req.id}`)}>
                                                    <div className="order-card-header">
                                                        <div>
                                                            <div className="order-card-id">{req.id}</div>
                                                            <div className="order-card-customer">{req.purpose || 'No Purpose'}</div>
                                                        </div>
                                                        <span className={`status-badge ${getStatusColorClass(req.doc_status || req.status)}`}>{req.doc_status || req.status || 'Draft'}</span>
                                                    </div>
                                                    <div className="order-card-detail">
                                                        <span>Required By:</span>
                                                        <span>{req.required_by ? new Date(req.required_by).toLocaleDateString() : '-'}</span>
                                                    </div>
                                                    <div className="order-card-detail">
                                                        <span>Warehouse:</span>
                                                        <span>{req.items && req.items.length > 0 ? req.items[0].target_warehouse || '-' : '-'}</span>
                                                    </div>
                                                    <div className="order-card-detail">
                                                        <span>Items:</span>
                                                        <span>{req.items ? req.items.length : 0}</span>
                                                    </div>
                                                    <div className="order-card-footer">
                                                        <span className="order-card-total">{req.items ? req.items.length : 0} item(s)</span>
                                                        <button className="trash-btn" onClick={(e) => handleDelete(e, req)}>
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* REPORT VIEW */}
                                    {viewMode === 'report' && filteredRequests.length > 0 && (
                                        <div className="report-view-container">
                                            <table className="report-table">
                                                <thead>
                                                    <tr>
                                                        <th>ID</th>
                                                        <th>Purpose</th>
                                                        <th>Status</th>
                                                        <th>Required By</th>
                                                        <th>Target Warehouse</th>
                                                        <th>Items</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredRequests.map(req => (
                                                        <tr key={req.id} onClick={() => navigate(`/material-requests/${req.id}`)} style={{ cursor: 'pointer' }}>
                                                            <td>{req.series || req.id}</td>
                                                            <td style={{ color: '#fff', fontWeight: 600 }}>{req.purpose || '-'}</td>
                                                            <td>{req.doc_status || req.status || 'Draft'}</td>
                                                            <td>{req.required_by ? new Date(req.required_by).toLocaleDateString() : '-'}</td>
                                                            <td>{req.items && req.items.length > 0 ? req.items[0].target_warehouse || '-' : '-'}</td>
                                                            <td style={{ color: '#10b981', fontWeight: 600 }}>{req.items ? req.items.length : 0}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {filteredRequests.length === 0 && !loading && (
                                        <div className="empty-state" style={{ flex: 1, minHeight: '350px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                            <svg className="empty-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <div>
                                                <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>No material requests found</h3>
                                                <p style={{ fontSize: '13px' }}>Try adjusting your filters or create a new Material Request.</p>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                        {!loading && !error && viewMode === 'table' && (() => {
                            const totalCount = (filteredRequests || []).length;
                            const totalPages = Math.max(1, Math.ceil(totalCount / __pgSize));
                            const safePage = Math.min(__pgPage, totalPages);
                            const startIdx = totalCount > 0 ? (safePage - 1) * __pgSize + 1 : 0;
                            const endIdx = Math.min(safePage * __pgSize, totalCount);
                            return (
                                <div className="pagination">
                                    <PageSizeSelector value={__pgSize} onChange={__setPgSize} onPageReset={() => __setPgPage(1)} />
                                    <span>
                                        Showing {startIdx} - {endIdx} of {totalCount} entries (Page {safePage} of {totalPages})
                                    </span>
                                    <div style={{ display: "flex", gap: "8px" }}>
                                        <button
                                            type="button"
                                            className="page-btn"
                                            disabled={safePage <= 1}
                                            onClick={() => __setPgPage((p) => Math.max(1, p - 1))}
                                        >
                                            Previous
                                        </button>
                                        <button
                                            type="button"
                                            className="page-btn"
                                            disabled={safePage >= totalPages}
                                            onClick={() => __setPgPage((p) => Math.min(totalPages, p + 1))}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </div>
            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="Material Request"
                docType="Material Request"
            />
        </div>
    );
};

export default MaterialRequestList;
