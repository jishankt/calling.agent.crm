import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import NewSourcePage from "./NewSourcePage";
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

  .filter-input.search-field { width: 260px; flex-shrink: 1; min-width: 140px; }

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
  .sort-select { min-width: 160px; font-weight: 600; }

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
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    cursor: pointer;
    user-select: none;
  }
  .data-table th:first-child { width: 44px; padding-left: 14px; padding-right: 0; text-align: center; }
  .data-table th:nth-child(2) { width: 100px; }
  .data-table th:nth-child(3) { width: 35%; min-width: 180px; }
  .data-table th:nth-child(4) { width: 140px; }
  .data-table th:nth-child(5) { width: 180px; }
  .data-table th:last-child { width: 90px; text-align: center; }

  .data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: all 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 54px;
  }
  .data-table tbody tr:last-child { border-bottom: none; }

  .data-table tbody tr:hover {
    background: #171f33;
  }

  .data-table tbody tr.selected-row {
    background: rgba(217, 70, 239, 0.08) !important;
    border-left: 3px solid #d946ef;
  }

  .data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #cbd5e1;
  }
  .data-table td:first-child { width: 44px; padding-left: 14px; padding-right: 0; text-align: center; }

  /* Checkbox styling */
  .row-checkbox {
    appearance: none;
    -webkit-appearance: none;
    width: 16px;
    height: 16px;
    border: 1.5px solid #2e3c54;
    border-radius: 4px;
    background-color: #0b0e17;
    cursor: pointer;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
    transition: all 0.15s ease;
    margin: 0;
  }

  .row-checkbox:hover {
    border-color: #d946ef;
    background-color: #151b2b;
  }

  .row-checkbox:checked {
    background-color: #d946ef;
    border-color: #d946ef;
  }

  .row-checkbox:checked::after {
    content: '';
    position: absolute;
    width: 4px;
    height: 8px;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
    top: 1px;
    left: 4.5px;
  }

  .row-checkbox:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25);
  }

  /* Source Avatar & Name Cell */
  .sal-name-cell {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .sal-avatar {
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

  .sal-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .sal-name {
    font-weight: 600;
    color: #ffffff;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 260px;
  }

  .sal-sub {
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

  .source-card {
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

  .source-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.35);
  }

  .sal-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .sal-card-title h3 {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .sal-card-title p {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 4px;
  }

  .sal-card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: #0b0e17;
    border-radius: 8px;
    padding: 10px;
    border: 1px solid #1e2638;
  }

  .sal-detail-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .sal-detail-label {
    font-size: 10px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
  }

  .sal-detail-value {
    font-size: 12px;
    color: #f8fafc;
    font-weight: 500;
  }

  .sal-card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #1e2638;
    padding-top: 10px;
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

  .kanban-card-sub {
    font-size: 12px;
    color: #94a3b8;
    margin-bottom: 6px;
  }

  .kanban-card-value {
    font-size: 11px;
    color: #38bdf8;
    font-weight: 600;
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
    .sal-avatar { width: 26px; height: 26px; font-size: 10px; }
    .sal-name { font-size: 11.5px; max-width: 140px; }
    .sal-sub { font-size: 10px; max-width: 140px; }
    .status-badge { height: 22px; padding: 0 6px; font-size: 9px; }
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

  html[data-theme="light"] .sal-name,
  [data-theme="light"] .sal-name {
    color: #0f172a !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .sal-avatar,
  [data-theme="light"] .sal-avatar {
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

  html[data-theme="light"] .source-card,
  [data-theme="light"] .source-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }

  html[data-theme="light"] .source-card:hover,
  [data-theme="light"] .source-card:hover {
    background: #ffffff !important;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08) !important;
  }

  html[data-theme="light"] .sal-card-title h3,
  [data-theme="light"] .sal-card-title h3 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .sal-card-title p,
  [data-theme="light"] .sal-card-title p {
    color: #64748b !important;
  }

  html[data-theme="light"] .sal-card-details,
  [data-theme="light"] .sal-card-details {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .sal-detail-value,
  [data-theme="light"] .sal-detail-value {
    color: #0f172a !important;
  }

  html[data-theme="light"] .sal-card-footer,
  [data-theme="light"] .sal-card-footer {
    border-top: 1px solid #f1f5f9 !important;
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
  }

  html[data-theme="light"] .kanban-card:hover,
  [data-theme="light"] .kanban-card:hover {
    border-color: #d946ef !important;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06) !important;
  }

  html[data-theme="light"] .kanban-card-title,
  [data-theme="light"] .kanban-card-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .pagination,
  [data-theme="light"] .pagination {
    background: #f8fafc !important;
    border-top-color: #e2e8f0 !important;
  }

  html[data-theme="light"] .page-btn,
  [data-theme="light"] .page-btn {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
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

  html[data-theme="light"] .status-active,
  [data-theme="light"] .status-active {
    background: #dcfce7 !important;
    color: #15803d !important;
    border: 1px solid #bbf7d0 !important;
  }

  html[data-theme="light"] .status-inactive,
  [data-theme="light"] .status-inactive {
    background: #fee2e2 !important;
    color: #b91c1c !important;
    border: 1px solid #fecaca !important;
  }

  html[data-theme="light"] .trash-btn,
  [data-theme="light"] .trash-btn,
  html[data-theme="light"] .edit-btn,
  [data-theme="light"] .edit-btn {
    color: #64748b !important;
  }

  html[data-theme="light"] .trash-btn:hover,
  [data-theme="light"] .trash-btn:hover {
    color: #ef4444 !important;
    background: rgba(239, 68, 68, 0.1) !important;
  }

  html[data-theme="light"] .edit-btn:hover,
  [data-theme="light"] .edit-btn:hover {
    color: #2563eb !important;
    background: rgba(37, 99, 235, 0.1) !important;
  }
`;

export default function SourceListPage() {
  const navigate = useNavigate();
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [viewMode, setViewMode] = useState("table");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const [selectedSources, setSelectedSources] = useState([]);
  const [canCreate, setCanCreate] = useState(true);
  const [canDelete, setCanDelete] = useState(true);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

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

  useEffect(() => {
    fetchSources();
  }, []);

  const normalizeSource = (s, idx) => {
    if (typeof s === 'object' && s !== null) {
      return {
        id: s.id ?? (idx + 1),
        name: s.name || s.source_name || String(s),
        description: s.description || "",
        image: s.image || null,
        is_active: s.is_active !== false && !s.disabled,
        created_at: s.created_at || null,
        raw: s
      };
    }
    return {
      id: idx + 1,
      name: String(s),
      description: "",
      is_active: true,
      created_at: null,
      raw: s
    };
  };

  const fetchSources = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      let response = await fetch(`${API_BASE_URL}/sources/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        response = await fetch(`${API_BASE_URL}/sources`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      if (response.ok) {
        const data = await response.json();
        const rawList = Array.isArray(data) ? data : [];
        setSources(rawList.map((item, idx) => normalizeSource(item, idx)));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSource = async (sourceIdentifier, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this lead acquisition source?")) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/sources/${encodeURIComponent(sourceIdentifier)}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSelectedSources(prev => prev.filter(item => item !== sourceIdentifier));
        fetchSources();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedSources.length) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedSources.length} selected source(s)?`)) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      await Promise.all(
        selectedSources.map(id =>
          fetch(`${API_BASE_URL}/sources/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: { 'Authorization': `Bearer ${token}` }
          })
        )
      );
      setSelectedSources([]);
      fetchSources();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredSources = sources.filter(source => {
    const matchesSearch = searchTerm === '' ||
      source.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(source.id)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      source.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const isSrcActive = source.is_active;
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && isSrcActive) ||
      (statusFilter === 'inactive' && !isSrcActive);

    return matchesSearch && matchesStatus;
  });

  const sortedSources = [...filteredSources].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === 'id') {
      const numA = Number(aVal) || 0;
      const numB = Number(bVal) || 0;
      return sortDirection === 'asc' ? numA - numB : numB - numA;
    }

    if (sortField === 'status') {
      aVal = a.is_active ? 'Active' : 'Inactive';
      bVal = b.is_active ? 'Active' : 'Inactive';
    }

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = (bVal || '').toLowerCase();
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sortedSources.length / itemsPerPage));
  const paginatedSources = sortedSources.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedSources(paginatedSources.map(s => s.id));
    } else {
      setSelectedSources([]);
    }
  };

  const handleSelectSource = (sourceId, e) => {
    e.stopPropagation();
    setSelectedSources(prev => {
      return prev.includes(sourceId)
        ? prev.filter(id => id !== sourceId)
        : [...prev, sourceId];
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Standard';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      });
    } catch {
      return 'Standard';
    }
  };

  const getInitials = (name) => {
    if (!name) return 'SR';
    const clean = name.replace(/[^a-zA-Z]/g, ' ').trim().split(/\s+/);
    if (clean.length >= 2) {
      return (clean[0][0] + clean[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const kanbanColumns = {
    'Active': filteredSources.filter(s => s.is_active),
    'Inactive': filteredSources.filter(s => !s.is_active),
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const isAdmin = decoded.role === 'super_admin' || decoded.role === 'admin' || decoded.role === 'Administrator' || decoded.role === 'System Admin';

        if (isAdmin) {
          setCanCreate(true);
          setCanDelete(true);
          setPermissionsLoaded(true);
          return;
        }

        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find(p => p.doctype === "Source");
          setCanCreate(perm ? Boolean(perm.can_create) : true);
          setCanDelete(perm ? Boolean(perm.can_delete) : true);
        } else {
          setCanCreate(true);
          setCanDelete(true);
        }
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setCanCreate(true);
        setCanDelete(true);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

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
                <h1 className="page-title">{pluralize(getDoctypeAlias('Source'))}</h1>
              </div>
              <span className="page-subtitle">Manage lead acquisition channels and marketing campaign origins</span>
            </div>

            <div className="action-group">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
              </select>

              <button className="icon-btn" onClick={fetchSources} title="Refresh">
                <RefreshIcon />
              </button>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {selectedSources.length > 0 && viewMode === 'table' && permissionsLoaded && canDelete && (
                  <button
                    className="btn-primary-pill"
                    style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }}
                    onClick={handleBulkDelete}
                    disabled={deleteLoading}
                  >
                    Delete ({selectedSources.length})
                  </button>
                )}
                {permissionsLoaded && canCreate && (
                  <button
                    className="primary-btn-3d"
                    onClick={() => setShowCreateModal(true)}
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span><PlusIcon /> Add {getDoctypeAlias('Source')}</span>
                      </div>
                    </div>
                  </button>
                )}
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
                  placeholder={`Search ${getDoctypeAlias('Source').toLowerCase()}s...`}
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
                {(searchTerm || statusFilter !== 'all') && (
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
                <option value="id">ID</option>
                <option value="name">Source Name</option>
                <option value="status">Status</option>
                <option value="created_at">Registration Date</option>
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
                            checked={paginatedSources.length > 0 && selectedSources.length === paginatedSources.length}
                          />
                        </th>
                        <th onClick={() => handleSort('id')} style={{ width: 110 }}>ID</th>
                        <th onClick={() => handleSort('name')}>Source Name</th>
                        <th onClick={() => handleSort('status')} style={{ width: 140 }}>Status</th>
                        <th onClick={() => handleSort('created_at')} style={{ width: 180 }}>Registration Date</th>
                        <th style={{ width: 90, textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedSources.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            {loading ? 'Loading sources...' : 'No sources found.'}
                          </td>
                        </tr>
                      ) : (
                        paginatedSources.map((source) => {
                          const isSelected = selectedSources.includes(source.id);
                          const isActive = source.is_active;
                          return (
                            <tr
                              key={source.id}
                              className={isSelected ? 'selected-row' : ''}
                              onClick={() => navigate(`/sources/${encodeURIComponent(source.name)}`)}
                            >
                              <td onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) => handleSelectSource(source.id, e)}
                                />
                              </td>
                              <td>
                                <span className="series-badge">{source.id}</span>
                              </td>
                              <td>
                                <div className="sal-name-cell">
                                  <div className="sal-avatar">
                                    {source.image ? (
                                      <img src={source.image} alt={source.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
                                    ) : (
                                      getInitials(source.name)
                                    )}
                                  </div>
                                  <div className="sal-info-text">
                                    <span className="sal-name" title={source.name}>
                                      {source.name}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}>
                                  {isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td>
                                <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                                  {formatDate(source.created_at)}
                                </span>
                              </td>
                              <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                  <button
                                    type="button"
                                    className="edit-btn"
                                    onClick={() => navigate(`/sources/${encodeURIComponent(source.name)}`)}
                                    title="View Source"
                                  >
                                    <EditIcon />
                                  </button>
                                  {permissionsLoaded && canDelete && (
                                    <button
                                      type="button"
                                      className="trash-btn"
                                      onClick={(e) => handleDeleteSource(source.name, e)}
                                      title="Delete Source"
                                      disabled={deleteLoading}
                                    >
                                      <TrashIcon />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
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

          {/* Cards View */}
          {viewMode === 'card' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div className="card-grid">
                {paginatedSources.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    {loading ? 'Loading sources...' : 'No sources found.'}
                  </div>
                ) : (
                  paginatedSources.map((source) => {
                    const isActive = source.is_active;
                    return (
                      <div
                        key={source.id}
                        className="source-card"
                        onClick={() => navigate(`/sources/${encodeURIComponent(source.name)}`)}
                      >
                        <div className="sal-card-header">
                          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <div className="sal-avatar">
                              {source.image ? (
                                <img src={source.image} alt={source.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
                              ) : (
                                getInitials(source.name)
                              )}
                            </div>
                            <div className="sal-card-title">
                              <h3>{source.name}</h3>
                              <p>ID: {source.id}</p>
                            </div>
                          </div>
                          <span className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}>
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>

                        <div className="sal-card-details">
                          <div className="sal-detail-item">
                            <span className="sal-detail-label">Source</span>
                            <span className="sal-detail-value">{source.name}</span>
                          </div>
                          <div className="sal-detail-item">
                            <span className="sal-detail-label">Created Date</span>
                            <span className="sal-detail-value">{formatDate(source.created_at)}</span>
                          </div>
                        </div>

                        <div className="sal-card-footer" onClick={(e) => e.stopPropagation()}>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>Acquisition Channel</span>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                              type="button"
                              className="edit-btn"
                              onClick={() => navigate(`/sources/${encodeURIComponent(source.name)}`)}
                              title="View Source"
                            >
                              <EditIcon />
                            </button>
                            {permissionsLoaded && canDelete && (
                              <button
                                type="button"
                                className="trash-btn"
                                onClick={(e) => handleDeleteSource(source.name, e)}
                                title="Delete Source"
                                disabled={deleteLoading}
                              >
                                <TrashIcon />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pagination" style={{ borderRadius: '12px', marginTop: 'auto' }}>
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
          )}

          {/* Kanban View */}
          {viewMode === 'kanban' && (
            <div className="kanban-board">
              {Object.entries(kanbanColumns).map(([status, items]) => (
                <div key={status} className="kanban-column">
                  <div className="column-header">
                    <span>{status}</span>
                    <span className="column-count">{items.length}</span>
                  </div>
                  <div className="column-cards">
                    {items.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#64748b', fontSize: '12px' }}>
                        No {status.toLowerCase()} sources
                      </div>
                    ) : (
                      items.map((source) => (
                        <div
                          key={source.id}
                          className="kanban-card"
                          onClick={() => navigate(`/sources/${encodeURIComponent(source.name)}`)}
                        >
                          <div className="kanban-card-title">{source.name}</div>
                          <div className="kanban-card-sub">ID: {source.id}</div>
                          <div className="kanban-card-value">Registered: {formatDate(source.created_at)}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showCreateModal && permissionsLoaded && canCreate && (
          <NewSourcePage
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              fetchSources();
            }}
          />
        )}
      </div>
    </>
  );
}