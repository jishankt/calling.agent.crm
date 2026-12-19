import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getIncoterms, deleteIncoterm } from "../../services/incotermService";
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
      width: 100px;
      flex-shrink: 0;
    }

    .filter-input.code {
      width: 140px;
      flex-shrink: 0;
    }

    .filter-input.title {
      width: 240px;
      flex-shrink: 0;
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
      min-width: 800px;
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
      text-decoration: none;
    }

    [data-theme="light"] .lead-id-code {
      background: #f1f5f9;
      border-color: #e2e8f0;
      color: #2563eb;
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
    .kanban-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
    }
    .kanban-card-content {
      flex: 1;
      min-width: 0;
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
      gap: 8px;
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
      color: #f8fafc;
      background: rgba(255,255,255,0.03);
    }
    html[data-theme="light"] .report-table th,
    [data-theme="light"] .report-table th {
      color: #0f172a !important;
      background: #f8fafc !important;
    }
    .report-table tr:hover td {
      background: rgba(255,255,255,0.03);
    }
    html[data-theme="light"] .report-table tr:hover td,
    [data-theme="light"] .report-table tr:hover td {
      background: #f8fafc !important;
    }
`;

const formatDescription = (desc) => {
  if (!desc) return "—";
  const maxLen = 89;
  if (desc.length <= maxLen) return desc;
  return desc.slice(0, maxLen).trim() + "...";
};

const IncotermList = () => {
  const navigate = useNavigate();

  const [allIncoterms, setAllIncoterms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState("table");

  // Filter states (ID, Code, Title)
  const [idFilter, setIdFilter] = useState("");
  const [codeFilter, setCodeFilter] = useState("");
  const [titleFilter, setTitleFilter] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useGlobalPageSize();

  const fetchIncoterms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getIncoterms({ limit: 1000 });
      setAllIncoterms(Array.isArray(data) ? data : []);
      setSelectedIds([]);
    } catch (err) {
      console.error("Failed to load incoterms:", err);
      setError(err.message || "Failed to load Incoterms.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncoterms();
  }, [fetchIncoterms]);

  // Instant in-memory filter matching ShippingRuleList
  const filteredIncoterms = useMemo(() => {
    return allIncoterms.filter((item) => {
      // 1. ID Filter
      if (idFilter.trim()) {
        const term = idFilter.trim().toLowerCase().replace("#", "");
        const idStr = String(item.id || "");
        const paddedId = idStr.padStart(2, "0");
        if (!idStr.includes(term) && !paddedId.includes(term)) {
          return false;
        }
      }

      // 2. Code Filter
      if (codeFilter.trim()) {
        const term = codeFilter.trim().toLowerCase();
        const codeStr = String(item.code || "").toLowerCase();
        if (!codeStr.includes(term)) {
          return false;
        }
      }

      // 3. Title Filter
      if (titleFilter.trim()) {
        const term = titleFilter.trim().toLowerCase();
        const titleStr = String(item.title || "").toLowerCase();
        if (!titleStr.includes(term)) {
          return false;
        }
      }

      return true;
    });
  }, [allIncoterms, idFilter, codeFilter, titleFilter]);

  // Paginated subset
  const paginatedIncoterms = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredIncoterms.slice(start, start + pageSize);
  }, [filteredIncoterms, page, pageSize]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginatedIncoterms.map((doc) => doc.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id, e) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDelete = async (e, id, code) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete Incoterm "${code}"?`)) return;

    try {
      await deleteIncoterm(id);
      setAllIncoterms((prev) => prev.filter((item) => item.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    } catch (err) {
      console.error("Error deleting incoterm:", err);
      alert(`Error: ${err.message || "Failed to delete Incoterm."}`);
    }
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected Incoterm(s)?`)) return;

    try {
      for (const id of selectedIds) {
        await deleteIncoterm(id);
      }
      setAllIncoterms((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
      setSelectedIds([]);
    } catch (err) {
      console.error("Error in bulk delete:", err);
      alert(`Error: ${err.message || "Failed to delete some selected Incoterms."}`);
      fetchIncoterms();
    }
  };

  const handleNavigate = (doc) => {
    navigate(`/incoterms/${doc.id}`);
  };

  return (
    <div className="app-container">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="main-content">
        {/* Header matching ShippingRuleList */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">Incoterms</h1>
            <span className="page-subtitle">International Commercial Terms, risk transfer &amp; delivery rules</span>
          </div>

          <div className="action-group">
            <button className="icon-btn" onClick={fetchIncoterms} title="Refresh">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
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

            {selectedIds.length > 0 && (
              <PermissionGuard doctype="Incoterm" action="delete">
                <button
                  title="Delete Selected"
                  onClick={handleDeleteSelected}
                  className="bulk-delete-btn"
                >
                  Delete ({selectedIds.length})
                </button>
              </PermissionGuard>
            )}

            <PermissionGuard doctype="Incoterm" action="create">
              <button className="primary-btn-3d" onClick={() => navigate('/incoterms/new')}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      New Incoterm
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </div>

        {/* Filter Bar with 3 boxes: ID, Code, Title */}
        <div className="filter-bar">
          <div className="filter-group-left">
            {/* 1. ID Filter */}
            <input
              type="text"
              placeholder="ID..."
              className="filter-input id"
              value={idFilter}
              onChange={(e) => {
                setIdFilter(e.target.value);
                setPage(1);
              }}
            />

            {/* 2. Code Filter */}
            <input
              type="text"
              placeholder="Code (e.g. EXW)..."
              className="filter-input code"
              value={codeFilter}
              onChange={(e) => {
                setCodeFilter(e.target.value);
                setPage(1);
              }}
            />

            {/* 3. Title Filter */}
            <input
              type="text"
              placeholder="Title..."
              className="filter-input title"
              value={titleFilter}
              onChange={(e) => {
                setTitleFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* Table Container matching ShippingRuleList */}
        <div className="table-wrapper">
          <div className="table-card">
            <div className="table-scroll-container">
              {loading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                </div>
              ) : error ? (
                <div className="empty-state">
                  <span className="empty-title" style={{ color: "#ef4444" }}>Failed to load Incoterms</span>
                  <span className="empty-subtitle">{error}</span>
                  <button className="page-btn" onClick={fetchIncoterms} style={{ marginTop: 10 }}>
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  {viewMode === "table" && (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox" style={{ width: '48px', minWidth: '48px', textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              onChange={handleSelectAll}
                              checked={paginatedIncoterms.length > 0 && paginatedIncoterms.every((doc) => selectedIds.includes(doc.id))}
                            />
                          </th>
                          <th style={{ width: '90px', minWidth: '80px' }}>ID</th>
                          <th style={{ width: '130px', minWidth: '110px' }}>Code</th>
                          <th style={{ width: '220px', minWidth: '180px' }}>Title</th>
                          <th style={{ width: 'auto' }}>Description</th>
                          <th style={{ width: '110px', minWidth: '110px', textAlign: 'center', padding: '10px 12px', transform: 'translateX(-1px)' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedIncoterms.length === 0 ? (
                          <tr>
                            <td colSpan="6">
                              <div className="empty-state">
                                <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                                <span className="empty-title">No incoterms found</span>
                                <span className="empty-subtitle">
                                  {idFilter || codeFilter || titleFilter
                                    ? "No matching Incoterms found for the current filters."
                                    : 'Click "New Incoterm" to create your first Incoterm.'}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          paginatedIncoterms.map((doc) => (
                            <tr
                              key={doc.id}
                              onClick={() => handleNavigate(doc)}
                            >
                              <td className="col-checkbox" style={{ width: '48px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={selectedIds.includes(doc.id)}
                                  onChange={(e) => handleSelectRow(doc.id, e)}
                                />
                              </td>

                              {/* 1. ID Badge */}
                              <td style={{ width: '90px' }}>
                                <span className="lead-id-code" title={String(doc.id).padStart(2, "0")}>
                                  {String(doc.id).padStart(2, "0")}
                                </span>
                              </td>

                              {/* 2. Code */}
                              <td style={{ width: '130px', fontWeight: 600 }}>
                                {doc.code}
                              </td>

                              {/* 3. Title */}
                              <td style={{ width: '220px', fontWeight: 600 }}>
                                {doc.title}
                              </td>

                              {/* 4. Description (Truncated with dots as shown in user's image) */}
                              <td
                                style={{
                                  color: "#94a3b8",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap"
                                }}
                                title={doc.description || ""}
                              >
                                {formatDescription(doc.description)}
                              </td>

                              {/* 5. Actions */}
                              <td style={{ width: '110px', minWidth: '110px', textAlign: 'center', padding: '10px 12px', transform: 'translateX(-1px)' }} onClick={(e) => e.stopPropagation()}>
                                <PermissionGuard doctype="Incoterm" action="delete">
                                  <button
                                    className="trash-btn"
                                    title="Delete Incoterm"
                                    onClick={(e) => handleDelete(e, doc.id, doc.code)}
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

                  {viewMode === "card" && (
                    filteredIncoterms.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <span className="empty-title">No Incoterms found</span>
                        <span className="empty-subtitle">Click "New Incoterm" to create your first Incoterm.</span>
                      </div>
                    ) : (
                      <div className="card-view-grid">
                        {filteredIncoterms.map((doc) => (
                          <div
                            key={doc.id}
                            className="order-card"
                            onClick={() => navigate(`/incoterms/${doc.id}`)}
                          >
                            <div className="order-card-header">
                              <div>
                                <div className="order-card-id">#{doc.id} • {doc.code || "—"}</div>
                                <div className="order-card-customer">{doc.title || doc.code || "Untitled"}</div>
                              </div>
                            </div>
                            <div className="order-card-detail" style={{ flexDirection: "column", gap: "4px" }}>
                              <span>Description:</span>
                              <span style={{ lineHeight: 1.4 }}>{formatDescription(doc.description)}</span>
                            </div>
                            <div className="order-card-footer">
                              <span style={{ fontSize: "11px", color: "#94a3b8" }}>Code: {doc.code || "—"}</span>
                              <PermissionGuard doctype="Incoterm" action="delete">
                                <button
                                  type="button"
                                  className="trash-btn"
                                  title="Delete Incoterm"
                                  onClick={(e) => handleDelete(e, doc.id, doc.code)}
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

                  {viewMode === "kanban" && (() => {
                    const anyModeCodes = new Set(["EXW", "FCA", "CPT", "CIP", "DAP", "DPU", "DDP"]);
                    const seaModeCodes = new Set(["FAS", "FOB", "CFR", "CIF"]);
                    const kanbanGroups = {
                      "Any Mode of Transport": filteredIncoterms.filter((d) => anyModeCodes.has(String(d.code || "").toUpperCase())),
                      "Sea & Inland Waterway": filteredIncoterms.filter((d) => seaModeCodes.has(String(d.code || "").toUpperCase())),
                      "Custom / Other": filteredIncoterms.filter((d) => {
                        const c = String(d.code || "").toUpperCase();
                        return !anyModeCodes.has(c) && !seaModeCodes.has(c);
                      }),
                    };
                    return (
                      <div className="kanban-board">
                        {Object.entries(kanbanGroups).map(([colName, colItems]) => (
                          <div key={colName} className="kanban-column">
                            <div className="column-header">
                              <span>{colName}</span>
                              <span className="column-count">{colItems.length}</span>
                            </div>
                            <div className="column-cards">
                              {colItems.map((doc) => (
                                <div
                                  key={doc.id}
                                  className="kanban-card"
                                  onClick={() => navigate(`/incoterms/${doc.id}`)}
                                >
                                  <div className="kanban-card-header">
                                    <div className="kanban-card-content">
                                      <div className="kanban-card-title">{doc.code} — {doc.title}</div>
                                      <div className="kanban-card-company">{formatDescription(doc.description)}</div>
                                      <div className="kanban-card-value">ID #{doc.id}</div>
                                    </div>
                                    <PermissionGuard doctype="Incoterm" action="delete">
                                      <button
                                        type="button"
                                        className="trash-btn"
                                        title="Delete Incoterm"
                                        onClick={(e) => handleDelete(e, doc.id, doc.code)}
                                      >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                          <polyline points="3 6 5 6 21 6" />
                                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                        </svg>
                                      </button>
                                    </PermissionGuard>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  {viewMode === "report" && (
                    filteredIncoterms.length === 0 ? (
                      <div className="empty-state" style={{ flex: 1, minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <span className="empty-title">No Incoterms found</span>
                        <span className="empty-subtitle">Click "New Incoterm" to create your first Incoterm.</span>
                      </div>
                    ) : (
                      <div className="report-view-container">
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Code</th>
                              <th>Title</th>
                              <th>Description</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredIncoterms.map((doc) => (
                              <tr
                                key={doc.id}
                                onClick={() => navigate(`/incoterms/${doc.id}`)}
                                style={{ cursor: "pointer" }}
                              >
                                <td>#{doc.id}</td>
                                <td style={{ fontWeight: 700 }}>{doc.code || "—"}</td>
                                <td style={{ fontWeight: 600 }}>{doc.title || "—"}</td>
                                <td style={{ whiteSpace: "normal", maxWidth: "480px" }}>{doc.description || "—"}</td>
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

            {/* Pagination footer */}
            {viewMode === "table" && (
              <div className="pagination">
                <PageSizeSelector value={pageSize} onChange={setPageSize} onPageReset={() => setPage(0)} />
                <span>
                  Showing {paginatedIncoterms.length > 0 ? (page - 1) * pageSize + 1 : 0} -{" "}
                  {Math.min(page * pageSize, filteredIncoterms.length)} of {filteredIncoterms.length} entries (Page {page} of {Math.ceil(filteredIncoterms.length / pageSize) || 1})
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="page-btn"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <button
                    className="page-btn"
                    disabled={page * pageSize >= filteredIncoterms.length}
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

export default IncotermList;
