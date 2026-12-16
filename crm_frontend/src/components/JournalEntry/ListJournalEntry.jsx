import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { resolveSchemaListColumns } from "../customization/renderer/SchemaListRenderer";
import { formatListCurrency } from "../../hooks/useCompanyCurrency";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import { confirmAction } from "../../utils/crmConfirm";

const css = `
  /* --- KyleCRM Theme (Matching LeadListScreen) --- */
  .app-container {
    display: flex;
    height: 100%;
    min-height: 100%;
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
    min-width: 0;
  }

  .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }

  .page-subtitle {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
  }

  .action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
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
  .view-dropdown:hover { border-color: #3b4d6e; background: #1a2236; }
  .view-dropdown option { background: #131827; color: #ffffff; }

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
  .icon-btn svg { width: 14px; height: 14px; }

  .btn-primary-pill {
    height: 30px;
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%);
    color: white;
    padding: 0 12px;
    border-radius: 9999px;
    border: none;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    box-shadow: 0 8px 16px -4px rgba(217, 70, 239, 0.4);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
    box-sizing: border-box;
  }
  .btn-primary-pill:hover {
    transform: translateY(-1px);
    box-shadow: 0 12px 20px -4px rgba(217, 70, 239, 0.6);
    filter: brightness(1.08);
  }

  /* 3D Primary Button (Rounded Rectangle matching LeadListScreen) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 8px;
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
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition:
      box-shadow 300ms ease,
      clip-path 250ms ease,
      background-image 250ms ease,
      transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 8px);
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
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 8px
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
    flex-shrink: 0;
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
    gap: 6px;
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

  .filter-input::placeholder { color: #64748b; }

  .filter-input:focus,
  .status-select:focus,
  .sort-select:focus {
    border-color: #d946ef;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2);
  }

  .filter-input.id { width: 90px; flex-shrink: 1; min-width: 70px; }
  .filter-input.name { width: 160px; flex-shrink: 1; min-width: 110px; }
  .filter-input.org { width: 170px; flex-shrink: 1; min-width: 120px; }

  .filter-input-container {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: auto;
  }

  .filter-input-container .filter-input.id {
    width: 100%;
    padding-right: 90px;
  }

  .clear-filters-btn {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: none;
    color: #f472b6;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    padding: 2px 6px;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    z-index: 2;
    border-radius: 4px;
    transition: color 0.2s, background-color 0.2s;
  }

  .clear-filters-btn:hover {
    color: #ec4899;
    background-color: rgba(244, 114, 182, 0.1);
  }

  .status-select, .sort-select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 14px;
    appearance: none;
    padding-right: 28px;
  }

  .status-select { min-width: 130px; }
  .status-select option, .sort-select option { background: #131827; color: #ffffff; }
  .sort-select { min-width: 150px; font-weight: 600; }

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
    min-height: 0;
  }

  .table-scroll-container {
    overflow-y: auto;
    overflow-x: auto;
    flex: 1;
    min-height: 0;
    position: relative;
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
  .data-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
  .data-table th:nth-child(2) { width: 32%; }
  .data-table th:nth-child(3) { width: 16%; }
  .data-table th:nth-child(4) { width: 22%; }
  .data-table th:nth-child(5) { width: 18%; }
  .data-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: all 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 56px;
  }
  .data-table tbody tr:last-child { border-bottom: none; }
  .data-table tbody tr:hover { background: #171e30; }
  .data-table tbody tr.selected-row { background: #1b1428; border-left: 3px solid #d946ef; }

  .data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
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

  .row-checkbox:hover {
    border-color: #d946ef;
    background-color: #1e2638;
  }

  .row-checkbox:checked {
    background-color: #d946ef;
    border-color: #d946ef;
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
    box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25);
  }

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

  /* Title & Avatar Column */
  .lead-name-cell {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .lead-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(217, 70, 239, 0.2), rgba(56, 189, 248, 0.2));
    border: 1px solid rgba(217, 70, 239, 0.4);
    color: #f472b6;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 12px;
    flex-shrink: 0;
  }

  .lead-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .lead-name { font-weight: 600; color: #ffffff; font-size: 13.5px; }
  .lead-company { font-size: 12px; color: #64748b; margin-top: 1px; }

  /* Status Badges */
  .status-badge {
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
    text-align: center;
    box-sizing: border-box;
    white-space: nowrap;
  }

  .status-draft { background: rgba(148, 163, 184, 0.15); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.3); }
  .status-submitted { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-cancelled { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }

  html[data-theme="light"] .status-draft,
  [data-theme="light"] .status-draft {
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #cbd5e1;
  }

  html[data-theme="light"] .status-submitted,
  [data-theme="light"] .status-submitted {
    background: #dcfce7;
    color: #15803d;
    border: 1px solid #86efac;
  }

  html[data-theme="light"] .status-cancelled,
  [data-theme="light"] .status-cancelled {
    background: #fee2e2;
    color: #b91c1c;
    border: 1px solid #fca5a5;
  }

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

  .job-title-text {
    color: #cbd5e1;
    font-size: 12.5px;
    font-weight: 500;
    max-width: 220px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
  }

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

  /* Pagination */
  .pagination {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 6px;
    padding: 10px 16px;
    border-top: 1px solid #1e2638;
    background: #0f1422;
    flex-shrink: 0;
  }
  .page-btn {
    padding: 5px 10px;
    border: 1px solid #263044;
    background: #131827;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    transition: all 0.2s;
  }
  .page-btn:hover:not(:disabled) { background: #1e293b; color: #ffffff; }
  .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .page-btn.active {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%);
    color: white;
    border: none;
    box-shadow: 0 4px 10px rgba(217, 70, 239, 0.3);
  }

  /* Empty State */
  .empty-state-container {
    padding: 60px 20px;
    text-align: center;
    background: transparent;
    color: #94a3b8;
  }

  .empty-state-title {
    font-size: 16px;
    font-weight: 700;
    margin: 0 0 6px 0;
    color: #ffffff;
  }

  .empty-state-subtitle {
    font-size: 13px;
    color: #94a3b8;
    margin: 0;
  }

  html[data-theme="light"] .empty-state-container,
  [data-theme="light"] .empty-state-container {
    color: #64748b !important;
  }

  html[data-theme="light"] .empty-state-title,
  [data-theme="light"] .empty-state-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .empty-state-subtitle,
  [data-theme="light"] .empty-state-subtitle {
    color: #64748b !important;
  }

  /* Toasts */
  .success-toast {
    position: fixed; bottom: 20px; right: 20px;
    background: #131827; border: 1px solid #263044;
    border-left: 4px solid #10b981;
    padding: 10px 16px; border-radius: 10px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5); display: flex; align-items: center; gap: 8px;
    font-size: 13px; color: #ffffff; font-weight: 600;
    z-index: 1000; animation: fadeIn 0.3s ease;
  }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

  /* Card View Styles */
  .card-view-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 10px 0;
    width: 100%;
  }

  .lead-card {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    flex-direction: column;
  }
  .lead-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  }
  html[data-theme="light"] .lead-card,
  [data-theme="light"] .lead-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05) !important;
  }
  html[data-theme="light"] .lead-card:hover,
  [data-theme="light"] .lead-card:hover {
    border-color: #d946ef !important;
    box-shadow: 0 6px 16px rgba(217, 70, 239, 0.15) !important;
  }
  .lead-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
  }
  .lead-card-avatar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .lead-card-name {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.2;
    margin-bottom: 2px;
  }
  html[data-theme="light"] .lead-card-name,
  [data-theme="light"] .lead-card-name { color: #0f172a !important; }
  .lead-card-company {
    font-size: 12px;
    color: #94a3b8;
  }
  html[data-theme="light"] .lead-card-company,
  [data-theme="light"] .lead-card-company { color: #64748b !important; }
  .lead-card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
  }
  .lead-card-detail {
    font-size: 12px;
    color: #94a3b8;
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  html[data-theme="light"] .lead-card-detail,
  [data-theme="light"] .lead-card-detail { color: #64748b !important; }
  .lead-card-detail-val {
    font-weight: 600;
    color: #f8fafc;
  }
  html[data-theme="light"] .lead-card-detail-val,
  [data-theme="light"] .lead-card-detail-val { color: #0f172a !important; }
  .lead-card-footer {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid #1e2638;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  html[data-theme="light"] .lead-card-footer,
  [data-theme="light"] .lead-card-footer { border-top-color: #e2e8f0 !important; }
  .lead-card-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11.5px;
    color: #94a3b8;
    font-weight: 600;
  }

  /* Kanban View Styles */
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
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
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
  [data-theme="light"] .kanban-card-title { color: #0f172a !important; }
  .kanban-card-company {
    font-size: 12px;
    color: #94a3b8;
    margin-bottom: 6px;
  }
  html[data-theme="light"] .kanban-card-company,
  [data-theme="light"] .kanban-card-company { color: #64748b !important; }
  .kanban-card-value {
    font-size: 11px;
    color: #38bdf8;
    font-weight: 600;
  }
  html[data-theme="light"] .kanban-card-value,
  [data-theme="light"] .kanban-card-value { color: #0284c7 !important; }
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

  /* Report View Styles */
  .report-view-container {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 20px;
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
  .report-table tr:hover td { background: rgba(255, 255, 255, 0.02); }
  html[data-theme="light"] .report-table tr:hover td,
  [data-theme="light"] .report-table tr:hover td { background: #f8fafc !important; }

  /* Advanced Filters */
  .advanced-filter-panel {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    margin-top: -4px;
    animation: slideDown 0.2s ease-out;
    flex-shrink: 0;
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

  .mobile-view-options {
    display: none;
  }
  @media (max-width: 768px) {
    .mobile-view-options {
      display: block;
    }
  }

  .more-menu-item:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }

  html[data-theme="light"] .more-menu-dropdown,
  [data-theme="light"] .more-menu-dropdown {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.15) !important;
  }
  html[data-theme="light"] .more-menu-item,
  [data-theme="light"] .more-menu-item {
    color: #334155 !important;
  }
  html[data-theme="light"] .more-menu-item:hover,
  [data-theme="light"] .more-menu-item:hover {
    background: #f1f5f9 !important;
    color: #0f172a !important;
  }
  html[data-theme="light"] .more-menu-item.active-view,
  [data-theme="light"] .more-menu-item.active-view {
    color: #2563eb !important;
    background: rgba(37, 99, 235, 0.08) !important;
  }

  /* Responsive Media Queries (Matching LeadListScreen) */
  @media (max-width: 1023px) {
    .filter-bar {
      padding: 10px 12px;
      gap: 8px;
      border-radius: 10px;
      display: grid !important;
      grid-template-columns: 1fr 1fr !important;
      align-items: center;
      height: auto;
      min-height: auto;
    }
    .filter-group-left,
    .filter-group-right {
      display: contents !important;
    }
    .filter-input-container {
      grid-column: 1 / -1 !important;
      width: 100% !important;
    }
    .filter-input.id {
      width: 100% !important;
    }
    .filter-input.name,
    .filter-input.org,
    .status-select,
    .sort-select {
      width: 100% !important;
      min-width: 0 !important;
    }
    .filter-adv-btn {
      grid-column: 1 / -1 !important;
      width: 100% !important;
      justify-content: center !important;
    }
    .filter-input,
    .status-select,
    .sort-select {
      height: 36px;
      font-size: 12px;
      padding: 0 10px;
      box-sizing: border-box;
    }
    .status-select,
    .sort-select {
      padding-right: 24px;
      background-size: 13px;
    }
  }

  @media (max-width: 768px) {
    .main-content { padding: 12px 10px; gap: 8px; }
    .page-action-bar {
      flex-direction: row !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px;
    }
    .action-group {
      margin-left: auto;
    }
    .page-title { font-size: 20px; }
    .page-subtitle { font-size: 12px; }

    .pagination {
      padding: 6px 10px;
      gap: 4px;
      justify-content: center;
      border-top: 1px solid #1e2638;
    }

    .page-btn {
      padding: 3px 8px;
      font-size: 11px;
      height: 28px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }

  @media (max-width: 599px) {
    .main-content {
      padding: 10px 8px 0 8px;
      gap: 10px;
    }
    .page-action-bar {
      flex-direction: row !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px;
      min-height: auto;
    }
    .page-title { font-size: 17px; }
    .page-subtitle { font-size: 11px; }
    .action-group {
      gap: 5px;
      flex-wrap: nowrap !important;
      width: auto !important;
      justify-content: flex-end;
      align-items: center;
      margin-left: auto;
    }
    .view-dropdown {
      height: 29px;
      padding: 0 8px;
      font-size: 11px;
    }
    .icon-btn {
      width: 29px;
      height: 29px;
      padding: 0;
    }
    .icon-btn svg {
      width: 13px;
      height: 13px;
    }
    .btn-primary-pill {
      height: 29px;
      padding: 0 10px;
      font-size: 11px;
    }
    .primary-btn-3d .button-inner {
      height: 29px !important;
      padding: 0 10px !important;
    }
    .primary-btn-3d .button-inner span {
      font-size: 11px !important;
      gap: 4px !important;
    }

    .filter-bar {
      padding: 10px;
      gap: 6px;
      border-radius: 10px;
      display: grid !important;
      grid-template-columns: 1fr 1fr !important;
      align-items: center;
    }
    .filter-input,
    .status-select,
    .sort-select {
      height: 32px;
      font-size: 11px;
      padding: 0 8px;
      box-sizing: border-box;
    }
    .filter-adv-btn {
      height: 32px !important;
      font-size: 11px !important;
    }
    .status-select,
    .sort-select {
      padding-right: 22px;
      background-size: 12px;
    }

    .table-card {
      border-radius: 10px 10px 0 0;
    }
    .data-table {
      min-width: 480px;
    }
    .data-table thead {
      height: 36px;
    }
    .data-table th {
      padding: 6px 8px;
      font-size: 9.5px;
      letter-spacing: 0.04em;
    }
    .data-table tbody tr {
      height: 44px;
    }
    .data-table td {
      padding: 6px 8px;
      font-size: 11px;
    }
    .lead-name-cell { gap: 6px; }
    .lead-avatar { width: 26px; height: 26px; font-size: 10px; }
    .lead-name { font-size: 11.5px; }
    .lead-company { font-size: 10px; }
    .status-badge {
      height: 22px;
      min-width: 75px;
      padding: 0 6px;
      font-size: 9px;
    }
    .lead-id-code { font-size: 9.5px; padding: 1px 5px; }
    .job-title-text { font-size: 10.5px; }

    .pagination {
      padding: 5px 8px;
      gap: 3px;
      justify-content: center;
    }
    .page-btn {
      padding: 2px 7px;
      font-size: 10.5px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }

  @media (max-width: 380px) {
    .view-dropdown {
      height: 27px !important;
      padding: 0 6px !important;
      font-size: 10.5px !important;
    }
    .icon-btn {
      width: 27px !important;
      height: 27px !important;
      padding: 0 !important;
    }
    .icon-btn svg {
      width: 12px !important;
      height: 12px !important;
    }
    .btn-primary-pill {
      height: 27px !important;
      padding: 0 8px !important;
      font-size: 10.5px !important;
    }
    .primary-btn-3d .button-inner {
      height: 27px !important;
      padding: 0 8px !important;
    }
    .primary-btn-3d .button-inner span {
      font-size: 10.5px !important;
      gap: 3px !important;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     KYLECRM SELF-CONTAINED LIGHT THEME OVERRIDES
  ───────────────────────────────────────────────────────────── */
  html[data-theme="light"] .app-container,
  [data-theme="light"] .app-container,
  html[data-theme="light"] .main-content,
  [data-theme="light"] .main-content {
    background: #f8fafc !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.35) !important;
    box-shadow:
      -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
      0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
  }

  html[data-theme="light"] .primary-btn-3d::after,
  [data-theme="light"] .primary-btn-3d::after {
    opacity: 0.15 !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer {
    box-shadow:
      0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
      0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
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
    height: 30px !important;
    padding: 0 12px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 1px 4px rgba(37, 99, 235, 0.3),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35) !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .page-title,
  [data-theme="light"] .page-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .page-subtitle,
  [data-theme="light"] .page-subtitle {
    color: #64748b !important;
  }

  html[data-theme="light"] .view-dropdown,
  [data-theme="light"] .view-dropdown,
  html[data-theme="light"] .icon-btn,
  [data-theme="light"] .icon-btn {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #334155 !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
  }

  html[data-theme="light"] .view-dropdown:hover,
  [data-theme="light"] .view-dropdown:hover,
  html[data-theme="light"] .icon-btn:hover,
  [data-theme="light"] .icon-btn:hover {
    background: #f1f5f9 !important;
    color: #0f172a !important;
    border-color: #94a3b8 !important;
  }

  html[data-theme="light"] .view-dropdown option,
  [data-theme="light"] .view-dropdown option {
    background: #ffffff !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-input,
  html[data-theme="light"] .status-select,
  [data-theme="light"] .status-select,
  html[data-theme="light"] .sort-select,
  [data-theme="light"] .sort-select {
    background-color: #f8fafc !important;
    border-color: #cbd5e1 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .filter-input::placeholder,
  [data-theme="light"] .filter-input::placeholder {
    color: #94a3b8 !important;
  }

  html[data-theme="light"] .filter-input:focus,
  [data-theme="light"] .filter-input:focus,
  html[data-theme="light"] .status-select:focus,
  [data-theme="light"] .status-select:focus,
  html[data-theme="light"] .sort-select:focus,
  [data-theme="light"] .sort-select:focus {
    background-color: #ffffff !important;
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15) !important;
  }

  html[data-theme="light"] .status-select option,
  [data-theme="light"] .status-select option,
  html[data-theme="light"] .sort-select option,
  [data-theme="light"] .sort-select option {
    background: #ffffff !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .table-card,
  [data-theme="light"] .table-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03) !important;
  }

  html[data-theme="light"] .data-table thead,
  [data-theme="light"] .data-table thead {
    background: #f1f5f9 !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .data-table th,
  [data-theme="light"] .data-table th {
    background: #f1f5f9 !important;
    color: #475569 !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .data-table tbody tr,
  [data-theme="light"] .data-table tbody tr {
    background: #ffffff !important;
    border-bottom: 1px solid #f1f5f9 !important;
  }

  html[data-theme="light"] .data-table tbody tr:hover,
  [data-theme="light"] .data-table tbody tr:hover {
    background: #f8fafc !important;
  }

  html[data-theme="light"] .data-table tbody tr.selected-row,
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #fdf2f8 !important;
    border-left: 3px solid #d946ef !important;
  }

  html[data-theme="light"] .data-table td,
  [data-theme="light"] .data-table td {
    color: #1e293b !important;
  }

  html[data-theme="light"] .lead-name,
  [data-theme="light"] .lead-name {
    color: #0f172a !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .lead-company,
  [data-theme="light"] .lead-company {
    color: #64748b !important;
  }

  html[data-theme="light"] .lead-avatar,
  [data-theme="light"] .lead-avatar {
    background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%) !important;
    color: #c026d3 !important;
    border: 1px solid #fbcfe8 !important;
  }

  html[data-theme="light"] .job-title-text,
  [data-theme="light"] .job-title-text {
    color: #334155 !important;
  }

  html[data-theme="light"] .lead-id-code,
  [data-theme="light"] .lead-id-code {
    background: #f1f5f9 !important;
    color: #475569 !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .trash-btn,
  [data-theme="light"] .trash-btn {
    color: #94a3b8 !important;
  }

  html[data-theme="light"] .trash-btn:hover,
  [data-theme="light"] .trash-btn:hover {
    color: #ef4444 !important;
    background: #fee2e2 !important;
  }

  html[data-theme="light"] .pagination,
  [data-theme="light"] .pagination {
    background: #ffffff !important;
    border-top: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .page-btn,
  [data-theme="light"] .page-btn {
    background: #f8fafc !important;
    border: 1px solid #cbd5e1 !important;
    color: #475569 !important;
  }

  html[data-theme="light"] .page-btn:hover:not(:disabled),
  [data-theme="light"] .page-btn:hover:not(:disabled) {
    background: #f1f5f9 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .page-btn.active,
  [data-theme="light"] .page-btn.active {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%) !important;
    color: #ffffff !important;
    border: none !important;
  }

  @media (max-width: 599px) {
    html[data-theme="light"] .filter-adv-btn,
    [data-theme="light"] .filter-adv-btn {
      height: 32px !important;
    }
  }
`;

const getEntryDisplayTitle = (entry) => {
  if (Array.isArray(entry.accounts) && entry.accounts.length > 0) {
    const partyAccount = entry.accounts.find((a) => a && a.party);
    if (partyAccount?.party) return partyAccount.party;
    if (entry.accounts[0]?.account) return entry.accounts[0].account;
  }
  return entry.user_remark || entry.company_id || "Journal Entry";
};

const getInitials = (text) => {
  const clean = String(text || "JE").trim();
  if (!clean) return "JE";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
};

const mapEntry = (raw, companiesMap = {}) => {
  const title = getEntryDisplayTitle(raw);
  const totalDebit = (raw.accounts || []).reduce(
    (sum, acc) => sum + (parseFloat(acc?.debit) || 0),
    0
  );
  const status = raw.status || "Draft";
  const seriesCode = raw.series || `ACC-JV-${raw.id}`;
  const companyName =
    raw.company ||
    (raw.company_id ? companiesMap[String(raw.company_id)] || String(raw.company_id) : "");

  return {
    ...raw,
    title,
    initials: getInitials(title),
    total_debit: totalDebit,
    status,
    seriesCode,
    companyName,
  };
};

const ListJournalEntry = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialSearchId = searchParams.get("search") || "";

  const [entries, setEntries] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("table");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const [selectedEntries, setSelectedEntries] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [filters, setFilters] = useState({
    id: initialSearchId,
    title: "",
    company: "",
  });
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const moreMenuRef = useRef(null);
  const tableScrollContainerRef = useRef(null);
  const theadRef = useRef(null);

  const journalEntryCustom = useDocTypeCustomization("Journal Entry");
  const resolvedListColumns = resolveSchemaListColumns({
    doctype: "Journal Entry",
    metadata: journalEntryCustom?.metadata,
    baseColumns: [
      { fieldname: "title", label: "Title", alwaysVisible: true },
      { fieldname: "status", label: "Status" },
      { fieldname: "total_debit", label: "Total Debit" },
      { fieldname: "id", label: "ID", alwaysVisible: true },
    ],
  });

  const filterOptions = [
    { value: "id", label: "ID" },
    { value: "title", label: "Title" },
    { value: "companyName", label: "Company" },
    { value: "entry_type", label: "Entry Type" },
    { value: "status", label: "Status" },
    { value: "total_debit", label: "Total Debit" },
    { value: "posting_date", label: "Posting Date" },
    { value: "reference_number", label: "Reference Number" },
    { value: "mode_of_payment", label: "Mode of Payment" },
  ];

  const operatorOptions = [
    { value: "equals", label: "Equals" },
    { value: "not_equals", label: "Not Equals" },
    { value: "like", label: "Like" },
    { value: "not_like", label: "Not Like" },
    { value: "in", label: "In" },
    { value: "not_in", label: "Not In" },
    { value: "is", label: "Is" },
    { value: "greater_than", label: ">" },
    { value: "less_than", label: "<" },
  ];

  useEffect(() => {
    fetchCompanies();
    fetchEntries();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`${API_BASE_URL}/companies`, { method: "GET", headers });
      if (res.ok) {
        const data = await res.json();
        const map = {};
        if (Array.isArray(data)) {
          data.forEach((c) => {
            if (c?.id !== undefined) map[String(c.id)] = c.company_name || c.name || String(c.id);
          });
        }
        setCompaniesMap(map);
      }
    } catch (err) {
      console.error("Failed to fetch companies:", err);
    }
  };

  const fetchEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      };

      const response = await fetch(`${API_BASE_URL}/journal-entries/`, {
        method: "GET",
        headers,
      });

      if (response.ok) {
        const data = await response.json();
        setEntries([...data].sort((a, b) => b.id - a.id));
      } else {
        setError("Failed to fetch journal entries from server.");
      }
    } catch (err) {
      setError("Network error. Please check if backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const mappedEntries = useMemo(
    () => entries.map((raw) => mapEntry(raw, companiesMap)),
    [entries, companiesMap]
  );

  const filteredEntries = useMemo(() => {
    return mappedEntries.filter((entry) => {
      const matchesStatus =
        statusFilter === "all" ||
        String(entry.status || "").toLowerCase() === statusFilter.toLowerCase();
      const idQuery = filters.id.trim().toLowerCase();
      const matchesId =
        !idQuery ||
        String(entry.id || "").toLowerCase().includes(idQuery) ||
        String(entry.seriesCode || "").toLowerCase().includes(idQuery);
      const titleQuery = filters.title.trim().toLowerCase();
      const matchesTitle =
        !titleQuery ||
        String(entry.title || "").toLowerCase().includes(titleQuery) ||
        String(entry.user_remark || "").toLowerCase().includes(titleQuery) ||
        String(entry.entry_type || "").toLowerCase().includes(titleQuery);
      const companyQuery = filters.company.trim().toLowerCase();
      const matchesCompany =
        !companyQuery ||
        String(entry.companyName || "").toLowerCase().includes(companyQuery) ||
        String(entry.company_id || "").toLowerCase().includes(companyQuery);

      if (!(matchesStatus && matchesId && matchesTitle && matchesCompany)) {
        return false;
      }

      if (advancedFilters.length > 0) {
        for (const af of advancedFilters) {
          if (!af.value && af.value !== 0) continue;

          let fieldName = af.field;
          if (fieldName === "id") fieldName = entry.series ? "series" : "id";
          const entryVal =
            entry[fieldName] !== undefined && entry[fieldName] !== null
              ? entry[fieldName]
              : "";
          const entryStr = String(entryVal).toLowerCase();
          const filterStr = String(af.value).toLowerCase();
          const filterValues = filterStr
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);

          if (af.operator === "equals") {
            if (entryStr !== filterStr) return false;
          } else if (af.operator === "not_equals") {
            if (entryStr === filterStr) return false;
          } else if (af.operator === "like" || af.operator === "contains") {
            if (!entryStr.includes(filterStr)) return false;
          } else if (af.operator === "not_like") {
            if (entryStr.includes(filterStr)) return false;
          } else if (af.operator === "in") {
            if (!filterValues.includes(entryStr)) return false;
          } else if (af.operator === "not_in") {
            if (filterValues.includes(entryStr)) return false;
          } else if (af.operator === "is") {
            if (filterStr === "set" && !entryStr) return false;
            if (filterStr === "not set" && entryStr) return false;
          } else if (af.operator === "greater_than") {
            const numEntry = parseFloat(entryVal);
            const numFilter = parseFloat(af.value);
            if (!isNaN(numEntry) && !isNaN(numFilter)) {
              if (numEntry <= numFilter) return false;
            } else if (entryStr <= filterStr) {
              return false;
            }
          } else if (af.operator === "less_than") {
            const numEntry = parseFloat(entryVal);
            const numFilter = parseFloat(af.value);
            if (!isNaN(numEntry) && !isNaN(numFilter)) {
              if (numEntry >= numFilter) return false;
            } else if (entryStr >= filterStr) {
              return false;
            }
          }
        }
      }

      return true;
    });
  }, [mappedEntries, statusFilter, filters, advancedFilters]);

  const sortedEntries = useMemo(() => {
    return [...filteredEntries].sort((a, b) => {
      let aVal = a[sortField] ?? "";
      let bVal = b[sortField] ?? "";
      if (sortField === "created_at") {
        aVal = a.created_at ? new Date(a.created_at).getTime() : (a.posting_date ? new Date(a.posting_date).getTime() : a.id || 0);
        bVal = b.created_at ? new Date(b.created_at).getTime() : (b.posting_date ? new Date(b.posting_date).getTime() : b.id || 0);
      } else if (sortField === "total_debit" || sortField === "id") {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      } else {
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredEntries, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedEntries.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedEntries = sortedEntries.slice(
    (safeCurrentPage - 1) * itemsPerPage,
    safeCurrentPage * itemsPerPage
  );

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEntries(paginatedEntries.map((o) => o.id));
    } else {
      setSelectedEntries([]);
    }
  };

  const handleSelectEntry = (entryId, e) => {
    e.stopPropagation();
    setSelectedEntries((prev) =>
      prev.includes(entryId)
        ? prev.filter((id) => id !== entryId)
        : [...prev, entryId]
    );
  };

  const deleteEntry = async (e, id) => {
    e.stopPropagation();
    const entryToDelete = entries.find((entry) => entry.id === id);
    if (entryToDelete && entryToDelete.status === "Submitted") {
      window.alert("Cannot delete a submitted document. Please cancel it first before deleting.", "JournalEntry");
      return;
    }
    const confirmed = await confirmAction(
      "Are you sure you want to delete this journal entry?",
      { title: "Confirm Deletion", doctype: "JournalEntry", isDestructive: true }
    );
    if (!confirmed) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/journal-entries/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (response.ok || response.status === 204) {
        setEntries((prev) => prev.filter((entry) => entry.id !== id));
        setSelectedEntries((prev) => prev.filter((selId) => selId !== id));
        setSuccessMessage("Journal entry deleted");
        setShowSuccess(true);
        window.alert("Journal Entry Deleted Successfully!", "JournalEntry");
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        window.alert("Failed to delete the journal entry.", "JournalEntry");
      }
    } catch (err) {
      console.error(err);
      window.alert("Network error while deleting Journal Entry.", "JournalEntry");
    }
  };

  const handleDeleteSelected = async () => {
    const hasSubmitted = selectedEntries.some((id) => {
      const entry = entries.find((e) => e.id === id);
      return entry && entry.status === "Submitted";
    });
    if (hasSubmitted) {
      window.alert("Cannot delete a submitted document. Please cancel it first before deleting.", "JournalEntry");
      return;
    }
    const confirmed = await confirmAction(
      `Are you sure you want to delete ${selectedEntries.length} selected entries?`,
      { title: "Confirm Deletion", doctype: "JournalEntry", isDestructive: true }
    );
    if (!confirmed) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const deletePromises = selectedEntries.map((id) =>
        fetch(`${API_BASE_URL}/journal-entries/${id}`, {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
      );

      const responses = await Promise.all(deletePromises);
      const failed = responses.filter((r) => !r.ok && r.status !== 204);
      if (failed.length > 0) {
        window.alert(`Failed to delete ${failed.length} entries.`, "JournalEntry");
      }

      setEntries((prev) => prev.filter((entry) => !selectedEntries.includes(entry.id)));
      setSelectedEntries([]);
      setSuccessMessage("Selected journal entries deleted");
      setShowSuccess(true);
      if (failed.length === 0) {
        window.alert("Selected Journal Entries Deleted Successfully!", "JournalEntry");
      }
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      window.alert("Network error while deleting Journal Entries.", "JournalEntry");
    }
  };

  const handleAddFilter = () => {
    setAdvancedFilters([...advancedFilters, { field: "title", operator: "like", value: "" }]);
  };

  const handleRemoveFilter = (index) => {
    const next = [...advancedFilters];
    next.splice(index, 1);
    setAdvancedFilters(next);
  };

  const handleFilterChange = (index, key, value) => {
    const next = [...advancedFilters];
    next[index][key] = value;
    setAdvancedFilters(next);
    setCurrentPage(1);
  };

  const clearAdvancedFilters = () => {
    setAdvancedFilters([]);
    setCurrentPage(1);
  };

  const getStatusClass = (status) => {
    const normalized = String(status || "Draft").toLowerCase();
    if (normalized === "submitted") return "status-submitted";
    if (normalized === "cancelled") return "status-cancelled";
    return "status-draft";
  };

  const formatAmount = (entry) => {
    const amount = Number(entry.total_debit) || 0;
    if (entry.currency) {
      return formatListCurrency(amount, entry.currency);
    }
    return `AED ${amount.toFixed(2)}`;
  };

  const kanbanColumns = {
    Draft: filteredEntries.filter((e) => (e.status || "Draft") === "Draft"),
    Submitted: filteredEntries.filter((e) => e.status === "Submitted"),
    Cancelled: filteredEntries.filter((e) => e.status === "Cancelled"),
  };

  const RefreshIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
  const MoreIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
    </svg>
  );
  const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
  );
  const TrashIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );

  const hasBasicFilters = Boolean(
    filters.id || filters.title || filters.company || statusFilter !== "all"
  );

  return (
    <>
      <style>{css}</style>
      <div className="app-container" data-doctype="JournalEntry">
        <div className="main-content">
          {/* Page Title & Action Buttons */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">{pluralize(getDoctypeAlias("Journal Entry"))}</h1>
              <span className="page-subtitle">Manage and track your journal entries</span>
            </div>

            <div className="action-group">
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

              <button className="icon-btn" onClick={fetchEntries} title="Refresh">
                <RefreshIcon />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  className="icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Options"
                >
                  <MoreIcon />
                </button>
                {showMoreMenu && (
                  <div
                    className="more-menu-dropdown"
                    style={{
                      position: "absolute",
                      top: "100%",
                      right: 0,
                      marginTop: 6,
                      background: "#131827",
                      border: "1px solid #263044",
                      borderRadius: 12,
                      boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)",
                      zIndex: 100,
                      minWidth: 160,
                      overflow: "hidden",
                    }}
                  >
                    <div className="mobile-view-options">
                      <div
                        style={{
                          padding: "8px 14px 4px",
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "#94a3b8",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                        }}
                      >
                        View Mode
                      </div>
                      {[
                        { val: "table", label: "List View" },
                        { val: "card", label: "Card View" },
                        { val: "kanban", label: "Kanban View" },
                        { val: "report", label: "Report View" },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          className={`more-menu-item ${viewMode === opt.val ? "active-view" : ""}`}
                          onClick={() => {
                            setViewMode(opt.val);
                            setShowMoreMenu(false);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            width: "100%",
                            padding: "8px 16px",
                            background: viewMode === opt.val ? "rgba(217, 70, 239, 0.15)" : "none",
                            border: "none",
                            textAlign: "left",
                            fontSize: 12.5,
                            cursor: "pointer",
                            color: viewMode === opt.val ? "#d946ef" : "#f8fafc",
                            fontWeight: 600,
                          }}
                        >
                          {viewMode === opt.val ? "✓ " : "   "}
                          {opt.label}
                        </button>
                      ))}
                      <div style={{ height: "1px", background: "#263044", margin: "4px 0" }} />
                    </div>
                    {viewMode === "report" && (
                      <button
                        className="more-menu-item"
                        onClick={() => {
                          setShowExportModal(true);
                          setShowMoreMenu(false);
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          width: "100%",
                          padding: "10px 16px",
                          background: "none",
                          border: "none",
                          textAlign: "left",
                          fontSize: 13,
                          cursor: "pointer",
                          color: "#f8fafc",
                          fontWeight: 600,
                        }}
                      >
                        ⤓ Export
                      </button>
                    )}
                    <button
                      className="more-menu-item"
                      onClick={() => {
                        setShowCustomizeModal(true);
                        setShowMoreMenu(false);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        width: "100%",
                        padding: "10px 16px",
                        background: "none",
                        border: "none",
                        textAlign: "left",
                        fontSize: 13,
                        cursor: "pointer",
                        color: "#f8fafc",
                        fontWeight: 600,
                      }}
                    >
                      ⚙ Customize
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {selectedEntries.length > 0 && (
                  <PermissionGuard doctype="Journal Entry" action="delete">
                    <button
                      className="btn-primary-pill"
                      style={{
                        background: "#ef4444",
                        boxShadow: "0 10px 20px -5px rgba(239, 68, 68, 0.4)",
                      }}
                      onClick={handleDeleteSelected}
                    >
                      Delete ({selectedEntries.length})
                    </button>
                  </PermissionGuard>
                )}

                <PermissionGuard doctype="Journal Entry" action="create">
                  <button
                    className="primary-btn-3d"
                    onClick={() => navigate("/journal-entries/new")}
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span>
                          <PlusIcon /> Add Journal Entry
                        </span>
                      </div>
                    </div>
                  </button>
                </PermissionGuard>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <div className="filter-input-container">
                <input
                  className="filter-input id"
                  placeholder="ID"
                  value={filters.id}
                  onChange={(e) => {
                    setFilters({ ...filters, id: e.target.value });
                    setCurrentPage(1);
                  }}
                />
                {hasBasicFilters && (
                  <button
                    type="button"
                    className="clear-filters-btn"
                    onClick={() => {
                      setFilters({ id: "", title: "", company: "" });
                      setStatusFilter("all");
                      setCurrentPage(1);
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <input
                className="filter-input name"
                placeholder="Title"
                value={filters.title}
                onChange={(e) => {
                  setFilters({ ...filters, title: e.target.value });
                  setCurrentPage(1);
                }}
              />

              <input
                className="filter-input org"
                placeholder="Company"
                value={filters.company}
                onChange={(e) => {
                  setFilters({ ...filters, company: e.target.value });
                  setCurrentPage(1);
                }}
              />

              <select
                className="status-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select
                className="sort-select"
                value={sortField}
                onChange={(e) => {
                  setSortField(e.target.value);
                  setSortDirection("desc");
                }}
              >
                <option value="created_at">Last Updated On</option>
                <option value="title">Title</option>
                <option value="status">Status</option>
                <option value="total_debit">Total Debit</option>
                <option value="id">ID</option>
              </select>

              <button
                className="icon-btn filter-adv-btn"
                title="Advanced Filters"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                style={{
                  width: "auto",
                  height: "36px",
                  padding: "0 10px",
                  gap: "6px",
                  display: "flex",
                  alignItems: "center",
                  background:
                    showAdvancedFilters || advancedFilters.length > 0
                      ? "rgba(56, 189, 248, 0.1)"
                      : "",
                  borderColor:
                    showAdvancedFilters || advancedFilters.length > 0 ? "#38bdf8" : "",
                  color:
                    showAdvancedFilters || advancedFilters.length > 0 ? "#38bdf8" : "",
                }}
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
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                <span style={{ fontSize: "12px", fontWeight: 600 }}>
                  Filters {advancedFilters.length > 0 ? `(${advancedFilters.length})` : ""}
                </span>
              </button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="advanced-filter-panel">
              <div className="af-header">
                <h3 className="af-title">Advanced Filters</h3>
                <button className="af-close" onClick={() => setShowAdvancedFilters(false)}>
                  ×
                </button>
              </div>
              <div className="af-body">
                {advancedFilters.length === 0 ? (
                  <div className="af-empty">No advanced filters applied. Add one below.</div>
                ) : (
                  <div className="af-list">
                    {advancedFilters.map((af, idx) => (
                      <div key={idx} className="af-row">
                        <select
                          className="af-select"
                          value={af.field}
                          onChange={(e) => handleFilterChange(idx, "field", e.target.value)}
                        >
                          {filterOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          className="af-select"
                          value={af.operator}
                          onChange={(e) => handleFilterChange(idx, "operator", e.target.value)}
                        >
                          {operatorOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {(() => {
                          if (af.field === "status") {
                            return (
                              <select
                                className="af-input"
                                value={af.value}
                                onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                              >
                                <option value="">Select Status...</option>
                                <option value="Draft">Draft</option>
                                <option value="Submitted">Submitted</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            );
                          }
                          if (af.field === "posting_date") {
                            return (
                              <input
                                type="date"
                                className="af-input"
                                value={af.value}
                                onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                              />
                            );
                          }
                          if (af.field === "total_debit") {
                            return (
                              <input
                                type="number"
                                className="af-input"
                                value={af.value}
                                onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                                placeholder="0.00"
                              />
                            );
                          }
                          if (af.operator === "is") {
                            return (
                              <select
                                className="af-input"
                                value={af.value}
                                onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                              >
                                <option value="">Select...</option>
                                <option value="set">set</option>
                                <option value="not set">not set</option>
                              </select>
                            );
                          }
                          return (
                            <input
                              type="text"
                              className="af-input"
                              value={af.value}
                              onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                              placeholder="Value..."
                            />
                          );
                        })()}
                        <button className="af-remove" onClick={() => handleRemoveFilter(idx)}>
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="af-actions">
                  <button className="af-add-btn" onClick={handleAddFilter}>
                    + Add a Filter
                  </button>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {advancedFilters.length > 0 && (
                      <button className="af-clear-btn" onClick={clearAdvancedFilters}>
                        Clear Filters
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="table-wrapper">
            {viewMode === "table" && (
              <div className="table-card">
                <div className="table-scroll-container" ref={tableScrollContainerRef}>
                  <table className="data-table">
                    <thead ref={theadRef}>
                      <tr>
                        <th data-col-role="checkbox">
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={
                              paginatedEntries.length > 0 &&
                              selectedEntries.length === paginatedEntries.length
                            }
                          />
                        </th>
                        {resolvedListColumns.map((col) => (
                          <th key={col.fieldname}>{col.label}</th>
                        ))}
                        <th data-col-role="actions">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td
                            colSpan={resolvedListColumns.length + 2}
                            style={{ textAlign: "center", padding: "40px", color: "#64748b" }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "8px",
                              }}
                            >
                              <span
                                className="spinner-border spinner-border-sm"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              <span>Loading journal entries...</span>
                            </div>
                          </td>
                        </tr>
                      ) : error ? (
                        <tr>
                          <td
                            colSpan={resolvedListColumns.length + 2}
                            style={{ textAlign: "center", padding: "40px", color: "#ef4444" }}
                          >
                            {error}
                          </td>
                        </tr>
                      ) : (
                        paginatedEntries.map((entry) => (
                          <tr
                            key={entry.id}
                            className={selectedEntries.includes(entry.id) ? "selected-row" : ""}
                            onClick={() => navigate(`/journal-entries/${entry.id}`)}
                          >
                            <td data-col-role="checkbox" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedEntries.includes(entry.id)}
                                onChange={(e) => handleSelectEntry(entry.id, e)}
                              />
                            </td>
                            {resolvedListColumns.map((col) => {
                              if (col.fieldname === "title") {
                                return (
                                  <td key={col.fieldname}>
                                    <div className="lead-name-cell">
                                      <div className="lead-avatar">{entry.initials}</div>
                                      <div className="lead-info-text">
                                        <span className="lead-name">{entry.title}</span>
                                        <span className="lead-company">
                                          {[entry.entry_type, entry.companyName]
                                            .filter(Boolean)
                                            .join(" • ")}
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                );
                              }
                              if (col.fieldname === "status") {
                                return (
                                  <td key={col.fieldname}>
                                    <span className={`status-badge ${getStatusClass(entry.status)}`}>
                                      {entry.status}
                                    </span>
                                  </td>
                                );
                              }
                              if (col.fieldname === "total_debit") {
                                return (
                                  <td key={col.fieldname}>
                                    <span className="job-title-text">{formatAmount(entry)}</span>
                                  </td>
                                );
                              }
                              if (col.fieldname === "id") {
                                return (
                                  <td key={col.fieldname}>
                                    <span className="lead-id-code">{entry.seriesCode}</span>
                                  </td>
                                );
                              }
                              const val = entry.custom_fields?.[col.fieldname] ?? entry?.[col.fieldname];
                              return (
                                <td key={col.fieldname}>
                                  <span>
                                    {typeof val === "boolean"
                                      ? val
                                        ? "Yes"
                                        : "No"
                                      : val !== undefined && val !== null && val !== ""
                                        ? String(val)
                                        : "—"}
                                  </span>
                                </td>
                              );
                            })}
                            <td data-col-role="actions" onClick={(e) => e.stopPropagation()}>
                              <PermissionGuard doctype="Journal Entry" action="delete">
                                <button
                                  className="trash-btn"
                                  title="Delete Journal Entry"
                                  onClick={(e) => deleteEntry(e, entry.id)}
                                >
                                  <TrashIcon />
                                </button>
                              </PermissionGuard>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>

                  {paginatedEntries.length === 0 && !loading && !error && (
                    <div className="empty-state-container">
                      <svg
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        style={{
                          marginBottom: "14px",
                          display: "inline-block",
                          opacity: 0.5,
                          color: "inherit",
                        }}
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <polyline points="10 9 9 9 8 9" />
                      </svg>
                      <h4 className="empty-state-title">No journal entries found</h4>
                      <p className="empty-state-subtitle">
                        Try adjusting your filters or search criteria.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pagination" style={{ gridColumn: "1 / -1" }}>
                  <PageSizeSelector
                    value={itemsPerPage}
                    onChange={setItemsPerPage}
                    onPageReset={() => setCurrentPage(1)}
                  />
                  {totalPages > 1 && (
                    <>
                      <button
                        className="page-btn"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={safeCurrentPage === 1}
                      >
                        Previous
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter((page) => {
                          if (totalPages <= 5) return true;
                          if (page === 1 || page === totalPages) return true;
                          return Math.abs(page - safeCurrentPage) <= 1;
                        })
                        .reduce((acc, page, idx, arr) => {
                          if (idx > 0 && page - arr[idx - 1] > 1) {
                            acc.push(`ellipsis-${page}`);
                          }
                          acc.push(page);
                          return acc;
                        }, [])
                        .map((item) => {
                          if (typeof item === "string") {
                            return (
                              <span key={item} style={{ padding: "4px 6px", color: "#64748b" }}>
                                ...
                              </span>
                            );
                          }
                          return (
                            <button
                              key={item}
                              className={`page-btn ${safeCurrentPage === item ? "active" : ""}`}
                              onClick={() => setCurrentPage(item)}
                            >
                              {item}
                            </button>
                          );
                        })}
                      <button
                        className="page-btn"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={safeCurrentPage === totalPages}
                      >
                        Next
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Card View */}
            {viewMode === "card" && (
              <div style={{ flex: 1, overflowY: "auto", width: "100%" }}>
                {sortedEntries.length > 0 ? (
                  <div className="card-view-grid">
                    {sortedEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="lead-card"
                        onClick={() => navigate(`/journal-entries/${entry.id}`)}
                      >
                        <div className="lead-card-header">
                          <div className="lead-card-avatar-wrap">
                            <div className="lead-avatar">{entry.initials}</div>
                            <div>
                              <div className="lead-card-name">{entry.title}</div>
                              <div className="lead-card-company">
                                {entry.entry_type || "Journal Entry"}
                              </div>
                            </div>
                          </div>
                          <span className={`status-badge ${getStatusClass(entry.status)}`}>
                            {entry.status}
                          </span>
                        </div>
                        <div className="lead-card-body">
                          <div className="lead-card-detail">
                            <span>Total Debit:</span>
                            <span className="lead-card-detail-val">{formatAmount(entry)}</span>
                          </div>
                          {entry.posting_date && (
                            <div className="lead-card-detail">
                              <span>Posting Date:</span>
                              <span>{entry.posting_date}</span>
                            </div>
                          )}
                          {entry.companyName && (
                            <div className="lead-card-detail">
                              <span>Company:</span>
                              <span>{entry.companyName}</span>
                            </div>
                          )}
                        </div>
                        <div className="lead-card-footer">
                          <span className="lead-card-id">{entry.seriesCode}</span>
                          <PermissionGuard doctype="Journal Entry" action="delete">
                            <button
                              className="trash-btn"
                              title="Delete Journal Entry"
                              onClick={(e) => deleteEntry(e, entry.id)}
                            >
                              <TrashIcon />
                            </button>
                          </PermissionGuard>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state-container" style={{ padding: "80px 20px" }}>
                    <svg
                      width="40"
                      height="40"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      style={{
                        marginBottom: "14px",
                        display: "inline-block",
                        opacity: 0.5,
                        color: "inherit",
                      }}
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    <h4 className="empty-state-title">No journal entries found</h4>
                    <p className="empty-state-subtitle">
                      Try adjusting your filters or search criteria.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Kanban View */}
            {viewMode === "kanban" && (
              <div className="kanban-board">
                {Object.entries(kanbanColumns).map(([status, statusEntries]) => (
                  <div key={status} className="kanban-column">
                    <div className="column-header">
                      <span>{status}</span>
                      <span className="column-count">{statusEntries.length}</span>
                    </div>
                    <div className="column-cards">
                      {statusEntries.map((entry) => (
                        <div
                          key={entry.id}
                          className="kanban-card"
                          onClick={() => navigate(`/journal-entries/${entry.id}`)}
                        >
                          <div className="kanban-card-header">
                            <div className="kanban-card-content">
                              <div className="kanban-card-title">{entry.title}</div>
                              <div className="kanban-card-company">
                                {entry.seriesCode}
                                {entry.companyName ? ` • ${entry.companyName}` : ""}
                              </div>
                              <div className="kanban-card-value">{formatAmount(entry)}</div>
                            </div>
                            <PermissionGuard doctype="Journal Entry" action="delete">
                              <button
                                className="delete-btn-small"
                                onClick={(e) => deleteEntry(e, entry.id)}
                              >
                                <TrashIcon />
                              </button>
                            </PermissionGuard>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Report View */}
            {viewMode === "report" && (
              <div className="report-view-container">
                {sortedEntries.length > 0 ? (
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Entry Type</th>
                        <th>Company</th>
                        <th>Posting Date</th>
                        <th>Total Debit</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedEntries.map((entry) => (
                        <tr
                          key={entry.id}
                          onClick={() => navigate(`/journal-entries/${entry.id}`)}
                          style={{ cursor: "pointer" }}
                        >
                          <td>
                            <span className="lead-id-code">{entry.seriesCode}</span>
                          </td>
                          <td style={{ fontWeight: 600 }}>{entry.title}</td>
                          <td>{entry.entry_type || "—"}</td>
                          <td>{entry.companyName || "—"}</td>
                          <td>{entry.posting_date || "—"}</td>
                          <td>{formatAmount(entry)}</td>
                          <td>
                            <span className={`status-badge ${getStatusClass(entry.status)}`}>
                              {entry.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="empty-state-container">
                    <h4 className="empty-state-title">No journal entries found</h4>
                    <p className="empty-state-subtitle">
                      Try adjusting your filters or search criteria.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals & Toasts */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Journal Entry"
        onSave={() => {
          if (journalEntryCustom && typeof journalEntryCustom.refresh === "function") {
            journalEntryCustom.refresh();
          }
          setSuccessMessage("Form layout saved");
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Journal Entry"
        data={sortedEntries}
        totalCount={entries.length}
      />

      {showSuccess && (
        <div className="success-toast">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
          >
            <path d="M20 6L9 17l-5-5" />
          </svg>
          {successMessage}
        </div>
      )}
    </>
  );
};

export default ListJournalEntry;
