import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Folder,
  FolderTree,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemGroupCreate from "./ItemGroupCreate";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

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
    margin: 0;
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
  .filter-input.name { width: 180px; flex-shrink: 0; }
  .filter-input.desc { width: 220px; flex-shrink: 0; }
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
    max-width: 380px;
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

  /* Light mode filter bar styling */
  [data-theme="light"] .filter-input,
  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-dropdown-select,
  html[data-theme="light"] .filter-dropdown-select {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  [data-theme="light"] .filter-dropdown-select option,
  html[data-theme="light"] .filter-dropdown-select option {
    background: #ffffff;
    color: #0f172a;
  }
  [data-theme="light"] .search-clear-btn:hover,
  html[data-theme="light"] .search-clear-btn:hover {
    color: #0f172a;
    background: #e2e8f0;
  }

  /* Error Banner */
  .error-banner {
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #f87171;
    padding: 10px 14px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    flex-shrink: 0;
  }
  [data-theme="light"] .error-banner {
    background: #fee2e2;
    border-color: #fecaca;
    color: #dc2626;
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

  /* Data Table (matching ItemList exactly) */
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

  .item-name-cell {
    font-weight: 600;
    color: #f8fafc;
  }
  [data-theme="light"] .item-name-cell {
    color: #0f172a;
  }

  .desc-cell {
    color: #94a3b8;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [data-theme="light"] .desc-cell {
    color: #64748b;
  }

  .parent-tag {
    display: inline-flex;
    align-items: center;
    color: #cbd5e1;
    font-size: 12.5px;
    font-weight: 500;
  }
  [data-theme="light"] .parent-tag {
    color: #475569;
  }

  .root-tag {
    display: inline-flex;
    align-items: center;
    color: #64748b;
    font-size: 12px;
    font-style: italic;
  }
  [data-theme="light"] .root-tag {
    color: #94a3b8;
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

  /* Actions */
  .action-cell {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    justify-content: center;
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
    flex: 1;
    justify-content: center;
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

  /* Pagination / Footer bar */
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
  [data-theme="light"] .pagination {
    background: #ffffff;
    border-top-color: #e2e8f0;
    color: #64748b;
  }
`;

export default function ItemGroupList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [descFilter, setDescFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedGroups, setSelectedGroups] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(() => {
    return sessionStorage.getItem('itemGroupModalIsOpen') === 'true' &&
      sessionStorage.getItem('navigatingFromItemGroupModal') === 'true';
  });
  const [editingGroup, setEditingGroup] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchGroups = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/items/groups/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      } else {
        setError("Failed to load item groups");
      }
    } catch (err) {
      console.error("Error fetching groups:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/items/groups/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchGroups();
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this group");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedGroups(filteredGroups.map(g => g.id));
    } else {
      setSelectedGroups([]);
    }
  };

  const handleSelectItem = (id, e) => {
    e.stopPropagation();
    setSelectedGroups(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedGroups.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedGroups.length} selected group(s)?`)) return;
    try {
      for (const id of selectedGroups) {
        await fetch(`${API_BASE_URL}/items/groups/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setSelectedGroups([]);
      fetchGroups();
    } catch (err) {
      console.error("Bulk delete error:", err);
      alert("Error deleting some item groups");
    }
  };

  const handleOpenCreate = () => {
    setEditingGroup(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (group) => {
    setEditingGroup(group);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    sessionStorage.removeItem('itemGroupModalIsOpen');
    sessionStorage.removeItem('navigatingFromItemGroupModal');
    sessionStorage.removeItem('itemGroupModalFormData');
    setIsModalOpen(false);
    setEditingGroup(null);
    setIsEditing(false);
    fetchGroups();
  };

  const getParentName = (parentId) => {
    if (!parentId) return null;
    const parent = groups.find(g => String(g.id) === String(parentId));
    return parent ? parent.name : null;
  };

  const filteredGroups = useMemo(() => {
    return groups.filter(g => {
      const matchesName = !nameFilter ||
        (g.name && g.name.toLowerCase().includes(nameFilter.toLowerCase()));

      const matchesDesc = !descFilter ||
        (g.description && g.description.toLowerCase().includes(descFilter.toLowerCase()));

      const matchesType = typeFilter === 'all' ||
        (typeFilter === 'group' && g.is_group) ||
        (typeFilter === 'leaf' && !g.is_group);

      return matchesName && matchesDesc && matchesType;
    });
  }, [groups, nameFilter, descFilter, typeFilter]);

  return (
    <div className="app-container">
      <style>{css}</style>

      <div className="main-content">
        {/* Header Action Bar */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">{pluralize(getDoctypeAlias('Item Group'))}</h1>
            <span className="page-subtitle">Manage item categories and hierarchies</span>
          </div>

          <div className="action-group">
            <button
              className="icon-btn"
              onClick={fetchGroups}
              title="Refresh"
            >
              <RefreshCw size={14} />
            </button>

            {selectedGroups.length > 0 && (
              <button className="bulk-delete-btn" onClick={handleBulkDelete}>
                <Trash2 size={13} /> Delete ({selectedGroups.length})
              </button>
            )}

            <button className="primary-btn-3d" onClick={handleOpenCreate}>
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={13} strokeWidth={3} />
                    Add Group
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="error-banner">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-group-left">
            <input
              type="text"
              className="filter-input name"
              placeholder="Name"
              value={nameFilter}
              onChange={e => setNameFilter(e.target.value)}
            />

            <input
              type="text"
              className="filter-input desc"
              placeholder="Description"
              value={descFilter}
              onChange={e => setDescFilter(e.target.value)}
            />
          </div>

          <div className="filter-group-right">
            <select
              className="filter-dropdown-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="group">Folders (Group)</option>
              <option value="leaf">Leaf Nodes</option>
            </select>
          </div>
        </div>

        {/* Groups Table Card */}
        <div className="table-wrapper">
          <div className="table-card">
            {loading ? (
              <div className="loading-container">
                <div className="spinner" />
              </div>
            ) : (
              <>
                <div className="table-scroll-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th className="col-checkbox">
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={filteredGroups.length > 0 && selectedGroups.length === filteredGroups.length}
                          />
                        </th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Parent</th>
                        <th>Type</th>
                        <th className="col-actions">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginateItems(filteredGroups, __pgPage, __pgSize).map(group => (
                        <tr
                          key={group.id}
                          className={selectedGroups.includes(group.id) ? 'selected-row' : ''}
                          onClick={() => navigate(`/items/groups/${group.id}`)}
                        >
                          <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              checked={selectedGroups.includes(group.id)}
                              onChange={(e) => handleSelectItem(group.id, e)}
                            />
                          </td>
                          <td>
                            <span className="item-name-cell">{group.name}</span>
                          </td>
                          <td>
                            <span className="desc-cell" title={group.description || ""}>
                              {group.description || "—"}
                            </span>
                          </td>
                          <td>
                            {group.parent_group_id ? (
                              <span className="parent-tag" title={getParentName(group.parent_group_id) || "Has Parent"}>
                                <FolderTree size={13} style={{ marginRight: 6, opacity: 0.7 }} />
                                {getParentName(group.parent_group_id) || "Has Parent"}
                              </span>
                            ) : (
                              <span className="root-tag">Root Level</span>
                            )}
                          </td>
                          <td>
                            <span className={`status-badge ${group.is_group ? "status-template" : "status-active"}`}>
                              {group.is_group ? "Folder" : "Leaf"}
                            </span>
                          </td>
                          <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                            <button
                              className="action-btn action-btn-delete"
                              title="Delete Group"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(group.id, group.name);
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <PaginationBar
                    totalItems={(filteredGroups || []).length}
                    currentPage={__pgPage}
                    pageSize={__pgSize}
                    onPageChange={__setPgPage}
                    onPageSizeChange={__setPgSize}
                  />

                  {filteredGroups.length === 0 && (
                    <div className="empty-state">
                      <Folder className="empty-icon" />
                      <div className="empty-title">No item groups found</div>
                      <div className="empty-subtitle">
                        {nameFilter || descFilter || typeFilter !== 'all'
                          ? "Try adjusting your filters or search keywords"
                          : "Create your first item group to get started"}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pagination">
                  <span>
                    Showing {filteredGroups.length} of {groups.length} {groups.length === 1 ? 'group' : 'groups'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      <ItemGroupCreate
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialData={editingGroup}
        isEditing={isEditing}
        onSuccess={fetchGroups}
      />
    </div>
  );
}