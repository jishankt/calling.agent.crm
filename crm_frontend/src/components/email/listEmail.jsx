import "../../styles/clp-theme.css";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Plus, RefreshCw, MoreHorizontal, Settings, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import { confirmAction } from "../../utils/crmConfirm";

const DOCTYPE_ID = "EmailAccount";
const DOCTYPE_LABEL = "Email Account";

const css = `
  .ea-shell {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: #f8fafc;
    color: #0f172a;
    font-family: 'Inter', sans-serif;
    overflow: hidden;
  }
  [data-theme="dark"] .ea-shell,
  html[data-theme="dark"] .ea-shell {
    background: #0b0e17;
    color: #f8fafc;
  }
  .ea-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #f8fafc;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
  }
  [data-theme="dark"] .ea-body,
  html[data-theme="dark"] .ea-body {
    background: #0b0e17;
  }
  .ea-toolbar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .ea-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  h1.ea-page-title,
  .ea-page-title {
    font-family: 'Sora', sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.02em;
    line-height: 1.45;
    margin: 0 0 4px 0;
  }
  [data-theme="dark"] h1.ea-page-title,
  html[data-theme="dark"] h1.ea-page-title,
  [data-theme="dark"] .ea-page-title,
  html[data-theme="dark"] .ea-page-title {
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    margin: 0;
  }
  .ea-page-subtitle {
    font-family: 'Inter', sans-serif;
    font-size: 13.5px;
    font-weight: 500;
    color: #64748b;
    line-height: 1.45;
    margin: 0;
  }
  [data-theme="dark"] .ea-page-subtitle,
  html[data-theme="dark"] .ea-page-subtitle {
    font-size: 13px;
    color: #94a3b8;
  }
  .ea-toolbar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .ea-view-dropdown {
    height: 30px;
    padding: 0 10px;
    border-radius: 8px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #334155;
    font-size: 12px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  .ea-view-dropdown:hover {
    border-color: #94a3b8;
    background: #f1f5f9;
    color: #0f172a;
  }
  [data-theme="dark"] .ea-view-dropdown,
  html[data-theme="dark"] .ea-view-dropdown {
    background: #151b2b;
    border-color: #263044;
    color: #f8fafc;
    box-shadow: none;
  }
  [data-theme="dark"] .ea-view-dropdown:hover,
  html[data-theme="dark"] .ea-view-dropdown:hover {
    border-color: #3b4d6e;
    background: #1a2236;
    color: #ffffff;
  }
  .ea-icon-btn {
    width: 30px !important;
    height: 30px !important;
    border-radius: 8px !important;
    border: 1px solid #cbd5e1 !important;
    background: #ffffff !important;
    color: #334155 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer;
    transition: all 0.2s;
    padding: 0 !important;
    flex-shrink: 0;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  .ea-icon-btn:hover {
    border-color: #94a3b8 !important;
    color: #0f172a !important;
    background: #f1f5f9 !important;
  }
  [data-theme="dark"] .ea-icon-btn,
  html[data-theme="dark"] .ea-icon-btn {
    background: #151b2b !important;
    border-color: #263044 !important;
    color: #94a3b8 !important;
    box-shadow: none;
  }
  [data-theme="dark"] .ea-icon-btn:hover,
  html[data-theme="dark"] .ea-icon-btn:hover {
    background: #1e293b !important;
    color: #ffffff !important;
    border-color: #3b4d6e !important;
  }
  .ea-shell .primary-btn-3d {
    border-radius: 8px !important;
  }
  .ea-shell .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 13px !important;
    clip-path: inset(0 0 0 0 round 8px) !important;
  }
  .ea-shell .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
    font-weight: 700 !important;
  }
  .ea-delete-pill {
    height: 30px;
    background: #ef4444;
    color: #ffffff;
    padding: 0 12px;
    border-radius: 9999px;
    border: none;
    font-size: 12px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    box-shadow: 0 8px 16px -4px rgba(239, 68, 68, 0.35);
    white-space: nowrap;
    transition: background 0.15s ease;
  }
  .ea-delete-pill:hover {
    background: #dc2626;
  }
  .ea-filter-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: nowrap;
    min-height: 52px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    flex-shrink: 0;
  }
  [data-theme="dark"] .ea-filter-card,
  html[data-theme="dark"] .ea-filter-card {
    background: #151d27;
    border-color: #1e2638;
    box-shadow: none;
  }
  .ea-filter-inputs {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
    flex: 1;
    min-width: 0;
  }
  .ea-filter-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .ea-filter-input {
    height: 36px;
    padding: 0 12px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #f8fafc;
    color: #0f172a;
    font-size: 12px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    outline: none;
    width: 155px;
    flex-shrink: 1;
    min-width: 90px;
    box-sizing: border-box;
    transition: all 0.2s;
  }
  .ea-filter-input::placeholder { color: #94a3b8; }
  .ea-filter-input:focus {
    border-color: #d946ef;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
  }
  [data-theme="dark"] .ea-filter-input,
  html[data-theme="dark"] .ea-filter-input {
    background: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  [data-theme="dark"] .ea-filter-input::placeholder,
  html[data-theme="dark"] .ea-filter-input::placeholder { color: #64748b; }
  [data-theme="dark"] .ea-filter-input:focus,
  html[data-theme="dark"] .ea-filter-input:focus {
    background: #0b0e17;
    border-color: #d946ef;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2);
  }
  .ea-filter-select,
  .ea-sort-select {
    height: 36px;
    padding: 0 28px 0 12px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background-color: #f8fafc;
    color: #0f172a;
    font-size: 12px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    outline: none;
    cursor: pointer;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 14px;
    transition: all 0.2s;
  }
  .ea-sort-select {
    min-width: 150px;
    font-weight: 600;
  }
  .ea-filter-select {
    min-width: 130px;
  }
  .ea-filter-select:focus,
  .ea-sort-select:focus {
    border-color: #d946ef;
    background-color: #ffffff;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
  }
  [data-theme="dark"] .ea-filter-select,
  [data-theme="dark"] .ea-sort-select,
  html[data-theme="dark"] .ea-filter-select,
  html[data-theme="dark"] .ea-sort-select {
    background-color: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  .ea-filter-adv-btn {
    width: auto !important;
    height: 36px !important;
    padding: 0 10px !important;
    gap: 6px !important;
  }
  .ea-filter-adv-btn.is-active {
    background: rgba(56, 189, 248, 0.1) !important;
    border-color: #38bdf8 !important;
    color: #0284c7 !important;
  }
  [data-theme="dark"] .ea-filter-adv-btn.is-active,
  html[data-theme="dark"] .ea-filter-adv-btn.is-active {
    color: #38bdf8 !important;
  }
  .ea-clear-btn {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: #ec4899;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ea-clear-btn:hover {
    background: rgba(244, 114, 182, 0.1);
  }
  .ea-af-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    margin-top: -4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    flex-shrink: 0;
  }
  [data-theme="dark"] .ea-af-panel,
  html[data-theme="dark"] .ea-af-panel {
    background: #131827;
    border-color: #1e2638;
    box-shadow: none;
  }
  .ea-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .ea-af-title {
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
  }
  [data-theme="dark"] .ea-af-title,
  html[data-theme="dark"] .ea-af-title { color: #ffffff; }
  .ea-af-close {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 20px;
    cursor: pointer;
  }
  .ea-af-close:hover { color: #0f172a; }
  [data-theme="dark"] .ea-af-close:hover,
  html[data-theme="dark"] .ea-af-close:hover { color: #f8fafc; }
  .ea-af-empty { font-size: 13px; color: #64748b; margin-bottom: 12px; }
  .ea-af-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
  .ea-af-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .ea-af-select, .ea-af-input {
    height: 36px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    color: #0f172a;
    font-size: 13px;
    padding: 0 10px;
    outline: none;
  }
  .ea-af-select:focus, .ea-af-input:focus { border-color: #d946ef; }
  [data-theme="dark"] .ea-af-select,
  [data-theme="dark"] .ea-af-input,
  html[data-theme="dark"] .ea-af-select,
  html[data-theme="dark"] .ea-af-input {
    background: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  .ea-af-remove {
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
  .ea-af-remove:hover { background: #ef4444; color: #ffffff; }
  .ea-af-actions { display: flex; justify-content: space-between; align-items: center; }
  .ea-af-add-btn {
    background: transparent;
    color: #0284c7;
    border: 1px dashed #38bdf8;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .ea-af-add-btn:hover { background: rgba(56, 189, 248, 0.1); }
  [data-theme="dark"] .ea-af-add-btn,
  html[data-theme="dark"] .ea-af-add-btn { color: #38bdf8; }
  .ea-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .ea-table-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .ea-table-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  [data-theme="dark"] .ea-table-card,
  html[data-theme="dark"] .ea-table-card {
    background: #131827;
    border-color: #1e2638;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
  }
  .ea-meta-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 16px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
    flex-shrink: 0;
  }
  [data-theme="dark"] .ea-meta-strip,
  html[data-theme="dark"] .ea-meta-strip {
    background: #131827;
    border-bottom-color: #1e2638;
    color: #94a3b8;
  }
  .ea-table-scroll {
    overflow-x: auto;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }
  .ea-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
  }
  .ea-table thead {
    background: #f1f5f9;
    border-bottom: 1px solid #e2e8f0;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .ea-table th {
    position: sticky;
    top: 0;
    background: #f1f5f9;
    z-index: 10;
    text-align: left;
    padding: 10px 14px;
    font-family: 'Inter', sans-serif !important;
    font-size: 11px !important;
    font-weight: 800 !important;
    text-transform: uppercase;
    letter-spacing: 0.08em !important;
    color: #475569;
    border-bottom: 1px solid #e2e8f0;
    white-space: nowrap;
    user-select: none;
  }
  .ea-table th.sortable { cursor: pointer; }
  .ea-table th.sortable:hover { color: #2563eb; }
  .ea-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
  .ea-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }
  [data-theme="dark"] .ea-table thead,
  [data-theme="dark"] .ea-table th,
  html[data-theme="dark"] .ea-table thead,
  html[data-theme="dark"] .ea-table th {
    background: #0f1422;
    color: #94a3b8;
    border-bottom-color: #1e2638;
  }
  .ea-table tbody tr {
    border-bottom: 1px solid #f1f5f9;
    cursor: pointer;
    transition: background 0.15s ease;
    height: 56px;
    background: #ffffff;
  }
  .ea-table tbody tr:hover { background: #f8fafc; }
  .ea-table tbody tr.selected-row {
    background: #fdf2f8;
    border-left: 3px solid #d946ef;
  }
  [data-theme="dark"] .ea-table tbody tr,
  html[data-theme="dark"] .ea-table tbody tr {
    background: #131827;
    border-bottom-color: #1a2234;
  }
  [data-theme="dark"] .ea-table tbody tr:hover,
  html[data-theme="dark"] .ea-table tbody tr:hover {
    background: #171e30;
  }
  [data-theme="dark"] .ea-table tbody tr.selected-row,
  html[data-theme="dark"] .ea-table tbody tr.selected-row {
    background: #1b1428;
    border-left: 3px solid #d946ef;
  }
  .ea-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #1e293b;
    vertical-align: middle;
  }
  [data-theme="dark"] .ea-table td,
  html[data-theme="dark"] .ea-table td {
    color: #e2e8f0;
  }
  .ea-table td:first-child { padding-left: 16px; padding-right: 0; }
  .ea-table td:last-child { text-align: center; padding-right: 16px; }
  .ea-id-identity {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ea-status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
    min-width: 112px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .ea-status-sending {
    background: #dbeafe;
    color: #1d4ed8;
    border: 1px solid #93c5fd;
  }
  .ea-status-inbox {
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #cbd5e1;
  }
  [data-theme="dark"] .ea-status-sending,
  html[data-theme="dark"] .ea-status-sending {
    background: rgba(59, 130, 246, 0.18);
    color: #60a5fa;
    border-color: rgba(59, 130, 246, 0.35);
  }
  [data-theme="dark"] .ea-status-inbox,
  html[data-theme="dark"] .ea-status-inbox {
    background: rgba(148, 163, 184, 0.14);
    color: #cbd5e1;
    border-color: rgba(148, 163, 184, 0.25);
  }
  .ea-row-btn {
    border: none;
    background: transparent;
    color: #94a3b8;
    padding: 5px;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }
  .ea-row-btn.is-delete:hover {
    color: #ef4444;
    background: #fee2e2;
  }
  [data-theme="dark"] .ea-row-btn.is-delete:hover,
  html[data-theme="dark"] .ea-row-btn.is-delete:hover {
    background: rgba(239, 68, 68, 0.15);
  }
  .ea-pagination-wrap {
    border-top: 1px solid #e2e8f0;
    background: #ffffff;
    padding: 8px 16px;
  }
  [data-theme="dark"] .ea-pagination-wrap,
  html[data-theme="dark"] .ea-pagination-wrap {
    border-top-color: #1e2638;
    background: #0f1422;
  }
  .ea-empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 56px 20px;
    color: #94a3b8;
    font-size: 13px;
  }
  /* ── CARD VIEW ── */
  .ea-shell .clp-list-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 16px;
    padding: 4px 0;
    width: 100%;
  }
  .ea-shell .clp-list-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: var(--clp-card-shadow);
  }
  .ea-shell .clp-list-card:hover {
    border-color: var(--clp-primary);
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  }
  .ea-shell .clp-list-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
  }
  .ea-shell .clp-list-card-avatar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }
  .ea-shell .clp-list-card-title {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    line-height: 1.25;
    margin-bottom: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ea-shell .clp-list-card-subtitle {
    font-size: 12px;
    color: var(--clp-text-muted);
    word-break: break-all;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ea-shell .clp-list-card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
  }
  .ea-shell .clp-list-card-detail {
    font-size: 12px;
    color: var(--clp-text-muted);
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .ea-shell .clp-list-card-detail-val {
    font-weight: 600;
    color: var(--clp-text-primary);
    text-align: right;
  }
  .ea-shell .clp-list-card-footer {
    margin-top: auto;
    padding-top: 10px;
    border-top: 1px solid var(--clp-border-subtle);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .ea-shell .clp-list-card-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11.5px;
    color: var(--clp-text-muted);
    font-weight: 600;
  }

  /* ── KANBAN VIEW ── */
  .ea-shell .clp-kanban-board {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 4px 2px 12px;
    align-items: flex-start;
    min-height: 260px;
  }
  .ea-shell .clp-kanban-column {
    flex: 0 0 290px;
    min-width: 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    max-height: 62vh;
  }
  .ea-shell .clp-kanban-column-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    flex-shrink: 0;
  }
  .ea-shell .clp-kanban-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 20px;
    padding: 0 6px;
    border-radius: 6px;
    background: var(--clp-primary-tint, #eff6ff);
    color: var(--clp-primary, #2563eb);
    font-size: 11px;
    font-weight: 700;
  }
  .ea-shell .clp-kanban-cards {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .ea-shell .clp-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 11px 12px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 6px;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .ea-shell .clp-kanban-card:hover {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
  }
  .ea-shell .clp-kanban-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  .ea-shell .clp-kanban-card-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1;
  }
  .ea-shell .clp-kanban-card-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ea-shell .clp-kanban-card-meta {
    font-size: 11.5px;
    color: var(--clp-text-muted, #94a3b8);
    font-family: 'JetBrains Mono', monospace;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ea-shell .clp-kanban-card-value {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-primary, #2563eb);
    padding-top: 2px;
  }
  .ea-shell .clp-kanban-empty {
    padding: 32px 16px;
    text-align: center;
    font-size: 13px;
    color: var(--clp-text-muted, #94a3b8);
  }

  /* ── REPORT VIEW ── */
  .ea-shell .clp-report-container {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    background: var(--clp-card-bg, #ffffff);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .ea-shell .clp-report-toolbar {
    padding: 10px 14px;
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    color: var(--clp-text-primary, #0f172a);
  }
  .ea-shell .clp-report-scroll {
    overflow-x: auto;
    width: 100%;
  }
  .ea-shell .clp-report-table {
    width: 100%;
    min-width: 600px;
    border-collapse: collapse;
  }
  .ea-shell .clp-report-table th {
    background: var(--clp-card-subtle, #f8fafc);
    padding: 10px 14px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary, #64748b);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    white-space: nowrap;
    text-align: left;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .ea-shell .clp-report-table td {
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
  }
  .ea-shell .clp-report-table tbody tr:last-child td {
    border-bottom: none;
  }
  .ea-shell .clp-report-table tbody tr {
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .ea-shell .clp-report-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  @media (max-width: 1024px) {
    .ea-filter-card { flex-wrap: wrap; }
    .ea-filter-inputs, .ea-filter-right { width: 100%; flex-wrap: wrap; }
    [data-theme="dark"] h1.ea-page-title,
    html[data-theme="dark"] h1.ea-page-title,
    [data-theme="dark"] .ea-page-title,
    html[data-theme="dark"] .ea-page-title { font-size: 20px; }
    [data-theme="dark"] .ea-page-subtitle,
    html[data-theme="dark"] .ea-page-subtitle { font-size: 12px; }
  }
  @media (max-width: 599px) {
    .ea-body { padding: 12px; }
    h1.ea-page-title,
    .ea-page-title { font-size: 18px; }
    .ea-page-subtitle { font-size: 11px; }
    [data-theme="dark"] h1.ea-page-title,
    html[data-theme="dark"] h1.ea-page-title,
    [data-theme="dark"] .ea-page-title,
    html[data-theme="dark"] .ea-page-title { font-size: 17px; }
    [data-theme="dark"] .ea-page-subtitle,
    html[data-theme="dark"] .ea-page-subtitle { font-size: 11px; }
  }
`;

const ListEmail = () => {
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filterId, setFilterId] = useState("");
  const [filterDomain, setFilterDomain] = useState("");
  const [filterAppendTo, setFilterAppendTo] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortField, setSortField] = useState("id");
  const [sortDir, setSortDir] = useState("desc");
  const [selected, setSelected] = useState([]);
  const [viewMode, setViewMode] = useState("table");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);

  useDocTypeCustomization(DOCTYPE_LABEL);

  const filterFieldOptions = [
    { value: "email_account_name", label: "ID / Account Name" },
    { value: "status", label: "Status" },
    { value: "email_address", label: "Email Address" },
    { value: "domain", label: "Domain" },
    { value: "company", label: "Company" },
    { value: "append_to", label: "Append To" },
  ];

  const operatorOptions = [
    { value: "contains", label: "Contains" },
    { value: "not_contains", label: "Does not contain" },
    { value: "equals", label: "Equals" },
    { value: "not_equals", label: "Not equals" },
    { value: "starts_with", label: "Starts with" },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchEmails = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/email-accounts/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        throw new Error("Failed to fetch email accounts");
      }
      const data = await res.json();
      setEmails(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmails(true);
  }, [fetchEmails]);

  const getAppendToText = (email) => {
    if (!Array.isArray(email.imap_folder)) return "";
    return email.imap_folder
      .map((f) => f?.append_to || "")
      .filter(Boolean)
      .join(", ");
  };

  const getStatusLabel = (email) => (email.enable_outgoing ? "Default Sending" : "Inbox");

  const handleAddAdvFilter = () => {
    setAdvancedFilters((prev) => [
      ...prev,
      { field: "email_account_name", operator: "contains", value: "" },
    ]);
  };

  const handleAdvFilterChange = (idx, key, val) => {
    setAdvancedFilters((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: val };
      if (key === "field") next[idx].value = "";
      return next;
    });
  };

  const handleRemoveAdvFilter = (idx) => {
    setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx));
  };

  const filtered = emails
    .filter((email) => {
      const displayName = email.email_account_name || "New Account";
      const statusLabel = getStatusLabel(email);
      const appendText = getAppendToText(email);

      if (filterStatus === "sending" && !email.enable_outgoing) return false;
      if (filterStatus === "inbox" && email.enable_outgoing) return false;

      if (filterId) {
        const q = filterId.toLowerCase();
        const matchesId =
          displayName.toLowerCase().includes(q) ||
          String(email.id || "").toLowerCase().includes(q) ||
          (email.email_address || "").toLowerCase().includes(q);
        if (!matchesId) return false;
      }

      if (filterDomain && !(email.domain || "").toLowerCase().includes(filterDomain.toLowerCase())) {
        return false;
      }

      if (filterAppendTo && !appendText.toLowerCase().includes(filterAppendTo.toLowerCase())) {
        return false;
      }

      return advancedFilters.every((af) => {
        let raw = "";
        if (af.field === "status") raw = statusLabel;
        else if (af.field === "append_to") raw = appendText;
        else if (af.field === "email_account_name") raw = displayName;
        else raw = email[af.field] ?? "";

        const sVal = String(raw).toLowerCase();
        const tVal = String(af.value || "").toLowerCase();
        if (!tVal) return true;
        if (af.operator === "contains") return sVal.includes(tVal);
        if (af.operator === "not_contains") return !sVal.includes(tVal);
        if (af.operator === "equals") return sVal === tVal;
        if (af.operator === "not_equals") return sVal !== tVal;
        if (af.operator === "starts_with") return sVal.startsWith(tVal);
        return true;
      });
    })
    .sort((a, b) => {
      let av = a[sortField];
      let bv = b[sortField];
      if (sortField === "status") {
        av = getStatusLabel(a);
        bv = getStatusLabel(b);
      } else if (sortField === "email_account_name") {
        av = a.email_account_name || "New Account";
        bv = b.email_account_name || "New Account";
      }
      if (sortField === "id") {
        const na = Number(av || 0);
        const nb = Number(bv || 0);
        return sortDir === "asc" ? na - nb : nb - na;
      }
      const sa = (av ?? "").toString().toLowerCase();
      const sb = (bv ?? "").toString().toLowerCase();
      return sortDir === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
    });

  const paginatedEmails = paginateItems(filtered, __pgPage, __pgSize);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <span style={{ color: "#94a3b8", fontSize: 10 }}> ↕</span>;
    return <span style={{ color: "#2563eb", fontSize: 10 }}>{sortDir === "asc" ? " ↑" : " ↓"}</span>;
  };

  const toggleSelect = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () =>
    setSelected(
      selected.length === filtered.length && filtered.length > 0 ? [] : filtered.map((p) => p.id)
    );

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    const confirmed = await confirmAction(
      "Are you sure you want to delete this email account?",
      { title: "Confirm Deletion", doctype: DOCTYPE_ID, isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    try {
      await axios.delete(`${API_BASE_URL}/email-accounts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmails((prev) => prev.filter((item) => item.id !== id));
      setSelected((prev) => prev.filter((x) => x !== id));
      window.alert("Email Account Deleted Successfully!", DOCTYPE_LABEL);
    } catch (err) {
      console.error("Error deleting email account:", err);
      window.alert(
        err.response?.data?.detail || "Failed to delete email account. Please try again.",
        DOCTYPE_LABEL
      );
    }
  };

  const handleDeleteSelected = async () => {
    const confirmed = await confirmAction(
      `Are you sure you want to delete ${selected.length} selected email accounts?`,
      { title: "Confirm Deletion", doctype: DOCTYPE_ID, isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const config = { headers: { Authorization: `Bearer ${token}` } };
    try {
      await Promise.all(
        selected.map((id) => axios.delete(`${API_BASE_URL}/email-accounts/${id}`, config))
      );
      setEmails((prev) => prev.filter((item) => !selected.includes(item.id)));
      setSelected([]);
      window.alert("Selected Email Accounts Deleted Successfully!", DOCTYPE_LABEL);
    } catch (err) {
      console.error("Error deleting selected email accounts:", err);
      window.alert(
        err.response?.data?.detail || "Failed to delete some email accounts.",
        DOCTYPE_LABEL
      );
    }
  };

  const getInitials = (email) => {
    const src = (email.email_account_name || email.email_address || "EA").trim();
    const parts = src.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return src.slice(0, 2).toUpperCase();
  };

  const hasBasicFilter = Boolean(filterId || filterDomain || filterAppendTo || filterStatus !== "all");

  const kanbanColumns = [
    { key: "Default Sending", items: filtered.filter((e) => Boolean(e.enable_outgoing)) },
    { key: "Inbox", items: filtered.filter((e) => !e.enable_outgoing) },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="clp-page ea-shell" data-doctype={DOCTYPE_ID}>
        <div className="ea-body">
          {/* Top Toolbar */}
          <div className="ea-toolbar">
            <div className="ea-title-wrap">
              <h1 className="ea-page-title">
                {pluralize(getDoctypeAlias(DOCTYPE_LABEL))}
              </h1>
              <span className="ea-page-subtitle">
                Manage and track your email accounts
              </span>
            </div>

            <div className="ea-toolbar-actions">
              <select
                className="clp-view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                aria-label="View Mode"
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="ea-icon-btn"
                onClick={() => fetchEmails(true)}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="ea-icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Options"
                >
                  <MoreHorizontal size={16} />
                </button>
                {showMoreMenu && (
                  <div className="clp-more-dropdown-menu">
                    {viewMode === "report" && (
                      <div
                        role="button"
                        tabIndex={0}
                        className="clp-more-dropdown-item"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowExportModal(true);
                        }}
                      >
                        <span>⤓ Export Report</span>
                      </div>
                    )}
                    <div
                      role="button"
                      tabIndex={0}
                      className="clp-more-dropdown-item"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowCustomizeModal(true);
                      }}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </div>
                  </div>
                )}
              </div>

              {selected.length > 0 && (
                <button
                  type="button"
                  className="ea-delete-pill"
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={13} />
                  Delete Selected ({selected.length})
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => navigate("/email-accounts/new")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Email Account
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="ea-filter-card">
            <div className="ea-filter-inputs">
              <input
                type="text"
                className="ea-filter-input"
                placeholder="ID"
                value={filterId}
                onChange={(e) => {
                  setFilterId(e.target.value);
                  __setPgPage(1);
                }}
              />
              <input
                type="text"
                className="ea-filter-input"
                placeholder="Domain"
                value={filterDomain}
                onChange={(e) => {
                  setFilterDomain(e.target.value);
                  __setPgPage(1);
                }}
              />
              <input
                type="text"
                className="ea-filter-input"
                placeholder="Append To"
                value={filterAppendTo}
                onChange={(e) => {
                  setFilterAppendTo(e.target.value);
                  __setPgPage(1);
                }}
              />
              <select
                className="ea-filter-select"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  __setPgPage(1);
                }}
              >
                <option value="all">All Status</option>
                <option value="sending">Default Sending</option>
                <option value="inbox">Inbox</option>
              </select>

              {hasBasicFilter && (
                <button
                  type="button"
                  className="ea-clear-btn"
                  onClick={() => {
                    setFilterId("");
                    setFilterDomain("");
                    setFilterAppendTo("");
                    setFilterStatus("all");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="ea-filter-right">
              <select
                className="ea-sort-select"
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
                aria-label="Sort Email Accounts"
              >
                <option value="id">Last Updated On</option>
                <option value="email_account_name">ID</option>
                <option value="status">Status</option>
                <option value="email_address">Email Address</option>
                <option value="domain">Domain</option>
              </select>

              <button
                type="button"
                className={`ea-icon-btn ea-filter-adv-btn ${showAdvancedFilters || advancedFilters.length > 0 ? "is-active" : ""
                  }`}
                title="Advanced Filters"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span style={{ fontSize: "12px", fontWeight: 600 }}>
                  Filter {advancedFilters.length > 0 ? `(${advancedFilters.length})` : ""}
                </span>
              </button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="ea-af-panel">
              <div className="ea-af-header">
                <h3 className="ea-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="ea-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ×
                </button>
              </div>
              <div>
                {advancedFilters.length === 0 ? (
                  <div className="ea-af-empty">No advanced filters applied. Add one below.</div>
                ) : (
                  <div className="ea-af-list">
                    {advancedFilters.map((af, idx) => (
                      <div key={idx} className="ea-af-row">
                        <select
                          className="ea-af-select"
                          value={af.field}
                          onChange={(e) => handleAdvFilterChange(idx, "field", e.target.value)}
                        >
                          {filterFieldOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          className="ea-af-select"
                          value={af.operator}
                          onChange={(e) => handleAdvFilterChange(idx, "operator", e.target.value)}
                        >
                          {operatorOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {af.field === "status" ? (
                          <select
                            className="ea-af-input"
                            value={af.value}
                            onChange={(e) => handleAdvFilterChange(idx, "value", e.target.value)}
                          >
                            <option value="">Select Status...</option>
                            <option value="Default Sending">Default Sending</option>
                            <option value="Inbox">Inbox</option>
                          </select>
                        ) : (
                          <input
                            type="text"
                            className="ea-af-input"
                            value={af.value}
                            onChange={(e) => handleAdvFilterChange(idx, "value", e.target.value)}
                            placeholder="Value..."
                          />
                        )}
                        <button
                          type="button"
                          className="ea-af-remove"
                          onClick={() => handleRemoveAdvFilter(idx)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="ea-af-actions">
                  <button type="button" className="ea-af-add-btn" onClick={handleAddAdvFilter}>
                    + Add a Filter
                  </button>
                  {advancedFilters.length > 0 && (
                    <button
                      type="button"
                      className="ea-af-clear-btn"
                      onClick={() => setAdvancedFilters([])}
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="ea-table-wrapper">
            {loading ? (
              <div className="ea-table-card">
                <div className="ea-empty-state">Loading email accounts...</div>
              </div>
            ) : error ? (
              <div className="ea-table-card">
                <div className="ea-empty-state" style={{ color: "#ef4444" }}>
                  {error}
                </div>
              </div>
            ) : viewMode === "kanban" ? (
              <div className="clp-kanban-board">
                {kanbanColumns.map((col) => (
                  <div key={col.key} className="clp-kanban-column">
                    <div className="clp-kanban-column-header">
                      <span>{col.key}</span>
                      <span className="clp-kanban-count">{col.items.length}</span>
                    </div>
                    <div className="clp-kanban-cards">
                      {col.items.length === 0 ? (
                        <div className="clp-kanban-empty">No email accounts</div>
                      ) : (
                        col.items.map((email) => (
                          <div
                            key={email.id}
                            className="clp-kanban-card"
                            onClick={() => navigate(`/email-accounts/${email.id}`)}
                          >
                            <div className="clp-kanban-card-header">
                              <div className="clp-kanban-card-content">
                                <div className="clp-kanban-card-title">
                                  {email.email_account_name || "New Account"}
                                </div>
                                <div className="clp-kanban-card-meta">
                                  {email.email_address || "—"} {email.domain ? `· ${email.domain}` : ""}
                                </div>
                                <div className="clp-kanban-card-value">
                                  #{email.id} · {getStatusLabel(email)}
                                </div>
                              </div>
                              <button
                                type="button"
                                className="ea-row-btn is-delete"
                                onClick={(e) => handleDelete(email.id, e)}
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : viewMode === "report" ? (
              <div className="clp-report-container">
                <div className="clp-report-toolbar">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    Email Accounts Report ({filtered.length})
                  </span>
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    style={{ height: 32, padding: "0 12px", fontSize: 12 }}
                    onClick={() => setShowExportModal(true)}
                  >
                    ⤓ Export Report
                  </button>
                </div>
                <div className="clp-report-scroll">
                  <table className="clp-report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Status</th>
                        <th>Email Address</th>
                        <th>Domain</th>
                        <th>Company</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="clp-kanban-empty">
                            No email accounts found
                          </td>
                        </tr>
                      ) : (
                        filtered.map((email) => (
                          <tr
                            key={email.id}
                            onClick={() => navigate(`/email-accounts/${email.id}`)}
                          >
                            <td style={{ fontWeight: 600 }}>
                              {email.email_account_name || "New Account"}
                            </td>
                            <td>
                              <span
                                className={`ea-status-badge ${email.enable_outgoing ? "ea-status-sending" : "ea-status-inbox"
                                  }`}
                              >
                                {getStatusLabel(email)}
                              </span>
                            </td>
                            <td>{email.email_address}</td>
                            <td>{email.domain || "—"}</td>
                            <td>{email.company || "—"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : viewMode === "card" ? (
              <div className="clp-list-card-grid">
                {paginatedEmails.length === 0 ? (
                  <div className="ea-table-card" style={{ gridColumn: "1 / -1" }}>
                    <div className="ea-empty-state">
                      <span>No email accounts found</span>
                      <button
                        type="button"
                        className="primary-btn-3d clp-save-btn-compact"
                        onClick={() => navigate("/email-accounts/new")}
                      >
                        <div className="button-outer">
                          <div className="button-inner">
                            <span>
                              <Plus size={14} strokeWidth={2.5} />
                              Add Email Account
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  paginatedEmails.map((email) => (
                    <div
                      key={email.id}
                      className="clp-list-card"
                      onClick={() => navigate(`/email-accounts/${email.id}`)}
                    >
                      <div className="clp-list-card-header">
                        <div className="clp-list-card-avatar-wrap">
                          <div className="clp-jl-avatar">{getInitials(email)}</div>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="clp-list-card-title">
                              {email.email_account_name || "New Account"}
                            </div>
                            <div className="clp-list-card-subtitle">{email.email_address}</div>
                          </div>
                        </div>
                        <span
                          className={`ea-status-badge ${email.enable_outgoing ? "ea-status-sending" : "ea-status-inbox"
                            }`}
                        >
                          {getStatusLabel(email)}
                        </span>
                      </div>
                      <div className="clp-list-card-body">
                        <div className="clp-list-card-detail">
                          <span>Domain:</span>
                          <span className="clp-list-card-detail-val">{email.domain || "—"}</span>
                        </div>
                        <div className="clp-list-card-detail">
                          <span>Company:</span>
                          <span className="clp-list-card-detail-val">{email.company || "—"}</span>
                        </div>
                      </div>
                      <div className="clp-list-card-footer">
                        <span className="clp-list-card-id">#{email.id}</span>
                        <button
                          type="button"
                          className="ea-row-btn is-delete"
                          onClick={(e) => handleDelete(email.id, e)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="ea-table-card">
                <div className="ea-meta-strip">
                  <span>
                    {filtered.length} of {emails.length} records
                    {selected.length > 0 && (
                      <span style={{ color: "#2563eb", marginLeft: 8, fontWeight: 600 }}>
                        ({selected.length} selected)
                      </span>
                    )}
                  </span>
                </div>

                {filtered.length === 0 ? (
                  <div className="ea-empty-state">
                    <svg
                      width="40"
                      height="40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      viewBox="0 0 24 24"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <polyline points="3 7 12 13 21 7" />
                    </svg>
                    <span>No email accounts found</span>
                    <button
                      type="button"
                      className="primary-btn-3d clp-save-btn-compact"
                      onClick={() => navigate("/email-accounts/new")}
                    >
                      <div className="button-outer">
                        <div className="button-inner">
                          <span>
                            <Plus size={14} strokeWidth={2.5} />
                            Add Email Account
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="ea-table-scroll">
                    <table className="ea-table">
                      <thead>
                        <tr>
                          <th>
                            <input
                              type="checkbox"
                              className="clp-jl-checkbox"
                              checked={selected.length === filtered.length && filtered.length > 0}
                              onChange={toggleAll}
                            />
                          </th>
                          <th className="sortable" onClick={() => toggleSort("email_account_name")}>
                            ID {renderSortIcon("email_account_name")}
                          </th>
                          <th className="sortable" onClick={() => toggleSort("status")}>
                            Status {renderSortIcon("status")}
                          </th>
                          <th className="sortable" onClick={() => toggleSort("email_address")}>
                            Email Address {renderSortIcon("email_address")}
                          </th>
                          <th className="sortable" onClick={() => toggleSort("domain")}>
                            Domain {renderSortIcon("domain")}
                          </th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedEmails.map((email) => (
                          <tr
                            key={email.id}
                            className={selected.includes(email.id) ? "selected-row" : ""}
                            onClick={() => navigate(`/email-accounts/${email.id}`)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="clp-jl-checkbox"
                                checked={selected.includes(email.id)}
                                onChange={() => toggleSelect(email.id)}
                              />
                            </td>
                            <td>
                              <div className="ea-id-identity">
                                <div className="clp-jl-avatar">{getInitials(email)}</div>
                                <span className="clp-jl-name">
                                  {email.email_account_name || "New Account"}
                                </span>
                              </div>
                            </td>
                            <td>
                              <span
                                className={`ea-status-badge clp-jl-status-badge ${email.enable_outgoing ? "ea-status-sending" : "ea-status-inbox"
                                  }`}
                              >
                                {getStatusLabel(email)}
                              </span>
                            </td>
                            <td>
                              <span className="clp-jl-text">{email.email_address}</span>
                            </td>
                            <td>
                              <span className="clp-jl-text">{email.domain || "—"}</span>
                            </td>
                            <td onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="ea-row-btn is-delete"
                                onClick={(e) => handleDelete(email.id, e)}
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="ea-pagination-wrap">
                  <PaginationBar
                    totalItems={(filtered || []).length}
                    currentPage={__pgPage}
                    pageSize={__pgSize}
                    onPageChange={__setPgPage}
                    onPageSizeChange={__setPgSize}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Email Accounts Report"
        data={filtered}
        columns={[
          { key: "id", label: "ID" },
          { key: "email_account_name", label: "Account Name" },
          { key: "email_address", label: "Email Address" },
          { key: "domain", label: "Domain" },
          { key: "company", label: "Company" },
          { key: "enable_outgoing", label: "Outgoing Enabled" },
          { key: "enable_incoming", label: "Incoming Enabled" },
        ]}
      />
    </>
  );
};

export default ListEmail;
