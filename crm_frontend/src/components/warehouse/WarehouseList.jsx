import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import WarehouseModal from "./WarehouseModal";
import { usePermissions } from "../../hooks/usePermissions";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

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

  /* 3D Primary Button (Exact Match with KyleCRM standards) */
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
  .data-table th:nth-child(2) { width: 30%; min-width: 180px; }
  .data-table th:nth-child(3) { width: 140px; }
  .data-table th:nth-child(4) { width: 130px; }
  .data-table th:nth-child(5) { width: 110px; }
  .data-table th:nth-child(6) { width: 110px; }
  .data-table th:last-child { width: 80px; text-align: center; }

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

  /* Warehouse Avatar & Name Cell */
  .wh-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .wh-avatar {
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

  .wh-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .wh-name {
    font-weight: 600;
    color: #ffffff;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 260px;
  }

  .wh-sub {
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

  .group-badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 8px;
    background: rgba(139, 92, 246, 0.15);
    color: #c084fc;
    border: 1px solid rgba(139, 92, 246, 0.3);
    border-radius: 6px;
    font-size: 10.5px;
    font-weight: 600;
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

  .status-active { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-inactive { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }

  .trash-btn, .edit-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: #64748b;
    padding: 5px;
    border-radius: 6px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .trash-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }
  .trash-btn svg { width: 15px; height: 15px; }

  .edit-btn:hover { color: #38bdf8; background: rgba(56, 189, 248, 0.15); }
  .edit-btn svg { width: 15px; height: 15px; }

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

  .warehouse-card {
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

  .warehouse-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.35);
  }

  .wh-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .wh-card-title h3 {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .wh-card-title p {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 4px;
  }

  .wh-card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: #0b0e17;
    border-radius: 8px;
    padding: 10px;
    border: 1px solid #1e2638;
  }

  .wh-detail-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .wh-detail-label {
    font-size: 10px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
  }

  .wh-detail-value {
    font-size: 12px;
    color: #f8fafc;
    font-weight: 500;
  }

  .wh-card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #1e2638;
    padding-top: 10px;
  }

  html[data-theme="light"] .warehouse-card,
  [data-theme="light"] .warehouse-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }

  html[data-theme="light"] .warehouse-card:hover,
  [data-theme="light"] .warehouse-card:hover {
    background: #ffffff !important;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08) !important;
  }

  html[data-theme="light"] .wh-card-title h3,
  [data-theme="light"] .wh-card-title h3 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .wh-card-title p,
  [data-theme="light"] .wh-card-title p {
    color: #64748b !important;
  }

  html[data-theme="light"] .wh-card-details,
  [data-theme="light"] .wh-card-details {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .wh-detail-value,
  [data-theme="light"] .wh-detail-value {
    color: #0f172a !important;
  }

  html[data-theme="light"] .wh-card-footer,
  [data-theme="light"] .wh-card-footer {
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
    .wh-avatar { width: 26px; height: 26px; font-size: 10px; }
    .wh-name { font-size: 11.5px; max-width: 140px; }
    .wh-sub { font-size: 10px; max-width: 140px; }
    .status-badge { height: 22px; padding: 0 6px; font-size: 9px; }

    .col-wh-company,
    .col-wh-type,
    .col-wh-group {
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

  html[data-theme="light"] .wh-name,
  [data-theme="light"] .wh-name {
    color: #0f172a !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .wh-avatar,
  [data-theme="light"] .wh-avatar {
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

  html[data-theme="light"] .group-badge,
  [data-theme="light"] .group-badge {
    background: #f5f3ff !important;
    color: #7c3aed !important;
    border: 1px solid #ddd6fe !important;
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

  html[data-theme="light"] .kanban-column,
  [data-theme="light"] .kanban-column {
    background: #ffffff !important;
    border-color: #e2e8f0 !important;
  }

  html[data-theme="light"] .column-header,
  [data-theme="light"] .column-header {
    background: #f8fafc !important;
    color: #0f172a !important;
    border-color: #e2e8f0 !important;
  }

  html[data-theme="light"] .kanban-card,
  [data-theme="light"] .kanban-card {
    background: #ffffff !important;
    border-color: #e2e8f0 !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
  }

  html[data-theme="light"] .kanban-card-title,
  [data-theme="light"] .kanban-card-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .success-toast,
  [data-theme="light"] .success-toast {
    background: #ffffff !important;
    border-color: #e2e8f0 !important;
    color: #0f172a !important;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1) !important;
  }
`;

export default function WarehouseList({ currentModule, onModuleChange }) {
    const permissions = usePermissions();
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('table');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [companyFilter, setCompanyFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [sortField, setSortField] = useState('warehouse_name');
    const [sortDirection, setSortDirection] = useState('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [selectedWarehouses, setSelectedWarehouses] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [warehouseTypes, setWarehouseTypes] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);

    const tableScrollContainerRef = useRef(null);
    const theadRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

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
        let rowHeight = 54;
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

    const returnUrl = location.state?.returnUrl || sessionStorage.getItem('warehouseReturnUrl');

    useEffect(() => {
        if (location.state?.returnUrl) {
            sessionStorage.setItem('warehouseReturnUrl', location.state.returnUrl);
        }
    }, [location.state]);

    useEffect(() => {
        const shouldOpenModal = sessionStorage.getItem('warehouseModalIsOpen') === 'true';
        if (shouldOpenModal) {
            setShowCreateModal(true);
            sessionStorage.removeItem('warehouseModalIsOpen');
        }
    }, [location.pathname]);

    const fetchFilters = async () => {
        try {
            const [companiesRes, typesRes] = await Promise.all([
                fetch(`${API_BASE_URL}/companies`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/warehouse-types`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            if (companiesRes.ok) {
                const data = await companiesRes.json();
                setCompanies(Array.isArray(data) ? data : (data.data || []));
            }
            if (typesRes.ok) {
                const data = await typesRes.json();
                setWarehouseTypes(Array.isArray(data) ? data : (data.data || []));
            }
        } catch (err) {
            console.error('Error fetching filter data:', err);
        }
    };

    const fetchWarehouses = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = `${API_BASE_URL}/warehouses?limit=1000`;
            if (companyFilter) url += `&company=${encodeURIComponent(companyFilter)}`;
            if (typeFilter) url += `&warehouse_type=${encodeURIComponent(typeFilter)}`;

            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                const list = Array.isArray(data) ? data : (data.data || []);
                setWarehouses(list);
            } else {
                setError('Failed to fetch warehouses');
            }
        } catch (err) {
            console.error('Fetch warehouses error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFilters();
    }, []);

    useEffect(() => {
        fetchWarehouses();
    }, [companyFilter, typeFilter]);

    const getCompanyName = (companyId) => {
        if (!companyId) return '—';
        const company = companies.find(c => c.id === companyId || c.name === companyId || c.company_name === companyId);
        return company ? (company.company_name || company.name) : companyId;
    };

    const getWarehouseTypeName = (typeId) => {
        if (!typeId) return '—';
        const type = warehouseTypes.find(t => t.id === typeId || t.name === typeId || t.warehouse_type_name === typeId);
        return type ? (type.warehouse_type_name || type.name) : typeId;
    };

    const getInitials = (name) => {
        if (!name) return 'WH';
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const handleWarehouseClick = (warehouse) => {
        navigate(`/warehouses/${warehouse.id}`);
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedWarehouses(paginatedWarehouses.map(w => w.id));
        } else {
            setSelectedWarehouses([]);
        }
    };

    const handleSelectWarehouse = (warehouseId, e) => {
        e.stopPropagation();
        setSelectedWarehouses(prev => {
            return prev.includes(warehouseId)
                ? prev.filter(id => id !== warehouseId)
                : [...prev, warehouseId];
        });
    };

    const handleBulkDelete = async () => {
        if (!window.confirm(`Delete ${selectedWarehouses.length} warehouse(s)?`)) return;

        setDeleteLoading(true);
        let failedCount = 0;
        try {
            for (const warehouseId of selectedWarehouses) {
                const response = await fetch(`${API_BASE_URL}/warehouses/${warehouseId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) failedCount++;
            }

            if (failedCount === 0) {
                setWarehouses(prev => prev.filter(w => !selectedWarehouses.includes(w.id)));
                setSelectedWarehouses([]);
                setSuccessMessage(`${selectedWarehouses.length} warehouse(s) deleted successfully`);
            } else {
                setSuccessMessage(`Deleted ${selectedWarehouses.length - failedCount} out of ${selectedWarehouses.length}.`);
            }
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (err) {
            console.error('Bulk delete error:', err);
            setError(err.message);
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleDeleteWarehouse = async (warehouseId, event) => {
        if (event) event.stopPropagation();

        const warehouseToDelete = warehouses.find(w => w.id === warehouseId);
        if (!warehouseToDelete) return;

        if (!window.confirm(`Are you sure you want to delete "${warehouseToDelete.warehouse_name}"?`)) return;

        setDeleteLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/warehouses/${warehouseId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(errText || "Failed to delete warehouse");
            }

            setWarehouses(prev => prev.filter(w => w.id !== warehouseId));
            setSuccessMessage('Warehouse deleted successfully');
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (err) {
            console.error('Delete error:', err);
            setError(err.message);
            setSuccessMessage(`Delete failed: ${err.message}`);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 4000);
        } finally {
            setDeleteLoading(false);
        }
    };

    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setCompanyFilter('');
        setTypeFilter('');
        setCurrentPage(1);
    };

    const filteredWarehouses = warehouses.filter(warehouse => {
        const matchesSearch = searchTerm === '' ||
            warehouse.warehouse_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            getCompanyName(warehouse.company)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            getWarehouseTypeName(warehouse.warehouse_type)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            warehouse.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            warehouse.state?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' ||
            (statusFilter === 'active' && !warehouse.disabled) ||
            (statusFilter === 'inactive' && warehouse.disabled);

        const matchesCompany = !companyFilter || String(warehouse.company) === String(companyFilter);
        const matchesType = !typeFilter || String(warehouse.warehouse_type) === String(typeFilter);

        return matchesSearch && matchesStatus && matchesCompany && matchesType;
    });

    const sortedWarehouses = [...filteredWarehouses].sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];

        if (sortField === 'company') {
            aVal = getCompanyName(a.company);
            bVal = getCompanyName(b.company);
        } else if (sortField === 'warehouse_type') {
            aVal = getWarehouseTypeName(a.warehouse_type);
            bVal = getWarehouseTypeName(b.warehouse_type);
        } else if (sortField === 'status') {
            aVal = a.disabled ? 'Inactive' : 'Active';
            bVal = b.disabled ? 'Inactive' : 'Active';
        }

        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = (bVal || '').toLowerCase();
        }

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });

    const totalPages = Math.ceil(sortedWarehouses.length / itemsPerPage);
    const paginatedWarehouses = sortedWarehouses.slice(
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

    const kanbanColumns = {
        'Active': filteredWarehouses.filter(w => !w.disabled),
        'Inactive': filteredWarehouses.filter(w => w.disabled),
    };

    const RefreshIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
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

    const EditIcon = () => (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {returnUrl && (
                                    <button
                                        type="button"
                                        className="uiverse-back-btn"
                                        onClick={() => {
                                            sessionStorage.removeItem('warehouseReturnUrl');
                                            navigate(returnUrl);
                                        }}
                                        title="Go Back"
                                        style={{ marginBottom: 0 }}
                                    >
                                        <div className="green-box">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 1024 1024"
                                                className="back-arrow-icon"
                                            >
                                                <path
                                                    d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                                                    fill="#ffffff"
                                                />
                                                <path
                                                    d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                                                    fill="#ffffff"
                                                />
                                            </svg>
                                        </div>
                                        <span className="btn-label">Go Back</span>
                                    </button>
                                )}
                                <h1 className="page-title">{pluralize(getDoctypeAlias('Warehouse'))}</h1>
                            </div>
                            <span className="page-subtitle">Manage, create and track inventory warehouses and locations</span>
                        </div>

                        <div className="action-group">
                            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                            </select>

                            <button className="icon-btn" onClick={fetchWarehouses} title="Refresh">
                                <RefreshIcon />
                            </button>

                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                {selectedWarehouses.length > 0 && viewMode === 'table' && (
                                    <button
                                        className="btn-primary-pill"
                                        style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }}
                                        onClick={handleBulkDelete}
                                        disabled={deleteLoading}
                                    >
                                        Delete ({selectedWarehouses.length})
                                    </button>
                                )}
                                <button
                                    className="primary-btn-3d"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setEditData(null);
                                        setShowCreateModal(true);
                                    }}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span><PlusIcon /> Add {getDoctypeAlias('Warehouse')}</span>
                                        </div>
                                    </div>
                                </button>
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
                                    placeholder={`Search ${getDoctypeAlias('Warehouse').toLowerCase()}s...`}
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                />
                                {(searchTerm || statusFilter !== 'all' || companyFilter || typeFilter) && (
                                    <button
                                        type="button"
                                        className="clear-filters-btn"
                                        onClick={clearFilters}
                                    >
                                        Clear Filters
                                    </button>
                                )}
                            </div>

                            <select
                                className="status-select"
                                value={companyFilter}
                                onChange={(e) => { setCompanyFilter(e.target.value); setCurrentPage(1); }}
                            >
                                <option value="">All Companies</option>
                                {companies.map(c => (
                                    <option key={c.id || c.name} value={c.id || c.name}>
                                        {c.company_name || c.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                className="status-select"
                                value={typeFilter}
                                onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                            >
                                <option value="">All Types</option>
                                {warehouseTypes.map(t => (
                                    <option key={t.id || t.name} value={t.id || t.name}>
                                        {t.warehouse_type_name || t.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                className="status-select"
                                value={statusFilter}
                                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div className="filter-group-right">
                            <select
                                className="sort-select"
                                value={sortField}
                                onChange={(e) => { setSortField(e.target.value); setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc'); }}
                            >
                                <option value="warehouse_name">Warehouse Name</option>
                                <option value="company">Company</option>
                                <option value="warehouse_type">Type</option>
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
                                                        checked={paginatedWarehouses.length > 0 && selectedWarehouses.length === paginatedWarehouses.length}
                                                    />
                                                </th>
                                                <th onClick={() => handleSort('warehouse_name')}>Warehouse Name</th>
                                                <th className="col-wh-company" onClick={() => handleSort('company')}>Company</th>
                                                <th className="col-wh-type" onClick={() => handleSort('warehouse_type')}>Type</th>
                                                <th onClick={() => handleSort('status')}>Status</th>
                                                <th className="col-wh-group">Group</th>
                                                <th style={{ width: 80, textAlign: 'center' }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedWarehouses.length === 0 ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                                        {loading ? 'Loading warehouses...' : 'No warehouses found.'}
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedWarehouses.map((warehouse) => (
                                                    <tr
                                                        key={warehouse.id}
                                                        className={selectedWarehouses.includes(warehouse.id) ? 'selected-row' : ''}
                                                        onClick={() => handleWarehouseClick(warehouse)}
                                                    >
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                className="row-checkbox"
                                                                checked={selectedWarehouses.includes(warehouse.id)}
                                                                onChange={(e) => handleSelectWarehouse(warehouse.id, e)}
                                                            />
                                                        </td>
                                                        <td>
                                                            <div className="wh-name-cell">
                                                                <div className="wh-avatar">{getInitials(warehouse.warehouse_name)}</div>
                                                                <div className="wh-info-text">
                                                                    <span className="wh-name" title={warehouse.warehouse_name}>
                                                                        {warehouse.warehouse_name}
                                                                    </span>
                                                                    <div className="wh-sub">
                                                                        <span>{[warehouse.city, warehouse.state].filter(Boolean).join(', ') || getCompanyName(warehouse.company)}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="col-wh-company" style={{ color: '#94a3b8' }}>
                                                            {getCompanyName(warehouse.company)}
                                                        </td>
                                                        <td className="col-wh-type">
                                                            <span className="series-badge">
                                                                {getWarehouseTypeName(warehouse.warehouse_type) || 'Standard'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`status-badge ${!warehouse.disabled ? 'status-active' : 'status-inactive'}`}>
                                                                {!warehouse.disabled ? 'Active' : 'Inactive'}
                                                            </span>
                                                        </td>
                                                        <td className="col-wh-group">
                                                            {warehouse.is_group ? (
                                                                <span className="group-badge">Group</span>
                                                            ) : (
                                                                <span style={{ color: '#64748b' }}>—</span>
                                                            )}
                                                        </td>
                                                        <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                                                <button
                                                                    type="button"
                                                                    className="edit-btn"
                                                                    onClick={() => {
                                                                        setEditData(warehouse);
                                                                        setIsEditing(true);
                                                                        setShowCreateModal(true);
                                                                    }}
                                                                    title="Edit Warehouse"
                                                                >
                                                                    <EditIcon />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="trash-btn"
                                                                    onClick={(e) => handleDeleteWarehouse(warehouse.id, e)}
                                                                    title="Delete Warehouse"
                                                                    disabled={deleteLoading}
                                                                >
                                                                    <TrashIcon />
                                                                </button>
                                                            </div>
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
                                {paginatedWarehouses.length === 0 ? (
                                    <div className="empty-state-container" style={{ gridColumn: '1 / -1', padding: '60px 20px', textAlign: 'center' }}>
                                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ marginBottom: '14px', display: 'inline-block', opacity: 0.5, color: 'inherit' }}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                                        <h4 className="empty-state-title" style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>No warehouses found</h4>
                                        <p className="empty-state-subtitle" style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Try adjusting your filters or search criteria.</p>
                                    </div>
                                ) : (
                                    paginatedWarehouses.map((warehouse) => (
                                        <div key={warehouse.id} className="warehouse-card" onClick={() => handleWarehouseClick(warehouse)}>
                                            <div className="wh-card-header">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                                                    <div className="wh-avatar" style={{ flexShrink: 0 }}>{getInitials(warehouse.warehouse_name)}</div>
                                                    <div className="wh-card-title" style={{ minWidth: 0, flex: 1 }}>
                                                        <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{warehouse.warehouse_name}</h3>
                                                        <p style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{getCompanyName(warehouse.company)}</p>
                                                    </div>
                                                </div>
                                                <span className={`status-badge ${!warehouse.disabled ? 'status-active' : 'status-inactive'}`} style={{ flexShrink: 0, marginLeft: '8px' }}>
                                                    {!warehouse.disabled ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                            <div className="wh-card-details">
                                                <div className="wh-detail-item">
                                                    <div className="wh-detail-label">Type</div>
                                                    <div className="wh-detail-value">{getWarehouseTypeName(warehouse.warehouse_type) || '—'}</div>
                                                </div>
                                                <div className="wh-detail-item">
                                                    <div className="wh-detail-label">Classification</div>
                                                    <div className="wh-detail-value">
                                                        {warehouse.is_group ? <span className="group-badge">Group</span> : 'Individual'}
                                                    </div>
                                                </div>
                                                <div className="wh-detail-item">
                                                    <div className="wh-detail-label">Contact / Phone</div>
                                                    <div className="wh-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {warehouse.phone_no || warehouse.mobile_no || warehouse.email_id || '—'}
                                                    </div>
                                                </div>
                                                <div className="wh-detail-item">
                                                    <div className="wh-detail-label">Location</div>
                                                    <div className="wh-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {[warehouse.city, warehouse.state].filter(Boolean).join(', ') || '—'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="wh-card-footer">
                                                <span className="series-badge">{getWarehouseTypeName(warehouse.warehouse_type)}</span>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        className="edit-btn"
                                                        onClick={() => {
                                                            setEditData(warehouse);
                                                            setIsEditing(true);
                                                            setShowCreateModal(true);
                                                        }}
                                                        title="Edit Warehouse"
                                                    >
                                                        <EditIcon />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="trash-btn"
                                                        onClick={(e) => handleDeleteWarehouse(warehouse.id, e)}
                                                        title="Delete Warehouse"
                                                        disabled={deleteLoading}
                                                    >
                                                        <TrashIcon />
                                                    </button>
                                                </div>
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
                            {Object.entries(kanbanColumns).map(([status, statusWarehouses]) => (
                                <div key={status} className="kanban-column">
                                    <div className="column-header">
                                        <span>{status}</span>
                                        <span className="column-count">{statusWarehouses.length}</span>
                                    </div>
                                    <div className="column-cards">
                                        {statusWarehouses.length === 0 ? (
                                            <div style={{ textAlign: 'center', padding: '24px 12px', color: '#64748b', fontSize: '12px' }}>
                                                No warehouses
                                            </div>
                                        ) : (
                                            statusWarehouses.map(warehouse => (
                                                <div key={warehouse.id} className="kanban-card" onClick={() => handleWarehouseClick(warehouse)}>
                                                    <div className="kanban-card-title">{warehouse.warehouse_name}</div>
                                                    <div className="kanban-card-company">{getCompanyName(warehouse.company)}</div>
                                                    <div className="kanban-card-value">{getWarehouseTypeName(warehouse.warehouse_type)}</div>
                                                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <span>{[warehouse.city, warehouse.state].filter(Boolean).join(', ') || '—'}</span>
                                                        {warehouse.is_group && <span className="group-badge">Group</span>}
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

            {/* Create/Edit Modal */}
            {showCreateModal && (
                <WarehouseModal
                    isOpen={showCreateModal}
                    onClose={() => {
                        setShowCreateModal(false);
                        sessionStorage.removeItem('warehouseModalIsOpen');
                        sessionStorage.removeItem('warehouseModalFormData');
                        sessionStorage.removeItem('navigatingFromWarehouseModal');
                        const targetUrl = location.state?.returnUrl || sessionStorage.getItem('warehouseReturnUrl');
                        if (targetUrl) {
                            sessionStorage.removeItem('warehouseReturnUrl');
                            navigate(targetUrl);
                        }
                    }}
                    onSubmit={() => {
                        setShowCreateModal(false);
                        const targetUrl = location.state?.returnUrl || sessionStorage.getItem('warehouseReturnUrl');
                        if (targetUrl) {
                            sessionStorage.removeItem('warehouseReturnUrl');
                            navigate(targetUrl);
                        } else {
                            fetchWarehouses();
                            setSuccessMessage(isEditing ? 'Warehouse updated successfully' : 'Warehouse created successfully');
                            setShowSuccess(true);
                            setTimeout(() => setShowSuccess(false), 3000);
                        }
                    }}
                    initialData={editData}
                    isEditing={isEditing}
                />
            )}

            {/* Success Toast */}
            {showSuccess && (
                <div className="success-toast">
                    {successMessage}
                </div>
            )}
        </>
    );
}
