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

const DOCTYPE_ID = "FiscalYear";
const DOCTYPE_LABEL = "Fiscal Year";

const css = `
  .fy-shell {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: #f8fafc;
    color: #0f172a;
    font-family: 'Inter', sans-serif;
    overflow: hidden;
  }
  [data-theme="dark"] .fy-shell,
  html[data-theme="dark"] .fy-shell {
    background: #0b0e17;
    color: #f8fafc;
  }
  .fy-body {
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
  [data-theme="dark"] .fy-body,
  html[data-theme="dark"] .fy-body {
    background: #0b0e17;
  }
  .fy-toolbar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .fy-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  h1.fy-page-title.clp-jl-title,
  .fy-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 26px !important;
    font-weight: 800 !important;
    color: #0f172a;
    letter-spacing: -0.02em !important;
    margin: 0;
  }
  [data-theme="dark"] h1.fy-page-title.clp-jl-title,
  [data-theme="dark"] .fy-page-title,
  html[data-theme="dark"] h1.fy-page-title.clp-jl-title,
  html[data-theme="dark"] .fy-page-title {
    color: #ffffff;
  }
  .fy-page-subtitle {
    font-family: 'Inter', sans-serif !important;
    font-size: 13px !important;
    color: #64748b;
    font-weight: 500 !important;
    margin: 0;
  }
  [data-theme="dark"] .fy-page-subtitle,
  html[data-theme="dark"] .fy-page-subtitle {
    color: #94a3b8;
  }
  .fy-toolbar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .fy-view-dropdown {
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
  .fy-view-dropdown:hover {
    border-color: #94a3b8;
    background: #f1f5f9;
    color: #0f172a;
  }
  [data-theme="dark"] .fy-view-dropdown,
  html[data-theme="dark"] .fy-view-dropdown {
    background: #151b2b;
    border-color: #263044;
    color: #f8fafc;
    box-shadow: none;
  }
  [data-theme="dark"] .fy-view-dropdown:hover,
  html[data-theme="dark"] .fy-view-dropdown:hover {
    border-color: #3b4d6e;
    background: #1a2236;
    color: #ffffff;
  }
  .fy-icon-btn {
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
  .fy-icon-btn:hover {
    border-color: #94a3b8 !important;
    color: #0f172a !important;
    background: #f1f5f9 !important;
  }
  [data-theme="dark"] .fy-icon-btn,
  html[data-theme="dark"] .fy-icon-btn {
    background: #151b2b !important;
    border-color: #263044 !important;
    color: #94a3b8 !important;
    box-shadow: none;
  }
  [data-theme="dark"] .fy-icon-btn:hover,
  html[data-theme="dark"] .fy-icon-btn:hover {
    background: #1e293b !important;
    color: #ffffff !important;
    border-color: #3b4d6e !important;
  }
  .fy-shell .primary-btn-3d {
    border-radius: 8px !important;
  }
  .fy-shell .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 13px !important;
    clip-path: inset(0 0 0 0 round 8px) !important;
  }
  .fy-shell .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
    font-weight: 700 !important;
  }
  .fy-delete-pill {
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
  .fy-delete-pill:hover {
    background: #dc2626;
  }
  .fy-filter-card {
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
  [data-theme="dark"] .fy-filter-card,
  html[data-theme="dark"] .fy-filter-card {
    background: #151d27;
    border-color: #1e2638;
    box-shadow: none;
  }
  .fy-filter-inputs {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
    flex: 1;
    min-width: 0;
  }
  .fy-filter-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .fy-filter-input {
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
    width: 170px;
    flex-shrink: 1;
    min-width: 100px;
    box-sizing: border-box;
    transition: all 0.2s;
  }
  .fy-filter-input::placeholder { color: #94a3b8; }
  .fy-filter-input:focus {
    border-color: #d946ef;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
  }
  [data-theme="dark"] .fy-filter-input,
  html[data-theme="dark"] .fy-filter-input {
    background: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  [data-theme="dark"] .fy-filter-input::placeholder,
  html[data-theme="dark"] .fy-filter-input::placeholder { color: #64748b; }
  [data-theme="dark"] .fy-filter-input:focus,
  html[data-theme="dark"] .fy-filter-input:focus {
    background: #0b0e17;
    border-color: #d946ef;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2);
  }
  .fy-filter-select,
  .fy-sort-select {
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
  .fy-sort-select {
    min-width: 150px;
    font-weight: 600;
  }
  .fy-filter-select {
    min-width: 125px;
  }
  .fy-filter-select:focus,
  .fy-sort-select:focus {
    border-color: #d946ef;
    background-color: #ffffff;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
  }
  [data-theme="dark"] .fy-filter-select,
  [data-theme="dark"] .fy-sort-select,
  html[data-theme="dark"] .fy-filter-select,
  html[data-theme="dark"] .fy-sort-select {
    background-color: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  .fy-filter-adv-btn {
    width: auto !important;
    height: 36px !important;
    padding: 0 10px !important;
    gap: 6px !important;
  }
  .fy-filter-adv-btn.is-active {
    background: rgba(56, 189, 248, 0.1) !important;
    border-color: #38bdf8 !important;
    color: #0284c7 !important;
  }
  [data-theme="dark"] .fy-filter-adv-btn.is-active,
  html[data-theme="dark"] .fy-filter-adv-btn.is-active {
    color: #38bdf8 !important;
  }
  .fy-clear-btn {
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
  .fy-clear-btn:hover {
    background: rgba(244, 114, 182, 0.1);
  }
  .fy-af-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    margin-top: -4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    flex-shrink: 0;
  }
  [data-theme="dark"] .fy-af-panel,
  html[data-theme="dark"] .fy-af-panel {
    background: #131827;
    border-color: #1e2638;
    box-shadow: none;
  }
  .fy-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .fy-af-title {
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
  }
  [data-theme="dark"] .fy-af-title,
  html[data-theme="dark"] .fy-af-title { color: #ffffff; }
  .fy-af-close {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 20px;
    cursor: pointer;
  }
  .fy-af-close:hover { color: #0f172a; }
  [data-theme="dark"] .fy-af-close:hover,
  html[data-theme="dark"] .fy-af-close:hover { color: #f8fafc; }
  .fy-af-empty { font-size: 13px; color: #64748b; margin-bottom: 12px; }
  .fy-af-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
  .fy-af-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .fy-af-select, .fy-af-input {
    height: 36px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    color: #0f172a;
    font-size: 13px;
    padding: 0 10px;
    outline: none;
  }
  .fy-af-select:focus, .fy-af-input:focus { border-color: #d946ef; }
  [data-theme="dark"] .fy-af-select,
  [data-theme="dark"] .fy-af-input,
  html[data-theme="dark"] .fy-af-select,
  html[data-theme="dark"] .fy-af-input {
    background: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  .fy-af-remove {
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
  .fy-af-remove:hover { background: #ef4444; color: #ffffff; }
  .fy-af-actions { display: flex; justify-content: space-between; align-items: center; }
  .fy-af-add-btn {
    background: transparent;
    color: #0284c7;
    border: 1px dashed #38bdf8;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .fy-af-add-btn:hover { background: rgba(56, 189, 248, 0.1); }
  [data-theme="dark"] .fy-af-add-btn,
  html[data-theme="dark"] .fy-af-add-btn { color: #38bdf8; }
  .fy-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .fy-bulk-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-radius: 10px;
    background: var(--clp-primary-tint);
    border: 1px solid var(--clp-primary);
    font-size: 12.5px;
    font-weight: 600;
    flex-shrink: 0;
  }
  .fy-table-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .fy-table-card {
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
  [data-theme="dark"] .fy-table-card,
  html[data-theme="dark"] .fy-table-card {
    background: #131827;
    border-color: #1e2638;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
  }
  .fy-meta-strip {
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
  [data-theme="dark"] .fy-meta-strip,
  html[data-theme="dark"] .fy-meta-strip {
    background: #131827;
    border-bottom-color: #1e2638;
    color: #94a3b8;
  }
  .fy-table-scroll {
    overflow-x: auto;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }
  .fy-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
  }
  .fy-table thead {
    background: #f1f5f9;
    border-bottom: 1px solid #e2e8f0;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .fy-table th {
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
  .fy-table th.sortable { cursor: pointer; }
  .fy-table th.sortable:hover { color: #2563eb; }
  .fy-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
  .fy-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }
  [data-theme="dark"] .fy-table thead,
  [data-theme="dark"] .fy-table th,
  html[data-theme="dark"] .fy-table thead,
  html[data-theme="dark"] .fy-table th {
    background: #0f1422;
    color: #94a3b8;
    border-bottom-color: #1e2638;
  }
  .fy-table tbody tr {
    border-bottom: 1px solid #f1f5f9;
    cursor: pointer;
    transition: background 0.15s ease;
    height: 56px;
    background: #ffffff;
  }
  .fy-table tbody tr:hover {
    background: #f8fafc;
  }
  .fy-table tbody tr.selected-row {
    background: #fdf2f8;
    border-left: 3px solid #d946ef;
  }
  [data-theme="dark"] .fy-table tbody tr,
  html[data-theme="dark"] .fy-table tbody tr {
    background: #131827;
    border-bottom-color: #1a2234;
  }
  [data-theme="dark"] .fy-table tbody tr:hover,
  html[data-theme="dark"] .fy-table tbody tr:hover {
    background: #171e30;
  }
  [data-theme="dark"] .fy-table tbody tr.selected-row,
  html[data-theme="dark"] .fy-table tbody tr.selected-row {
    background: #1b1428;
    border-left: 3px solid #d946ef;
  }
  .fy-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #1e293b;
    vertical-align: middle;
  }
  [data-theme="dark"] .fy-table td,
  html[data-theme="dark"] .fy-table td {
    color: #e2e8f0;
  }
  .fy-table td:first-child { padding-left: 16px; padding-right: 0; }
  .fy-table td:last-child { text-align: center; padding-right: 16px; }
  .fy-id-identity {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .fy-status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
    min-width: 90px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .fy-status-enabled {
    background: #dcfce7;
    color: #15803d;
    border: 1px solid #86efac;
  }
  .fy-status-disabled {
    background: #fee2e2;
    color: #b91c1c;
    border: 1px solid #fca5a5;
  }
  [data-theme="dark"] .fy-status-enabled,
  html[data-theme="dark"] .fy-status-enabled {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.3);
  }
  [data-theme="dark"] .fy-status-disabled,
  html[data-theme="dark"] .fy-status-disabled {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.3);
  }
  .fy-row-btn {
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
  .fy-row-btn.is-delete:hover {
    color: #ef4444;
    background: #fee2e2;
  }
  [data-theme="dark"] .fy-row-btn.is-delete:hover,
  html[data-theme="dark"] .fy-row-btn.is-delete:hover {
    background: rgba(239, 68, 68, 0.15);
  }
  .fy-pagination-wrap {
    border-top: 1px solid #e2e8f0;
    background: #ffffff;
    padding: 8px 16px;
  }
  [data-theme="dark"] .fy-pagination-wrap,
  html[data-theme="dark"] .fy-pagination-wrap {
    border-top-color: #1e2638;
    background: #0f1422;
  }
  .fy-empty-state {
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
  .fy-shell .clp-list-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 4px 0;
    width: 100%;
  }
  .fy-shell .clp-list-card {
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
  .fy-shell .clp-list-card:hover {
    border-color: var(--clp-primary);
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  }
  .fy-shell .clp-list-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
  }
  .fy-shell .clp-list-card-avatar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }
  .fy-shell .clp-list-card-title {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    line-height: 1.25;
    margin-bottom: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fy-shell .clp-list-card-subtitle {
    font-size: 12px;
    color: var(--clp-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fy-shell .clp-list-card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
  }
  .fy-shell .clp-list-card-detail {
    font-size: 12px;
    color: var(--clp-text-muted);
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .fy-shell .clp-list-card-detail-val {
    font-weight: 600;
    color: var(--clp-text-primary);
    text-align: right;
  }
  .fy-shell .clp-list-card-footer {
    margin-top: auto;
    padding-top: 10px;
    border-top: 1px solid var(--clp-border-subtle);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .fy-shell .clp-list-card-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11.5px;
    color: var(--clp-text-muted);
    font-weight: 600;
  }

  /* ── KANBAN VIEW ── */
  .fy-shell .clp-kanban-board {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 4px 2px 12px;
    align-items: flex-start;
    min-height: 260px;
  }
  .fy-shell .clp-kanban-column {
    flex: 0 0 290px;
    min-width: 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    max-height: 62vh;
  }
  .fy-shell .clp-kanban-column-header {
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
  .fy-shell .clp-kanban-count {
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
  .fy-shell .clp-kanban-cards {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .fy-shell .clp-kanban-card {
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
  .fy-shell .clp-kanban-card:hover {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
  }
  .fy-shell .clp-kanban-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  .fy-shell .clp-kanban-card-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1;
  }
  .fy-shell .clp-kanban-card-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fy-shell .clp-kanban-card-meta {
    font-size: 11.5px;
    color: var(--clp-text-muted, #94a3b8);
    font-family: 'JetBrains Mono', monospace;
  }
  .fy-shell .clp-kanban-card-value {
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-primary, #2563eb);
    padding-top: 2px;
  }
  .fy-shell .clp-kanban-empty {
    padding: 32px 16px;
    text-align: center;
    font-size: 13px;
    color: var(--clp-text-muted, #94a3b8);
  }

  /* ── REPORT VIEW ── */
  .fy-shell .clp-report-container {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    background: var(--clp-card-bg, #ffffff);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .fy-shell .clp-report-toolbar {
    padding: 10px 14px;
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    color: var(--clp-text-primary, #0f172a);
  }
  .fy-shell .clp-report-scroll {
    overflow-x: auto;
    width: 100%;
  }
  .fy-shell .clp-report-table {
    width: 100%;
    min-width: 600px;
    border-collapse: collapse;
  }
  .fy-shell .clp-report-table th {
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
  .fy-shell .clp-report-table td {
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
  }
  .fy-shell .clp-report-table tbody tr:last-child td {
    border-bottom: none;
  }
  .fy-shell .clp-report-table tbody tr {
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .fy-shell .clp-report-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  @media (max-width: 1024px) {
    h1.fy-page-title.clp-jl-title, .fy-page-title { font-size: 20px !important; }
    .fy-page-subtitle { font-size: 12px !important; }
    .fy-filter-card { flex-wrap: wrap; }
    .fy-filter-inputs, .fy-filter-right { width: 100%; flex-wrap: wrap; }
  }
  @media (max-width: 599px) {
    h1.fy-page-title.clp-jl-title, .fy-page-title { font-size: 17px !important; }
    .fy-page-subtitle { font-size: 11px !important; }
    .fy-body { padding: 12px; }
  }
`;

const FiscalYearList = () => {
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);
    const [__pgPage, __setPgPage] = useState(1);
    const [__pgSize, __setPgSize] = useGlobalPageSize();
    const [fiscalYears, setFiscalYears] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterEnabled, setFilterEnabled] = useState("all");
    const [sortField, setSortField] = useState("year_name");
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
        { value: "year_name", label: "Year Name / ID" },
        { value: "status", label: "Status" },
        { value: "year_start_date", label: "Year Start Date" },
        { value: "year_end_date", label: "Year End Date" },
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

    const fetchFiscalYears = useCallback((showSpinner = true) => {
        if (showSpinner) setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        axios
            .get(`${API_BASE_URL}/fiscal-years/`, {
                params: { limit: 200 },
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            .then((res) => setFiscalYears(Array.isArray(res.data) ? res.data : res.data?.data || []))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        let cancelled = false;
        axios
            .get(`${API_BASE_URL}/fiscal-years/`, {
                params: { limit: 200 },
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            .then((res) => {
                if (!cancelled) setFiscalYears(Array.isArray(res.data) ? res.data : res.data?.data || []);
            })
            .catch((err) => console.error(err))
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const handleAddAdvFilter = () => {
        setAdvancedFilters((prev) => [...prev, { field: "year_name", operator: "contains", value: "" }]);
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

    const filtered = fiscalYears
        .filter((fy) => {
            if (filterEnabled === "enabled" && fy.disabled) return false;
            if (filterEnabled === "disabled" && !fy.disabled) return false;
            if (search && !(fy.year_name || "").toLowerCase().includes(search.toLowerCase())) return false;
            return advancedFilters.every((af) => {
                const raw =
                    af.field === "status"
                        ? fy.disabled
                            ? "Disabled"
                            : "Enabled"
                        : fy[af.field] ?? "";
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
            const av = (a[sortField] ?? "").toString().toLowerCase();
            const bv = (b[sortField] ?? "").toString().toLowerCase();
            return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
        });

    const paginatedFiscalYears = paginateItems(filtered, __pgPage, __pgSize);

    const toggleSort = (field) => {
        if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        else {
            setSortField(field);
            setSortDir("asc");
        }
    };

    const toggleSelect = (id) =>
        setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    const toggleAll = () =>
        setSelected(selected.length === filtered.length && filtered.length > 0 ? [] : filtered.map((p) => p.id));

    const renderSortIcon = (field) => {
        if (sortField !== field) return <span style={{ color: "#94a3b8", fontSize: 10 }}> ↕</span>;
        return <span style={{ color: "#2563eb", fontSize: 10 }}>{sortDir === "asc" ? " ↑" : " ↓"}</span>;
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!(await window.confirm("Are you sure you want to delete this fiscal year?", DOCTYPE_ID))) return;
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        axios
            .delete(`${API_BASE_URL}/fiscal-years/${id}`, config)
            .then(() => {
                setFiscalYears((prev) => prev.filter((fy) => fy.id !== id));
                setSelected((prev) => prev.filter((x) => x !== id));
                window.alert("Fiscal Year Deleted Successfully!", DOCTYPE_ID);
            })
            .catch((err) => {
                console.error("Error deleting fiscal year:", err);
                window.alert(err.response?.data?.detail || "Failed to delete fiscal year. Please try again.", DOCTYPE_ID);
            });
    };

    const handleDeleteSelected = async () => {
        if (!(await window.confirm(`Are you sure you want to delete ${selected.length} selected fiscal years?`, DOCTYPE_ID))) {
            return;
        }
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        try {
            await Promise.all(selected.map((id) => axios.delete(`${API_BASE_URL}/fiscal-years/${id}`, config)));
            setFiscalYears((prev) => prev.filter((p) => !selected.includes(p.id)));
            setSelected([]);
            window.alert("Selected Fiscal Years Deleted Successfully!", DOCTYPE_ID);
        } catch (err) {
            console.error("Error deleting fiscal years:", err);
            window.alert(err.response?.data?.detail || "Failed to delete some fiscal years. Please try again.", DOCTYPE_ID);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "—";
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return String(dateString);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const getInitials = (yearName) => {
        const clean = String(yearName || "FY").trim();
        return clean.slice(0, 2).toUpperCase();
    };

    const hasBasicFilter = Boolean(filterEnabled !== "all" || search);

    const kanbanColumns = [
        { key: "Enabled", items: filtered.filter((fy) => !fy.disabled) },
        { key: "Disabled", items: filtered.filter((fy) => fy.disabled) },
    ];

    return (
        <>
            <style>{css}</style>
            <div className="clp-page fy-shell" data-doctype={DOCTYPE_ID}>
                <div className="fy-body">
                    {/* Top Toolbar */}
                    <div className="fy-toolbar">
                        <div className="fy-title-wrap">
                            <h1 className="fy-page-title clp-jl-title">
                                {pluralize(getDoctypeAlias(DOCTYPE_LABEL))}
                            </h1>
                            <p className="fy-page-subtitle clp-jl-subtitle">Manage and track your fiscal years</p>
                        </div>

                        <div className="fy-toolbar-actions">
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
                                className="fy-icon-btn"
                                onClick={() => fetchFiscalYears(true)}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="fy-icon-btn"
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
                                    className="fy-delete-pill"
                                    onClick={handleDeleteSelected}
                                >
                                    <Trash2 size={13} />
                                    Delete Selected ({selected.length})
                                </button>
                            )}

                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={() => navigate("/fiscal-year/new")}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <Plus size={14} strokeWidth={2.5} />
                                            Add Fiscal Year
                                        </span>
                                    </div>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="fy-filter-card">
                        <div className="fy-filter-inputs">
                            <input
                                type="text"
                                className="fy-filter-input"
                                placeholder="ID"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    __setPgPage(1);
                                }}
                            />
                            <select
                                className="fy-filter-select"
                                value={filterEnabled}
                                onChange={(e) => {
                                    setFilterEnabled(e.target.value);
                                    __setPgPage(1);
                                }}
                            >
                                <option value="all">All Status</option>
                                <option value="enabled">Enabled</option>
                                <option value="disabled">Disabled</option>
                            </select>
                            {hasBasicFilter && (
                                <button
                                    type="button"
                                    className="fy-clear-btn"
                                    onClick={() => {
                                        setFilterEnabled("all");
                                        setSearch("");
                                    }}
                                >
                                    Clear Filters
                                </button>
                            )}
                        </div>

                        <div className="fy-filter-right">
                            <select
                                className="fy-sort-select"
                                value={sortField}
                                onChange={(e) => setSortField(e.target.value)}
                                aria-label="Sort Fiscal Years"
                            >
                                <option value="year_name">Last Updated On</option>
                                <option value="disabled">Status</option>
                                <option value="year_start_date">Year Start Date</option>
                                <option value="year_end_date">Year End Date</option>
                            </select>

                            <button
                                type="button"
                                className={`fy-icon-btn fy-filter-adv-btn ${showAdvancedFilters || advancedFilters.length > 0 ? "is-active" : ""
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
                        <div className="fy-af-panel">
                            <div className="fy-af-header">
                                <h3 className="fy-af-title">Advanced Filters</h3>
                                <button type="button" className="fy-af-close" onClick={() => setShowAdvancedFilters(false)}>
                                    ×
                                </button>
                            </div>
                            <div>
                                {advancedFilters.length === 0 ? (
                                    <div className="fy-af-empty">No advanced filters applied. Add one below.</div>
                                ) : (
                                    <div className="fy-af-list">
                                        {advancedFilters.map((af, idx) => (
                                            <div key={idx} className="fy-af-row">
                                                <select
                                                    className="fy-af-select"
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
                                                    className="fy-af-select"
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
                                                        className="fy-af-input"
                                                        value={af.value}
                                                        onChange={(e) => handleAdvFilterChange(idx, "value", e.target.value)}
                                                    >
                                                        <option value="">Select Status...</option>
                                                        <option value="Enabled">Enabled</option>
                                                        <option value="Disabled">Disabled</option>
                                                    </select>
                                                ) : af.field === "year_start_date" || af.field === "year_end_date" ? (
                                                    <input
                                                        type="date"
                                                        className="fy-af-input"
                                                        value={af.value}
                                                        onChange={(e) => handleAdvFilterChange(idx, "value", e.target.value)}
                                                    />
                                                ) : (
                                                    <input
                                                        type="text"
                                                        className="fy-af-input"
                                                        value={af.value}
                                                        onChange={(e) => handleAdvFilterChange(idx, "value", e.target.value)}
                                                        placeholder="Value..."
                                                    />
                                                )}
                                                <button type="button" className="fy-af-remove" onClick={() => handleRemoveAdvFilter(idx)}>
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <div className="fy-af-actions">
                                    <button type="button" className="fy-af-add-btn" onClick={handleAddAdvFilter}>
                                        + Add a Filter
                                    </button>
                                    {advancedFilters.length > 0 && (
                                        <button type="button" className="fy-af-clear-btn" onClick={() => setAdvancedFilters([])}>
                                            Clear Filters
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Main Content Area */}
                    <div className="fy-table-wrapper">
                        {loading ? (
                            <div className="fy-table-card">
                                <div className="fy-empty-state">Loading fiscal years...</div>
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
                                                <div className="clp-kanban-empty">No fiscal years</div>
                                            ) : (
                                                col.items.map((fy) => (
                                                    <div
                                                        key={fy.id}
                                                        className="clp-kanban-card"
                                                        onClick={() => navigate(`/fiscal-year/${fy.id}`)}
                                                    >
                                                        <div className="clp-kanban-card-header">
                                                            <div className="clp-kanban-card-content">
                                                                <div className="clp-kanban-card-title">{fy.year_name}</div>
                                                                <div className="clp-kanban-card-meta">
                                                                    {formatDate(fy.year_start_date)} → {formatDate(fy.year_end_date)}
                                                                </div>
                                                                <div className="clp-kanban-card-value">
                                                                    #{fy.id}{fy.is_short_long_year ? " · Short/Long Year" : ""}
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                className="fy-row-btn is-delete"
                                                                onClick={(e) => handleDelete(fy.id, e)}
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
                                        Fiscal Years Report ({filtered.length})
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
                                                <th>Year Name</th>
                                                <th>Year Start Date</th>
                                                <th>Year End Date</th>
                                                <th>Short/Long Year</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filtered.length === 0 ? (
                                                <tr>
                                                    <td colSpan="6" className="clp-kanban-empty">
                                                        No Fiscal Years found
                                                    </td>
                                                </tr>
                                            ) : (
                                                filtered.map((fy) => (
                                                    <tr key={fy.id} onClick={() => navigate(`/fiscal-year/${fy.id}`)}>
                                                        <td>#{fy.id}</td>
                                                        <td>
                                                            <span className={`fy-status-badge ${!fy.disabled ? "fy-status-enabled" : "fy-status-disabled"}`}>
                                                                {!fy.disabled ? "Enabled" : "Disabled"}
                                                            </span>
                                                        </td>
                                                        <td style={{ fontWeight: 600 }}>{fy.year_name}</td>
                                                        <td>{formatDate(fy.year_start_date)}</td>
                                                        <td>{formatDate(fy.year_end_date)}</td>
                                                        <td>{fy.is_short_long_year ? "Yes" : "No"}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : viewMode === "card" ? (
                            <div className="clp-list-card-grid">
                                {paginatedFiscalYears.length === 0 ? (
                                    <div className="fy-table-card" style={{ gridColumn: "1 / -1" }}>
                                        <div className="fy-empty-state">
                                            <span>No Fiscal Years found</span>
                                            <button
                                                type="button"
                                                className="primary-btn-3d clp-save-btn-compact"
                                                onClick={() => navigate("/fiscal-year/new")}
                                            >
                                                <div className="button-outer">
                                                    <div className="button-inner">
                                                        <span>
                                                            <Plus size={14} strokeWidth={2.5} />
                                                            Add First Fiscal Year
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    paginatedFiscalYears.map((fy) => (
                                        <div
                                            key={fy.id}
                                            className="clp-list-card"
                                            onClick={() => navigate(`/fiscal-year/${fy.id}`)}
                                        >
                                            <div className="clp-list-card-header">
                                                <div className="clp-list-card-avatar-wrap">
                                                    <div className="clp-jl-avatar">{getInitials(fy.year_name)}</div>
                                                    <div style={{ minWidth: 0, flex: 1 }}>
                                                        <div className="clp-list-card-title">{fy.year_name}</div>
                                                        <div className="clp-list-card-subtitle">Fiscal Year</div>
                                                    </div>
                                                </div>
                                                <span className={`fy-status-badge ${!fy.disabled ? "fy-status-enabled" : "fy-status-disabled"}`}>
                                                    {!fy.disabled ? "Enabled" : "Disabled"}
                                                </span>
                                            </div>
                                            <div className="clp-list-card-body">
                                                <div className="clp-list-card-detail">
                                                    <span>Start Date:</span>
                                                    <span className="clp-list-card-detail-val">{formatDate(fy.year_start_date)}</span>
                                                </div>
                                                <div className="clp-list-card-detail">
                                                    <span>End Date:</span>
                                                    <span className="clp-list-card-detail-val">{formatDate(fy.year_end_date)}</span>
                                                </div>
                                            </div>
                                            <div className="clp-list-card-footer">
                                                <span className="clp-list-card-id">#{fy.id}</span>
                                                <button
                                                    type="button"
                                                    className="fy-row-btn is-delete"
                                                    onClick={(e) => handleDelete(fy.id, e)}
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
                            <div className="fy-table-card">
                                <div className="fy-meta-strip">
                                    <span>
                                        {filtered.length} of {fiscalYears.length} records
                                        {selected.length > 0 && (
                                            <span style={{ color: "#2563eb", marginLeft: 8, fontWeight: 600 }}>
                                                ({selected.length} selected)
                                            </span>
                                        )}
                                    </span>
                                </div>

                                {filtered.length === 0 ? (
                                    <div className="fy-empty-state">
                                        <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                            <rect x="3" y="3" width="18" height="18" rx="2" />
                                            <line x1="3" y1="9" x2="21" y2="9" />
                                            <line x1="3" y1="15" x2="21" y2="15" />
                                            <line x1="9" y1="21" x2="9" y2="9" />
                                        </svg>
                                        <span>No Fiscal Years found</span>
                                        <button
                                            type="button"
                                            className="primary-btn-3d clp-save-btn-compact"
                                            onClick={() => navigate("/fiscal-year/new")}
                                        >
                                            <div className="button-outer">
                                                <div className="button-inner">
                                                    <span>
                                                        <Plus size={14} strokeWidth={2.5} />
                                                        Add First Fiscal Year
                                                    </span>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="fy-table-scroll">
                                        <table className="fy-table">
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
                                                    <th className="sortable" onClick={() => toggleSort("year_name")}>
                                                        ID {renderSortIcon("year_name")}
                                                    </th>
                                                    <th className="sortable" onClick={() => toggleSort("disabled")}>
                                                        Status {renderSortIcon("disabled")}
                                                    </th>
                                                    <th className="sortable" onClick={() => toggleSort("year_name")}>
                                                        Year Name {renderSortIcon("year_name")}
                                                    </th>
                                                    <th className="sortable" onClick={() => toggleSort("year_start_date")}>
                                                        Year Start Date {renderSortIcon("year_start_date")}
                                                    </th>
                                                    <th className="sortable" onClick={() => toggleSort("year_end_date")}>
                                                        Year End Date {renderSortIcon("year_end_date")}
                                                    </th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {paginatedFiscalYears.map((fy) => (
                                                    <tr
                                                        key={fy.id}
                                                        className={selected.includes(fy.id) ? "selected-row" : ""}
                                                        onClick={() => navigate(`/fiscal-year/${fy.id}`)}
                                                    >
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                className="clp-jl-checkbox"
                                                                checked={selected.includes(fy.id)}
                                                                onChange={() => toggleSelect(fy.id)}
                                                            />
                                                        </td>
                                                        <td>
                                                            <div className="fy-id-identity">
                                                                <div className="clp-jl-avatar">{getInitials(fy.year_name)}</div>
                                                                <span className="clp-jl-name">{fy.year_name}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span
                                                                className={`fy-status-badge clp-jl-status-badge ${!fy.disabled ? "fy-status-enabled" : "fy-status-disabled"
                                                                    }`}
                                                            >
                                                                {!fy.disabled ? "Enabled" : "Disabled"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="clp-jl-text">{fy.year_name}</span>
                                                        </td>
                                                        <td>
                                                            <span className="clp-jl-text">{formatDate(fy.year_start_date)}</span>
                                                        </td>
                                                        <td>
                                                            <span className="clp-jl-text">{formatDate(fy.year_end_date)}</span>
                                                        </td>
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <button
                                                                type="button"
                                                                className="fy-row-btn is-delete"
                                                                onClick={(e) => handleDelete(fy.id, e)}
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

                                <div className="fy-pagination-wrap">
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
                title="Fiscal Years Report"
                data={filtered}
                columns={[
                    { key: "id", label: "ID" },
                    { key: "year_name", label: "Year Name" },
                    { key: "disabled", label: "Disabled" },
                    { key: "year_start_date", label: "Year Start Date" },
                    { key: "year_end_date", label: "Year End Date" },
                    { key: "is_short_long_year", label: "Is Short/Long Year" },
                ]}
            />
        </>
    );
};

export default FiscalYearList;
