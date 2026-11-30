import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import IndustryModal from "./IndustryModal";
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
    background-image: linear-gradient(
      -135deg,
      #3b82f6 0%,
      #2563eb 50%,
      #1d4ed8 100%
    );
    box-shadow:
      inset var(--inset) var(--inset) calc(var(--inset) * 2) 0 rgba(255, 255, 255, 0.35),
      inset calc(var(--inset) * -1) calc(var(--inset) * -1) calc(var(--inset) * 2) 0 rgba(0, 0, 0, 0.75);
    transition:
      transform 300ms ease,
      background-image 300ms ease;
    will-change: transform, background-image;
  }

  .primary-btn-3d:hover .button-inner {
    transform: translateY(-0.04em);
    background-image: linear-gradient(
      -135deg,
      #60a5fa 0%,
      #3b82f6 50%,
      #2563eb 100%
    );
  }

  .primary-btn-3d:active .button-inner {
    transform: translateY(0.04em);
    background-image: linear-gradient(
      -135deg,
      #2563eb 0%,
      #1d4ed8 50%,
      #1e40af 100%
    );
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 2;
    display: inline-flex !important;
    align-items: center !important;
    gap: 6px !important;
    color: #ffffff !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
    letter-spacing: 0.02em !important;
    white-space: nowrap !important;
  }

  .primary-btn-3d .button-inner span svg {
    width: 13px !important;
    height: 13px !important;
    stroke: currentColor !important;
    stroke-width: 2.5 !important;
  }

  /* Filter Bar */
  .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 6px 10px;
    gap: 10px;
    min-height: 44px;
    box-sizing: border-box;
  }

  .filter-group-left, .filter-group-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-input-container {
    position: relative;
    display: flex;
    align-items: center;
  }

  .filter-input {
    height: 32px;
    background: #0b0e17;
    border: 1px solid #1e2638;
    border-radius: 8px;
    padding: 0 12px;
    font-size: 12px;
    color: #f8fafc;
    outline: none;
    transition: all 0.2s;
  }
  .filter-input:focus { border-color: #2563eb; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2); }
  .filter-input.search-field { width: 220px; }

  .clear-filters-btn {
    height: 32px;
    padding: 0 10px;
    background: transparent;
    border: 1px dashed #ef4444;
    color: #f87171;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    margin-left: 6px;
    display: inline-flex;
    align-items: center;
  }
  .clear-filters-btn:hover { background: rgba(239, 68, 68, 0.1); }

  .status-select, .sort-select {
    height: 32px;
    background: #0b0e17;
    border: 1px solid #1e2638;
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 500;
    color: #f8fafc;
    outline: none;
    cursor: pointer;
    transition: all 0.2s;
  }

  .status-select { min-width: 130px; }
  .status-select option, .sort-select option { background: #131827; color: #ffffff; }
  .sort-select { min-width: 170px; font-weight: 600; }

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
    scrollbar-color: rgba(59, 130, 246, 0.55) transparent !important;
  }

  .table-scroll-container::-webkit-scrollbar {
    width: 4px !important;
    height: 4px !important;
  }

  .table-scroll-container::-webkit-scrollbar-track {
    background: transparent !important;
  }

  .table-scroll-container::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border-radius: 999px !important;
    box-shadow: 0 0 4px rgba(59, 130, 246, 0.35) !important;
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
    background: rgba(37, 99, 235, 0.08) !important;
    border-left: 3px solid #2563eb;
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
    border-color: #2563eb;
    background-color: #151b2b;
  }

  .row-checkbox:checked {
    background-color: #2563eb;
    border-color: #2563eb;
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
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
  }

  /* Industry Avatar & Name Cell */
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
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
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

  .gender-card {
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

  .gender-card:hover {
    transform: translateY(-2px);
    border-color: #2563eb;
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
  .kanban-view {
    display: flex;
    gap: 16px;
    flex: 1;
    overflow-x: auto;
    padding-bottom: 8px;
  }

  .kanban-column {
    flex: 1;
    min-width: 280px;
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .column-header {
    padding: 12px 16px;
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 700;
    font-size: 12px;
    color: #f8fafc;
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
    background: #0b0e17;
    border: 1px solid #1e2638;
    border-radius: 8px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .kanban-card:hover { border-color: #2563eb; background: #151b2b; }

  .kanban-card-title {
    font-size: 13px;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 6px;
  }

  /* Light Theme Overrides */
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
    border-color: #2563eb !important;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15) !important;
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
    border-color: #2563eb;
  }

  html[data-theme="light"] .row-checkbox:checked,
  [data-theme="light"] .row-checkbox:checked {
    background-color: #2563eb;
    border-color: #2563eb;
  }

  html[data-theme="light"] .data-table tbody tr.selected-row,
  [data-theme="light"] .data-table tbody tr.selected-row {
    background: #eff6ff !important;
    border-left: 3px solid #2563eb !important;
  }

  html[data-theme="light"] .gender-card,
  [data-theme="light"] .gender-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }

  html[data-theme="light"] .gender-card:hover,
  [data-theme="light"] .gender-card:hover {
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
    border-color: #2563eb !important;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06) !important;
  }

  html[data-theme="light"] .kanban-card-title,
  [data-theme="light"] .kanban-card-title {
    color: #0f172a !important;
  }

  html[data-theme="light"] .pagination,
  [data-theme="light"] .pagination {
    background: #f8fafc !important;
    border-color: #e2e8f0 !important;
  }

  html[data-theme="light"] .page-btn,
  [data-theme="light"] .page-btn {
    background: #ffffff !important;
    border-color: #cbd5e1 !important;
    color: #475569 !important;
  }

  html[data-theme="light"] .page-btn:hover,
  [data-theme="light"] .page-btn:hover {
    background: #f1f5f9 !important;
    color: #0f172a !important;
  }

  html[data-theme="light"] .page-btn.active,
  [data-theme="light"] .page-btn.active {
    background: #2563eb !important;
    color: #ffffff !important;
    border-color: #2563eb !important;
  }
`;

export default function IndustryList() {
    const navigate = useNavigate();
    const [industries, setIndustries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortField, setSortField] = useState("name");
    const [sortDirection, setSortDirection] = useState("asc");
    const [viewMode, setViewMode] = useState("table");
    const [selectedIndustries, setSelectedIndustries] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

    const [canCreate, setCanCreate] = useState(true);
    const [canDelete, setCanDelete] = useState(true);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    const tableScrollContainerRef = useRef(null);
    const theadRef = useRef(null);

    const fetchIndustries = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/industries`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setIndustries(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Failed to fetch industries:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchIndustries();
    }, [fetchIndustries]);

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

                const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (res.ok) {
                    const data = await res.json();
                    const perm = data.permissions?.find((p) => p.doctype === "Industry");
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

    const handleDeleteIndustry = async (id, e) => {
        if (e) e.stopPropagation();
        if (!canDelete) {
            alert("You do not have permission to delete industries.");
            return;
        }
        if (!window.confirm("Are you sure you want to delete this industry?")) return;

        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/industries/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                setIndustries((prev) => prev.filter((item) => item.id !== id));
                setSelectedIndustries((prev) => prev.filter((i) => i !== id));
            } else {
                alert("Failed to delete industry.");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting industry.");
        }
    };

    const handleBulkDelete = async () => {
        if (!canDelete) {
            alert("You do not have permission to delete industries.");
            return;
        }
        if (!selectedIndustries.length) return;
        if (
            !window.confirm(
                `Are you sure you want to delete ${selectedIndustries.length} selected industry record(s)?`
            )
        )
            return;

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token");
            for (const id of selectedIndustries) {
                await fetch(`${API_BASE_URL}/industries/${id}`, {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                });
            }
            setIndustries((prev) =>
                prev.filter((item) => !selectedIndustries.includes(item.id))
            );
            setSelectedIndustries([]);
        } catch (err) {
            console.error(err);
            alert("Error during bulk delete.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setCurrentPage(1);
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortField(field);
            setSortDirection("asc");
        }
    };

    const filteredIndustries = industries.filter((item) => {
        const name = item.industry_name || item.name || "";
        const matchesSearch =
            searchTerm === "" ||
            name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            String(item.id)?.toLowerCase().includes(searchTerm.toLowerCase());

        const isIndActive = item.is_active !== false && !item.disabled;
        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && isIndActive) ||
            (statusFilter === "inactive" && !isIndActive);

        return matchesSearch && matchesStatus;
    });

    const sortedIndustries = [...filteredIndustries].sort((a, b) => {
        const nameA = a.industry_name || a.name || "";
        const nameB = b.industry_name || b.name || "";

        if (sortField === "id") {
            const numA = Number(a.id) || 0;
            const numB = Number(b.id) || 0;
            return sortDirection === "asc" ? numA - numB : numB - numA;
        }

        if (sortField === "name") {
            return sortDirection === "asc"
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        }

        if (sortField === "status") {
            const aActive = a.is_active !== false && !a.disabled;
            const bActive = b.is_active !== false && !b.disabled;
            const aVal = aActive ? "Active" : "Inactive";
            const bVal = bActive ? "Active" : "Inactive";
            return sortDirection === "asc"
                ? aVal.localeCompare(bVal)
                : bVal.localeCompare(aVal);
        }

        if (sortField === "created_at") {
            const dateA = new Date(a.created_at || 0).getTime();
            const dateB = new Date(b.created_at || 0).getTime();
            return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
        }

        return 0;
    });

    const totalPages = Math.max(
        1,
        Math.ceil(sortedIndustries.length / itemsPerPage)
    );
    const paginatedIndustries = sortedIndustries.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIndustries(paginatedIndustries.map((ind) => ind.id));
        } else {
            setSelectedIndustries([]);
        }
    };

    const handleSelectIndustry = (id, e) => {
        e.stopPropagation();
        setSelectedIndustries((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return "Standard";
        try {
            return new Date(dateString).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            });
        } catch {
            return "Standard";
        }
    };

    const getInitials = (name) => {
        if (!name) return "IN";
        const clean = name.replace(/[^a-zA-Z]/g, " ").trim().split(/\s+/);
        if (clean.length >= 2) {
            return (clean[0][0] + clean[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const kanbanColumns = {
        Active: filteredIndustries.filter(
            (item) => item.is_active !== false && !item.disabled
        ),
        Inactive: filteredIndustries.filter(
            (item) => item.is_active === false || item.disabled
        ),
    };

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
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <h1 className="page-title">
                                    {pluralize(getDoctypeAlias("Industry"))}
                                </h1>
                            </div>
                            <span className="page-subtitle">
                                Manage industry sectors and vertical classifications
                            </span>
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
                            </select>

                            <button
                                className="icon-btn"
                                onClick={fetchIndustries}
                                title="Refresh"
                            >
                                <RefreshIcon />
                            </button>

                            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                {selectedIndustries.length > 0 &&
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
                                            Delete ({selectedIndustries.length})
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
                                                    <PlusIcon /> Add {getDoctypeAlias("Industry")}
                                                </span>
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
                                    placeholder={`Search ${getDoctypeAlias("Industry").toLowerCase()}s...`}
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                                {(searchTerm || statusFilter !== "all") && (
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

                        <div className="filter-group-right">
                            <select
                                className="sort-select"
                                value={sortField}
                                onChange={(e) => {
                                    setSortField(e.target.value);
                                    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
                                }}
                            >
                                <option value="name">Industry Classification</option>
                                <option value="id">ID</option>
                                <option value="status">Status</option>
                                <option value="created_at">Registration Date</option>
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
                                                            paginatedIndustries.length > 0 &&
                                                            selectedIndustries.length ===
                                                            paginatedIndustries.length
                                                        }
                                                    />
                                                </th>
                                                <th
                                                    onClick={() => handleSort("id")}
                                                    style={{ width: 110 }}
                                                >
                                                    ID
                                                </th>
                                                <th onClick={() => handleSort("name")}>
                                                    Industry Classification
                                                </th>
                                                <th
                                                    onClick={() => handleSort("status")}
                                                    style={{ width: 140 }}
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    onClick={() => handleSort("created_at")}
                                                    style={{ width: 180 }}
                                                >
                                                    Registration Date
                                                </th>
                                                <th style={{ width: 90, textAlign: "center" }}>
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedIndustries.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        style={{
                                                            textAlign: "center",
                                                            padding: "40px",
                                                            color: "#64748b",
                                                        }}
                                                    >
                                                        {loading
                                                            ? "Loading industries..."
                                                            : "No industries found."}
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedIndustries.map((item) => {
                                                    const isSelected = selectedIndustries.includes(item.id);
                                                    const isActive =
                                                        item.is_active !== false && !item.disabled;
                                                    const name =
                                                        item.industry_name || item.name || "Unnamed Sector";
                                                    return (
                                                        <tr
                                                            key={item.id}
                                                            className={isSelected ? "selected-row" : ""}
                                                            onClick={() => navigate(`/industries/${item.id}`)}
                                                        >
                                                            <td onClick={(e) => e.stopPropagation()}>
                                                                <input
                                                                    type="checkbox"
                                                                    className="row-checkbox"
                                                                    checked={isSelected}
                                                                    onChange={(e) =>
                                                                        handleSelectIndustry(item.id, e)
                                                                    }
                                                                />
                                                            </td>
                                                            <td>
                                                                <span className="series-badge">#{item.id}</span>
                                                            </td>
                                                            <td>
                                                                <div className="sal-name-cell">
                                                                    <div className="sal-avatar">
                                                                        {getInitials(name)}
                                                                    </div>
                                                                    <div className="sal-info-text">
                                                                        <span className="sal-name" title={name}>
                                                                            {name}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span
                                                                    className={`status-badge ${isActive ? "status-active" : "status-inactive"
                                                                        }`}
                                                                >
                                                                    {isActive ? "ACTIVE" : "INACTIVE"}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span
                                                                    style={{
                                                                        color: "#94a3b8",
                                                                        fontSize: "12px",
                                                                    }}
                                                                >
                                                                    {formatDate(item.created_at)}
                                                                </span>
                                                            </td>
                                                            <td
                                                                style={{ textAlign: "center" }}
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                <div
                                                                    style={{
                                                                        display: "flex",
                                                                        alignItems: "center",
                                                                        justifyContent: "center",
                                                                        gap: "4px",
                                                                    }}
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        className="edit-btn"
                                                                        onClick={() =>
                                                                            navigate(`/industries/${item.id}`)
                                                                        }
                                                                        title="View Classification"
                                                                    >
                                                                        <EditIcon />
                                                                    </button>
                                                                    {permissionsLoaded && canDelete && (
                                                                        <button
                                                                            type="button"
                                                                            className="trash-btn"
                                                                            onClick={(e) =>
                                                                                handleDeleteIndustry(item.id, e)
                                                                            }
                                                                            title="Delete Classification"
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

                                {/* Pagination */}
                                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                    <button
                                        type="button"
                                        className="page-btn"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    >
                                        &lt;
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                                        (pageNum) => (
                                            <button
                                                key={pageNum}
                                                type="button"
                                                className={`page-btn ${currentPage === pageNum ? "active" : ""
                                                    }`}
                                                onClick={() => setCurrentPage(pageNum)}
                                            >
                                                {pageNum}
                                            </button>
                                        )
                                    )}
                                    <button
                                        type="button"
                                        className="page-btn"
                                        disabled={currentPage === totalPages}
                                        onClick={() =>
                                            setCurrentPage((p) => Math.min(totalPages, p + 1))
                                        }
                                    >
                                        &gt;
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Cards View */}
                    {viewMode === "card" && (
                        <div className="card-grid">
                            {sortedIndustries.map((item) => {
                                const isActive = item.is_active !== false && !item.disabled;
                                const name =
                                    item.industry_name || item.name || "Unnamed Sector";
                                return (
                                    <div
                                        key={item.id}
                                        className="gender-card"
                                        onClick={() => navigate(`/industries/${item.id}`)}
                                    >
                                        <div className="sal-card-header">
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px",
                                                }}
                                            >
                                                <div className="sal-avatar">{getInitials(name)}</div>
                                                <div className="sal-card-title">
                                                    <h3>{name}</h3>
                                                    <p>#{item.id}</p>
                                                </div>
                                            </div>
                                            <span
                                                className={`status-badge ${isActive ? "status-active" : "status-inactive"
                                                    }`}
                                            >
                                                {isActive ? "ACTIVE" : "INACTIVE"}
                                            </span>
                                        </div>

                                        <div className="sal-card-details">
                                            <div className="sal-detail-item">
                                                <span className="sal-detail-label">
                                                    Registration Date
                                                </span>
                                                <span className="sal-detail-value">
                                                    {formatDate(item.created_at)}
                                                </span>
                                            </div>
                                            <div className="sal-detail-item">
                                                <span className="sal-detail-label">Status</span>
                                                <span className="sal-detail-value">
                                                    {isActive ? "Active" : "Inactive"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="sal-card-footer">
                                            <span style={{ fontSize: "11px", color: "#64748b" }}>
                                                Click to view details
                                            </span>
                                            <div
                                                style={{ display: "flex", gap: "6px" }}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <button
                                                    type="button"
                                                    className="edit-btn"
                                                    onClick={() => navigate(`/industries/${item.id}`)}
                                                    title="View"
                                                >
                                                    <EditIcon />
                                                </button>
                                                {permissionsLoaded && canDelete && (
                                                    <button
                                                        type="button"
                                                        className="trash-btn"
                                                        onClick={(e) => handleDeleteIndustry(item.id, e)}
                                                        title="Delete"
                                                    >
                                                        <TrashIcon />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Kanban View */}
                    {viewMode === "kanban" && (
                        <div className="kanban-view">
                            {Object.entries(kanbanColumns).map(([status, items]) => (
                                <div key={status} className="kanban-column">
                                    <div className="column-header">
                                        <span>{status.toUpperCase()}</span>
                                        <span
                                            style={{
                                                background: "rgba(255,255,255,0.06)",
                                                padding: "2px 8px",
                                                borderRadius: "10px",
                                                fontSize: "11px",
                                            }}
                                        >
                                            {items.length}
                                        </span>
                                    </div>
                                    <div className="column-cards">
                                        {items.map((item) => {
                                            const name =
                                                item.industry_name || item.name || "Unnamed Sector";
                                            return (
                                                <div
                                                    key={item.id}
                                                    className="kanban-card"
                                                    onClick={() => navigate(`/industries/${item.id}`)}
                                                >
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            justifyContent: "space-between",
                                                            marginBottom: "6px",
                                                        }}
                                                    >
                                                        <span className="series-badge">#{item.id}</span>
                                                        <span
                                                            className={`status-badge ${status === "Active"
                                                                    ? "status-active"
                                                                    : "status-inactive"
                                                                }`}
                                                            style={{ height: "20px", fontSize: "9px" }}
                                                        >
                                                            {status.toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="kanban-card-title">{name}</div>
                                                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                                                        {formatDate(item.created_at)}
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

                {/* Modal Integration */}
                {showCreateModal && (
                    <IndustryModal
                        isOpen={showCreateModal}
                        onClose={() => setShowCreateModal(false)}
                        onSuccess={() => {
                            fetchIndustries();
                            setShowCreateModal(false);
                        }}
                    />
                )}
            </div>
        </>
    );
}
