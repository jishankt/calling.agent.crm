import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Tag,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemAttributeModal from "./ItemAttributeModal";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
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

  .primary-btn-3d .button-inner {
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
    background-image: linear-gradient(135deg, #1e293b, #0f172a) !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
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
    user-select: none;
  }

  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.25) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
  }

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
    width: 240px;
  }
  .filter-input::placeholder { color: #64748b; }
  .filter-input:focus {
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2) !important;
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
  .filter-dropdown-select option {
    background: #131827;
    color: #ffffff;
  }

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

  .data-table {
    width: 100%;
    min-width: 760px;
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
    cursor: pointer;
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
    cursor: default;
  }

  .data-table th.col-actions,
  .data-table td.col-actions {
    width: 80px !important;
    min-width: 80px !important;
    text-align: center !important;
    padding: 0 10px !important;
    cursor: default;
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
  .status-inactive {
    background: rgba(148, 163, 184, 0.15);
    color: #94a3b8;
    border: 1px solid rgba(148, 163, 184, 0.3);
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
  [data-theme="light"] .status-inactive {
    background: #f1f5f9;
    color: #64748b;
    border: 1px solid #e2e8f0;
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
  .empty-subtitle { font-size: 13px; color: #64748b; }

  .pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 18px;
    border-top: 1px solid #1e2638;
    background: #0f1422;
    font-size: 12px;
    color: #94a3b8;
  }
  [data-theme="light"] .pagination {
    background: #f8fafc;
    border-top-color: #e2e8f0;
    color: #64748b;
  }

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
  }
  html[data-theme="light"] .view-dropdown option,
  [data-theme="light"] .view-dropdown option {
    background: #ffffff !important;
    color: #0f172a !important;
  }

  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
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
    border-color: #d946ef;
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
  .card-header { display: flex; align-items: center; gap: 12px; }
  .card-icon {
    width: 40px; height: 40px;
    background: rgba(217, 70, 239, 0.12);
    color: #d946ef;
    border: 1px solid rgba(217, 70, 239, 0.25);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  [data-theme="light"] .card-icon {
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
    border-color: rgba(37, 99, 235, 0.2);
  }
  .card-title h3 { font-size: 15px; font-weight: 700; color: #ffffff; margin: 0 0 2px 0; }
  [data-theme="light"] .card-title h3 { color: #0f172a; }
  .card-details {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
    background: rgba(255, 255, 255, 0.02); border-radius: 8px; padding: 10px;
  }
  [data-theme="light"] .card-details { background: #f8fafc; }
  .card-detail-label { color: #94a3b8; margin-bottom: 2px; text-transform: uppercase; font-size: 10px; font-weight: 700; letter-spacing: 0.05em; }
  [data-theme="light"] .card-detail-label { color: #64748b; }
  .card-detail-value { font-size: 12.5px; font-weight: 600; color: #e2e8f0; }
  [data-theme="light"] .card-detail-value { color: #1e293b; }
  .card-footer { display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; border-top: 1px solid #1e2638; }
  [data-theme="light"] .card-footer { border-top-color: #e2e8f0; }

  .kanban-board { display: flex; gap: 16px; overflow-x: auto; padding: 4px; flex: 1; min-height: 0; }
  .kanban-column { flex: 0 0 320px; background: #131827; border: 1px solid #1e2638; border-radius: 12px; display: flex; flex-direction: column; max-height: 100%; overflow: hidden; }
  [data-theme="light"] .kanban-column { background: #ffffff !important; border: 1px solid #e2e8f0 !important; }
  .column-header { padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; font-weight: 700; font-size: 13px; border-bottom: 1px solid #1e2638; color: #ffffff; }
  [data-theme="light"] .column-header { border-bottom: 1px solid #e2e8f0 !important; color: #0f172a !important; background: #f8fafc !important; }
  .column-count { background: rgba(255, 255, 255, 0.1); padding: 2px 8px; border-radius: 12px; font-size: 11px; color: #94a3b8; }
  [data-theme="light"] .column-count { background: #e2e8f0 !important; color: #475569 !important; }
  .column-cards { padding: 12px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; flex: 1; }
  .kanban-card { background: #182032; border: 1px solid #232d42; border-radius: 10px; padding: 12px; cursor: pointer; transition: all 0.2s; }
  .kanban-card:hover { transform: translateY(-2px); border-color: #d946ef; }
  [data-theme="light"] .kanban-card { background: #f8fafc !important; border: 1px solid #e2e8f0 !important; }
  [data-theme="light"] .kanban-card:hover { background: #ffffff !important; }
  .kanban-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .kanban-card-title { font-size: 13.5px; font-weight: 700; color: #ffffff; margin-bottom: 4px; }
  [data-theme="light"] .kanban-card-title { color: #0f172a !important; }
  .kanban-card-subtitle { font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
  [data-theme="light"] .kanban-card-subtitle { color: #64748b !important; }
  .kanban-card-value { font-size: 11px; color: #d946ef; font-weight: 600; }
  [data-theme="light"] .kanban-card-value { color: #a21caf !important; }

  .report-view-container { background: #131827; border: 1px solid #1e2638; border-radius: 12px; padding: 16px; overflow-x: auto; width: 100%; box-sizing: border-box; flex: 1; }
  [data-theme="light"] .report-view-container { background: #ffffff !important; border-color: #e2e8f0 !important; }
  .report-table { width: 100%; border-collapse: collapse; font-size: 12px; white-space: nowrap; }
  .report-table th, .report-table td { padding: 10px 14px; text-align: left; border-bottom: 1px solid #1e2638; color: #94a3b8; }
  [data-theme="light"] .report-table th, [data-theme="light"] .report-table td { border-bottom-color: #e2e8f0 !important; color: #475569 !important; }
  .report-table th { font-weight: 700; color: #ffffff; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; }
  [data-theme="light"] .report-table th { color: #0f172a !important; }
`;

export default function ItemAttributeList() {
  const navigate = useNavigate();
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table");

  const [sortField, setSortField] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [selectedAttributes, setSelectedAttributes] = useState([]);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const fetchAttributes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/item-attributes/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch attributes");
      const data = await response.json();
      setAttributes(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      console.error("Error fetching attributes:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttributes();
  }, []);

  const showToast = (msg) => {
    setSuccessMessage(msg);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const filteredAttributes = useMemo(() => {
    return attributes.filter((attr) => {
      const matchesSearch =
        searchTerm === "" ||
        (attr.attribute_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (attr.description || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? attr.is_active : !attr.is_active);
      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "numeric" ? attr.is_numeric : !attr.is_numeric);
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [attributes, searchTerm, statusFilter, typeFilter]);

  const sortedAttributes = useMemo(() => {
    return [...filteredAttributes].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredAttributes, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedAttributes(sortedAttributes.map((attr) => attr.id));
    } else {
      setSelectedAttributes([]);
    }
  };

  const handleSelectAttribute = (id, e) => {
    e.stopPropagation();
    setSelectedAttributes((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedAttributes.length === 0) return;
    if (window.confirm(`Delete ${selectedAttributes.length} attributes?`)) {
      setDeleteLoading(true);
      try {
        for (const id of selectedAttributes) {
          await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
          });
        }
        setAttributes((prev) => prev.filter((attr) => !selectedAttributes.includes(attr.id)));
        const count = selectedAttributes.length;
        setSelectedAttributes([]);
        showToast(`${count} attributes deleted successfully`);
      } catch (err) {
        console.error("Error bulk deleting:", err);
        alert("Failed to delete some attributes. They might be mapped to existing items.");
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this attribute?")) {
      setDeleteLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.detail || "Failed to delete attribute");
        }
        setAttributes((prev) => prev.filter((a) => a.id !== id));
        setSelectedAttributes((prev) => prev.filter((item) => item !== id));
        showToast("Attribute deleted successfully");
      } catch (err) {
        alert(err.message);
      } finally {
        setDeleteLoading(false);
      }
    }
  };

  const paginatedRows = paginateItems(sortedAttributes, currentPage, itemsPerPage);

  return (
    <div className="app-container">
      <style>{css}</style>

      <div className="main-content">
        {/* Header Action Bar */}
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">{pluralize(getDoctypeAlias("Item Attribute"))}</h1>
            <span className="page-subtitle">Manage item attributes and variant values</span>
          </div>

          <div className="action-group">
            <button
              className="icon-btn"
              onClick={fetchAttributes}
              title="Refresh"
            >
              <RefreshCw size={14} />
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

            {selectedAttributes.length > 0 && (
              <button className="bulk-delete-btn" onClick={handleBulkDelete} disabled={deleteLoading}>
                <Trash2 size={13} /> Delete ({selectedAttributes.length})
              </button>
            )}

            <button
              className="primary-btn-3d"
              onClick={() => {
                setEditingData(null);
                setIsModalOpen(true);
              }}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={13} strokeWidth={3} />
                    Add Attribute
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
              className="filter-input"
              placeholder="Search attributes..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
            <select
              className="filter-dropdown-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All Types</option>
              <option value="text">Text Value</option>
              <option value="numeric">Numeric Value</option>
            </select>
          </div>

          <div className="filter-group-right">
            <select
              className="filter-dropdown-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Attributes Views */}
        {loading ? (
          <div className="table-wrapper">
            <div className="table-card">
              <div className="loading-container">
                <div className="spinner" />
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* 1. LIST VIEW */}
            {viewMode === "table" && (
              <div className="table-wrapper">
                <div className="table-card">
                  <div className="table-scroll-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox">
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              onChange={handleSelectAll}
                              checked={
                                sortedAttributes.length > 0 &&
                                selectedAttributes.length === sortedAttributes.length
                              }
                            />
                          </th>
                          <th onClick={() => handleSort("attribute_name")}>
                            Attribute Name {sortField === "attribute_name" ? (sortDirection === "asc" ? "↑" : "↓") : ""}
                          </th>
                          <th>Description</th>
                          <th onClick={() => handleSort("is_numeric")}>
                            Data Type {sortField === "is_numeric" ? (sortDirection === "asc" ? "↑" : "↓") : ""}
                          </th>
                          <th onClick={() => handleSort("is_active")}>
                            Status {sortField === "is_active" ? (sortDirection === "asc" ? "↑" : "↓") : ""}
                          </th>
                          <th className="col-actions">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedRows.map((attr) => (
                          <tr
                            key={attr.id}
                            className={selectedAttributes.includes(attr.id) ? "selected-row" : ""}
                            onClick={() => navigate(`/item-attributes/${attr.id}`)}
                          >
                            <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedAttributes.includes(attr.id)}
                                onChange={(e) => handleSelectAttribute(attr.id, e)}
                              />
                            </td>
                            <td>
                              <span className="item-name-cell">{attr.attribute_name}</span>
                            </td>
                            <td>
                              <span className="desc-cell" title={attr.description || ""}>
                                {attr.description || "—"}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${attr.is_numeric ? "status-template" : "status-active"}`}>
                                {attr.is_numeric ? "Numeric" : "Text"}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${attr.is_active ? "status-active" : "status-inactive"}`}>
                                {attr.is_active ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                              <button
                                className="action-btn action-btn-delete"
                                title="Delete Attribute"
                                disabled={deleteLoading}
                                onClick={(e) => handleDelete(attr.id, e)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {sortedAttributes.length === 0 && (
                      <div className="empty-state">
                        <Tag className="empty-icon" />
                        <div className="empty-title">No item attributes found</div>
                        <div className="empty-subtitle">
                          {searchTerm || statusFilter !== "all" || typeFilter !== "all"
                            ? "Try adjusting your filters or search keywords"
                            : "Create your first item attribute to get started"}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pagination">
                    <span>
                      Showing {sortedAttributes.length} of {attributes.length}{" "}
                      {attributes.length === 1 ? "attribute" : "attributes"}
                    </span>
                    <PaginationBar
                      totalItems={sortedAttributes.length}
                      currentPage={currentPage}
                      pageSize={itemsPerPage}
                      onPageChange={setCurrentPage}
                      onPageSizeChange={setItemsPerPage}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. CARD VIEW */}
            {viewMode === "card" && (
              <div className="card-grid">
                {sortedAttributes.map((attr) => (
                  <div
                    key={attr.id}
                    className="item-card"
                    onClick={() => navigate(`/item-attributes/${attr.id}`)}
                  >
                    <div className="card-header">
                      <div className="card-icon">
                        <Tag size={20} />
                      </div>
                      <div className="card-title">
                        <h3>{attr.attribute_name}</h3>
                        <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>
                          {attr.description || "No description"}
                        </p>
                      </div>
                    </div>
                    <div className="card-details">
                      <div>
                        <div className="card-detail-label">Data Type</div>
                        <div className="card-detail-value">{attr.is_numeric ? "Numeric" : "Text"}</div>
                      </div>
                      <div>
                        <div className="card-detail-label">Status</div>
                        <div className="card-detail-value">
                          <span className={`status-badge ${attr.is_active ? "status-active" : "status-inactive"}`}>
                            {attr.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="card-footer" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="action-btn action-btn-delete"
                        title="Delete Attribute"
                        disabled={deleteLoading}
                        onClick={(e) => handleDelete(attr.id, e)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                {sortedAttributes.length === 0 && (
                  <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
                    <Tag className="empty-icon" />
                    <div className="empty-title">No item attributes found</div>
                    <div className="empty-subtitle">Try adjusting your filters or search keywords</div>
                  </div>
                )}
              </div>
            )}

            {/* 3. KANBAN VIEW */}
            {viewMode === "kanban" && (
              sortedAttributes.length === 0 ? (
                <div className="empty-state">
                  <Tag className="empty-icon" />
                  <div className="empty-title">No item attributes found</div>
                  <div className="empty-subtitle">Try adjusting your filters</div>
                </div>
              ) : (
                <div className="kanban-board">
                  {[
                    ["Active", sortedAttributes.filter((a) => a.is_active)],
                    ["Inactive", sortedAttributes.filter((a) => !a.is_active)],
                  ].map(([colName, colItems]) => (
                    <div key={colName} className="kanban-column">
                      <div className="column-header">
                        <span>{colName}</span>
                        <span className="column-count">{colItems.length}</span>
                      </div>
                      <div className="column-cards">
                        {colItems.length === 0 ? (
                          <div style={{ padding: "24px 12px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                            No {colName.toLowerCase()} attributes
                          </div>
                        ) : (
                          colItems.map((attr) => (
                            <div
                              key={attr.id}
                              className="kanban-card"
                              onClick={() => navigate(`/item-attributes/${attr.id}`)}
                            >
                              <div className="kanban-card-header">
                                <div>
                                  <div className="kanban-card-title">{attr.attribute_name}</div>
                                  <div className="kanban-card-subtitle">{attr.description || "—"}</div>
                                  <div className="kanban-card-value">
                                    {attr.is_numeric ? "Numeric" : "Text"}
                                  </div>
                                </div>
                                <button
                                  className="action-btn action-btn-delete"
                                  title="Delete Attribute"
                                  onClick={(e) => handleDelete(attr.id, e)}
                                >
                                  <Trash2 size={13} />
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
              sortedAttributes.length === 0 ? (
                <div className="empty-state">
                  <Tag className="empty-icon" />
                  <div className="empty-title">No item attributes found</div>
                  <div className="empty-subtitle">Try adjusting your filters</div>
                </div>
              ) : (
                <div className="report-view-container">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Attribute Name</th>
                        <th>Description</th>
                        <th>Data Type</th>
                        <th>Values Count</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedAttributes.map((attr) => (
                        <tr
                          key={attr.id}
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate(`/item-attributes/${attr.id}`)}
                        >
                          <td style={{ fontWeight: 600 }}>{attr.attribute_name}</td>
                          <td>{attr.description || "—"}</td>
                          <td>{attr.is_numeric ? "Numeric" : "Text"}</td>
                          <td>{Array.isArray(attr.values) ? attr.values.length : 0}</td>
                          <td>
                            <span className={`status-badge ${attr.is_active ? "status-active" : "status-inactive"}`}>
                              {attr.is_active ? "Active" : "Inactive"}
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

      {/* Item Attribute Modal (Create/Edit) */}
      <ItemAttributeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingData}
        isEditing={!!editingData}
        onSuccess={() => {
          fetchAttributes();
          showToast("Attribute saved successfully");
        }}
      />

      {showSuccess && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            background: "#0f172a",
            color: "#ffffff",
            padding: "10px 18px",
            borderRadius: "8px",
            fontSize: "12.5px",
            fontWeight: "600",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            zIndex: 100006
          }}
        >
          {successMessage}
        </div>
      )}
    </div>
  );
}