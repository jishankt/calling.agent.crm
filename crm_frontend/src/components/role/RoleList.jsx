import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  Search,
  Plus,
  Trash2,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  Clock,
  X,
  Edit2
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

const css = `
  /* --- KyleCRM Dark Theme (Linear / Shopify Admin Inspired Density) --- */
  .app-container {
    display: flex;
    height: 100%;
    min-height: calc(100vh - 64px);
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
    display: flex;
    align-items: center;
    gap: 10px;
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
  .sort-select:focus { 
    border-color: #d946ef; 
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2); 
  }

  .filter-input.search-field { width: 280px; flex-shrink: 1; min-width: 160px; }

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

  .sort-select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 14px;
    appearance: none;
    padding-right: 28px;
    min-width: 160px;
    font-weight: 600;
  }
  .sort-select option { background: #131827; color: #ffffff; }

  /* Conflict Banner */
  .conflict-banner {
    background: rgba(239, 68, 68, 0.12);
    border: 1px solid rgba(239, 68, 68, 0.35);
    color: #fca5a5;
    padding: 10px 14px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 13px;
  }

  .conflict-banner-close {
    background: transparent;
    border: none;
    color: inherit;
    cursor: pointer;
    padding: 2px;
    display: flex;
  }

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
  .data-table th:nth-child(2) { width: 48%; min-width: 240px; }
  .data-table th:nth-child(3) { width: 42%; min-width: 180px; }
  .data-table th:last-child { width: 100px; text-align: center; }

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

  /* Role Avatar & Cell */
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
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
    align-items: start;
    align-content: start;
    overflow-y: auto;
    flex: 1;
    padding-bottom: 16px;
  }

  .salutation-card {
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

  .salutation-card:hover {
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

  /* ─────────────────────────────────────────────────────────────
     KYLECRM LIGHT THEME OVERRIDES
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
  html[data-theme="light"] .sort-select:focus,
  [data-theme="light"] .sort-select:focus {
    background-color: #ffffff !important;
    border-color: #d946ef !important;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15) !important;
  }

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

  html[data-theme="light"] .salutation-card,
  [data-theme="light"] .salutation-card,
  html:not([data-theme="dark"]) .salutation-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04) !important;
  }

  html[data-theme="light"] .salutation-card:hover,
  [data-theme="light"] .salutation-card:hover,
  html:not([data-theme="dark"]) .salutation-card:hover {
    background: #ffffff !important;
    border-color: #d946ef !important;
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08) !important;
  }

  html[data-theme="light"] .sal-card-title h3,
  [data-theme="light"] .sal-card-title h3,
  html:not([data-theme="dark"]) .sal-card-title h3 {
    color: #0f172a !important;
  }

  html[data-theme="light"] .sal-card-title p,
  [data-theme="light"] .sal-card-title p,
  html:not([data-theme="dark"]) .sal-card-title p {
    color: #64748b !important;
  }

  html[data-theme="light"] .sal-card-details,
  [data-theme="light"] .sal-card-details,
  html:not([data-theme="dark"]) .sal-card-details {
    background: #f8fafc !important;
    border: 1px solid #e2e8f0 !important;
  }

  html[data-theme="light"] .sal-detail-label,
  [data-theme="light"] .sal-detail-label,
  html:not([data-theme="dark"]) .sal-detail-label {
    color: #64748b !important;
  }

  html[data-theme="light"] .sal-detail-value,
  [data-theme="light"] .sal-detail-value,
  html:not([data-theme="dark"]) .sal-detail-value {
    color: #0f172a !important;
  }

  html[data-theme="light"] .sal-card-footer,
  [data-theme="light"] .sal-card-footer,
  html:not([data-theme="dark"]) .sal-card-footer {
    border-top: 1px solid #f1f5f9 !important;
  }
`;

export default function RoleList() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [conflictError, setConflictError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [viewMode, setViewMode] = useState("table");
  const [sortField, setSortField] = useState("role_name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
  const tableScrollContainerRef = useRef(null);

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  // Determine if user has admin privileges from token
  const isAdmin = useMemo(() => {
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const role = payload?.role;
      const ADMIN_ROLES = ["admin", "super_admin", "superadmin", "System Admin", "Administrator"];
      return Boolean(role && ADMIN_ROLES.includes(role));
    } catch {
      return false;
    }
  }, [token]);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    setError(null);
    setConflictError(null);
    try {
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/role-master/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to load roles from the server.");
      }

      const data = await response.json();
      setRoles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching roles:", err);
      setError(err.message || "An error occurred while loading roles.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, role) => {
    if (e) e.stopPropagation();
    setConflictError(null);

    const confirmed = window.confirm(
      `Are you sure you want to delete the role "${role.role_name}"?\n\nThis will only succeed if the role is not referenced by any users, permissions, or reports.`
    );
    if (!confirmed) return;

    setDeletingId(role.id);
    try {
      const response = await fetch(`${API_BASE_URL}/role-master/${role.id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 409) {
        const data = await response.json();
        setConflictError(data.detail || `Cannot delete "${role.role_name}": active references exist.`);
        return;
      }

      if (response.status === 403) {
        setConflictError("Permission denied: only administrators can delete roles.");
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setConflictError(data.detail || "Failed to delete role.");
        return;
      }

      // Success: Remove locally
      setSelectedRoles(prev => prev.filter(id => id !== role.id));
      setRoles(prev => prev.filter(r => r.id !== role.id));
    } catch (err) {
      console.error("Delete role error:", err);
      setConflictError("A network error occurred while attempting deletion.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedRoles.length) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedRoles.length} selected role(s)?`)) return;

    setLoading(true);
    let conflictOccurred = null;

    try {
      for (const roleId of selectedRoles) {
        const res = await fetch(`${API_BASE_URL}/role-master/${roleId}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        });
        if (res.status === 409) {
          const data = await res.json();
          conflictOccurred = data.detail || "One or more roles could not be deleted because active references exist.";
        }
      }
      setSelectedRoles([]);
      await fetchRoles();
      if (conflictOccurred) {
        setConflictError(conflictOccurred);
      }
    } catch (err) {
      console.error("Bulk delete error:", err);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(d => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredRoles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      r =>
        r.role_name.toLowerCase().includes(q) ||
        String(r.id).toLowerCase().includes(q)
    );
  }, [roles, searchTerm]);

  const sortedRoles = useMemo(() => {
    return [...filteredRoles].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === "id" || sortField === "role_name") {
        aVal = (a.role_name || "").toLowerCase();
        bVal = (b.role_name || "").toLowerCase();
        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      }

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = (bVal || "").toLowerCase();
      }

      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredRoles, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedRoles.length / itemsPerPage));
  const paginatedRoles = useMemo(() => {
    return sortedRoles.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [sortedRoles, currentPage, itemsPerPage]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRoles(paginatedRoles.map(r => r.id));
    } else {
      setSelectedRoles([]);
    }
  };

  const handleSelectRole = (roleId, e) => {
    e.stopPropagation();
    setSelectedRoles(prev =>
      prev.includes(roleId) ? prev.filter(id => id !== roleId) : [...prev, roleId]
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Standard";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch {
      return "Standard";
    }
  };

  const getInitials = (name) => {
    if (!name) return "RO";
    const clean = name.replace(/[^a-zA-Z]/g, " ").trim().split(/\s+/);
    if (clean.length >= 2) {
      return (clean[0][0] + clean[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <div className="main-content">
          {/* Page Action Bar */}
          <div className="page-action-bar">
            <div className="header-titles">
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <h1 className="page-title">Roles</h1>
              </div>
              <span className="page-subtitle">
                Define and maintain organization-wide role definitions (Role DocType)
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
              </select>

              <button
                className="icon-btn"
                onClick={fetchRoles}
                title="Refresh Roles"
                disabled={loading}
              >
                <RefreshCw className={loading ? "spin" : ""} />
              </button>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {selectedRoles.length > 0 && viewMode === "table" && isAdmin && (
                  <button
                    className="btn-primary-pill"
                    style={{
                      background: "#ef4444",
                      boxShadow: "0 10px 20px -5px rgba(239, 68, 68, 0.4)"
                    }}
                    onClick={handleBulkDelete}
                    disabled={loading}
                  >
                    Delete ({selectedRoles.length})
                  </button>
                )}

                {isAdmin && (
                  <>
                    <button
                      className="primary-btn-3d"
                      style={{ filter: "hue-rotate(60deg)" }}
                      onClick={() => navigate("/settings/role-permissions")}
                      title="Open ERPNext-style Role Permission Manager"
                    >
                      <div className="button-outer">
                        <div className="button-inner">
                          <span>
                            <Shield size={13} strokeWidth={2.5} /> Manage Permissions
                          </span>
                        </div>
                      </div>
                    </button>
                    <button
                      className="primary-btn-3d"
                      onClick={() => navigate("/roles/new")}
                    >
                      <div className="button-outer">
                        <div className="button-inner">
                          <span>
                            <Plus size={13} strokeWidth={2.5} /> Add Role
                          </span>
                        </div>
                      </div>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Conflict Banner */}
          {conflictError && (
            <div className="conflict-banner">
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <AlertTriangle size={17} style={{ flexShrink: 0 }} />
                <div>
                  <strong>Action Blocked:</strong> {conflictError}
                </div>
              </div>
              <button
                onClick={() => setConflictError(null)}
                className="conflict-banner-close"
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <div className="filter-input-container">
                <input
                  type="text"
                  className="filter-input search-field"
                  placeholder="Search roles by ID..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="clear-filters-btn"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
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
                <option value="role_name">Sort by: ID</option>
                <option value="created_at">Sort by: Registration Date</option>
              </select>
            </div>
          </div>

          {/* Table View */}
          {viewMode === "table" && (
            <div className="table-wrapper">
              <div className="table-card">
                <div className="table-scroll-container" ref={tableScrollContainerRef}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={
                              paginatedRoles.length > 0 &&
                              selectedRoles.length === paginatedRoles.length
                            }
                          />
                        </th>
                        <th onClick={() => handleSort("role_name")}>
                          ID
                        </th>
                        <th onClick={() => handleSort("created_at")}>
                          Registration Date
                        </th>
                        <th style={{ textAlign: "center" }}>
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            <RefreshCw size={24} className="spin" style={{ margin: "0 auto 8px auto", display: "block" }} />
                            Loading roles...
                          </td>
                        </tr>
                      ) : error ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: "center", padding: "40px", color: "#ef4444" }}>
                            <AlertCircle size={24} style={{ margin: "0 auto 8px auto", display: "block" }} />
                            {error}
                          </td>
                        </tr>
                      ) : paginatedRoles.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            {searchTerm ? "No roles match your search." : "No roles configured."}
                          </td>
                        </tr>
                      ) : (
                        paginatedRoles.map((role) => {
                          const isSelected = selectedRoles.includes(role.id);
                          return (
                            <tr
                              key={role.id}
                              className={isSelected ? "selected-row" : ""}
                              onClick={() => navigate(`/roles/${role.id}`)}
                            >
                              <td onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) => handleSelectRole(role.id, e)}
                                />
                              </td>
                              <td>
                                <div className="sal-name-cell">
                                  <div className="sal-avatar">
                                    {getInitials(role.role_name)}
                                  </div>
                                  <div className="sal-info-text">
                                    <span className="sal-name" title={role.role_name}>
                                      {role.role_name}
                                    </span>
                                    <span className="sal-sub">
                                      Role DocType
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#94a3b8", fontSize: "12.5px" }}>
                                  <Clock size={13} style={{ color: "#64748b", flexShrink: 0 }} />
                                  <span>{formatDate(role.created_at)}</span>
                                </div>
                              </td>
                              <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                                  <button
                                    type="button"
                                    className="edit-btn"
                                    onClick={() => navigate(`/roles/${role.id}`)}
                                    title="View / Edit Role"
                                  >
                                    <ExternalLink size={15} />
                                  </button>
                                  {isAdmin && (
                                    <button
                                      type="button"
                                      className="trash-btn"
                                      onClick={(e) => handleDelete(e, role)}
                                      title="Delete Role"
                                      disabled={deletingId === role.id}
                                    >
                                      <Trash2 size={15} />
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
                    {totalPages > 1 && (<>
                    <button
                      className="page-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        className={`page-btn ${currentPage === page ? "active" : ""}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      className="page-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  
                    </>)}
                  </div>
              </div>
            </div>
          )}

          {/* Card View */}
          {viewMode === "card" && (
            <div className="card-grid">
              {paginatedRoles.map((role) => (
                <div
                  key={role.id}
                  className="salutation-card"
                  onClick={() => navigate(`/roles/${role.id}`)}
                >
                  <div className="sal-card-header">
                    <div className="sal-name-cell">
                      <div className="sal-avatar">
                        {getInitials(role.role_name)}
                      </div>
                      <div className="sal-card-title">
                        <h3>{role.role_name}</h3>
                        <p>Role DocType</p>
                      </div>
                    </div>
                    <span className="series-badge">{role.role_name}</span>
                  </div>

                  <div className="sal-card-details">
                    <div className="sal-detail-item">
                      <span className="sal-detail-label">ID</span>
                      <span className="sal-detail-value">{role.role_name}</span>
                    </div>
                    <div className="sal-detail-item">
                      <span className="sal-detail-label">Registered</span>
                      <span className="sal-detail-value">{formatDate(role.created_at)}</span>
                    </div>
                  </div>

                  <div className="sal-card-footer" onClick={(e) => e.stopPropagation()}>
                    <span style={{ fontSize: "11px", color: "#64748b" }}>Click card to manage</span>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => navigate(`/roles/${role.id}`)}
                        title="View Role"
                      >
                        <ExternalLink size={15} />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          className="trash-btn"
                          onClick={(e) => handleDelete(e, role)}
                          title="Delete Role"
                          disabled={deletingId === role.id}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
