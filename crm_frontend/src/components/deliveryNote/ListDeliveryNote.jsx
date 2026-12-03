import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { DELIVERY_NOTE_DEFAULT_SECTIONS } from "./DeliveryNoteDefaults";
import { useCompanyCurrency, formatListCurrency } from "../../hooks/useCompanyCurrency";
import PermissionGuard from "../PermissionGuard";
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
    background-color: rgba(37, 99, 235, 0.45);
    box-shadow:
      -0.15em -0.15em 0.15em -0.075em rgba(59, 130, 246, 0.35),
      0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.15),
      0 4px 14px rgba(37, 99, 235, 0.35);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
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
      rgba(29, 78, 216, 0.4),
      transparent 25%,
      transparent 100%
    );
    filter: blur(0.0125em);
    opacity: 0.3;
    mix-blend-mode: screen;
  }

  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    will-change: box-shadow;
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4),
      0.15em 0.3em 0.1em -0.01em rgba(37, 99, 235, 0.25);
  }

  .primary-btn-3d:hover .button-outer {
    box-shadow:
      0 0 0 0 rgba(30, 58, 138, 0.6),
      0 0 0 0 rgba(30, 58, 138, 0.4),
      0 0 0 0 rgba(37, 99, 235, 0.25);
  }

  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 14px !important;
    height: 32px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(
      135deg,
      #3b82f6 0%,
      #2563eb 50%,
      #1d4ed8 100%
    );
    border: 1px solid rgba(255, 255, 255, 0.45);
    transition:
      box-shadow 300ms ease,
      clip-path 250ms ease,
      background-image 250ms ease,
      transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 100em);
    box-shadow:
      0 2px 10px rgba(37, 99, 235, 0.4),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 2px rgba(15, 23, 42, 0.25);
  }

  .primary-btn-3d:hover .button-inner {
    clip-path: inset(
      clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
        clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em
    );
    background-image: linear-gradient(
      135deg,
      #60a5fa 0%,
      #3b82f6 50%,
      #2563eb 100%
    );
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
    font-weight: 700;
    font-size: 12.5px !important;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 6px !important;
    white-space: nowrap !important;
    word-break: keep-all !important;
    flex-shrink: 0 !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.4) 0 1px 2px;
    user-select: none;
  }

  .primary-btn-3d .button-inner span svg {
    width: 14px !important;
    height: 14px !important;
    flex-shrink: 0 !important;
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
    border-color: #38bdf8; 
    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2); 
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
    scrollbar-color: rgba(56, 189, 248, 0.55) transparent !important;
  }

  .table-scroll-container::-webkit-scrollbar {
    width: 4px !important;
    height: 4px !important;
  }

  .table-scroll-container::-webkit-scrollbar-track {
    background: transparent !important;
  }

  .table-scroll-container::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #0284c7 0%, #38bdf8 100%) !important;
    border-radius: 999px !important;
    box-shadow: 0 0 4px rgba(56, 189, 248, 0.35) !important;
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
  .data-table tbody tr.selected-row { background: #1b1428; border-left: 3px solid #38bdf8; }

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
    border-color: #38bdf8;
    background-color: #1e2638;
  }

  .row-checkbox:checked {
    background-color: #38bdf8;
    border-color: #38bdf8;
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
    box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.25);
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
    background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(217, 70, 239, 0.2));
    border: 1px solid rgba(56, 189, 248, 0.4);
    color: #38bdf8;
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
    border-radius: 9999px;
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
  .status-completed, .status-ordered { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-cancelled { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }
  .status-return { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }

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
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    color: white;
    border: none;
    box-shadow: 0 4px 10px rgba(37, 99, 235, 0.3);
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
    border-color: #38bdf8;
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
    border-color: #38bdf8;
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

  /* More Dropdown Menu */
  .more-dropdown-menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    background: #131827;
    border: 1px solid #263044;
    border-radius: 10px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
    z-index: 99999;
    min-width: 160px;
    padding: 4px;
    box-sizing: border-box;
  }

  .more-menu-item {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 8px 12px;
    background: none;
    border: none;
    border-radius: 6px;
    text-align: left;
    font-size: 13px;
    cursor: pointer;
    color: #f8fafc;
    font-weight: 500;
    transition: all 0.15s ease;
    box-sizing: border-box;
  }

  .more-menu-item:hover {
    background: rgba(255, 255, 255, 0.08);
    color: #ffffff;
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
    .filter-input.search-field {
      width: 100% !important;
      height: 32px;
      font-size: 11.5px;
    }
    .status-select,
    .sort-select {
      height: 32px;
      font-size: 11.5px;
      padding: 0 8px;
      width: 100% !important;
      min-width: 0 !important;
    }
    .data-table thead { height: 38px; }
    .data-table th { padding: 8px 6px; font-size: 10px; }
    .data-table td { padding: 8px 6px; font-size: 11.5px; }
    .data-table th:first-child,
    .data-table td:first-child { width: 32px; padding-left: 8px; }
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

  html[data-theme="light"] .page-title,
  [data-theme="light"] .page-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .page-subtitle,
  [data-theme="light"] .page-subtitle {
    color: #64748b !important;
  }

  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.45) !important;
    box-shadow:
      -0.15em -0.15em 0.15em -0.075em rgba(59, 130, 246, 0.35),
      0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.15),
      0 4px 14px rgba(37, 99, 235, 0.35) !important;
  }

  html[data-theme="light"] .primary-btn-3d::after,
  [data-theme="light"] .primary-btn-3d::after {
    opacity: 0.25 !important;
    background: linear-gradient(-135deg, rgba(29, 78, 216, 0.4), transparent 25%, transparent 100%) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer {
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6),
      0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4),
      0.15em 0.3em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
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
    height: 32px !important;
    padding: 0 14px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow:
      0 2px 10px rgba(37, 99, 235, 0.4),
      inset 0 1px 1px rgba(255, 255, 255, 0.5),
      inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
  }

  html[data-theme="light"] .primary-btn-3d:hover .button-inner,
  [data-theme="light"] .primary-btn-3d:hover .button-inner {
    background-image: linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #2563eb 100%) !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span {
    font-size: 12.5px !important;
    gap: 6px !important;
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.4) 0 1px 2px !important;
    font-weight: 700 !important;
  }

  html[data-theme="light"] .primary-btn-3d .button-inner span svg,
  [data-theme="light"] .primary-btn-3d .button-inner span svg {
    color: #ffffff !important;
    stroke: #ffffff !important;
  }

  html[data-theme="light"] .more-dropdown-menu,
  [data-theme="light"] .more-dropdown-menu {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.08) !important;
  }

  html[data-theme="light"] .more-menu-item,
  [data-theme="light"] .more-menu-item {
    color: #1e293b !important;
  }

  html[data-theme="light"] .more-menu-item:hover,
  [data-theme="light"] .more-menu-item:hover {
    background: #f1f5f9 !important;
    color: #0f172a !important;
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
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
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
    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%) !important;
    color: #0284c7 !important;
    border: 1px solid #bae6fd !important;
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
    border-color: #38bdf8;
  }

  html[data-theme="light"] .row-checkbox:checked,
  [data-theme="light"] .row-checkbox:checked {
    background-color: #38bdf8;
    border-color: #38bdf8;
  }

  html[data-theme="light"] .data-table tbody tr.selected-row,
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #f0f9ff !important;
    border-left: 3px solid #38bdf8 !important;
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
  [data-theme="light"] .qtn-card-title h3 { color: #0f172a !important; }
  html[data-theme="light"] .qtn-card-title p,
  [data-theme="light"] .qtn-card-title p { color: #64748b !important; }
  html[data-theme="light"] .qtn-card-amount,
  [data-theme="light"] .qtn-card-amount { color: #0284c7 !important; }
  html[data-theme="light"] .qtn-card-details,
  [data-theme="light"] .qtn-card-details {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .qtn-detail-value,
  [data-theme="light"] .qtn-detail-value { color: #0f172a !important; }
  html[data-theme="light"] .qtn-card-footer,
  [data-theme="light"] .qtn-card-footer { border-top: 1px solid #f1f5f9 !important; }

  html[data-theme="light"] .kanban-column,
  [data-theme="light"] .kanban-column {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .column-header,
  [data-theme="light"] .column-header {
    background: #f1f5f9 !important;
    border-bottom: 1px solid #e2e8f0 !important;
    color: #0f172a !important;
  }
  html[data-theme="light"] .column-count,
  [data-theme="light"] .column-count {
    background: #e2e8f0 !important;
    color: #475569 !important;
  }
  html[data-theme="light"] .kanban-card,
  [data-theme="light"] .kanban-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
  }
  html[data-theme="light"] .kanban-card-title,
  [data-theme="light"] .kanban-card-title { color: #0f172a !important; }
  html[data-theme="light"] .kanban-card-company,
  [data-theme="light"] .kanban-card-company { color: #64748b !important; }

  html[data-theme="light"] .pagination,
  [data-theme="light"] .pagination {
    background: #f8fafc !important;
    border-top: 1px solid #e2e8f0 !important;
  }
  html[data-theme="light"] .page-btn,
  [data-theme="light"] .page-btn {
    background: #ffffff !important;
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
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%) !important;
    color: #ffffff !important;
    border: none !important;
  }
`;

const mapDeliveryNote = (raw, companyCurrency = '') => {
    const customerInitial = raw.customer?.[0]?.toUpperCase() || '?';
    const initials = customerInitial;

    const grandTotalVal = raw.grand_total != null ? Number(raw.grand_total) : (raw.total_aed != null ? Number(raw.total_aed) : 0);
    const grandTotalStr = formatListCurrency(grandTotalVal, raw.currency, companyCurrency);

    const status = raw.doc_status || (raw.docstatus === 1 ? 'Submitted' : raw.docstatus === 2 ? 'Cancelled' : 'Draft');

    const rawDate = raw.posting_date || raw.date;
    const formattedDate = rawDate
        ? new Date(rawDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'N/A';

    const defaultSeries = raw._type === 'sales_return' || raw.is_return
        ? `RET-${raw.id}`
        : `DEL-${raw.id}`;

    return {
        ...raw,
        id: raw.id,
        _uid: raw._uid || `${raw._type === 'sales_return' ? 'sr' : 'dn'}_${raw.id}`,
        customer: raw.customer || 'Unknown Customer',
        status: status,
        date: formattedDate,
        rawDate: rawDate,
        company: raw.company || '—',
        grandTotal: grandTotalStr,
        grandTotalNum: grandTotalVal,
        series: raw.series || defaultSeries,
        initials,
        is_return: raw.is_return || raw._type === 'sales_return' || false,
        _type: raw._type || (raw.is_return ? 'sales_return' : 'delivery_note'),
    };
};

const ListDeliveryNote = () => {
    const navigate = useNavigate();
    const companyCurrency = useCompanyCurrency();
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('table');
    const [searchParams] = useSearchParams();
    const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '');
    const customerIdFilter = searchParams.get('customer_id');
    const customerNameFilter = (searchParams.get('customer_name') || '').trim().toLowerCase();
    const salesOrderIdFilter = searchParams.get('sales_order_id');
    const salesOrderPkFilter = searchParams.get('sales_order_pk');
    const salesInvoiceIdFilter = searchParams.get('sales_invoice_id');
    const salesInvoicePkFilter = searchParams.get('sales_invoice_pk');
    const returnAgainstFilter = searchParams.get('return_against');
    const returnAgainstSeriesFilter = searchParams.get('return_against_series');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortField, setSortField] = useState('date');
    const [sortDirection, setSortDirection] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [selectedNotes, setSelectedNotes] = useState([]);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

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

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            const [dnResponse, srResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/delivery-notes/`, { method: "GET", headers }),
                fetch(`${API_BASE_URL}/sales-returns/`, { method: "GET", headers })
            ]);

            let dnData = [];
            let srData = [];

            if (dnResponse.ok) {
                dnData = await dnResponse.json();
            } else {
                const errBody = await dnResponse.json().catch(() => ({}));
                setError(errBody.detail || `Failed to load delivery notes (HTTP ${dnResponse.status})`);
            }
            if (srResponse.ok) srData = await srResponse.json();

            const combined = [
                ...dnData.map(d => ({ ...d, _type: 'delivery_note', _uid: `dn_${d.id}` })),
                ...srData.map(s => ({ ...s, _type: 'sales_return', _uid: `sr_${s.id}` }))
            ];

            // Sort descending by date, then id
            combined.sort((a, b) => {
                const dateA = new Date(a.date || a.posting_date || 0);
                const dateB = new Date(b.date || b.posting_date || 0);
                if (dateB > dateA) return 1;
                if (dateA > dateB) return -1;
                return b.id - a.id;
            });

            setNotes(combined.map(d => mapDeliveryNote(d, companyCurrency)));
        } catch (err) {
            setError("Network error. Please check if backend is running.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (companyCurrency) {
            setNotes(prevNotes => prevNotes.map(n => mapDeliveryNote(n, companyCurrency)));
        }
    }, [companyCurrency]);

    const handleNoteClick = (note) => {
        if (note._type === 'delivery_note') {
            navigate(`/delivery-notes/${note.id}`);
        } else {
            navigate(`/sales-returns/${note.id}`);
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedNotes(paginatedNotes.map(n => n._uid));
        } else {
            setSelectedNotes([]);
        }
    };

    const handleSelectNote = (uid, e) => {
        e.stopPropagation();
        setSelectedNotes(prev =>
            prev.includes(uid)
                ? prev.filter(noteUid => noteUid !== uid)
                : [...prev, uid]
        );
    };

    const deleteNote = async (e, note) => {
        if (e) e.stopPropagation();

        if (note.status === "Submitted" || note.doc_status === "Submitted") {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }

        if (!window.confirm("Are you sure you want to delete this document?")) return;

        const endpoint = note._uid && note._uid.startsWith('sr_') ? 'sales-returns' : 'delivery-notes';

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/${endpoint}/${note.id}`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (response.ok || response.status === 204) {
                setNotes(prev => prev.filter(n => n._uid !== note._uid));
                setSelectedNotes(prev => prev.filter(uid => uid !== note._uid));
                setSuccessMessage("Document deleted successfully");
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            } else {
                alert("Failed to delete the document");
            }
        } catch (err) {
            console.error(err);
            alert("Network error.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleDeleteSelected = async () => {
        const hasSubmitted = selectedNotes.some(uid => {
            const note = notes.find(n => n._uid === uid);
            return note && (note.status === "Submitted" || note.doc_status === "Submitted");
        });

        if (hasSubmitted) {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedNotes.length} selected items?`)) return;

        setDeleteLoading(true);
        let failedCount = 0;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const deletePromises = selectedNotes.map(uid => {
                const [typePrefix, idStr] = uid.split('_');
                const id = parseInt(idStr, 10);
                const endpoint = typePrefix === 'sr' ? 'sales-returns' : 'delivery-notes';

                return fetch(`${API_BASE_URL}/${endpoint}/${id}`, {
                    method: 'DELETE',
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });
            });

            const responses = await Promise.all(deletePromises);
            failedCount = responses.filter(r => !(r.ok || r.status === 204)).length;

            if (failedCount === 0) {
                setNotes(prev => prev.filter(n => !selectedNotes.includes(n._uid)));
                setSelectedNotes([]);
                setSuccessMessage(`${selectedNotes.length} documents deleted successfully`);
            } else {
                setSuccessMessage(`Deleted ${selectedNotes.length - failedCount} out of ${selectedNotes.length}. Check console for errors.`);
                fetchNotes();
                setSelectedNotes([]);
            }
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (err) {
            console.error(err);
            alert("Network error while deleting selected items.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const filteredNotes = notes.filter(note => {
        const matchesSearch = searchTerm === '' ||
            note.customer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            note.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            note.series?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || note.status === statusFilter;
        const matchesCustomer = (!customerIdFilter && !customerNameFilter) ||
            (customerIdFilter && String(note.customer_id || '') === String(customerIdFilter)) ||
            (customerNameFilter && (
                (note.customer || '').trim().toLowerCase() === customerNameFilter ||
                (note.customer_name || '').trim().toLowerCase() === customerNameFilter
            ));
        const noteSo = String(note.sales_order || note.sales_order_id || '');
        const matchesSalesOrder = (!salesOrderIdFilter && !salesOrderPkFilter) ||
            (salesOrderIdFilter && noteSo === String(salesOrderIdFilter)) ||
            (salesOrderPkFilter && noteSo === String(salesOrderPkFilter));
        const noteCf = note.custom_fields || {};
        const noteSiCandidates = [note.sales_invoice, note.sales_invoice_id, noteCf.sales_invoice_id, noteCf.sales_invoice_pk, noteCf.sales_invoice_series].filter(Boolean).map(String);
        const matchesSalesInvoice = (!salesInvoiceIdFilter && !salesInvoicePkFilter) ||
            (salesInvoiceIdFilter && noteSiCandidates.includes(String(salesInvoiceIdFilter))) ||
            (salesInvoicePkFilter && noteSiCandidates.includes(String(salesInvoicePkFilter)));
        const noteReturnCandidates = [note.return_against, noteCf.return_against, noteCf.return_against_series].filter(Boolean).map(String);
        const matchesReturnAgainst = (!returnAgainstFilter && !returnAgainstSeriesFilter) ||
            (returnAgainstFilter && noteReturnCandidates.includes(String(returnAgainstFilter))) ||
            (returnAgainstSeriesFilter && noteReturnCandidates.includes(String(returnAgainstSeriesFilter)));
        return matchesSearch && matchesStatus && matchesCustomer && matchesSalesOrder && matchesSalesInvoice && matchesReturnAgainst;
    });

    const sortedNotes = [...filteredNotes].sort((a, b) => {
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

    const totalPages = Math.ceil(sortedNotes.length / itemsPerPage);
    const paginatedNotes = sortedNotes.slice(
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
            case 'Completed':
            case 'Ordered': return 'status-completed';
            case 'Draft': return 'status-draft';
            case 'Cancelled': return 'status-cancelled';
            case 'Return': return 'status-return';
            default: return 'status-draft';
        }
    };

    const kanbanColumns = {
        'Draft': filteredNotes.filter(n => n.status === 'Draft'),
        'Submitted': filteredNotes.filter(n => n.status === 'Submitted'),
        'Completed': filteredNotes.filter(n => n.status === 'Completed' || n.status === 'Ordered'),
        'Cancelled': filteredNotes.filter(n => n.status === 'Cancelled'),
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
                            <h1 className="page-title">{pluralize(getDoctypeAlias('Delivery Note'))}</h1>
                            <span className="page-subtitle">Manage, dispatch and track customer delivery notes</span>
                        </div>

                        <div className="action-group">
                            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                            </select>

                            <button className="icon-btn" onClick={fetchNotes} title="Refresh">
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
                                        <div className="more-dropdown-menu">
                                            <button
                                                type="button"
                                                className="more-menu-item"
                                                onClick={() => {
                                                    setIsMoreMenuOpen(false);
                                                    setShowCustomizeModal(true);
                                                }}
                                            >
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                                    <circle cx="12" cy="12" r="3"></circle>
                                                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                                                </svg>
                                                <span>Customize Form</span>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                {selectedNotes.length > 0 && viewMode === 'table' && (
                                    <PermissionGuard doctype="Delivery Note" action="delete">
                                        <button
                                            className="btn-primary-pill"
                                            style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }}
                                            onClick={handleDeleteSelected}
                                            disabled={deleteLoading}
                                        >
                                            Delete ({selectedNotes.length})
                                        </button>
                                    </PermissionGuard>
                                )}
                                <PermissionGuard doctype="Delivery Note" action="create">
                                    <button
                                        className="primary-btn-3d"
                                        onClick={() => {
                                            sessionStorage.removeItem('dnCreateFormData');
                                            sessionStorage.removeItem('dnCreateItemsData');
                                            sessionStorage.removeItem('dnCreateSalesTaxesData');
                                            navigate('/delivery-notes/new');
                                        }}
                                    >
                                        <div className="button-outer">
                                            <div className="button-inner">
                                                <span><PlusIcon /> Add {getDoctypeAlias('Delivery Note')}</span>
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
                                    placeholder={`Search ${getDoctypeAlias('Delivery Note').toLowerCase()}s...`}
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
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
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
                                                        checked={paginatedNotes.length > 0 && selectedNotes.length === paginatedNotes.length}
                                                    />
                                                </th>
                                                <th onClick={() => handleSort('customer')}>Customer / Party</th>
                                                <th onClick={() => handleSort('status')}>Status</th>
                                                <th className="col-qtn-date" onClick={() => handleSort('date')}>Date</th>
                                                <th style={{ textAlign: 'right' }} onClick={() => handleSort('grandTotal')}>Grand Total</th>
                                                <th onClick={() => handleSort('series')}>ID</th>
                                                <th style={{ width: 44, textAlign: 'center' }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                                        Loading delivery notes...
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#ef4444' }}>
                                                        {error}
                                                    </td>
                                                </tr>
                                            ) : paginatedNotes.length === 0 ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                                        No delivery notes found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedNotes.map((note) => (
                                                    <tr
                                                        key={note._uid}
                                                        className={selectedNotes.includes(note._uid) ? 'selected-row' : ''}
                                                        onClick={() => handleNoteClick(note)}
                                                    >
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                className="row-checkbox"
                                                                checked={selectedNotes.includes(note._uid)}
                                                                onChange={(e) => handleSelectNote(note._uid, e)}
                                                            />
                                                        </td>
                                                        <td>
                                                            <div className="qtn-name-cell">
                                                                <div className="qtn-avatar">{note.initials}</div>
                                                                <div className="qtn-info-text">
                                                                    <span className="qtn-customer" title={note.customer}>
                                                                        {note.customer}
                                                                    </span>
                                                                    <div className="qtn-sub">
                                                                        <span>{note.company}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className={`status-badge ${getStatusClass(note.status)}`}>
                                                                {note.status}
                                                            </span>
                                                        </td>
                                                        <td className="col-qtn-date" style={{ color: '#94a3b8' }}>
                                                            {note.date}
                                                        </td>
                                                        <td className="crm-currency-cell" style={{ fontWeight: 700, color: 'inherit', textAlign: 'right' }}>
                                                            {note.grandTotal}
                                                        </td>
                                                        <td>
                                                            <span className="series-badge">{note.series}</span>
                                                            {(note._type === 'sales_return' || note.is_return) && (
                                                                <span style={{ marginLeft: "8px", fontSize: "10px", background: "rgba(245, 158, 11, 0.15)", color: "#fbbf24", padding: "2px 6px", borderRadius: "10px", fontWeight: "700" }}>
                                                                    Sales Return
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                                                            <PermissionGuard doctype="Delivery Note" action="delete">
                                                                <button
                                                                    type="button"
                                                                    className="trash-btn"
                                                                    onClick={(e) => deleteNote(e, note)}
                                                                    title="Delete Document"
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
                                {paginatedNotes.length === 0 ? (
                                    <div className="empty-state-container" style={{ gridColumn: '1 / -1', padding: '60px 20px', textAlign: 'center' }}>
                                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ marginBottom: '14px', display: 'inline-block', opacity: 0.5, color: 'inherit' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
                                        <h4 className="empty-state-title" style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>No delivery notes found</h4>
                                        <p className="empty-state-subtitle" style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Try adjusting your filters or search criteria.</p>
                                    </div>
                                ) : (
                                    paginatedNotes.map((note) => (
                                        <div key={note._uid} className="quotation-card" onClick={() => handleNoteClick(note)}>
                                            <div className="qtn-card-header">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                                                    <div className="qtn-avatar" style={{ flexShrink: 0 }}>{note.initials}</div>
                                                    <div className="qtn-card-title" style={{ minWidth: 0, flex: 1 }}>
                                                        <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{note.customer}</h3>
                                                        <p style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{note.series} · {note.company}</p>
                                                    </div>
                                                </div>
                                                <div className="qtn-card-amount" style={{ flexShrink: 0, marginLeft: '8px' }}>{note.grandTotal}</div>
                                            </div>
                                            <div className="qtn-card-details">
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Status</div>
                                                    <div className="qtn-detail-value">
                                                        <span className={`status-badge ${getStatusClass(note.status)}`}>{note.status}</span>
                                                    </div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Date</div>
                                                    <div className="qtn-detail-value">{note.date}</div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Company</div>
                                                    <div className="qtn-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{note.company}</div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Type</div>
                                                    <div className="qtn-detail-value" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {note._type === 'sales_return' || note.is_return ? 'Sales Return' : 'Delivery Note'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="qtn-card-footer">
                                                <span className="series-badge">{note.series}</span>
                                                <PermissionGuard doctype="Delivery Note" action="delete">
                                                    <button
                                                        type="button"
                                                        className="trash-btn"
                                                        onClick={(e) => deleteNote(e, note)}
                                                        title="Delete Document"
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
                            {Object.entries(kanbanColumns).map(([status, statusNotes]) => (
                                <div key={status} className="kanban-column">
                                    <div className="column-header">
                                        <span>{status}</span>
                                        <span className="column-count">{statusNotes.length}</span>
                                    </div>
                                    <div className="column-cards">
                                        {statusNotes.length === 0 ? (
                                            <div style={{ textAlign: 'center', padding: '24px 12px', color: '#64748b', fontSize: '12px' }}>
                                                No records
                                            </div>
                                        ) : (
                                            statusNotes.map(note => (
                                                <div key={note._uid} className="kanban-card" onClick={() => handleNoteClick(note)}>
                                                    <div className="kanban-card-title">{note.customer}</div>
                                                    <div className="kanban-card-company">{note.company}</div>
                                                    <div className="kanban-card-value">{note.grandTotal}</div>
                                                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <span>{note.date}</span>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <span className="series-badge">{note.series}</span>
                                                        </div>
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
                doctype="DeliveryNote"
                defaultSections={DELIVERY_NOTE_DEFAULT_SECTIONS}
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

export default ListDeliveryNote;
