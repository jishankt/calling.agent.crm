import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const css = `

/* --- Extracted from StockEntryList.jsx --- */

  /* --- KyleCRM Dark Theme (Linear / Shopify Admin Inspired Density) --- */
  .app-container, .app-container input, .app-container button, .app-container select, .app-container textarea, .app-container table {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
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

  /* 3D Primary Button (Same as New Event button) */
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

  /* Lead Name & Avatar Column */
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
  }

  .lead-name { font-weight: 600; color: #ffffff; font-size: 13.5px; }
  .lead-company { font-size: 12px; color: #64748b; margin-top: 1px; }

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
  }

  .status-lead { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
  .status-open { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
  .status-replied { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-opportunity { background: rgba(217, 70, 239, 0.15); color: #f472b6; border: 1px solid rgba(217, 70, 239, 0.3); }
  .status-quotation { background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); }
  .status-lost { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }
  .status-interested { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
  .status-converted { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-do-not-contact { background: rgba(100, 116, 139, 0.2); color: #94a3b8; border: 1px solid rgba(100, 116, 139, 0.3); }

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

  .workspace-badge {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    padding: 3px 6px;
    border-radius: 6px;
    font-size: 10.5px;
    font-weight: 700;
    display: inline-block;
    border: 1px solid rgba(16, 185, 129, 0.3);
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

  /* Loaders & Toasts */
  .loading-container { display: flex; justify-content: center; align-items: center; min-height: 250px; }
  .spinner { border: 3px solid #1e2638; border-top: 3px solid #d946ef; border-radius: 50%; width: 36px; height: 36px; animation: spin 1s linear infinite; }
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  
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

  /* Responsive Media Queries */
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
    .filter-input.id {
      grid-column: 1 / -1 !important;
      width: 100% !important;
    }
    .filter-input.name,
    .filter-input.org,
    .status-select,
    .sort-select {
      width: 100% !important;
      min-width: 0 !important;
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
    .main-content { padding: 14px; gap: 12px; }
    .page-action-bar { 
      flex-direction: row !important; 
      align-items: center !important; 
      justify-content: space-between !important; 
      gap: 10px; 
    }
    .view-dropdown { 
      display: none !important; 
    }
    .action-group { 
      flex-wrap: nowrap !important; 
      width: auto !important; 
      justify-content: flex-end; 
      align-items: center; 
      gap: 6px;
    }
    .page-title { font-size: 20px; }
    .page-subtitle { font-size: 12px; }
  }

  @media (max-width: 599px) {
    .main-content {
      padding: 10px 8px;
      gap: 10px;
    }

    .page-action-bar {
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px;
      min-height: auto;
    }

    .page-title {
      font-size: 17px;
    }

    .page-subtitle {
      font-size: 11px;
    }

    .view-dropdown {
      display: none !important;
    }

    .action-group {
      gap: 5px;
      flex-wrap: nowrap !important;
      width: auto !important;
      justify-content: flex-end;
      align-items: center;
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

    /* Filter Bar Mobile: ID on 1st row (100%), other 4 fields in 2 columns (2 per row) */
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

    .filter-input.id {
      grid-column: 1 / -1 !important;
      width: 100% !important;
    }

    .filter-input.name,
    .filter-input.org,
    .status-select,
    .sort-select {
      width: 100% !important;
      min-width: 0 !important;
    }

    .filter-input, 
    .status-select, 
    .sort-select {
      height: 32px;
      font-size: 11px;
      padding: 0 8px;
      box-sizing: border-box;
    }

    .status-select,
    .sort-select {
      padding-right: 22px;
      background-size: 12px;
    }

    /* Table Mobile Compact */
    .table-card {
      border-radius: 10px;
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

    .lead-name-cell {
      gap: 6px;
    }

    .lead-avatar {
      width: 26px;
      height: 26px;
      font-size: 10px;
    }

    .lead-name {
      font-size: 11.5px;
    }

    .lead-company {
      font-size: 10px;
    }

    .status-badge {
      height: 22px;
      padding: 0 6px;
      font-size: 9px;
    }

    .lead-id-code {
      font-size: 9.5px;
      padding: 1px 5px;
    }

    .job-title-text {
      font-size: 10.5px;
    }

    /* Pagination Mobile Compact */
    .pagination {
      padding: 8px 10px;
      gap: 4px;
      justify-content: center;
    }

    .page-btn {
      padding: 4px 8px;
      font-size: 10.5px;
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
     (Applies cleanly under [data-theme="light"] without external CSS)
  ───────────────────────────────────────────────────────────── */
  html[data-theme="light"] .app-container,
  [data-theme="light"] .app-container,
  html[data-theme="light"] .main-content,
  [data-theme="light"] .main-content {
    background: #f8fafc !important;
    color: #0f172a !important;
  }

  /* Vibrant 3D Blue Theme for Add Lead button in Light Mode (matches Save Changes button in LeadScreen) */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
    font-size: 0.8em !important;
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

  /* Filter Bar in Light Mode */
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

  /* Table Card & Container in Light Mode */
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

  /* Pagination in Light Mode */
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

  /* Kanban View Styles (Light & Dark) */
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

  .kanban-card-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 4px;
  }

  html[data-theme="light"] .kanban-card-title,
  [data-theme="light"] .kanban-card-title {
    color: #0f172a !important;
  }

  .kanban-card-company {
    font-size: 12px;
    color: #94a3b8;
    margin-bottom: 6px;
  }

  html[data-theme="light"] .kanban-card-company,
  [data-theme="light"] .kanban-card-company {
    color: #64748b !important;
  }

  .kanban-card-value {
    font-size: 11px;
    color: #38bdf8;
    font-weight: 600;
  }

  html[data-theme="light"] .kanban-card-value,
  [data-theme="light"] .kanban-card-value {
    color: #0284c7 !important;
  }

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

  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .kanban-card-content {
    flex: 1;
    min-width: 0;
  }

  .empty-state-container {
    padding: 60px 20px;
    text-align: center;
    background: transparent;
  }

  .empty-state-title {
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 6px;
    color: #ffffff;
  }

  .empty-state-subtitle {
    font-size: 13px;
    color: #94a3b8;
  }

  html[data-theme="light"] .empty-state-title,
  [data-theme="light"] .empty-state-title {
    color: #1e293b;
  }

  html[data-theme="light"] .empty-state-subtitle,
  [data-theme="light"] .empty-state-subtitle {
    color: #64748b;
  }

`;

export default function StockReconciliationList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        id: "",
        difference_account: "",
        cost_center: "",
        status: "All"
    });
    const [viewMode, setViewMode] = useState('table');
    const [selectedEntries, setSelectedEntries] = useState([]);

    useEffect(() => {
        fetchEntries();
    }, []);

    const fetchEntries = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/stock-reconciliation/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setEntries(data);
            }
        } catch (error) {
            console.error("Failed to fetch stock reconciliations", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredEntries = entries.filter(entry => {
        if (filters.id && !String(entry.id).toLowerCase().includes(filters.id.toLowerCase())) return false;
        if (filters.difference_account && !String(entry.difference_account || "").toLowerCase().includes(filters.difference_account.toLowerCase())) return false;
        if (filters.cost_center && !String(entry.cost_center || "").toLowerCase().includes(filters.cost_center.toLowerCase())) return false;
        if (filters.status && filters.status !== "All" && entry.status !== filters.status) return false;
        return true;
    });

    const toggleSelection = (id) => {
        setSelectedEntries(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };
    const toggleAll = () => {
        if (selectedEntries.length === filteredEntries.length) setSelectedEntries([]);
        else setSelectedEntries(filteredEntries.map(e => e.id));
    };
    const handleDelete = async (ids) => {
        if (!window.confirm(`Are you sure you want to delete?`)) return;
        try {
            const token = localStorage.getItem('token');
            for (const id of ids) {
                await fetch(`${API_BASE_URL}/stock-reconciliation/${id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setSelectedEntries([]);
            fetchEntries();
        } catch (e) {
            console.error(e);
            alert('Error deleting');
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "Submitted": return { bg: "var(--status-submitted-bg, #d1fae5)", text: "var(--status-submitted-text, #059669)", dot: "var(--status-submitted-dot, #10b981)" };
            case "Draft": return { bg: "var(--status-draft-bg, #f1f5f9)", text: "var(--status-draft-text, #475569)", dot: "var(--status-draft-dot, #64748b)" };
            case "Cancelled": return { bg: "var(--status-cancelled-bg, #fee2e2)", text: "var(--status-cancelled-text, #dc2626)", dot: "var(--status-cancelled-dot, #ef4444)" };
            case "Completed": return { bg: "var(--status-completed-bg, #d1fae5)", text: "var(--status-completed-text, #059669)", dot: "var(--status-completed-dot, #10b981)" };
            default: return { bg: "var(--status-draft-bg, #f1f5f9)", text: "var(--status-draft-text, #475569)", dot: "var(--status-draft-dot, #64748b)" };
        }
    };

    return (
        <>
            <style>
                {css}
                {`
                /* Force Dark Theme elements to mirror Light Theme sizes */
                html[data-theme="dark"],
                [data-theme="dark"] {
                    --status-submitted-bg: rgba(16, 185, 129, 0.15);
                    --status-submitted-text: #34d399;
                    --status-submitted-dot: #10b981;
                    
                    --status-draft-bg: rgba(148, 163, 184, 0.15);
                    --status-draft-text: #cbd5e1;
                    --status-draft-dot: #94a3b8;
                    
                    --status-cancelled-bg: rgba(239, 68, 68, 0.15);
                    --status-cancelled-text: #f87171;
                    --status-cancelled-dot: #ef4444;
                    
                    --status-completed-bg: rgba(16, 185, 129, 0.15);
                    --status-completed-text: #34d399;
                    --status-completed-dot: #10b981;
                }
                html[data-theme="dark"] .primary-btn-3d .button-inner,
                [data-theme="dark"] .primary-btn-3d .button-inner {
                    height: 28px !important;
                    padding: 0 11px !important;
                    box-sizing: border-box !important;
                }
                html[data-theme="dark"] .primary-btn-3d .button-inner span,
                [data-theme="dark"] .primary-btn-3d .button-inner span {
                    font-size: 11px !important;
                    gap: 4px !important;
                }

                /* 2. 3 Filter Buttons and All Status */
                html[data-theme="dark"] .filter-input,
                [data-theme="dark"] .filter-input,
                html[data-theme="dark"] .status-select,
                [data-theme="dark"] .status-select {
                    height: 36px !important;
                    box-sizing: border-box !important;
                    padding: 0 12px !important;
                    font-size: 12px !important;
                }

                /* 3. List View Dropdown */
                html[data-theme="dark"] .view-dropdown,
                [data-theme="dark"] .view-dropdown {
                    height: 32px !important;
                    min-height: 32px !important;
                    box-sizing: border-box !important;
                    padding: 4px 28px 4px 10px !important;
                    font-size: 12px !important;
                }

                /* Removed custom option styling to allow native OS select rendering */
                `}
            </style>
            <div className="app-container">
                <div className="main-content">
                    <div className="page-action-bar">
                        <div className="header-titles">
                            <h1 className="page-title">Stock Reconciliations</h1>
                            <span className="page-subtitle">Manage and view all your Stock Reconciliations.</span>
                        </div>
                        <div className="action-group">
                            <select
                                className="view-dropdown desktop-only"
                                value={viewMode}
                                onChange={(e) => setViewMode(e.target.value)}
                                style={{ padding: '4px 28px 4px 10px', fontSize: '12px', height: '32px', minHeight: '32px', borderRadius: '6px' }}
                            >
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                                <option value="report">Report View</option>
                            </select>
                            {selectedEntries.length > 0 && (
                                <PermissionGuard doctype="Stock Reconciliation" action="delete">
                                    <button
                                        onClick={() => handleDelete(selectedEntries)}
                                        style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', height: '32px' }}
                                    >
                                        Delete
                                    </button>
                                </PermissionGuard>
                            )}
                            <PermissionGuard doctype="Stock Reconciliation" action="create">
                                <button
                                    className="primary-btn-3d"
                                    onClick={() => navigate("/stock-reconciliation/new")}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                                Add Stock Reconciliation
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="filter-bar">
                        <div className="filter-group-left">
                            <input
                                type="text"
                                className="filter-input id"
                                placeholder="ID..."
                                value={filters.id}
                                onChange={(e) => setFilters({ ...filters, id: e.target.value })}
                            />
                            <input
                                type="text"
                                className="filter-input"
                                placeholder="Difference Account..."
                                value={filters.difference_account}
                                onChange={(e) => setFilters({ ...filters, difference_account: e.target.value })}
                            />
                            <input
                                type="text"
                                className="filter-input"
                                placeholder="Cost Center..."
                                value={filters.cost_center}
                                onChange={(e) => setFilters({ ...filters, cost_center: e.target.value })}
                            />
                        </div>
                        <div className="filter-group-right">
                            <select
                                className="so-select status-select"
                                style={{ width: '130px' }}
                                value={filters.status}
                                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            >
                                <option value="All">All Statuses</option>
                                <option value="Draft">Draft</option>
                                <option value="Submitted">Submitted</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    {/* Table Container */}
                    <div className="table-wrapper">
                        <div className="table-card">
                            <div className="table-scroll-container">
                                {loading ? (
                                    <div className="loading-container" style={{ padding: '40px', textAlign: 'center' }}>
                                        <div className="spinner" style={{ margin: '0 auto', width: '24px', height: '24px', border: '3px solid rgba(56,189,248,0.2)', borderTopColor: '#38bdf8', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                                    </div>
                                ) : (
                                    <>
                                        {viewMode === 'table' && (
                                            <>
<table className="data-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: '40px', textAlign: 'center' }}><input type="checkbox" checked={selectedEntries.length === filteredEntries.length && filteredEntries.length > 0} onChange={toggleAll} /></th>
                                                        <th>ID</th>
                                                        <th>STATUS</th>
                                                        <th>POSTING DATE</th>
                                                        <th>POSTING TIME</th>
                                                        <th style={{ width: "60px", textAlign: "center" }}>ACTIONS</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredEntries.length === 0 ? (
                                                        <tr>
                                                            <td colSpan="6" className="empty-state" style={{ height: '200px', borderBottom: 'none' }}>
                                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#94a3b8' }}>
                                                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18M3 9h18M3 15h18" /></svg>
                                                                    <p style={{ marginTop: '12px', fontWeight: 500, color: '#475569' }}>No Stock Reconciliations found</p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        paginateItems(filteredEntries, __pgPage, __pgSize).map(entry => {
                                                            const statusStyle = getStatusStyle(entry.status);
                                                            return (
                                                                <tr key={entry.id} onClick={() => navigate(`/stock-reconciliation/${entry.id}`)} className="cursor-pointer">
                                                                    <td className="text-center" onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={selectedEntries.includes(entry.id)} onChange={() => toggleSelection(entry.id)} /></td>
                                                                    <td style={{ fontWeight: 500 }}>{entry.id}</td>
                                                                    <td>
                                                                        <span className="status-badge" style={{ backgroundColor: statusStyle.bg, color: statusStyle.text, padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
                                                                            {entry.status}
                                                                        </span>
                                                                    </td>
                                                                    <td>{entry.posting_date}</td>
                                                                    <td>{entry.posting_time}</td>
                                                                    <td className="text-center" onClick={(e) => e.stopPropagation()}>
                                                                        <PermissionGuard doctype="Stock Reconciliation" action="delete">
                                                                            <button onClick={() => handleDelete([entry.id])} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                                                                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                                                                            </button>
                                                                        </PermissionGuard>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        }))}
                                                </tbody>
                                            </table>
      <PaginationBar
        totalItems={(filteredEntries || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
                                        )}

                                        {viewMode === 'kanban' && (
                                            <div className="kanban-board" style={{ display: 'flex', gap: '16px', overflowX: 'auto', padding: '16px' }}>
                                                {['Draft', 'Submitted', 'Cancelled'].map(status => {
                                                    const statusOrders = filteredEntries.filter(e => e.status === status);
                                                    return (
                                                        <div key={status} className="kanban-column" style={{ minWidth: '280px', background: '#f8fafc', borderRadius: '8px', padding: '12px' }}>
                                                            <div className="column-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontWeight: 600, fontSize: '13px', color: '#475569' }}>
                                                                <span>{status}</span>
                                                                <span className="column-count" style={{ background: '#e2e8f0', padding: '2px 8px', borderRadius: '12px' }}>{statusOrders.length}</span>
                                                            </div>
                                                            <div className="column-cards" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                                {statusOrders.map(order => {
                                                                    const statusStyle = getStatusStyle(order.status);
                                                                    return (
                                                                        <div key={order.id} className="kanban-card" onClick={() => navigate(`/stock-reconciliation/${order.id}`)} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '12px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                                                            <div style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a', marginBottom: '4px' }}>{order.id}</div>
                                                                            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>{order.posting_date} {order.posting_time}</div>
                                                                            <span className="status-badge" style={{ backgroundColor: statusStyle.bg, color: statusStyle.text, padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>{order.status}</span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {viewMode === 'card' && (
                                            <div className="card-view-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px', padding: '16px' }}>
                                                {filteredEntries.map(order => {
                                                    const statusStyle = getStatusStyle(order.status);
                                                    return (
                                                        <div key={order.id} className="order-card" onClick={() => navigate(`/stock-reconciliation/${order.id}`)} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                                                <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>{order.id}</div>
                                                                <span className="status-badge" style={{ backgroundColor: statusStyle.bg, color: statusStyle.text, padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>{order.status}</span>
                                                            </div>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
                                                                <span>Date:</span>
                                                                <span>{order.posting_date}</span>
                                                            </div>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                                                                <span>Time:</span>
                                                                <span>{order.posting_time}</span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {viewMode === 'report' && (
                                            <div className="report-view-container" style={{ padding: '0', overflowX: 'auto' }}>
                                                <table className="report-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                    <thead>
                                                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>ID</th>
                                                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>Posting Date</th>
                                                            <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {filteredEntries.length === 0 ? (
                                                            <tr>
                                                                <td colSpan="3" className="empty-state" style={{ padding: '60px 0', textAlign: 'center' }}>
                                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#94a3b8' }}>
                                                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 3v18M15 3v18M3 9h18M3 15h18" /></svg>
                                                                        <p style={{ marginTop: '12px', fontWeight: 500, color: '#475569' }}>No Stock Reconciliations found</p>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            filteredEntries.map(order => (
                                                                <tr key={order.id} onClick={() => navigate(`/stock-reconciliation/${order.id}`)} style={{ cursor: 'pointer', borderBottom: '1px solid #f1f5f9' }}>
                                                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#0f172a', fontWeight: 500 }}>{order.id}</td>
                                                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#475569' }}>{order.posting_date} {order.posting_time}</td>
                                                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#475569' }}>{order.status}</td>
                                                                </tr>
                                                            ))
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
