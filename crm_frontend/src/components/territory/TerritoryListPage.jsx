import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import {
  TERRITORY_TYPES,
  deleteTerritory,
  listTerritories,
  updateTerritory,
} from "../../services/territoryService";
import NewTerritoryPage from "./NewTerritoryPage";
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

  /* 3D Primary Button */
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
  .data-table th:nth-child(2) { width: 90px; }
  .data-table th:nth-child(3) { width: 30%; min-width: 170px; }
  .data-table th:nth-child(4) { width: 140px; }
  .data-table th:nth-child(5) { width: 160px; }
  .data-table th:nth-child(6) { width: 140px; }
  .data-table th:nth-child(7) { width: 120px; }
  .data-table th:last-child { width: 90px; text-align: center; }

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
    padding: 8px 14px;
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

  /* Territory Avatar & Name Cell */
  .terr-name-cell {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .terr-avatar {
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

  .terr-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .terr-name {
    font-weight: 600;
    color: #ffffff;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 240px;
  }

  .terr-sub {
    font-size: 11px;
    color: #64748b;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .series-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10.5px;
    color: #38bdf8;
    background: #0b0e17;
    height: 24px;
    min-width: 34px;
    padding: 0 8px;
    border-radius: 5px;
    border: 1px solid #1e2638;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    font-weight: 600;
    white-space: nowrap;
  }

  .group-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 24px;
    min-width: 132px;
    font-size: 11.5px;
    font-weight: 600;
    color: #a855f7;
    background: rgba(168, 85, 247, 0.12);
    border: 1px solid rgba(168, 85, 247, 0.3);
    padding: 0 10px;
    border-radius: 5px;
    box-sizing: border-box;
    white-space: nowrap;
  }

  .unit-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 24px;
    min-width: 132px;
    font-size: 11.5px;
    font-weight: 600;
    color: #94a3b8;
    background: #0b0e17;
    border: 1px solid #1e2638;
    padding: 0 10px;
    border-radius: 5px;
    box-sizing: border-box;
    white-space: nowrap;
  }

  /* Status Badges */
  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    min-width: 82px;
    padding: 0 10px;
    border-radius: 5px;
    box-sizing: border-box;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }

  .status-active { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }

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

  .territory-card-view {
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

  .territory-card-view:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.35);
  }

  .terr-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .terr-card-title h3 {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .terr-card-title p {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 4px;
  }

  .terr-card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: #0b0e17;
    border-radius: 8px;
    padding: 10px;
    border: 1px solid #1e2638;
  }

  .terr-detail-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .terr-detail-label {
    font-size: 10px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
  }

  .terr-detail-value {
    font-size: 12px;
    color: #f8fafc;
    font-weight: 500;
  }

  .terr-card-footer {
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
    flex: 0 0 320px;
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
    background: #f8fafc !important;
    border-color: #2563eb !important;
    color: #2563eb !important;
  }

  html[data-theme="light"] .filter-bar,
  [data-theme="light"] .filter-bar {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03) !important;
  }

  html[data-theme="light"] .filter-input,
  [data-theme="light"] .filter-input,
  html[data-theme="light"] .status-select,
  [data-theme="light"] .status-select,
  html[data-theme="light"] .sort-select,
  [data-theme="light"] .sort-select {
    background-color: #ffffff !important;
    border: 1px solid #cbd5e1 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .filter-input:focus,
  [data-theme="light"] .filter-input:focus,
  html[data-theme="light"] .status-select:focus,
  [data-theme="light"] .status-select:focus,
  html[data-theme="light"] .sort-select:focus,
  [data-theme="light"] .sort-select:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15) !important;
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

  html[data-theme="light"] .terr-name,
  [data-theme="light"] .terr-name {
    color: #0f172a !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .terr-avatar,
  [data-theme="light"] .terr-avatar {
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%) !important;
    color: #2563eb !important;
    border: 1px solid #bfdbfe !important;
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

  html[data-theme="light"] .unit-badge,
  [data-theme="light"] .unit-badge {
    background: #f1f5f9 !important;
    color: #475569 !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .row-checkbox,
  [data-theme="light"] .row-checkbox {
    background-color: #ffffff !important;
    border-color: #cbd5e1 !important;
  }

  html[data-theme="light"] .row-checkbox:hover,
  [data-theme="light"] .row-checkbox:hover {
    background-color: #f8fafc !important;
    border-color: #2563eb !important;
  }

  html[data-theme="light"] .row-checkbox:checked,
  [data-theme="light"] .row-checkbox:checked {
    background-color: #2563eb !important;
    border-color: #2563eb !important;
  }

  html[data-theme="light"] .data-table tbody tr.selected-row,
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #eff6ff !important;
    border-left: 3px solid #2563eb !important;
  }

  html[data-theme="light"] .territory-card-view,
  [data-theme="light"] .territory-card-view {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }

  html[data-theme="light"] .terr-card-title h3,
  [data-theme="light"] .terr-card-title h3 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .terr-card-details,
  [data-theme="light"] .terr-card-details {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .terr-detail-value,
  [data-theme="light"] .terr-detail-value {
    color: #0f172a !important;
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

  html[data-theme="light"] .status-active,
  [data-theme="light"] .status-active {
    background: #dcfce7 !important;
    color: #15803d !important;
    border: 1px solid #bbf7d0 !important;
  }
`;

export default function TerritoryListPage() {
  const navigate = useNavigate();
  const [territories, setTerritories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [conflictBanner, setConflictBanner] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [classificationFilter, setClassificationFilter] = useState("all");
  const [territoryTypeFilter, setTerritoryTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [collapsedIds, setCollapsedIds] = useState(() => new Set());
  const [sortField, setSortField] = useState("territory_name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [viewMode, setViewMode] = useState("table");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const [selectedTerritories, setSelectedTerritories] = useState([]);
  const [canCreate, setCanCreate] = useState(true);
  const [canDelete, setCanDelete] = useState(true);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const tableScrollContainerRef = useRef(null);
  const theadRef = useRef(null);

  const updateItemsPerPage = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth > 1024) {
      // Global page size controlled by PageSizeSelector
      return;
    }
    const container = tableScrollContainerRef.current;
    if (!container) return;
    const containerHeight = container.clientHeight;
    if (!containerHeight) return;

    const theadHeight = theadRef.current ? theadRef.current.offsetHeight : 44;
    let rowHeight = 54;
    const firstRow = container.querySelector("tbody tr");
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
    if (typeof ResizeObserver !== "undefined" && container) {
      observer = new ResizeObserver(() => updateItemsPerPage());
      observer.observe(container);
    }
    const handleResize = () => updateItemsPerPage();
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, [updateItemsPerPage]);

  useEffect(() => {
    if (sessionStorage.getItem("reopenNewTerritoryModal")) {
      sessionStorage.removeItem("reopenNewTerritoryModal");
      setShowCreateModal(true);
    }
    fetchTerritories();
  }, []);

  const fetchTerritories = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listTerritories();
      const list = Array.isArray(data) ? data : [];
      setTerritories(
        [...list].sort(
          (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
        )
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load territories");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTerritory = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this territory?"))
      return;
    setDeleteLoading(true);
    setError("");
    setConflictBanner(null);
    try {
      await deleteTerritory(id);
      setSelectedTerritories((prev) => prev.filter((item) => item !== id));
      fetchTerritories();
    } catch (err) {
      if (err.status === 409) {
        const target = territories.find((t) => t.id === id);
        setConflictBanner({
          id,
          message: err.message,
          isActive: target ? target.is_active !== false : true,
        });
      } else {
        setError(err.message || "Failed to delete territory");
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeactivateConflict = async () => {
    if (!conflictBanner) return;
    try {
      await updateTerritory(conflictBanner.id, { is_active: false });
      setConflictBanner(null);
      fetchTerritories();
    } catch (err) {
      setError(err.message || "Failed to deactivate territory");
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedTerritories.length) return;
    if (
      !window.confirm(
        `Are you sure you want to delete ${selectedTerritories.length} selected territory/territories?`
      )
    )
      return;
    setDeleteLoading(true);
    setError("");
    setConflictBanner(null);
    try {
      const results = await Promise.allSettled(
        selectedTerritories.map((id) => deleteTerritory(id))
      );
      const firstRejected = results.find((r) => r.status === "rejected");
      if (firstRejected) {
        setError(firstRejected.reason?.message || "Some territories could not be deleted.");
      }
      setSelectedTerritories([]);
      fetchTerritories();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setClassificationFilter("all");
    setTerritoryTypeFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const getGeographicSummary = (t) => {
    if (t.territory_type === "Geographical Region") {
      return t.region_name || t.country || "-";
    }
    if (t.territory_type === "Country") {
      return t.country_name || t.country || "-";
    }
    if (t.territory_type === "Administrative Area") {
      if (t.administrative_division_name) {
        return t.country_name
          ? `${t.administrative_division_name}, ${t.country_name}`
          : t.administrative_division_name;
      }
      return t.country_name || t.country || "-";
    }
    if (t.territory_type === "Multiple Countries") {
      if (Array.isArray(t.countries) && t.countries.length > 0) {
        const preview = t.countries
          .slice(0, 2)
          .map((c) => c.country_code || c.country_name)
          .join(", ");
        const more = t.countries.length > 2 ? `, +${t.countries.length - 2}` : "";
        return `${t.countries.length} Countries (${preview}${more})`;
      }
      return "Multiple Countries";
    }
    const parts = [t.administrative_division_name, t.country_name, t.region_name].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : t.country || "Global";
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredTerritories = territories.filter((t) => {
    const name = t.territory_name || t.name || "";
    const code = t.territory_code || "";
    const manager = t.territory_manager || "";
    const type = t.territory_type || "";
    const geo = getGeographicSummary(t);
    const parentName = t.parent_territory_name || t.parent_territory || "";
    const q = searchTerm.toLowerCase();

    const matchesSearch =
      searchTerm === "" ||
      name.toLowerCase().includes(q) ||
      code.toLowerCase().includes(q) ||
      manager.toLowerCase().includes(q) ||
      type.toLowerCase().includes(q) ||
      geo.toLowerCase().includes(q) ||
      parentName.toLowerCase().includes(q) ||
      String(t.id)?.toLowerCase().includes(q);

    const isGroup = Boolean(t.is_group);
    const matchesClassification =
      classificationFilter === "all" ||
      (classificationFilter === "group" && isGroup) ||
      (classificationFilter === "unit" && !isGroup);

    const matchesType =
      territoryTypeFilter === "all" || type === territoryTypeFilter;

    const isActive = t.is_active !== false;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && isActive) ||
      (statusFilter === "inactive" && !isActive);

    return matchesSearch && matchesClassification && matchesType && matchesStatus;
  });

  const sortedTerritories = [...filteredTerritories].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === "id") {
      const numA = Number(aVal) || 0;
      const numB = Number(bVal) || 0;
      return sortDirection === "asc" ? numA - numB : numB - numA;
    }

    if (sortField === "territory_name") {
      aVal = a.territory_name || a.name || "";
      bVal = b.territory_name || b.name || "";
    }

    if (sortField === "is_group") {
      aVal = a.is_group ? 1 : 0;
      bVal = b.is_group ? 1 : 0;
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }

    if (typeof aVal === "string") {
      aVal = aVal.toLowerCase();
      bVal = (bVal || "").toLowerCase();
    }

    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(sortedTerritories.length / itemsPerPage)
  );
  const paginatedTerritories = sortedTerritories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedTerritories(paginatedTerritories.map((t) => t.id));
    } else {
      setSelectedTerritories([]);
    }
  };

  const handleSelectTerritory = (tId, e) => {
    e.stopPropagation();
    setSelectedTerritories((prev) => {
      return prev.includes(tId)
        ? prev.filter((id) => id !== tId)
        : [...prev, tId];
    });
  };

  const getInitials = (name) => {
    if (!name) return "TR";
    const clean = name.replace(/[^a-zA-Z0-9]/g, " ").trim().split(/\s+/);
    if (clean.length >= 2) {
      return (clean[0][0] + clean[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const kanbanColumns = {
    "Sector Groups": filteredTerritories.filter((t) => Boolean(t.is_group)),
    "Unit Territories": filteredTerritories.filter((t) => !Boolean(t.is_group)),
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        const isAdmin =
          decoded.role === "super_admin" ||
          decoded.role === "admin" ||
          decoded.role === "Administrator" ||
          decoded.role === "System Admin";

        if (isAdmin) {
          setCanCreate(true);
          setCanDelete(true);
          setPermissionsLoaded(true);
          return;
        }

        const res = await fetch(
          `${API_BASE_URL}/role-permissions/${decoded.role}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find(
            (p) => p.doctype === "Territory"
          );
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
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  );

  const PlusIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="13"
      height="13"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
      />
    </svg>
  );

  const TrashIcon = () => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  );

  const EditIcon = () => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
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
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <h1 className="page-title">
                  {pluralize(getDoctypeAlias("Territory"))}
                </h1>
              </div>
              <span className="page-subtitle">
                Hierarchical management of geographic and administrative sales sectors
              </span>
            </div>

            <div className="action-group">
              <select
                className="view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="hierarchy">Hierarchy View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
              </select>

              <button
                className="icon-btn"
                onClick={fetchTerritories}
                title="Refresh"
              >
                <RefreshIcon />
              </button>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {selectedTerritories.length > 0 &&
                  viewMode === "table" &&
                  permissionsLoaded &&
                  canDelete && (
                    <button
                      className="btn-primary-pill"
                      style={{
                        background: "#ef4444",
                        boxShadow: "0 10px 20px -5px rgba(239, 68, 68, 0.4)",
                      }}
                      onClick={handleBulkDelete}
                      disabled={deleteLoading}
                    >
                      Delete ({selectedTerritories.length})
                    </button>
                  )}
                {permissionsLoaded && canCreate && (
                  <button
                    className="primary-btn-3d"
                    onClick={() => setShowCreateModal(true)}
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span>
                          <PlusIcon /> Add {getDoctypeAlias("Territory")}
                        </span>
                      </div>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>

          {conflictBanner && (
            <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "12.5px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <span>{conflictBanner.message}</span>
              {conflictBanner.isActive && (
                <button
                  type="button"
                  onClick={handleDeactivateConflict}
                  style={{ padding: "4px 10px", borderRadius: "6px", border: "1px solid #d97706", background: "#fffbeb", color: "#b45309", fontWeight: 600, cursor: "pointer" }}
                >
                  Deactivate Instead
                </button>
              )}
            </div>
          )}
          {error && (
            <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "12.5px" }}>
              {error}
            </div>
          )}

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <div className="filter-input-container">
                <input
                  type="text"
                  className="filter-input search-field"
                  placeholder="Search name, type, country, region, or parent..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                {(searchTerm || territoryTypeFilter !== "all" || statusFilter !== "all" || classificationFilter !== "all") && (
                  <button className="clear-filters-btn" onClick={clearFilters}>
                    Clear
                  </button>
                )}
              </div>

              <select
                className="status-select"
                value={territoryTypeFilter}
                onChange={(e) => {
                  setTerritoryTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Types</option>
                {TERRITORY_TYPES.map((tt) => (
                  <option key={tt} value={tt}>
                    {tt}
                  </option>
                ))}
              </select>

              <select
                className="status-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <select
                className="status-select"
                value={classificationFilter}
                onChange={(e) => {
                  setClassificationFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Sectors</option>
                <option value="group">Sector Groups</option>
                <option value="unit">Unit Territories</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select
                className="sort-select"
                value={sortField}
                onChange={(e) => {
                  setSortField(e.target.value);
                  setSortDirection((prev) =>
                    prev === "asc" ? "desc" : "asc"
                  );
                }}
              >
                <option value="id">ID</option>
                <option value="territory_name">Territory Name</option>
                <option value="country">Country</option>
                <option value="territory_manager">Manager</option>
                <option value="is_group">Classification</option>
                <option value="created_at">Created Date</option>
              </select>
            </div>
          </div>

          {/* Views Area */}
          {viewMode === "table" && (
            <div className="table-wrapper">
              <div className="table-card">
                <div
                  className="table-scroll-container"
                  ref={tableScrollContainerRef}
                >
                  <table className="data-table">
                    <thead ref={theadRef}>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={
                              paginatedTerritories.length > 0 &&
                              selectedTerritories.length ===
                              paginatedTerritories.length
                            }
                          />
                        </th>
                        <th
                          onClick={() => handleSort("id")}
                          style={{ width: 90 }}
                        >
                          ID
                        </th>
                        <th onClick={() => handleSort("territory_name")}>
                          Territory Name
                        </th>
                        <th style={{ width: 155 }}>Territory Type</th>
                        <th style={{ width: 190 }}>Geography</th>
                        <th
                          onClick={() => handleSort("is_group")}
                          style={{ width: 145 }}
                        >
                          Structure
                        </th>
                        <th style={{ width: 110 }}>Status</th>
                        <th style={{ width: 90, textAlign: "center" }}>
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedTerritories.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            style={{
                              textAlign: "center",
                              padding: "40px",
                              color: "#64748b",
                            }}
                          >
                            {loading
                              ? "Loading territories..."
                              : "No territories found."}
                          </td>
                        </tr>
                      ) : (
                        paginatedTerritories.map((t) => {
                          const isSelected = selectedTerritories.includes(t.id);
                          const terrName =
                            t.territory_name || t.name || "Untitled Territory";
                          const isGroup = Boolean(t.is_group);
                          const isLeaf = t.is_leaf !== false;
                          const isActive = t.is_active !== false;
                          const parentLabel = t.parent_territory_name || t.parent_territory;

                          return (
                            <tr
                              key={t.id}
                              className={isSelected ? "selected-row" : ""}
                              onClick={() => navigate(`/territories/${t.id}`)}
                            >
                              <td onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) =>
                                    handleSelectTerritory(t.id, e)
                                  }
                                />
                              </td>
                              <td>
                                <span className="series-badge">{t.id}</span>
                              </td>
                              <td>
                                <div className="terr-name-cell">
                                  <div className="terr-avatar">
                                    {getInitials(terrName)}
                                  </div>
                                  <div className="terr-info-text">
                                    <span className="terr-name">
                                      {terrName}
                                    </span>
                                    {parentLabel && (
                                      <span className="terr-sub">
                                        Parent: {parentLabel}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="unit-badge">
                                  {t.territory_type || "Custom Territory"}
                                </span>
                              </td>
                              <td>
                                <span
                                  style={{
                                    fontWeight: "500",
                                    color: "inherit",
                                  }}
                                >
                                  {getGeographicSummary(t)}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={
                                    isGroup || !isLeaf ? "group-badge" : "unit-badge"
                                  }
                                >
                                  {isGroup ? "Sector Group" : isLeaf ? "Leaf" : "Parent"}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`status-badge ${isActive ? "status-active" : ""}`}
                                  style={
                                    !isActive
                                      ? { background: "rgba(148, 163, 184, 0.18)", color: "#64748b" }
                                      : undefined
                                  }
                                >
                                  {isActive ? "ACTIVE" : "INACTIVE"}
                                </span>
                              </td>
                              <td
                                style={{ textAlign: "center" }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div
                                  style={{
                                    display: "inline-flex",
                                    gap: "4px",
                                    alignItems: "center",
                                  }}
                                >
                                  <button
                                    className="edit-btn"
                                    onClick={() =>
                                      navigate(`/territories/${t.id}`)
                                    }
                                    title="View Details"
                                  >
                                    <EditIcon />
                                  </button>
                                  {permissionsLoaded && canDelete && (
                                    <button
                                      className="trash-btn"
                                      onClick={(e) =>
                                        handleDeleteTerritory(t.id, e)
                                      }
                                      title="Delete Territory"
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

                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                    {totalPages > 1 && (<>
                    <button
                      className="page-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                    >
                      Prev
                    </button>
                    {Array.from({ length: totalPages }).map((_, idx) => (
                      <button
                        key={idx}
                        className={`page-btn ${currentPage === idx + 1 ? "active" : ""
                          }`}
                        onClick={() => setCurrentPage(idx + 1)}
                      >
                        {idx + 1}
                      </button>
                    ))}
                    <button
                      className="page-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  
                    </>)}
                  </div>
              </div>
            </div>
          )}

          {/* Hierarchy View */}
          {viewMode === "hierarchy" && (() => {
            const visibleIds = new Set(sortedTerritories.map((t) => t.id));
            const childrenMap = new Map();
            for (const item of sortedTerritories) {
              const pid = item.parent_territory_id;
              if (pid && pid !== item.id && visibleIds.has(pid)) {
                if (!childrenMap.has(pid)) childrenMap.set(pid, []);
                childrenMap.get(pid).push(item);
              }
            }
            const roots = sortedTerritories.filter(
              (item) =>
                !item.parent_territory_id ||
                item.parent_territory_id === item.id ||
                !visibleIds.has(item.parent_territory_id)
            );
            const visited = new Set();

            const toggleCollapse = (tid, e) => {
              e.stopPropagation();
              setCollapsedIds((prev) => {
                const next = new Set(prev);
                if (next.has(tid)) next.delete(tid);
                else next.add(tid);
                return next;
              });
            };

            const renderNode = (node, depth = 0) => {
              if (visited.has(node.id)) return null;
              visited.add(node.id);
              const children = childrenMap.get(node.id) || [];
              const hasChildren = children.length > 0;
              const isCollapsed = collapsedIds.has(node.id);
              const isActive = node.is_active !== false;
              const isGroup = Boolean(node.is_group);
              const isLeaf = node.is_leaf !== false;

              return (
                <React.Fragment key={node.id}>
                  <tr onClick={() => navigate(`/territories/${node.id}`)}>
                    <td>
                      <span className="series-badge">{node.id}</span>
                    </td>
                    <td>
                      <div
                        className="terr-name-cell"
                        style={{ paddingLeft: `${depth * 22}px` }}
                      >
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={(e) => toggleCollapse(node.id, e)}
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 5,
                              border: "1px solid #cbd5e1",
                              background: "transparent",
                              color: "inherit",
                              cursor: "pointer",
                              fontSize: 11,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                            title={isCollapsed ? "Expand" : "Collapse"}
                          >
                            {isCollapsed ? "+" : "−"}
                          </button>
                        ) : (
                          <span
                            style={{
                              width: 22,
                              display: "inline-block",
                              textAlign: "center",
                              color: "#94a3b8",
                            }}
                          >
                            •
                          </span>
                        )}
                        <div className="terr-info-text">
                          <span className="terr-name">{node.territory_name}</span>
                          {(node.parent_territory_name || node.parent_territory) &&
                            depth === 0 && (
                              <span className="terr-sub">
                                Parent: {node.parent_territory_name || node.parent_territory}
                              </span>
                            )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="unit-badge">
                        {node.territory_type || "Custom Territory"}
                      </span>
                    </td>
                    <td>{getGeographicSummary(node)}</td>
                    <td>
                      <span className={isGroup || !isLeaf ? "group-badge" : "unit-badge"}>
                        {isGroup ? "Sector Group" : isLeaf ? "Leaf" : "Parent"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${isActive ? "status-active" : ""}`}
                        style={
                          !isActive
                            ? { background: "rgba(148, 163, 184, 0.18)", color: "#64748b" }
                            : undefined
                        }
                      >
                        {isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>
                    <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: "inline-flex", gap: "4px", alignItems: "center" }}>
                        <button
                          className="edit-btn"
                          onClick={() => navigate(`/territories/${node.id}`)}
                          title="View Details"
                        >
                          <EditIcon />
                        </button>
                        {permissionsLoaded && canDelete && (
                          <button
                            className="trash-btn"
                            onClick={(e) => handleDeleteTerritory(node.id, e)}
                            title="Delete Territory"
                          >
                            <TrashIcon />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {!isCollapsed && children.map((child) => renderNode(child, depth + 1))}
                </React.Fragment>
              );
            };

            return (
              <div className="table-wrapper">
                <div className="table-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 14px",
                      borderBottom: "1px solid rgba(148, 163, 184, 0.18)",
                      fontSize: "12px",
                    }}
                  >
                    <span style={{ color: "#64748b", fontWeight: 600 }}>
                      Showing {sortedTerritories.length} territory node(s)
                    </span>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="page-btn"
                        onClick={() => setCollapsedIds(new Set())}
                      >
                        Expand All
                      </button>
                      <button
                        type="button"
                        className="page-btn"
                        onClick={() =>
                          setCollapsedIds(new Set(Array.from(childrenMap.keys())))
                        }
                      >
                        Collapse All
                      </button>
                    </div>
                  </div>
                  <div className="table-scroll-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th style={{ width: 80 }}>ID</th>
                          <th>Territory Hierarchy</th>
                          <th style={{ width: 155 }}>Territory Type</th>
                          <th style={{ width: 190 }}>Geography</th>
                          <th style={{ width: 130 }}>Structure</th>
                          <th style={{ width: 110 }}>Status</th>
                          <th style={{ width: 90, textAlign: "center" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {roots.length === 0 ? (
                          <tr>
                            <td colSpan={7} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                              {loading ? "Loading hierarchy..." : "No territories found."}
                            </td>
                          </tr>
                        ) : (
                          roots.map((root) => renderNode(root, 0))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Cards View */}
          {viewMode === "card" && (
            <div className="card-grid">
              {filteredTerritories.map((t) => {
                const terrName =
                  t.territory_name || t.name || "Untitled Territory";
                const isGroup = Boolean(t.is_group);
                const isActive = t.is_active !== false;
                const parentLabel = t.parent_territory_name || t.parent_territory;

                return (
                  <div
                    key={t.id}
                    className="territory-card-view"
                    onClick={() => navigate(`/territories/${t.id}`)}
                  >
                    <div className="terr-card-header">
                      <div className="terr-card-title">
                        <h3>{terrName}</h3>
                        <p>
                          {t.territory_type || "Custom Territory"} • {getGeographicSummary(t)}
                        </p>
                      </div>
                      <span
                        className={`status-badge ${isActive ? "status-active" : ""}`}
                        style={
                          !isActive
                            ? { background: "rgba(148, 163, 184, 0.18)", color: "#64748b" }
                            : undefined
                        }
                      >
                        {isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </div>

                    <div className="terr-card-details">
                      <div className="terr-detail-item">
                        <span className="terr-detail-label">Structure</span>
                        <span className="terr-detail-value">
                          {isGroup ? "Sector Group" : t.is_leaf === false ? "Parent Node" : "Leaf"}
                        </span>
                      </div>
                      <div className="terr-detail-item">
                        <span className="terr-detail-label">Parent Sector</span>
                        <span className="terr-detail-value">
                          {parentLabel || "Top Level"}
                        </span>
                      </div>
                    </div>

                    <div className="terr-card-footer">
                      <span className="series-badge">#{t.id}</span>
                      {permissionsLoaded && canDelete && (
                        <button
                          className="trash-btn"
                          onClick={(e) => handleDeleteTerritory(t.id, e)}
                          title="Delete Territory"
                        >
                          <TrashIcon />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Kanban View */}
          {viewMode === "kanban" && (
            <div className="kanban-board">
              {Object.entries(kanbanColumns).map(([colName, items]) => (
                <div key={colName} className="kanban-column">
                  <div className="column-header">
                    <span>{colName}</span>
                    <span className="column-count">{items.length}</span>
                  </div>
                  <div className="column-cards">
                    {items.map((t) => {
                      const terrName =
                        t.territory_name || t.name || "Untitled Territory";
                      return (
                        <div
                          key={t.id}
                          className="kanban-card"
                          onClick={() => navigate(`/territories/${t.id}`)}
                        >
                          <div className="kanban-card-title">{terrName}</div>
                          <div className="kanban-card-sub">
                            {t.territory_type || "Custom Territory"} • {getGeographicSummary(t)}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginTop: "8px",
                            }}
                          >
                            <span className="series-badge">#{t.id}</span>
                            <span
                              className={`status-badge ${t.is_active !== false ? "status-active" : ""}`}
                              style={
                                t.is_active === false
                                  ? { background: "rgba(148, 163, 184, 0.18)", color: "#64748b" }
                                  : undefined
                              }
                            >
                              {t.is_active !== false ? "ACTIVE" : "INACTIVE"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <NewTerritoryPage
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setShowCreateModal(false);
          fetchTerritories();
        }}
      />
    </>
  );
}
