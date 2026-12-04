import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { SALES_INVOICE_DEFAULT_SECTIONS } from "./SalesInvoiceDefaults";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { formatListCurrency } from "../../hooks/useCompanyCurrency";

const css = `
  /* --- KyleCRM Dark / Light Theme (Linear / Shopify Admin Inspired Density) --- */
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

  /* 3D Primary Button */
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
    border-radius: 999px !important;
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
  .data-table th:nth-child(2) { width: 140px; }
  .data-table th:nth-child(3) { width: 30%; min-width: 180px; }
  .data-table th:nth-child(4) { width: 120px; }
  .data-table th:nth-child(5) { width: 120px; }
  .data-table th:nth-child(6) { width: 150px; text-align: right; }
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
    height: 26px;
    min-width: 155px;
    padding: 0 10px;
    border-radius: 5px;
    border: 1px solid #1e2638;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    font-weight: 600;
    white-space: nowrap;
  }

  /* Status Badges */
  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
    min-width: 155px;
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
  .status-ordered, .status-paid, .status-completed { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-pending, .status-unpaid { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
  .status-cancelled, .status-return { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }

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

  html[data-theme="light"] .status-draft, [data-theme="light"] .status-draft {
    background: #f1f5f9 !important; color: #475569 !important; border: 1px solid #cbd5e1 !important;
  }
  html[data-theme="light"] .status-submitted, [data-theme="light"] .status-submitted {
    background: #e0f2fe !important; color: #0284c7 !important; border: 1px solid #bae6fd !important;
  }
  html[data-theme="light"] .status-ordered, [data-theme="light"] .status-ordered,
  html[data-theme="light"] .status-paid, [data-theme="light"] .status-paid,
  html[data-theme="light"] .status-completed, [data-theme="light"] .status-completed {
    background: #dcfce7 !important; color: #166534 !important; border: 1px solid #bbf7d0 !important;
  }
  html[data-theme="light"] .status-pending, [data-theme="light"] .status-pending,
  html[data-theme="light"] .status-unpaid, [data-theme="light"] .status-unpaid {
    background: #fef9c3 !important; color: #854d0e !important; border: 1px solid #fef08a !important;
  }
  html[data-theme="light"] .status-cancelled, [data-theme="light"] .status-cancelled,
  html[data-theme="light"] .status-return, [data-theme="light"] .status-return {
    background: #fee2e2 !important; color: #991b1b !important; border: 1px solid #fecaca !important;
  }
`;

const mapInvoice = (raw) => {
    const customerInitial = raw.customer?.[0]?.toUpperCase() || '?';
    const initials = customerInitial;

    const grandTotalVal = raw.grand_total != null ? Number(raw.grand_total) : 0;
    const grandTotalStr = formatListCurrency(grandTotalVal, raw.currency);

    const status = raw.doc_status || raw.status || 'Draft';

    const rawDate = raw.posting_date || raw.date;
    const formattedDate = rawDate
        ? new Date(rawDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'N/A';

    return {
        ...raw,
        id: raw.id,
        customer: raw.customer || 'Unknown Customer',
        status: status,
        date: formattedDate,
        rawDate: rawDate,
        company: raw.company || '—',
        grandTotal: grandTotalStr,
        grandTotalNum: grandTotalVal,
        series: raw.series || `SI-${raw.id}`,
        initials,
        is_return: raw.is_return || false,
    };
};

const ListSalesInvoice = () => {
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('table');
    const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(window.location.search).get('search') || '');
    const invoiceUrlParams = new URLSearchParams(window.location.search);
    const customerIdFilter = invoiceUrlParams.get('customer_id');
    const customerNameFilter = (invoiceUrlParams.get('customer_name') || '').trim().toLowerCase();
    const salesOrderIdFilter = invoiceUrlParams.get('sales_order_id');
    const salesOrderPkFilter = invoiceUrlParams.get('sales_order_pk');
    const deliveryNoteIdFilter = invoiceUrlParams.get('delivery_note_id');
    const deliveryNotePkFilter = invoiceUrlParams.get('delivery_note_pk');
    const returnAgainstFilter = invoiceUrlParams.get('return_against');
    const returnAgainstSeriesFilter = invoiceUrlParams.get('return_against_series');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortField, setSortField] = useState('date');
    const [sortDirection, setSortDirection] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [selectedInvoices, setSelectedInvoices] = useState([]);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

    const tableScrollContainerRef = useRef(null);
    const theadRef = useRef(null);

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

    const fetchInvoices = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            if (!token) {
                setError("Authentication token missing.");
                return;
            }
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            const response = await fetch(`${API_BASE_URL}/sales-invoices/`, {
                method: "GET",
                headers: headers
            });

            if (response.ok) {
                const data = await response.json();
                const rawList = Array.isArray(data) ? data : (data.data || []);
                const mapped = rawList.map(mapInvoice);
                setInvoices(mapped);
            } else {
                setError("Failed to fetch invoices from server.");
            }
        } catch (err) {
            setError("Network error. Please check if backend is running.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const handleInvoiceClick = (invoice) => {
        navigate(`/sales-invoices/${invoice.id}`);
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedInvoices(paginatedInvoices.map(inv => inv.id));
        } else {
            setSelectedInvoices([]);
        }
    };

    const handleSelectInvoice = (invoiceId, e) => {
        e.stopPropagation();
        setSelectedInvoices(prev => {
            return prev.includes(invoiceId)
                ? prev.filter(id => id !== invoiceId)
                : [...prev, invoiceId];
        });
    };

    const deleteInvoice = async (e, id, docStatus) => {
        if (e) e.stopPropagation();
        if (docStatus === "Submitted" || docStatus === "1") {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }
        if (!window.confirm("Are you sure you want to delete this invoice?")) return;

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.ok) {
                setInvoices(prev => prev.filter(inv => inv.id !== id));
                setSelectedInvoices(prev => prev.filter(invId => invId !== id));
                setSuccessMessage("Invoice deleted successfully");
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            } else {
                alert("Failed to delete the invoice");
            }
        } catch (err) {
            console.error(err);
            alert("Network error.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleBulkDelete = async () => {
        const selectedObjs = invoices.filter(inv => selectedInvoices.includes(inv.id));
        if (selectedObjs.some(inv => inv.status === "Submitted" || inv.doc_status === "Submitted" || inv.docstatus === 1)) {
            alert("Cannot delete a submitted document. Please deselect any submitted invoices or cancel them first.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedInvoices.length} selected invoices?`)) return;

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");

            const deletePromises = selectedInvoices.map(id =>
                fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                    method: 'DELETE',
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                })
            );

            const responses = await Promise.all(deletePromises);
            const failed = responses.filter(r => !r.ok);
            if (failed.length > 0) {
                alert(`Failed to delete ${failed.length} invoices.`);
            }

            setInvoices(prev => prev.filter(inv => !selectedInvoices.includes(inv.id)));
            setSelectedInvoices([]);
            setSuccessMessage(`${selectedInvoices.length} invoices deleted successfully`);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (err) {
            console.error(err);
            alert("Network error while deleting.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const filteredInvoices = invoices.filter(invoice => {
        const matchesSearch = searchTerm === '' ||
            invoice.customer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.series?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
        const matchesCustomer = (!customerIdFilter && !customerNameFilter) ||
            (customerIdFilter && String(invoice.customer_id || '') === String(customerIdFilter)) ||
            (customerNameFilter && (
                (invoice.customer || '').trim().toLowerCase() === customerNameFilter ||
                (invoice.customer_name || '').trim().toLowerCase() === customerNameFilter
            ));
        const invoiceSo = String(invoice.sales_order || invoice.sales_order_id || '');
        const matchesSalesOrder = (!salesOrderIdFilter && !salesOrderPkFilter) ||
            (salesOrderIdFilter && invoiceSo === String(salesOrderIdFilter)) ||
            (salesOrderPkFilter && invoiceSo === String(salesOrderPkFilter));
        const invoiceDn = String(invoice.delivery_note || invoice.delivery_note_id || '');
        const matchesDeliveryNote = (!deliveryNoteIdFilter && !deliveryNotePkFilter) ||
            (deliveryNoteIdFilter && invoiceDn === String(deliveryNoteIdFilter)) ||
            (deliveryNotePkFilter && invoiceDn === String(deliveryNotePkFilter));
        const invCf = invoice.custom_fields || {};
        const invCfInner = (invCf.custom_fields && typeof invCf.custom_fields === 'object') ? invCf.custom_fields : {};
        const invReturnCandidates = [invoice.return_against, invCf.return_against, invCf.return_against_series, invCfInner.return_against, invCfInner.return_against_series].filter(Boolean).map(String);
        const matchesReturnAgainst = (!returnAgainstFilter && !returnAgainstSeriesFilter) ||
            (returnAgainstFilter && invReturnCandidates.includes(String(returnAgainstFilter))) ||
            (returnAgainstSeriesFilter && invReturnCandidates.includes(String(returnAgainstSeriesFilter)));
        return matchesSearch && matchesStatus && matchesCustomer && matchesSalesOrder && matchesDeliveryNote && matchesReturnAgainst;
    });

    const sortedInvoices = [...filteredInvoices].sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        if (sortField === 'grandTotal') {
            aVal = a.grandTotalNum || 0;
            bVal = b.grandTotalNum || 0;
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

    const totalPages = Math.ceil(sortedInvoices.length / itemsPerPage);
    const paginatedInvoices = sortedInvoices.slice(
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
            case 'Submitted': return 'status-submitted';
            case 'Paid':
            case 'Completed': return 'status-ordered';
            case 'Pending':
            case 'Unpaid': return 'status-pending';
            case 'Cancelled':
            case 'Return': return 'status-cancelled';
            case 'Draft':
            default: return 'status-draft';
        }
    };

    const kanbanColumns = {
        'Draft': filteredInvoices.filter(i => i.status === 'Draft'),
        'Submitted': filteredInvoices.filter(i => i.status === 'Submitted'),
        'Paid': filteredInvoices.filter(i => i.status === 'Paid' || i.status === 'Completed'),
        'Cancelled': filteredInvoices.filter(i => i.status === 'Cancelled' || i.status === 'Return'),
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
                            <h1 className="page-title">{pluralize(getDoctypeAlias('Sales Invoice'))}</h1>
                            <span className="page-subtitle">Manage, create and track customer sales invoices</span>
                        </div>

                        <div className="action-group">
                            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                            </select>

                            <button className="icon-btn" onClick={fetchInvoices} title="Refresh">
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
                                            background: '#131827', border: '1px solid #263044', borderRadius: 12,
                                            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)', zIndex: 99999, minWidth: 160,
                                            overflow: 'hidden'
                                        }}>
                                            <div className="mobile-view-options">
                                                <div style={{ padding: '8px 14px 4px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    View Mode
                                                </div>
                                                {[
                                                    { val: 'table', label: 'List View' },
                                                    { val: 'card', label: 'Card View' },
                                                    { val: 'kanban', label: 'Kanban View' }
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

                                            <button
                                                onClick={() => {
                                                    setIsMoreMenuOpen(false);
                                                    setShowCustomizeModal(true);
                                                }}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '8px', width: '100%',
                                                    padding: '10px 16px', background: 'none', border: 'none',
                                                    textAlign: 'left', fontSize: 13, cursor: 'pointer', color: '#f8fafc',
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
                                {selectedInvoices.length > 0 && viewMode === 'table' && (
                                    <PermissionGuard doctype="Sales Invoice" action="delete">
                                        <button
                                            className="btn-primary-pill"
                                            style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }}
                                            onClick={handleBulkDelete}
                                            disabled={deleteLoading}
                                        >
                                            Delete ({selectedInvoices.length})
                                        </button>
                                    </PermissionGuard>
                                )}
                                <PermissionGuard doctype="Sales Invoice" action="create">
                                    <button
                                        className="primary-btn-3d"
                                        onClick={() => {
                                            sessionStorage.removeItem('siFormData');
                                            sessionStorage.removeItem('siItemsData');
                                            sessionStorage.removeItem('siSalesTaxesData');
                                            sessionStorage.removeItem('siPaymentScheduleData');
                                            navigate("/sales-invoices/new");
                                        }}
                                    >
                                        <div className="button-outer">
                                            <div className="button-inner">
                                                <span><PlusIcon /> Add {getDoctypeAlias('Sales Invoice')}</span>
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
                                    placeholder={`Search ${getDoctypeAlias('Sales Invoice').toLowerCase()}s...`}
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
                                <option value="Paid">Paid</option>
                                <option value="Unpaid">Unpaid</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div className="filter-group-right">
                            <select
                                className="sort-select"
                                value={sortField}
                                onChange={(e) => { setSortField(e.target.value); setSortDirection('desc'); }}
                            >
                                <option value="date">Posting Date</option>
                                <option value="customer">Customer</option>
                                <option value="grandTotal">Grand Total</option>
                                <option value="series">Series ID</option>
                                <option value="status">Status</option>
                            </select>
                        </div>
                    </div>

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
                                                        checked={paginatedInvoices.length > 0 && selectedInvoices.length === paginatedInvoices.length}
                                                    />
                                                </th>
                                                <th onClick={() => handleSort('series')}>ID</th>
                                                <th onClick={() => handleSort('customer')}>Customer</th>
                                                <th className="col-qtn-date" onClick={() => handleSort('date')}>Date</th>
                                                <th onClick={() => handleSort('status')}>Status</th>
                                                <th style={{ textAlign: 'right' }} onClick={() => handleSort('grandTotal')}>Grand Total</th>
                                                <th style={{ width: 44, textAlign: 'center' }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                                        Loading invoices...
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
                                                        {error}
                                                    </td>
                                                </tr>
                                            ) : paginatedInvoices.length === 0 ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                                        No sales invoices found. Create one to get started!
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedInvoices.map((invoice) => (
                                                    <tr
                                                        key={invoice.id}
                                                        className={selectedInvoices.includes(invoice.id) ? 'selected-row' : ''}
                                                        onMouseDown={() => handleInvoiceClick(invoice)}
                                                    >
                                                        <td onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                className="row-checkbox"
                                                                checked={selectedInvoices.includes(invoice.id)}
                                                                onChange={(e) => handleSelectInvoice(invoice.id, e)}
                                                            />
                                                        </td>
                                                        <td>
                                                            <span className="series-badge">{invoice.series}</span>
                                                            {invoice.is_return && (
                                                                <span style={{ marginLeft: "8px", fontSize: "10px", background: "rgba(245, 158, 11, 0.15)", color: "#fbbf24", padding: "2px 6px", borderRadius: "10px", fontWeight: "700" }}>
                                                                    Credit Note
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <div className="qtn-name-cell">
                                                                <div className="qtn-avatar">{invoice.initials}</div>
                                                                <div className="qtn-info-text">
                                                                    <span className="qtn-customer" title={invoice.customer}>
                                                                        {invoice.customer}
                                                                    </span>
                                                                    <div className="qtn-sub">
                                                                        <span>{invoice.company}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="col-qtn-date" style={{ color: '#94a3b8' }}>
                                                            {invoice.date}
                                                        </td>
                                                        <td>
                                                            <span className={`status-badge ${getStatusClass(invoice.status)}`}>
                                                                {invoice.status}
                                                            </span>
                                                        </td>
                                                        <td className="crm-currency-cell" style={{ textAlign: 'right', fontWeight: 700, color: '#38bdf8' }}>
                                                            {invoice.grandTotal}
                                                        </td>
                                                        <td style={{ textAlign: 'center' }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
                                                            <PermissionGuard doctype="Sales Invoice" action="delete">
                                                                <button
                                                                    type="button"
                                                                    className="trash-btn"
                                                                    onMouseDown={(e) => deleteInvoice(e, invoice.id, invoice.status)}
                                                                    title="Delete Invoice"
                                                                    disabled={deleteLoading}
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
                                        {[...Array(totalPages)].map((_, i) => (
                                            <button
                                                key={i}
                                                className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                                onClick={() => setCurrentPage(i + 1)}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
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
                                {paginatedInvoices.length === 0 ? (
                                    <div className="empty-state-container" style={{ gridColumn: '1 / -1', padding: '60px 20px', textAlign: 'center' }}>
                                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ marginBottom: '14px', display: 'inline-block', opacity: 0.5, color: 'inherit' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
                                        <h4 className="empty-state-title" style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>No invoices found</h4>
                                        <p className="empty-state-subtitle" style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Try adjusting your filters or search criteria.</p>
                                    </div>
                                ) : (
                                    paginatedInvoices.map((invoice) => (
                                        <div key={invoice.id} className="quotation-card" onMouseDown={() => handleInvoiceClick(invoice)}>
                                            <div className="qtn-card-header">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                                                    <div className="qtn-avatar" style={{ flexShrink: 0 }}>{invoice.initials}</div>
                                                    <div className="qtn-card-title" style={{ minWidth: 0, flex: 1 }}>
                                                        <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{invoice.customer}</h3>
                                                        <p style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{invoice.series} · {invoice.company}</p>
                                                    </div>
                                                </div>
                                                <div className="qtn-card-amount" style={{ flexShrink: 0, marginLeft: '8px' }}>{invoice.grandTotal}</div>
                                            </div>
                                            <div className="qtn-card-details">
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Status</div>
                                                    <div className="qtn-detail-value">
                                                        <span className={`status-badge ${getStatusClass(invoice.status)}`}>{invoice.status}</span>
                                                    </div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Posting Date</div>
                                                    <div className="qtn-detail-value">{invoice.date}</div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Company</div>
                                                    <div className="qtn-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{invoice.company}</div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Invoice Type</div>
                                                    <div className="qtn-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{invoice.is_return ? 'Credit Note' : 'Standard Invoice'}</div>
                                                </div>
                                            </div>
                                            <div className="qtn-card-footer">
                                                <span className="series-badge">{invoice.series}</span>
                                                <PermissionGuard doctype="Sales Invoice" action="delete">
                                                    <button
                                                        type="button"
                                                        className="trash-btn"
                                                        onMouseDown={(e) => deleteInvoice(e, invoice.id, invoice.status)}
                                                        title="Delete Invoice"
                                                        disabled={deleteLoading}
                                                    >
                                                        <TrashIcon />
                                                    </button>
                                                </PermissionGuard>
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
                            {Object.entries(kanbanColumns).map(([status, statusInvoices]) => (
                                <div key={status} className="kanban-column">
                                    <div className="column-header">
                                        <span>{status}</span>
                                        <span className="column-count">{statusInvoices.length}</span>
                                    </div>
                                    <div className="column-cards">
                                        {statusInvoices.length === 0 ? (
                                            <div style={{ textAlign: 'center', padding: '24px 12px', color: '#64748b', fontSize: '12px' }}>
                                                No invoices
                                            </div>
                                        ) : (
                                            statusInvoices.map(invoice => (
                                                <div key={invoice.id} className="kanban-card" onMouseDown={() => handleInvoiceClick(invoice)}>
                                                    <div className="kanban-card-title">{invoice.customer}</div>
                                                    <div className="kanban-card-company">{invoice.company}</div>
                                                    <div className="kanban-card-value">{invoice.grandTotal}</div>
                                                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6, display: 'flex', justifyContent: 'space-between' }}>
                                                        <span>{invoice.date}</span>
                                                        <span className="series-badge">{invoice.series}</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="SalesInvoice"
                defaultSections={SALES_INVOICE_DEFAULT_SECTIONS}
                onSave={() => {
                    setSuccessMessage("Form layout saved");
                    setShowSuccess(true);
                    setTimeout(() => setShowSuccess(false), 3000);
                }}
            />

            {showSuccess && (
                <div className="success-toast">
                    {successMessage}
                </div>
            )}
        </>
    );
};

export default ListSalesInvoice;
