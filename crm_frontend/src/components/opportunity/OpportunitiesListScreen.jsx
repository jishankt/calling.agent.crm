import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { OPPORTUNITY_DEFAULT_SECTIONS } from "./CreateOpportunityPage";
import ExportReportModal from "../common/ExportReportModal";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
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

  /* 3D Primary Button (Exact Match with Lead Module) */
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

  .filter-input.search-field { width: 240px; flex-shrink: 1; min-width: 195px; }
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

  .table-scroll-container::-webkit-scrollbar-button {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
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
  .data-table th:nth-child(2) { width: 28%; min-width: 170px; }
  .data-table th:nth-child(3) { width: 105px; }
  .data-table th:nth-child(4) { width: 95px; }
  .data-table th:nth-child(5) { width: 65px; }
  .data-table th:nth-child(6) { width: 95px; }
  .data-table th:nth-child(7) { width: 75px; }
  .data-table th:nth-child(8) { width: 95px; }
  .data-table th:nth-child(9) { width: 15%; min-width: 120px; }
  .data-table th:last-child { width: 44px; text-align: center; }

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

  /* Checkbox (Matches Lead module) */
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

  html[data-theme="light"] .data-table tbody tr.selected-row,
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #fdf4ff !important;
    border-left: 3px solid #d946ef !important;
  }

  /* Opportunity / Company Avatar & Name */
  .opp-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .opp-avatar {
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

  .opp-info-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
  }

  .opp-company {
    font-weight: 600;
    color: #ffffff;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 220px;
  }

  .opp-sub {
    font-size: 10.5px;
    color: #64748b;
    margin-top: 1px;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 220px;
  }

  .opp-sub-title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: inline-block;
    max-width: 180px;
  }

  .series-badge,
  .lead-id-code {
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

  html[data-theme="light"] .lead-id-code,
  [data-theme="light"] .lead-id-code {
    background: #f1f5f9 !important;
    color: #0369a1 !important;
    border: 1px solid #e2e8f0 !important;
  }

  .schema-badge {
    font-size: 9px;
    background: rgba(100, 116, 139, 0.2);
    padding: 2px 6px;
    border-radius: 4px;
    color: #94a3b8;
    font-weight: 700;
    text-transform: uppercase;
  }

  /* Status & Stage Badges */
  .status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }

  .stage-qualification { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
  .stage-proposal { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
  .stage-negotiation { background: rgba(217, 70, 239, 0.15); color: #f472b6; border: 1px solid rgba(217, 70, 239, 0.3); }
  .stage-closed-won { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .stage-closed-lost { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }

  .priority-high { color: #f87171; font-weight: 700; }
  .priority-medium { color: #fbbf24; font-weight: 600; }
  .priority-low { color: #34d399; font-weight: 600; }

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

  .opportunity-card {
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

  .opportunity-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.35);
  }

  .opp-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .opp-card-title h3 {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }

  .opp-card-title p {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 4px;
  }

  .opp-card-amount {
    font-size: 14px;
    font-weight: 700;
    color: #38bdf8;
  }

  .opp-card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: #0b0e17;
    border-radius: 8px;
    padding: 10px;
    border: 1px solid #1e2638;
  }

  .opp-detail-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .opp-detail-label {
    font-size: 10px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
  }

  .opp-detail-value {
    font-size: 12px;
    color: #f8fafc;
    font-weight: 500;
  }

  .opp-card-footer {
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

  /* Responsive Breakpoints matching LeadListScreen */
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
    .opp-avatar { width: 26px; height: 26px; font-size: 10px; }
    .opp-company { font-size: 11.5px; max-width: 140px; }
    .opp-sub { font-size: 10px; max-width: 140px; }
    .status-badge { height: 22px; padding: 0 6px; font-size: 9px; }

    /* Small Screen: Hide bulky extra columns */
    .col-probability,
    .col-expected-close,
    .col-priority {
      display: none !important;
    }
  }

  @media (max-width: 480px) {
    .col-assigned {
      display: none !important;
    }
  }

  @media (max-width: 420px) {
    .col-amount {
      display: none !important;
    }
  }

  @media (max-width: 380px) {
    .btn-primary-pill {
      height: 27px !important;
      padding: 0 8px !important;
      font-size: 10.5px !important;
    }
    .icon-btn { width: 27px !important; height: 27px !important; }
    .icon-btn svg { width: 12px !important; height: 12px !important; }
    .primary-btn-3d .button-inner { height: 27px !important; padding: 0 8px !important; }
    .primary-btn-3d .button-inner span { font-size: 10.5px !important; gap: 3px !important; }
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

  html[data-theme="light"] .opp-company,
  [data-theme="light"] .opp-company {
    color: #0f172a !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .opp-avatar,
  [data-theme="light"] .opp-avatar {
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

  html[data-theme="light"] .page-btn:hover,
  [data-theme="light"] .page-btn:hover {
    background: #f1f5f9 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .page-btn.active,
  [data-theme="light"] .page-btn.active {
    background: linear-gradient(135deg, #d946ef 0%, #ec4899 100%) !important;
    color: #ffffff !important;
    border: none !important;
  }

  html[data-theme="light"] .opportunity-card,
  [data-theme="light"] .opportunity-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04) !important;
  }

  html[data-theme="light"] .opp-card-title h3,
  [data-theme="light"] .opp-card-title h3 { color: #0f172a !important; }
  html[data-theme="light"] .opp-card-details,
  [data-theme="light"] .opp-card-details {
    background: #f8fafc !important;
    border-color: #e2e8f0 !important;
  }
  html[data-theme="light"] .opp-detail-value,
  [data-theme="light"] .opp-detail-value { color: #0f172a !important; }
  html[data-theme="light"] .opp-card-footer,
  [data-theme="light"] .opp-card-footer { border-top-color: #e2e8f0 !important; }

  html[data-theme="light"] .kanban-column,
  [data-theme="light"] .kanban-column {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }

  html[data-theme="light"] .column-header,
  [data-theme="light"] .column-header {
    border-bottom: 1px solid #e2e8f0 !important;
    color: #0f172a !important;
    background: #f8fafc !important;
  }

  html[data-theme="light"] .column-count,
  [data-theme="light"] .column-count {
    background: #e2e8f0 !important;
    color: #475569 !important;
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

  html[data-theme="light"] .kanban-card-title,
  [data-theme="light"] .kanban-card-title { color: #0f172a !important; }
  html[data-theme="light"] .kanban-card-company,
  [data-theme="light"] .kanban-card-company { color: #64748b !important; }
  html[data-theme="light"] .kanban-card-value,
  [data-theme="light"] .kanban-card-value { color: #0284c7 !important; }
`;

export default function OpportunitiesListScreen({ onOpportunityClick, onModuleChange, currentModule }) {
  const [opportunities, setOpportunities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(window.location.search).get('search') || '');
  const [stageFilter, setStageFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

  const [successMessage, setSuccessMessage] = useState("");
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const [selectedOpportunities, setSelectedOpportunities] = useState([]);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const leadIdFilter = searchParams.get('lead_id');
  const oppIdFilter = searchParams.get('opportunity_id');
  const customerIdFilter = searchParams.get('customer_id');
  const customerNameFilter = (searchParams.get('customer_name') || '').trim().toLowerCase();
  const projectParam = (searchParams.get('project') || '').trim().toLowerCase();
  const projectIdParam = (searchParams.get('project_id') || '').trim().toLowerCase();
  const [projectSegments, setProjectSegments] = useState(null);

  useEffect(() => {
    if (!projectParam && !projectIdParam) {
      setProjectSegments(null);
      return;
    }
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    fetch(`${API_BASE_URL}/market-segments/details`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((segs) => {
        const list = Array.isArray(segs) ? segs : [];
        const matched = new Set(
          list
            .filter((s) => {
              const sp = String(s.project || '').trim().toLowerCase();
              return (projectParam && sp === projectParam) || (projectIdParam && sp === projectIdParam);
            })
            .map((s) => String(s.name || '').trim().toLowerCase())
            .filter(Boolean)
        );
        setProjectSegments(matched);
      })
      .catch(() => setProjectSegments(new Set()));
  }, [projectParam, projectIdParam]);

  const tableScrollContainerRef = useRef(null);
  const theadRef = useRef(null);
  const navigate = useNavigate();

  // Dynamic responsive itemsPerPage calculation (matches LeadListScreen)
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

  // Fetch Opportunities from Backend
  const fetchOpportunities = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('access_token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      let isSuperAdmin = false;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        isSuperAdmin = payload.role === 'super_admin';
      } catch (e) {
        console.error("Error decoding token", e);
      }

      const endpoint = isSuperAdmin
        ? `${API_BASE_URL}/admin/master/opportunities`
        : `${API_BASE_URL}/opportunities`;

      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error("Failed to fetch data");
      const responseData = await response.json();
      const rawData = responseData.data || responseData;

      const formattedData = (Array.isArray(rawData) ? rawData : [rawData]).map(opp => {
        const comp = opp.company || opp.party || "Unknown";
        const inits = (comp || "OP").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
        return {
          id: opp.id,
          series: opp.series || opp.id,
          name: opp.title,
          company: comp,
          initials: inits,
          leadName: opp.lead_name || opp.party || "Unknown",
          amount: formatListCurrency(opp.deal_value || opp.opportunity_amount || 0, opp.currency),
          rawAmount: opp.deal_value || opp.opportunity_amount || 0,
          currency: opp.currency || "",
          stage: opp.stage || "Qualification",
          lead_id: opp.lead_id || null,
          customer_id: opp.customer_id || null,
          party_id: opp.party_id || null,
          customer_name: opp.customer_name || "",
          customer: opp.customer || "",
          party_name: opp.party_name || "",
          party: opp.party || "",
          opportunity_from: opp.opportunity_from || "",
          probability: opp.probability || 0,
          expectedClose: opp.closing_date || opp.expected_closing_date,
          assignedTo: opp.assigned_to || "Unassigned",
          priority: opp.priority || "Medium",
          status: opp.status || "Open",
          createdAt: opp.created_at,
          company_schema: opp.company_schema || null,
          market_segment: opp.market_segment || "",
          tags: opp.tags || ""
        };
      });

      setOpportunities(formattedData);
    } catch (error) {
      console.error("Error fetching opportunities:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const filteredOpportunities = opportunities.filter(opp => {
    if (projectSegments !== null) {
      const seg = String(opp.market_segment || '').trim().toLowerCase();
      if (!seg || !projectSegments.has(seg)) return false;
    }
    const oppName = opp.name || '';
    const oppCompany = opp.company || '';
    const oppLeadName = opp.leadName || '';
    const oppTags = opp.tags || '';
    const oppSeries = String(opp.series || '');

    const matchesSearch =
      oppName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      oppCompany.toLowerCase().includes(searchTerm.toLowerCase()) ||
      oppLeadName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      oppSeries.toLowerCase().includes(searchTerm.toLowerCase()) ||
      oppTags.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStage = stageFilter === 'all' || opp.stage === stageFilter;
    const matchesPriority = priorityFilter === 'all' || opp.priority === priorityFilter;
    const matchesLead = !leadIdFilter || opp.lead_id === leadIdFilter || String(opp.lead_id) === String(leadIdFilter);
    const matchesOpp = !oppIdFilter || String(opp.id) === String(oppIdFilter);
    const matchesCustomer = (!customerIdFilter && !customerNameFilter) ||
      (customerIdFilter && (String(opp.customer_id || '') === String(customerIdFilter) || String(opp.party_id || '') === String(customerIdFilter))) ||
      (customerNameFilter && (
        (opp.customer_name || '').trim().toLowerCase() === customerNameFilter ||
        (opp.customer || '').trim().toLowerCase() === customerNameFilter ||
        (opp.party_name || '').trim().toLowerCase() === customerNameFilter ||
        (opp.party || '').trim().toLowerCase() === customerNameFilter ||
        (opp.opportunity_from === 'Customer' && ((opp.leadName || opp.lead_name || '').trim().toLowerCase() === customerNameFilter || (opp.company || '').trim().toLowerCase() === customerNameFilter))
      ));

    return matchesSearch && matchesStage && matchesPriority && matchesLead && matchesOpp && matchesCustomer;
  });

  const sortedOpportunities = [...filteredOpportunities].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === 'amount') {
      aVal = a.rawAmount || 0;
      bVal = b.rawAmount || 0;
    } else if (sortField === 'createdAt') {
      aVal = aVal ? new Date(aVal).getTime() : 0;
      bVal = bVal ? new Date(bVal).getTime() : 0;
    } else if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal ? bVal.toLowerCase() : '';
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const handleDeleteOpportunity = async (e, id) => {
    e.stopPropagation();
    const oppToDelete = opportunities.find(o => o.id === id);
    if (!oppToDelete) return;

    const confirmDelete = window.confirm("Are you sure you want to delete this opportunity?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem('access_token');
      const isSuperAdmin = JSON.parse(atob(token.split('.')[1])).role === 'super_admin';

      let url = `${API_BASE_URL}/opportunities/${id}`;
      if (isSuperAdmin && oppToDelete.company_schema) {
        url = `${API_BASE_URL}/admin/master/opportunities/${id}?company_schema=${oppToDelete.company_schema}`;
      }

      const response = await fetch(url, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to delete opportunity.");
      }
      fetchOpportunities();
      setSuccessMessage("Opportunity successfully deleted!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error deleting opportunity:", error);
      alert(error.message || "Failed to delete opportunity.");
    }
  };

  const paginatedOpportunities = sortedOpportunities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.max(1, Math.ceil(sortedOpportunities.length / itemsPerPage));

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedOpportunities(paginatedOpportunities.map(o => o.id));
    } else {
      setSelectedOpportunities([]);
    }
  };

  const handleSelectOpportunity = (oppId, e) => {
    e.stopPropagation();
    setSelectedOpportunities(prev =>
      prev.includes(oppId) ? prev.filter(id => id !== oppId) : [...prev, oppId]
    );
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Delete ${selectedOpportunities.length} selected opportunities?`)) return;
    setDeleteLoading(true);
    let failedCount = 0;
    try {
      const token = localStorage.getItem('access_token');
      const isSuperAdmin = token ? JSON.parse(atob(token.split('.')[1])).role === 'super_admin' : false;

      const deletePromises = selectedOpportunities.map(oppId => {
        const oppObj = opportunities.find(o => o.id === oppId);
        let url = `${API_BASE_URL}/opportunities/${oppId}`;
        if (isSuperAdmin && oppObj?.company_schema) {
          url = `${API_BASE_URL}/admin/master/opportunities/${oppId}?company_schema=${oppObj.company_schema}`;
        }
        return fetch(url, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      });

      const responses = await Promise.all(deletePromises);
      const failedResponses = responses.filter(r => !r.ok);
      failedCount = failedResponses.length;

      if (failedCount === 0) {
        setOpportunities(prev => prev.filter(o => !selectedOpportunities.includes(o.id)));
        setSelectedOpportunities([]);
        setSuccessMessage(`${selectedOpportunities.length} opportunities deleted`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        const firstErr = await failedResponses[0].json().catch(() => ({}));
        fetchOpportunities();
        setSelectedOpportunities([]);
        alert(firstErr.detail || `Failed to delete ${failedCount} opportunities.`);
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getStageClass = (stage) => {
    switch (stage) {
      case 'Qualification': return 'stage-qualification';
      case 'Proposal': return 'stage-proposal';
      case 'Negotiation': return 'stage-negotiation';
      case 'Closed Won': return 'stage-closed-won';
      case 'Closed Lost': return 'stage-closed-lost';
      default: return 'stage-qualification';
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? dateString : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const kanbanStages = {
    'Qualification': filteredOpportunities.filter(o => o.stage === 'Qualification'),
    'Proposal': filteredOpportunities.filter(o => o.stage === 'Proposal'),
    'Negotiation': filteredOpportunities.filter(o => o.stage === 'Negotiation'),
    'Closed Won': filteredOpportunities.filter(o => o.stage === 'Closed Won')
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
              <h1 className="page-title">{pluralize(getDoctypeAlias('Opportunity'))}</h1>
              <span className="page-subtitle">Manage and track your sales opportunities</span>
            </div>

            <div className="action-group">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button className="icon-btn" onClick={fetchOpportunities} title="Refresh">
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
                {selectedOpportunities.length > 0 && (
                  <button
                    className="btn-primary-pill"
                    style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }}
                    onClick={handleDeleteSelected}
                    disabled={deleteLoading}
                  >
                    Delete ({selectedOpportunities.length})
                  </button>
                )}
                <button
                  className="primary-btn-3d"
                  onClick={() => {
                    sessionStorage.removeItem('oppFormData');
                    sessionStorage.removeItem('oppItemsData');
                    sessionStorage.removeItem('oppAddressesData');
                    navigate('/opportunities/new');
                  }}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span><PlusIcon /> Add {getDoctypeAlias('Opportunity')}</span>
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
                  placeholder={`Search ${pluralize(getDoctypeAlias('Opportunity')).toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
                {(searchTerm || stageFilter !== 'all' || priorityFilter !== 'all') && (
                  <button
                    type="button"
                    className="clear-filters-btn"
                    onClick={() => {
                      setSearchTerm('');
                      setStageFilter('all');
                      setPriorityFilter('all');
                      setCurrentPage(1);
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <select
                className="status-select"
                value={stageFilter}
                onChange={(e) => { setStageFilter(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Stages</option>
                <option value="Qualification">Qualification</option>
                <option value="Proposal">Proposal</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Closed Won">Closed Won</option>
                <option value="Closed Lost">Closed Lost</option>
              </select>

              <select
                className="status-select"
                value={priorityFilter}
                onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select
                className="sort-select"
                value={sortField}
                onChange={(e) => { setSortField(e.target.value); setSortDirection('desc'); }}
              >
                <option value="createdAt">Last Updated On</option>
                <option value="company">Company</option>
                <option value="name">Title</option>
                <option value="stage">Stage</option>
                <option value="amount">Deal Value</option>
                <option value="series">Series ID</option>
              </select>
            </div>
          </div>

          {(leadIdFilter || oppIdFilter || customerIdFilter || customerNameFilter) && (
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
              <span>{oppIdFilter ? 'Showing linked opportunity' : (customerIdFilter || customerNameFilter) ? 'Showing opportunities linked to this customer' : 'Showing opportunities linked to this lead'}</span>
              <button
                onClick={() => navigate('/opportunity')}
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
                            checked={paginatedOpportunities.length > 0 && selectedOpportunities.length === paginatedOpportunities.length}
                          />
                        </th>
                        <th onClick={() => handleSort('company')}>Opportunity / Company</th>
                        <th onClick={() => handleSort('stage')}>Stage</th>
                        <th className="col-amount" style={{ textAlign: 'right' }} onClick={() => handleSort('amount')}>Amount</th>
                        <th className="col-probability" onClick={() => handleSort('probability')}>Probability</th>
                        <th className="col-expected-close" onClick={() => handleSort('expectedClose')}>Expected Close</th>
                        <th className="col-priority" onClick={() => handleSort('priority')}>Priority</th>
                        <th onClick={() => handleSort('series')}>ID</th>
                        <th className="col-assigned">Assigned To</th>
                        <th style={{ width: 44, textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedOpportunities.length === 0 ? (
                        <tr>
                          <td colSpan={10} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            No opportunities found.
                          </td>
                        </tr>
                      ) : (
                        paginatedOpportunities.map((opp) => (
                          <tr
                            key={opp.id}
                            className={selectedOpportunities.includes(opp.id) ? 'selected-row' : ''}
                            onClick={() => {
                              const targetUrl = opp.company_schema
                                ? `/opportunity/${opp.id}?schema=${opp.company_schema}`
                                : `/opportunity/${opp.id}`;
                              navigate(targetUrl);
                            }}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={selectedOpportunities.includes(opp.id)}
                                onChange={(e) => handleSelectOpportunity(opp.id, e)}
                              />
                            </td>
                            <td>
                              <div className="opp-name-cell">
                                <div className="opp-avatar">{opp.initials}</div>
                                <div className="opp-info-text">
                                  <span className="opp-company" title={opp.company}>
                                    {opp.company}
                                  </span>
                                  <div className="opp-sub">
                                    <span className="opp-sub-title" title={opp.name}>{opp.name}</span>
                                    {opp.company_schema && (
                                      <span className="schema-badge">{opp.company_schema}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`status-badge ${getStageClass(opp.stage)}`}>
                                {opp.stage}
                              </span>
                            </td>
                            <td className="col-amount crm-currency-cell" style={{ fontWeight: 700, color: '#38bdf8', textAlign: 'right' }}>{opp.amount}</td>
                            <td className="col-probability">
                              <span style={{ fontWeight: 600, color: '#94a3b8' }}>{opp.probability}%</span>
                            </td>
                            <td className="col-expected-close" style={{ color: '#94a3b8' }}>{formatDate(opp.expectedClose)}</td>
                            <td className="col-priority">
                              <span className={getPriorityClass(opp.priority)}>{opp.priority}</span>
                            </td>
                            <td>
                              <span className="lead-id-code">{opp.series}</span>
                            </td>
                            <td className="col-assigned" style={{ color: '#cbd5e1', fontSize: '12px', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={opp.assignedTo}>{opp.assignedTo}</td>
                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <button
                                className="trash-btn"
                                onClick={(e) => handleDeleteOpportunity(e, opp.id)}
                                title="Delete Opportunity"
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

                <PaginationBar
                  totalItems={sortedOpportunities.length}
                  currentPage={currentPage}
                  pageSize={itemsPerPage}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setItemsPerPage}
                />
              </div>
            </div>
          )}

          {viewMode === 'card' && (
            <div className="card-grid">
              {paginatedOpportunities.map((opp) => (
                <div key={opp.id} className="opportunity-card" onClick={() => navigate(`/opportunity/${opp.id}`)}>
                  <div className="opp-card-header">
                    <div className="opp-card-title">
                      <h3>{opp.company}</h3>
                      <p>{opp.name} {opp.leadName && opp.leadName !== "Unknown" ? `— ${opp.leadName}` : ''}</p>
                    </div>
                    <div className="opp-card-amount">{opp.amount}</div>
                  </div>
                  <div className="opp-card-details">
                    <div className="opp-detail-item">
                      <div className="opp-detail-label">Stage</div>
                      <div className="opp-detail-value">
                        <span className={`status-badge ${getStageClass(opp.stage)}`}>{opp.stage}</span>
                      </div>
                    </div>
                    <div className="opp-detail-item">
                      <div className="opp-detail-label">Priority</div>
                      <div className={`opp-detail-value ${getPriorityClass(opp.priority)}`}>{opp.priority}</div>
                    </div>
                    <div className="opp-detail-item">
                      <div className="opp-detail-label">Probability</div>
                      <div className="opp-detail-value">{opp.probability}%</div>
                    </div>
                    <div className="opp-detail-item">
                      <div className="opp-detail-label">Expected Close</div>
                      <div className="opp-detail-value">{formatDate(opp.expectedClose)}</div>
                    </div>
                  </div>
                  <div className="opp-card-footer">
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>{opp.assignedTo}</span>
                    <span className="series-badge">{opp.series}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {viewMode === 'kanban' && (
            <div className="kanban-board">
              {Object.entries(kanbanStages).map(([stage, stageOpps]) => (
                <div key={stage} className="kanban-column">
                  <div className="column-header">
                    <span>{stage}</span>
                    <span className="column-count">{stageOpps.length}</span>
                  </div>
                  <div className="column-cards">
                    {stageOpps.map(opp => (
                      <div key={opp.id} className="kanban-card" onClick={() => navigate(`/opportunity/${opp.id}`)}>
                        <div className="kanban-card-title">{opp.company}</div>
                        <div className="kanban-card-company">{opp.name}</div>
                        <div className="kanban-card-value">{opp.amount}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6, display: 'flex', justifyContent: 'space-between' }}>
                          <span>Prob: {opp.probability}%</span>
                          <span>{opp.assignedTo}</span>
                        </div>
                      </div>
                    ))}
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
                    <th style={{ padding: '12px 16px' }}>Opportunity / Company</th>
                    <th style={{ padding: '12px 16px' }}>Stage</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Amount</th>
                    <th style={{ padding: '12px 16px' }}>Probability</th>
                    <th style={{ padding: '12px 16px' }}>Priority</th>
                    <th style={{ padding: '12px 16px' }}>Assigned To</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOpportunities.map(opp => (
                    <tr key={opp.id} onClick={() => handleOpportunityClick(opp)} style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#2563eb' }}>{opp.series || opp.id}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#0f172a' }}>{opp.name || opp.company || '—'}</td>
                      <td style={{ padding: '12px 16px' }}>{opp.stage || '—'}</td>
                      <td className="crm-currency-cell" style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>{opp.amount || formatListCurrency(0, opp.currency)}</td>
                      <td style={{ padding: '12px 16px' }}>{opp.probability != null ? `${opp.probability}%` : '—'}</td>
                      <td style={{ padding: '12px 16px' }}>{opp.priority || '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{opp.assignedTo || 'Unassigned'}</td>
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
        doctype="Opportunity"
        defaultSections={OPPORTUNITY_DEFAULT_SECTIONS}
        onSave={() => {
          console.log("Opportunity List layout saved");
        }}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Opportunity"
        data={filteredOpportunities}
        totalCount={opportunities.length}
      />

      {successMessage && (
        <div className="success-toast">
          {successMessage}
        </div>
      )}
    </>
  );
}