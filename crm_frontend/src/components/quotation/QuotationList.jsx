import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { QUOTATION_DEFAULT_SECTIONS } from "./CreateQuotation";
import ExportReportModal from "../common/ExportReportModal";
import { usePermissions } from "../../hooks/usePermissions";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { formatListCurrency } from "../../hooks/useCompanyCurrency";

const css = `
  /* --- KyleCRM Dark Theme (Linear / Shopify Admin Inspired Density) --- */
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

  .action-group {
    display: flex;
    gap: 8px;
    align-items: center;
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
    border-radius: 6px;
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

  /* 3D Primary Button (Exact Match with Lead & Opportunity Module) */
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

  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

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

  .filter-input::placeholder { color: #64748b; }

  .filter-input:focus, 
  .status-select:focus, 
  .sort-select:focus { 
    border-color: #d946ef; 
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2); 
  }

  .filter-input.search-field { width: 220px; flex-shrink: 1; min-width: 140px; }
  .filter-input.id { width: 90px; flex-shrink: 1; min-width: 70px; }

  .filter-input-container {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: auto;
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
  }

  .table-scroll-container {
    overflow-y: auto;
    overflow-x: auto;
    flex: 1;
    min-height: 0;
    position: relative;
    scrollbar-width: thin !important;
    scrollbar-color: rgba(139, 92, 246, 0.55) transparent !important;
  }

  .table-scroll-container::-webkit-scrollbar {
    width: 4px !important;
    height: 4px !important;
  }

  .table-scroll-container::-webkit-scrollbar-track {
    background: transparent !important;
  }

  .table-scroll-container::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%) !important;
    border-radius: 6px !important;
    box-shadow: 0 0 4px rgba(139, 92, 246, 0.35) !important;
  }

  .table-scroll-container::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(180deg, #818cf8 0%, #a78bfa 50%, #c084fc 100%) !important;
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
    padding: 10px 10px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    cursor: pointer;
    user-select: none;
  }
  .data-table th:first-child { width: 44px; padding-left: 14px; padding-right: 0; text-align: center; }
  .data-table th:nth-child(2) { width: 30%; min-width: 180px; }
  .data-table th:nth-child(3) { width: 110px; }
  .data-table th:nth-child(4) { width: 120px; }
  .data-table th:nth-child(5) { width: 130px; }
  .data-table th:nth-child(6) { width: 15%; min-width: 130px; }
  .data-table th:last-child { width: 60px; text-align: center; }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: all 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 54px;
  }
  .data-table tbody tr:last-child { border-bottom: none; }
  .data-table tbody tr:hover { background: #171e30; }
  .data-table tbody tr.selected-row { background: #1b1428; border-left: 3px solid #d946ef; }

  .data-table td {
    padding: 8px 10px;
    font-size: 12.5px;
    color: #e2e8f0;
    vertical-align: middle;
  }
  .data-table td:first-child { padding-left: 14px; text-align: center; }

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

  /* Customer Avatar & Name Cell */
  .qtn-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .qtn-avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(217, 70, 239, 0.2), rgba(56, 189, 248, 0.2));
    border: 1px solid rgba(217, 70, 239, 0.4);
    color: #f472b6;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 11px;
    flex-shrink: 0;
  }

  .qtn-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .qtn-customer {
    font-weight: 600;
    color: #ffffff;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 260px;
  }

  .qtn-sub {
    font-size: 10.5px;
    color: #64748b;
    margin-top: 1px;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 260px;
  }

  .series-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10.5px;
    color: #38bdf8;
    background: #0b0e17;
    padding: 2px 6px;
    border-radius: 5px;
    border: 1px solid #1e2638;
    display: inline-block;
    font-weight: 600;
    white-space: nowrap;
  }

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

  .status-draft { background: rgba(148, 163, 184, 0.15); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.3); }
  .status-submitted { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
  .status-ordered { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-expired { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
  .status-lost { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }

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
  .page-btn:hover { background: #1e293b; color: #ffffff; }
  .page-btn.active {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%);
    color: white;
    border: none;
    box-shadow: 0 4px 10px rgba(217, 70, 239, 0.3);
  }

  /* Cards View Grid */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 16px;
    overflow-y: auto;
    flex: 1;
    padding-bottom: 16px;
  }

  .quotation-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .quotation-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.35);
  }

  .qtn-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .qtn-card-title h3 {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .qtn-card-title p {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 4px;
  }

  .qtn-card-amount {
    font-size: 14px;
    font-weight: 700;
    color: #38bdf8;
  }

  .qtn-card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: #0b0e17;
    border-radius: 8px;
    padding: 10px;
    border: 1px solid #1e2638;
  }

  .qtn-detail-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .qtn-detail-label {
    font-size: 10px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
  }

  .qtn-detail-value {
    font-size: 12px;
    color: #f8fafc;
    font-weight: 500;
  }

  .qtn-card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #1e2638;
    padding-top: 10px;
  }

  html[data-theme="light"] .quotation-card,
  [data-theme="light"] .quotation-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }

  html[data-theme="light"] .quotation-card:hover,
  [data-theme="light"] .quotation-card:hover {
    background: #ffffff !important;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08) !important;
  }

  html[data-theme="light"] .qtn-card-title h3,
  [data-theme="light"] .qtn-card-title h3 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .qtn-card-title p,
  [data-theme="light"] .qtn-card-title p {
    color: #64748b !important;
  }

  html[data-theme="light"] .qtn-card-amount,
  [data-theme="light"] .qtn-card-amount {
    color: #0284c7 !important;
  }

  html[data-theme="light"] .qtn-card-details,
  [data-theme="light"] .qtn-card-details {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .qtn-detail-value,
  [data-theme="light"] .qtn-detail-value {
    color: #0f172a !important;
  }

  html[data-theme="light"] .qtn-card-footer,
  [data-theme="light"] .qtn-card-footer {
    border-top: 1px solid #f1f5f9 !important;
  }

  /* Kanban View */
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

  .column-count {
    background: rgba(255, 255, 255, 0.1);
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    color: #94a3b8;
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

  .kanban-card-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 4px;
  }

  .kanban-card-company {
    font-size: 12px;
    color: #94a3b8;
    margin-bottom: 6px;
  }

  .kanban-card-value {
    font-size: 11px;
    color: #38bdf8;
    font-weight: 600;
  }

  /* Success Toast */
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

  .mobile-view-options { display: none; }
  @media (max-width: 768px) {
    .mobile-view-options { display: block; }
  }

  /* Responsive Breakpoints */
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
    .filter-input.search-field {
      width: 100% !important;
    }
    .status-select,
    .sort-select {
      width: 100% !important;
      min-width: 0 !important;
    }
  }

  @media (max-width: 768px) {
    .main-content { padding: 12px 10px; gap: 8px; }
    .page-action-bar { 
      flex-direction: row !important; 
      align-items: center !important; 
      justify-content: space-between !important; 
      gap: 10px; 
    }
    .view-dropdown { display: none !important; }
    .action-group { 
      flex-wrap: nowrap !important; 
      width: auto !important; 
      justify-content: flex-end; 
      align-items: center; 
      gap: 6px;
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
    }
  }

  @media (max-width: 599px) {
    .main-content {
      padding: 10px 8px 0 8px;
      gap: 10px;
    }
    .page-action-bar {
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px;
      min-height: auto;
    }
    .page-title { font-size: 17px; }
    .page-subtitle { font-size: 11px; }
    .view-dropdown { display: none !important; }
    .action-group {
      gap: 5px;
      flex-wrap: nowrap !important;
      width: auto !important;
      justify-content: flex-end;
      align-items: center;
    }
    .icon-btn { width: 29px; height: 29px; }
    .icon-btn svg { width: 13px; height: 13px; }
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
    .filter-group-left,
    .filter-group-right {
      display: contents !important;
    }
    .filter-input-container {
      grid-column: 1 / -1 !important;
      width: 100% !important;
    }
    .filter-input.search-field { width: 100% !important; }
    .status-select,
    .sort-select {
      width: 100% !important;
      min-width: 0 !important;
      height: 32px;
      font-size: 11px;
      padding: 0 8px;
    }
    .table-card { border-radius: 10px 10px 0 0; }
    .data-table { min-width: 0 !important; width: 100% !important; }
    .data-table thead { height: 36px; }
    .data-table th { padding: 6px 8px; font-size: 9.5px; }
    .data-table tbody tr { height: 44px; }
    .data-table td { padding: 6px 8px; font-size: 11px; }
    .qtn-avatar { width: 26px; height: 26px; font-size: 10px; }
    .qtn-customer { font-size: 11.5px; max-width: 140px; }
    .qtn-sub { font-size: 10px; max-width: 140px; }
    .status-badge { height: 22px; min-width: 75px; padding: 0 6px; font-size: 9px; }

    .col-qtn-date,
    .col-qtn-company {
      display: none !important;
    }
  }

  /* ─────────────────────────────────────────────────────────────
     KYLECRM SELF-CONTAINED LIGHT THEME OVERRIDES (Source of Truth)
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
    font-size: 0.8em !important;
    background-color: rgba(37, 99, 235, 0.35) !important;
    box-shadow:
      -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
      0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
  }

  html[data-theme="light"] .primary-btn-3d::after,
  [data-theme="light"] .primary-btn-3d::after { opacity: 0.15 !important; }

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

  html[data-theme="light"] .filter-bar,
  [data-theme="light"] .filter-bar {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04) !important;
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
  [data-theme="light"] .filter-input::placeholder { color: #94a3b8 !important; }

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

  html[data-theme="light"] .data-table td,
  [data-theme="light"] .data-table td {
    color: #1e293b !important;
  }

  html[data-theme="light"] .qtn-customer,
  [data-theme="light"] .qtn-customer {
    color: #0f172a !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .qtn-avatar,
  [data-theme="light"] .qtn-avatar {
    background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%) !important;
    color: #c026d3 !important;
    border: 1px solid #fbcfe8 !important;
  }

  html[data-theme="light"] .series-badge,
  [data-theme="light"] .series-badge {
    background: #f1f5f9 !important;
    color: #0369a1 !important;
    border: 1px solid #e2e8f0 !important;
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

  html[data-theme="light"] .data-table tbody tr.selected-row,
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #fdf4ff !important;
    border-left: 3px solid #d946ef !important;
  }
`;

export const QUOTATION_LIST_CSS = css;

const calculateTimeElapsed = (createdAt) => {
  if (!createdAt) return 'N/A';
  const created = new Date(createdAt);
  const now = new Date();
  const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d`;
};

const mapQuotation = (raw) => {
  const displayName = String(raw.customer_name || raw.party_name || raw.customer || '').trim();
  const nameParts = displayName.split(/\s+/).filter(Boolean);
  const initials = nameParts.length >= 2
    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
    : (nameParts[0]?.[0]?.toUpperCase() || '?');

  const grandTotal = raw.grand_total != null
    ? formatListCurrency(raw.grand_total, raw.currency)
    : formatListCurrency(0, raw.currency);

  const status = raw.status || 'Draft';

  return {
    ...raw,
    id: raw.id,
    customer: raw.customer || 'Unknown Customer',
    status: status,
    date: raw.date ? new Date(raw.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A',
    company: raw.company || '—',
    grandTotal: grandTotal,
    series: raw.series || `SAL-QTN-${new Date().getFullYear()}-${String(raw.id).padStart(5, '0')}`,
    initials,
    isFavorite: raw.is_favorite || false,
    commentCount: raw.comment_count || 0,
    timeElapsed: calculateTimeElapsed(raw.created_at),
    rawDate: raw.date,
    quotationTo: raw.quotation_to || 'Customer',
  };
};

const QuotationList = () => {
  const permissions = usePermissions();
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(window.location.search).get('search') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedQuotations, setSelectedQuotations] = useState([]);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const tableScrollContainerRef = useRef(null);
  const theadRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const oppIdParam = queryParams.get('opportunity_id');
  const leadIdParam = queryParams.get('lead_id');
  const customerIdParam = queryParams.get('customer_id');
  const customerNameParam = (queryParams.get('customer_name') || '').trim().toLowerCase();
  const projectParam = (queryParams.get('project') || '').trim();
  const projectIdParam = (queryParams.get('project_id') || '').trim();

  // Dynamic responsive itemsPerPage calculation
  const updateItemsPerPage = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth > 1024) {
      // Global page size controlled by PageSizeSelector
      return;
    }
    const container = tableScrollContainerRef.current;
    if (!container) return;
    const containerHeight = container.clientHeight;
    if (!containerHeight) return;

    const theadHeight = theadRef.current ? theadRef.current.offsetHeight : 44;
    let rowHeight = 56;
    const firstRow = container.querySelector('tbody tr');
    if (firstRow && firstRow.offsetHeight > 0) {
      rowHeight = firstRow.offsetHeight;
    }
    const availableHeight = containerHeight - theadHeight;
    if (availableHeight > 0) {
      const calculated = Math.floor(availableHeight / rowHeight);
      // Global page size controlled by PageSizeSelector
    }
  }, []);

  useEffect(() => {
    updateItemsPerPage();
    const container = tableScrollContainerRef.current;
    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(() => updateItemsPerPage());
      observer.observe(container);
    }
    const handleResize = () => updateItemsPerPage();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [updateItemsPerPage]);

  const handleQuotationClick = (quotation) => {
    navigate(`/quotations/${quotation.id}`);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedQuotations(paginatedQuotations.map(q => q.id));
    } else {
      setSelectedQuotations([]);
    }
  };

  const handleSelectQuotation = (quotationId, e) => {
    e.stopPropagation();
    setSelectedQuotations(prev => {
      return prev.includes(quotationId)
        ? prev.filter(id => id !== quotationId)
        : [...prev, quotationId];
    });
  };

  const handleBulkDelete = async () => {
    const submittedQuots = quotations.filter(q => selectedQuotations.includes(q.id) && (q.status === 'Submitted' || q.docstatus === 1));
    if (submittedQuots.length > 0) {
      alert(`Cannot delete ${submittedQuots.length} submitted document(s). Please cancel them first before deleting.`);
      return;
    }

    if (!window.confirm(`Delete ${selectedQuotations.length} quotations?`)) return;

    setDeleteLoading(true);
    let failedCount = 0;
    try {
      const token = localStorage.getItem('access_token');
      if (!token) throw new Error('No authentication token');

      let firstErrorDetail = '';
      for (const quotationId of selectedQuotations) {
        const url = `${API_BASE_URL}/quotations/${quotationId}`;
        const response = await fetch(url, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) {
          failedCount++;
          if (!firstErrorDetail) {
            const errData = await response.json().catch(() => ({}));
            firstErrorDetail = errData.detail || '';
          }
        }
      }

      if (failedCount === 0) {
        setQuotations(prev => prev.filter(q => !selectedQuotations.includes(q.id)));
        setSelectedQuotations([]);
        setSuccessMessage(`${selectedQuotations.length} quotations deleted successfully`);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        fetchQuotations();
        setSelectedQuotations([]);
        alert(firstErrorDetail || `Failed to delete ${failedCount} quotation(s).`);
      }
    } catch (err) {
      console.error('Bulk delete error:', err);
      alert(err.message || 'Network error while deleting quotations.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteQuotation = async (quotationId, event) => {
    if (event) event.stopPropagation();

    const quotation = quotations.find(q => q.id === quotationId);
    if (quotation && (quotation.status === 'Submitted' || quotation.docstatus === 1)) {
      alert('Cannot delete a submitted document. Please cancel it first before deleting.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this quotation?')) return;

    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const url = `${API_BASE_URL}/quotations/${quotationId}`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Failed to delete quotation (${response.status})`);
      }

      setQuotations(prev => prev.filter(q => q.id !== quotationId));
      setSuccessMessage('Quotation deleted successfully');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('Delete error:', err);
      alert(err.message || 'Failed to delete quotation.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const fetchQuotations = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        console.error("Token is missing!");
        return;
      }

      const quotParams = new URLSearchParams();
      if (leadIdParam) quotParams.set('lead_id', leadIdParam);
      if (projectParam) quotParams.set('project', projectParam);
      if (projectIdParam) quotParams.set('project_id', projectIdParam);
      const quotsUrl = quotParams.toString()
        ? `${API_BASE_URL}/quotations/?${quotParams.toString()}`
        : `${API_BASE_URL}/quotations/`;
      const quotsPromise = fetch(quotsUrl, { headers: { 'Authorization': `Bearer ${token}` } });
      const custPromise = fetch(`${API_BASE_URL}/customers`, { headers: { 'Authorization': `Bearer ${token}` } }).catch(() => null);
      const leadsPromise = fetch(`${API_BASE_URL}/leads`, { headers: { 'Authorization': `Bearer ${token}` } }).catch(() => null);

      const [quotationsRes, customersRes, leadsRes] = await Promise.all([
        quotsPromise,
        custPromise,
        leadsPromise
      ]);

      if (quotationsRes.status === 403) throw new Error('403');
      if (!quotationsRes.ok) throw new Error(`Failed to fetch quotations: ${quotationsRes.status}`);

      const data = await quotationsRes.json();
      let customers = [];
      let leads = [];

      if (customersRes && customersRes.ok) {
        try {
          const custData = await customersRes.json();
          customers = Array.isArray(custData) ? custData : (custData.data || custData.customers || []);
        } catch (_) { }
      }
      if (leadsRes && leadsRes.ok) {
        try {
          const leadData = await leadsRes.json();
          leads = Array.isArray(leadData) ? leadData : (leadData.data || leadData.leads || []);
        } catch (_) { }
      }

      const raw = data.data || data;
      let mappedQuots = (Array.isArray(raw) ? raw : [raw]).map(mapQuotation);
      if (oppIdParam) {
        mappedQuots = mappedQuots.filter(q =>
          (String(q.opportunity) === String(oppIdParam) || String(q.opportunity_id) === String(oppIdParam)) &&
          (q.docstatus === 1 || String(q.docstatus) === '1' || (q.docstatus == null && q.status === 'Submitted'))
        );
      }
      mappedQuots = mappedQuots.map(q => {
        let displayName = q.customer;
        if (q.quotationTo === 'Customer') {
          const c = customers.find(c => c.id === q.customer || c.customer_name === q.customer);
          if (c) displayName = c.customer_name || c.full_name || c.name || q.customer;
        } else {
          const l = leads.find(l => String(l.id) === String(q.customer));
          if (l) {
            displayName = l.full_name || [l.first_name, l.last_name].filter(Boolean).join(' ') || q.customer;
          }
        }
        return { ...q, customer: displayName };
      });
      setQuotations(mappedQuots);
    } catch (err) {
      console.error('Error fetching quotations:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, [location.search]);

  const filteredQuotations = quotations.filter(quotation => {
    const matchesSearch = searchTerm === '' ||
      quotation.customer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.series?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || quotation.status === statusFilter;
    const matchesCustomer = (!customerIdParam && !customerNameParam) ||
      (customerIdParam && (String(quotation.customer_id || '') === String(customerIdParam) || String(quotation.customer || '') === String(customerIdParam))) ||
      (customerNameParam && (
        (quotation.customer || '').trim().toLowerCase() === customerNameParam ||
        (quotation.customer_name || '').trim().toLowerCase() === customerNameParam ||
        (quotation.party_name || '').trim().toLowerCase() === customerNameParam
      ));
    return matchesSearch && matchesStatus && matchesCustomer;
  });

  const sortedQuotations = [...filteredQuotations].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (sortField === 'grandTotal') {
      aVal = parseFloat(String(a.grandTotal).replace(/[^0-9.-]/g, '')) || 0;
      bVal = parseFloat(String(b.grandTotal).replace(/[^0-9.-]/g, '')) || 0;
    } else if (sortField === 'date') {
      aVal = new Date(a.rawDate || 0).getTime();
      bVal = new Date(b.rawDate || 0).getTime();
    } else if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = (bVal || '').toLowerCase();
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedQuotations.length / itemsPerPage);
  const paginatedQuotations = sortedQuotations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Ordered': return 'status-ordered';
      case 'Submitted': return 'status-submitted';
      case 'Draft': return 'status-draft';
      case 'Expired': return 'status-expired';
      case 'Lost': return 'status-lost';
      default: return 'status-draft';
    }
  };

  const kanbanColumns = {
    'Draft': filteredQuotations.filter(q => q.status === 'Draft'),
    'Submitted': filteredQuotations.filter(q => q.status === 'Submitted'),
    'Ordered': filteredQuotations.filter(q => q.status === 'Ordered'),
    'Lost': filteredQuotations.filter(q => q.status === 'Lost'),
  };

  const RefreshIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );

  const MoreIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="1"></circle>
      <circle cx="12" cy="5" r="1"></circle>
      <circle cx="12" cy="19" r="1"></circle>
    </svg>
  );

  const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
  );

  const TrashIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">
          {/* Page Action Bar */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">{pluralize(getDoctypeAlias('Quotation'))}</h1>
              <span className="page-subtitle">Manage, create and track customer sales quotations</span>
            </div>

            <div className="action-group">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button className="icon-btn" onClick={fetchQuotations} title="Refresh">
                <RefreshIcon />
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                  title="More Options"
                >
                  <MoreIcon />
                </button>

                {isMoreMenuOpen && (
                  <>
                    <div
                      onClick={() => setIsMoreMenuOpen(false)}
                      style={{ position: 'fixed', inset: 0, zIndex: 99998 }}
                    />
                    <div style={{
                      position: 'absolute', top: '100%', right: 0, marginTop: 6,
                      background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12,
                      boxShadow: '0 10px 25px -5px rgba(15,23,42,0.12)', zIndex: 99999, minWidth: 160,
                      overflow: 'hidden'
                    }}>
                      <div className="mobile-view-options">
                        <div style={{ padding: '8px 14px 4px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          View Mode
                        </div>
                        {[
                          { val: 'table', label: 'List View' },
                          { val: 'card', label: 'Card View' },
                          { val: 'kanban', label: 'Kanban View' },
                          { val: 'report', label: 'Report View' }
                        ].map(opt => (
                          <button
                            key={opt.val}
                            onClick={() => { setViewMode(opt.val); setIsMoreMenuOpen(false); }}
                            style={{
                              display: 'flex', alignItems: 'center', width: '100%', padding: '8px 16px',
                              background: viewMode === opt.val ? 'rgba(217, 70, 239, 0.15)' : 'none',
                              border: 'none', textAlign: 'left', fontSize: 12.5, cursor: 'pointer',
                              color: viewMode === opt.val ? '#d946ef' : '#f8fafc', fontWeight: 600
                            }}
                          >
                            {viewMode === opt.val ? '✓ ' : '   '}{opt.label}
                          </button>
                        ))}
                        <div style={{ height: '1px', background: '#263044', margin: '4px 0' }} />
                      </div>

                      {viewMode === 'report' && (
                        <button
                          onClick={() => {
                            setIsMoreMenuOpen(false);
                            setShowExportModal(true);
                          }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '8px', width: '100%',
                            padding: '10px 16px', background: 'none', border: 'none',
                            textAlign: 'left', fontSize: 13, cursor: 'pointer', color: '#0f172a',
                            fontWeight: 600
                          }}
                        >
                          <span>↓</span> Export
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setIsMoreMenuOpen(false);
                          setShowCustomizeModal(true);
                        }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '8px', width: '100%',
                          padding: '10px 16px', background: 'none', border: 'none',
                          textAlign: 'left', fontSize: 13, cursor: 'pointer', color: '#0f172a',
                          fontWeight: 600
                        }}
                      >
                        <span>⚙</span> Customize
                      </button>
                    </div>
                  </>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {selectedQuotations.length > 0 && viewMode === 'table' && (
                  <PermissionGuard doctype="Quotation" action="delete">
                    <button
                      className="btn-primary-pill"
                      style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }}
                      onClick={handleBulkDelete}
                      disabled={deleteLoading}
                    >
                      Delete ({selectedQuotations.length})
                    </button>
                  </PermissionGuard>
                )}
                <PermissionGuard doctype="Quotation" action="create">
                  <button
                    className="primary-btn-3d"
                    onClick={() => {
                      sessionStorage.removeItem('quotationCreateFormState');
                      navigate('/quotations/new');
                    }}
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span><PlusIcon /> Add {getDoctypeAlias('Quotation')}</span>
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
                  type="text"
                  className="filter-input search-field"
                  placeholder={`Search ${getDoctypeAlias('Quotation').toLowerCase()}s...`}
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
                {(searchTerm || statusFilter !== 'all') && (
                  <button
                    type="button"
                    className="clear-filters-btn"
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                      setCurrentPage(1);
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <select
                className="status-select"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Status</option>
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="Ordered">Ordered</option>
                <option value="Expired">Expired</option>
                <option value="Lost">Lost</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select
                className="sort-select"
                value={sortField}
                onChange={(e) => { setSortField(e.target.value); setSortDirection('desc'); }}
              >
                <option value="date">Date</option>
                <option value="customer">Customer</option>
                <option value="grandTotal">Grand Total</option>
                <option value="series">Series ID</option>
                <option value="status">Status</option>
              </select>
            </div>
          </div>

          {oppIdParam && (
            <div style={{
              padding: '8px 16px',
              background: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: '#38bdf8'
            }}>
              <span>Showing quotations linked to this opportunity</span>
              <button
                onClick={() => navigate('/quotations')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#38bdf8', fontWeight: 700, fontSize: '12px',
                  textDecoration: 'underline'
                }}
              >
                Clear filter
              </button>
            </div>
          )}

          {/* Views Area */}
          {viewMode === 'table' && (
            <div className="table-wrapper">
              <div className="table-card">
                <div className="table-scroll-container" ref={tableScrollContainerRef}>
                  <table className="data-table">
                    <thead ref={theadRef}>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={paginatedQuotations.length > 0 && selectedQuotations.length === paginatedQuotations.length}
                          />
                        </th>
                        <th onClick={() => handleSort('customer')}>Customer / Party</th>
                        <th onClick={() => handleSort('status')}>Status</th>
                        <th className="col-qtn-date" onClick={() => handleSort('date')}>Date</th>
                        <th onClick={() => handleSort('grandTotal')}>Grand Total</th>
                        <th onClick={() => handleSort('series')}>ID</th>
                        <th style={{ width: 44, textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {error ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
                            {error === '403' ? 'You do not have permission to view quotations.' : error}
                          </td>
                        </tr>
                      ) : paginatedQuotations.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            {loading ? 'Loading quotations...' : 'No quotations found.'}
                          </td>
                        </tr>
                      ) : (
                        paginatedQuotations.map((quotation) => (
                          <tr
                            key={quotation.id}
                            className={selectedQuotations.includes(quotation.id) ? 'selected-row' : ''}
                            onClick={() => handleQuotationClick(quotation)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedQuotations.includes(quotation.id)}
                                onChange={(e) => handleSelectQuotation(quotation.id, e)}
                              />
                            </td>
                            <td>
                              <div className="qtn-name-cell">
                                <div className="qtn-avatar">{quotation.initials}</div>
                                <div className="qtn-info-text">
                                  <span className="qtn-customer" title={quotation.customer}>
                                    {quotation.customer}
                                  </span>
                                  <div className="qtn-sub">
                                    <span>{quotation.company}</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`status-badge ${getStatusClass(quotation.status)}`}>
                                {quotation.status}
                              </span>
                            </td>
                            <td className="col-qtn-date" style={{ color: '#94a3b8' }}>
                              {quotation.date}
                            </td>
                            <td className="crm-currency-cell" style={{ fontWeight: 700, color: '#38bdf8', textAlign: 'right' }}>
                              {quotation.grandTotal}
                            </td>
                            <td>
                              <span className="series-badge">{quotation.series}</span>
                            </td>
                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                className="trash-btn"
                                onClick={(e) => handleDeleteQuotation(quotation.id, e)}
                                title="Delete Quotation"
                                disabled={deleteLoading}
                              >
                                <TrashIcon />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Pagination */}
                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                  {totalPages > 1 && (<>
                    <button
                      className="page-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => {
                        if (totalPages <= 5) return true;
                        if (page === 1 || page === totalPages) return true;
                        return Math.abs(page - currentPage) <= 1;
                      })
                      .reduce((acc, page, idx, arr) => {
                        if (idx > 0 && page - arr[idx - 1] > 1) {
                          acc.push(`ellipsis-${page}`);
                        }
                        acc.push(page);
                        return acc;
                      }, [])
                      .map(item => {
                        if (typeof item === 'string') {
                          return <span key={item} style={{ padding: '4px 6px', color: '#64748b' }}>...</span>;
                        }
                        return (
                          <button
                            key={item}
                            className={`page-btn ${currentPage === item ? 'active' : ''}`}
                            onClick={() => setCurrentPage(item)}
                          >
                            {item}
                          </button>
                        );
                      })}
                    <button
                      className="page-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>

                  </>)}
                </div>
              </div>
            </div>
          )}

          {viewMode === 'card' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div className="card-grid">
                {paginatedQuotations.length === 0 ? (
                  <div className="empty-state-container" style={{ gridColumn: '1 / -1', padding: '60px 20px', textAlign: 'center' }}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ marginBottom: '14px', display: 'inline-block', opacity: 0.5, color: 'inherit' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
                    <h4 className="empty-state-title" style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>No quotations found</h4>
                    <p className="empty-state-subtitle" style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Try adjusting your filters or search criteria.</p>
                  </div>
                ) : (
                  paginatedQuotations.map((quotation) => (
                    <div key={quotation.id} className="quotation-card" onClick={() => handleQuotationClick(quotation)}>
                      <div className="qtn-card-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                          <div className="qtn-avatar" style={{ flexShrink: 0 }}>{quotation.initials}</div>
                          <div className="qtn-card-title" style={{ minWidth: 0, flex: 1 }}>
                            <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{quotation.customer}</h3>
                            <p style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{quotation.series} · {quotation.company}</p>
                          </div>
                        </div>
                        <div className="qtn-card-amount" style={{ flexShrink: 0, marginLeft: '8px' }}>{quotation.grandTotal}</div>
                      </div>
                      <div className="qtn-card-details">
                        <div className="qtn-detail-item">
                          <div className="qtn-detail-label">Status</div>
                          <div className="qtn-detail-value">
                            <span className={`status-badge ${getStatusClass(quotation.status)}`}>{quotation.status}</span>
                          </div>
                        </div>
                        <div className="qtn-detail-item">
                          <div className="qtn-detail-label">Date</div>
                          <div className="qtn-detail-value">{quotation.date}</div>
                        </div>
                        <div className="qtn-detail-item">
                          <div className="qtn-detail-label">Company</div>
                          <div className="qtn-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{quotation.company}</div>
                        </div>
                        <div className="qtn-detail-item">
                          <div className="qtn-detail-label">Quotation To</div>
                          <div className="qtn-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{quotation.quotationTo}</div>
                        </div>
                      </div>
                      <div className="qtn-card-footer">
                        <span className="series-badge">{quotation.series}</span>
                        <button
                          type="button"
                          className="trash-btn"
                          onClick={(e) => handleDeleteQuotation(quotation.id, e)}
                          title="Delete Quotation"
                          disabled={deleteLoading}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Card View Pagination */}
              <div className="pagination" style={{ marginTop: '12px' }}>
                <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                {totalPages > 1 && (<>
                  <button
                    className="page-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(page => {
                      if (totalPages <= 5) return true;
                      if (page === 1 || page === totalPages) return true;
                      return Math.abs(page - currentPage) <= 1;
                    })
                    .reduce((acc, page, idx, arr) => {
                      if (idx > 0 && page - arr[idx - 1] > 1) {
                        acc.push(`ellipsis-${page}`);
                      }
                      acc.push(page);
                      return acc;
                    }, [])
                    .map(item => {
                      if (typeof item === 'string') {
                        return <span key={item} style={{ padding: '4px 6px', color: '#64748b' }}>...</span>;
                      }
                      return (
                        <button
                          key={item}
                          className={`page-btn ${currentPage === item ? 'active' : ''}`}
                          onClick={() => setCurrentPage(item)}
                        >
                          {item}
                        </button>
                      );
                    })}
                  <button
                    className="page-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>

                </>)}
              </div>
            </div>
          )}

          {viewMode === 'kanban' && (
            <div className="kanban-board">
              {Object.entries(kanbanColumns).map(([status, statusQuotations]) => (
                <div key={status} className="kanban-column">
                  <div className="column-header">
                    <span>{status}</span>
                    <span className="column-count">{statusQuotations.length}</span>
                  </div>
                  <div className="column-cards">
                    {statusQuotations.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '24px 12px', color: '#64748b', fontSize: '12px' }}>
                        No quotations
                      </div>
                    ) : (
                      statusQuotations.map(quotation => (
                        <div key={quotation.id} className="kanban-card" onClick={() => handleQuotationClick(quotation)}>
                          <div className="kanban-card-title">{quotation.customer}</div>
                          <div className="kanban-card-company">{quotation.company}</div>
                          <div className="kanban-card-value">{quotation.grandTotal}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6, display: 'flex', justifyContent: 'space-between' }}>
                            <span>{quotation.date}</span>
                            <span className="series-badge">{quotation.series}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {viewMode === 'report' && (
            <div className="table-scroll-container" style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontSize: '11.5px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 16px' }}>ID</th>
                    <th style={{ padding: '12px 16px' }}>Customer / Party</th>
                    <th style={{ padding: '12px 16px' }}>Company</th>
                    <th style={{ padding: '12px 16px' }}>Status</th>
                    <th style={{ padding: '12px 16px' }}>Date</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Grand Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotations.map(q => (
                    <tr key={q.id} onClick={() => handleQuotationClick(q)} style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#2563eb' }}>{q.series || q.id}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>{q.customer || '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#475569' }}>{q.company || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>{q.status || 'Draft'}</td>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{q.date || '—'}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>{q.grandTotal || '₹0.00'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Quotation"
        defaultSections={QUOTATION_DEFAULT_SECTIONS}
        onSave={() => {
          setSuccessMessage("Form layout saved");
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Quotation"
        data={filteredQuotations}
        totalCount={quotations.length}
      />

      {showSuccess && (
        <div className="success-toast">
          {successMessage}
        </div>
      )}
    </>
  );
};

export default QuotationList;