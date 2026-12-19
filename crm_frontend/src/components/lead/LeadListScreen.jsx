import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { LEAD_DEFAULT_SECTIONS } from "./CreateLeadPage";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { resolveSchemaListColumns } from "../customization/renderer/SchemaListRenderer";
import { usePermissions, canViewLead } from "../../hooks/usePermissions";
import LeadReportView from "./LeadReportView";
import ExportReportModal from "../common/ExportReportModal";
import { formatListCurrency } from "../../hooks/useCompanyCurrency";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import PermissionGuard from "../PermissionGuard";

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

  /* 3D Primary Button (Rounded Rectangle matching view-dropdown) */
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

  .filter-input-container {
    position: relative;
    display: inline-flex;
    align-items: center;
    width: auto;
  }

  .filter-input-container .filter-input.id {
    width: 100%;
    padding-right: 90px;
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

  .status-lead { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
  .status-open { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
  .status-replied { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-opportunity { background: rgba(217, 70, 239, 0.15); color: #f472b6; border: 1px solid rgba(217, 70, 239, 0.3); }
  .status-quotation { background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); }
  .status-lost { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }
  .status-interested { background: rgba(245, 158, 11, 0.15); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.3); }
  .status-converted { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .status-ordered { background: rgba(16, 185, 129, 0.15); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.3); }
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
    .filter-input-container {
      grid-column: 1 / -1 !important;
      width: 100% !important;
    }
    .filter-input.id {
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
    .main-content { padding: 12px 10px; gap: 8px; }
    .page-action-bar { 
      flex-direction: row !important; 
      align-items: center !important; 
      justify-content: space-between !important; 
      gap: 10px; 
    }
    .page-title { font-size: 20px; }
    .page-subtitle { font-size: 12px; }

    /* Compact Pagination for Small / Mobile Screens */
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
      display: inline-flex;
      align-items: center;
      justify-content: center;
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

    .page-title {
      font-size: 17px;
    }

    .page-subtitle {
      font-size: 11px;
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

    .filter-input-container {
      grid-column: 1 / -1 !important;
      width: 100% !important;
    }
    .filter-input.id {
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
      border-radius: 10px 10px 0 0;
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
      min-width: 75px;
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
      padding: 5px 8px;
      gap: 3px;
      justify-content: center;
    }

    .page-btn {
      padding: 2px 7px;
      font-size: 10.5px;
      height: 26px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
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

  /* Vibrant 3D Blue Theme for Add Lead button in Light Mode */
  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d {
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

  /* Card View Styles */
  .card-view-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 10px 0;
    width: 100%;
  }
  .lead-card {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    flex-direction: column;
  }
  .lead-card:hover {
    transform: translateY(-2px);
    border-color: #d946ef;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  }
  html[data-theme="light"] .lead-card,
  [data-theme="light"] .lead-card {
    background: #ffffff !important;
    border: 1px solid #e2e8f0 !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05) !important;
  }
  html[data-theme="light"] .lead-card:hover,
  [data-theme="light"] .lead-card:hover {
    border-color: #d946ef !important;
    box-shadow: 0 6px 16px rgba(217, 70, 239, 0.15) !important;
  }
  .lead-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }
  .lead-card-avatar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .lead-card-name {
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.2;
    margin-bottom: 2px;
  }
  html[data-theme="light"] .lead-card-name,
  [data-theme="light"] .lead-card-name { color: #0f172a !important; }
  .lead-card-company {
    font-size: 12px;
    color: #94a3b8;
  }
  html[data-theme="light"] .lead-card-company,
  [data-theme="light"] .lead-card-company { color: #64748b !important; }
  .lead-card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
  }
  .lead-card-detail {
    font-size: 12px;
    color: #94a3b8;
    display: flex;
    justify-content: space-between;
  }
  html[data-theme="light"] .lead-card-detail,
  [data-theme="light"] .lead-card-detail { color: #64748b !important; }
  .lead-card-footer {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid #1e2638;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  html[data-theme="light"] .lead-card-footer,
  [data-theme="light"] .lead-card-footer { border-top-color: #e2e8f0 !important; }
  .lead-card-id {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11.5px;
    color: #94a3b8;
    font-weight: 600;
  }

  /* Report View Styles */
  .report-view-container {
    background: #151b2b;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 20px;
    overflow-x: auto;
    width: 100%;
    box-sizing: border-box;
  }
  html[data-theme="light"] .report-view-container,
  [data-theme="light"] .report-view-container {
    background: #ffffff !important;
    border-color: #e2e8f0 !important;
  }
  .report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  .report-table th, .report-table td {
    padding: 10px 12px;
    text-align: left;
    border-bottom: 1px solid #1e2638;
    color: #94a3b8;
  }
  html[data-theme="light"] .report-table th,
  html[data-theme="light"] .report-table td,
  [data-theme="light"] .report-table th,
  [data-theme="light"] .report-table td {
    border-bottom-color: #e2e8f0 !important;
    color: #475569 !important;
  }
  .report-table th {
    font-weight: 700;
    color: #ffffff;
    text-transform: uppercase;
    font-size: 11px;
    letter-spacing: 0.05em;
  }
  html[data-theme="light"] .report-table th,
  [data-theme="light"] .report-table th { color: #0f172a !important; }
  .report-table tr:hover td {
    background: rgba(255, 255, 255, 0.02);
  }
  html[data-theme="light"] .report-table tr:hover td,
  [data-theme="light"] .report-table tr:hover td { background: #f8fafc !important; }

  /* Advanced Filters */
  .advanced-filter-panel {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 16px;
    margin-top: -4px;
    animation: slideDown 0.2s ease-out;
  }
  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-5px); }
    to { opacity: 1; transform: translateY(0); }
  }
  html[data-theme="light"] .advanced-filter-panel,
  [data-theme="light"] .advanced-filter-panel {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  }
  .af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .af-title {
    font-size: 14px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }
  html[data-theme="light"] .af-title,
  [data-theme="light"] .af-title { color: #0f172a; }
  .af-close {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 20px;
    cursor: pointer;
  }
  .af-close:hover { color: #f8fafc; }
  html[data-theme="light"] .af-close:hover,
  [data-theme="light"] .af-close:hover { color: #0f172a; }
  
  .af-empty {
    font-size: 13px;
    color: #64748b;
    margin-bottom: 12px;
  }
  .af-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 16px;
  }
  .af-row {
    display: flex;
    gap: 10px;
    align-items: center;
  }
  @media (max-width: 600px) {
    .af-row { flex-wrap: wrap; }
    .af-row > * { flex: 1; min-width: 120px; }
    .af-remove { flex: 0 0 36px !important; }
  }
  .af-select, .af-input {
    height: 36px;
    background: #0b0e17;
    border: 1px solid #263044;
    border-radius: 8px;
    color: #f8fafc;
    font-size: 13px;
    padding: 0 10px;
    outline: none;
  }
  .af-select:focus, .af-input:focus { border-color: #d946ef; }
  html[data-theme="light"] .af-select,
  html[data-theme="light"] .af-input,
  [data-theme="light"] .af-select,
  [data-theme="light"] .af-input {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #0f172a;
  }
  .af-select option { background: #131827; color: #fff; }
  html[data-theme="light"] .af-select option,
  [data-theme="light"] .af-select option { background: #fff; color: #0f172a; }

  .af-remove {
    width: 36px;
    height: 36px;
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.2);
    border-radius: 8px;
    cursor: pointer;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .af-remove:hover { background: #ef4444; color: #fff; }
  .af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .af-add-btn {
    background: transparent;
    color: #38bdf8;
    border: 1px dashed #38bdf8;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .af-add-btn:hover { background: rgba(56, 189, 248, 0.1); }
  .af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .af-clear-btn:hover { text-decoration: underline; }
`;

/* Helper Functions */
const mapLead = (raw) => {
  const firstName = raw.first_name || raw.firstName || '';
  const lastName = raw.last_name || raw.lastName || '';
  const fullName = (raw.full_name || raw.fullName || '').trim() || `${firstName} ${lastName}`.trim();
  const displayName = fullName || raw.organization_name || raw.organizationName || raw.company || 'Unknown';

  const firstInitial = firstName?.[0] || fullName?.[0] || displayName?.[0] || '';
  const lastInitial = lastName?.[0] || (fullName.includes(' ') ? fullName.split(' ').filter(Boolean).pop()?.[0] : '') || '';
  const initials = (firstInitial + (lastInitial !== firstInitial ? lastInitial : '')).toUpperCase() || firstInitial.toUpperCase() || '?';

  const dealVal = raw.deal_value ?? raw.dealValue ?? raw.estimated_value ?? raw.estimatedValue;
  const dealValue = dealVal != null ? formatListCurrency(dealVal, raw.currency) : 'N/A';

  const validStatuses = ['Lead', 'Open', 'Replied', 'Opportunity', 'Quotation', 'Lost Quotation', 'Interested', 'Converted', 'Do Not Contact', 'Ordered'];
  const status = raw.status && validStatuses.includes(raw.status) ? raw.status : 'Lead';

  const company = raw.company || raw.organization_name || raw.organizationName || 'N/A';
  const title = raw.job_title || raw.jobTitle || '';

  return {
    ...raw,
    name: displayName,
    initials,
    dealValue,
    status,
    company,
    organization_name: raw.organization_name || raw.organizationName || raw.company || '',
    title,
  };
};

export default function LeadListScreen({ currentModule }) {
  const permissions = usePermissions();
  const [leads, setLeads] = useState([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialSearchId = searchParams.get('search') || '';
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

  const [filters, setFilters] = useState({ id: initialSearchId, name: '', organization: '' });
  const [isFilterActive, setIsFilterActive] = useState(!!initialSearchId);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const leadCustom = useDocTypeCustomization("Lead");
  const resolvedListColumns = resolveSchemaListColumns({
    doctype: "Lead",
    metadata: leadCustom?.metadata,
    baseColumns: [
      { fieldname: "organization_name", label: "Name / Company", alwaysVisible: true },
      { fieldname: "status", label: "Status" },
      { fieldname: "probability", label: "Probability" },
      { fieldname: "title", label: "Job Title" },
      { fieldname: "id", label: "ID", alwaysVisible: true },
      ...(isSuperAdmin ? [{ fieldname: "companySchema", label: "Workspace", alwaysVisible: true }] : []),
    ],
  });
  const [showExportModal, setShowExportModal] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const filterOptions = [
    { value: 'id', label: 'Lead ID' },
    { value: 'name', label: 'Lead Name' },
    { value: 'organization_name', label: 'Organization' },
    { value: 'status', label: 'Status' },
    { value: 'title', label: 'Job Title' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'created_at', label: 'Created At' },
    { value: 'deal_value', label: 'Deal Value' },
    { value: 'source', label: 'Source' }
  ];

  const operatorOptions = [
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Not Equals' },
    { value: 'like', label: 'Like' },
    { value: 'not_like', label: 'Not Like' },
    { value: 'in', label: 'In' },
    { value: 'not_in', label: 'Not In' },
    { value: 'is', label: 'Is' },
    { value: 'greater_than', label: '>' },
    { value: 'less_than', label: '<' }
  ];

  const handleAddFilter = () => {
    setAdvancedFilters([...advancedFilters, { field: 'name', operator: 'like', value: '' }]);
  };

  const handleRemoveFilter = (index) => {
    const newFilters = [...advancedFilters];
    newFilters.splice(index, 1);
    setAdvancedFilters(newFilters);
  };

  const handleFilterChange = (index, key, value) => {
    const newFilters = [...advancedFilters];
    newFilters[index][key] = value;
    setAdvancedFilters(newFilters);
  };

  const clearAdvancedFilters = () => {
    setAdvancedFilters([]);
  };

  const tableScrollContainerRef = useRef(null);
  const theadRef = useRef(null);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();

  const updateItemsPerPage = useCallback(() => {
    // Only apply this rule to small and medium screens (Mobile & Tablet, <= 1024px)
    // Larger screens (desktop/laptop) remain as before (default 10 items)
    if (typeof window !== 'undefined' && window.innerWidth > 1024) {
      // Global page size controlled by PageSizeSelector
      return;
    }

    const container = tableScrollContainerRef.current;
    if (!container) return;

    const containerHeight = container.clientHeight;
    if (!containerHeight) return;

    // Measure the sticky header height if available, or fallback to default 44px
    const theadHeight = theadRef.current ? theadRef.current.offsetHeight : 44;

    // Detect actual rendered row height if rows are present, or fallback to CSS height of 56px
    let rowHeight = 56;
    const firstRow = container.querySelector('tbody tr');
    if (firstRow && firstRow.offsetHeight > 0) {
      rowHeight = firstRow.offsetHeight;
    }

    // availableHeight = containerHeight - theadHeight
    const availableHeight = containerHeight - theadHeight;
    if (availableHeight > 0) {
      const calculated = Math.floor(availableHeight / rowHeight);
      const rows = Math.max(1, calculated);
      // Global page size controlled by PageSizeSelector
    }
  }, []);

  useEffect(() => {
    updateItemsPerPage();

    const container = tableScrollContainerRef.current;
    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(() => {
        updateItemsPerPage();
      });
      observer.observe(container);
    }

    const handleResize = () => {
      updateItemsPerPage();
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [updateItemsPerPage]);

  const navigate = useNavigate();

  // --- API Functions ---
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        console.warn("No token found in localStorage for fetchLeads");
        setLoading(false);
        return;
      }
      let adminCheck = false;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        adminCheck = payload.role === 'super_admin';
        setIsSuperAdmin(adminCheck);
      } catch (e) { /* ignore */ }

      const endpoint = adminCheck ? `${API_BASE_URL}/admin/all-leads` : `${API_BASE_URL}/leads`;
      const response = await fetch(endpoint, { headers: { 'Authorization': `Bearer ${token}` } });
      if (!response.ok) throw new Error(`Failed to fetch leads: ${response.status}`);
      const data = await response.json();
      const raw = data.data || data;
      setLeads(Array.isArray(raw) ? raw.map(mapLead) : (raw ? [mapLead(raw)] : []));
    } catch (err) {
      console.error("fetchLeads error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedLeads(paginatedLeads.map((l) => l.id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectLead = (leadId, e) => {
    e.stopPropagation();
    setSelectedLeads((prev) =>
      prev.includes(leadId)
        ? prev.filter((id) => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleDeleteLead = async (leadId, event) => {
    if (event) event.stopPropagation();
    if (!window.confirm('Delete this lead?')) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
        method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const msg = errData.detail || "Failed to delete lead";
        alert(msg);
        throw new Error(msg);
      }
      setLeads(prev => prev.filter(l => l.id !== leadId));
      setSuccessMessage('Lead deleted'); setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) { setError(err.message); } finally { setDeleteLoading(false); }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Delete ${selectedLeads.length} selected leads?`)) return;
    setDeleteLoading(true);
    let failedCount = 0;
    try {
      const token = localStorage.getItem('access_token');
      const deletePromises = selectedLeads.map(leadId =>
        fetch(`${API_BASE_URL}/leads/${leadId}`, {
          method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
        })
      );
      const responses = await Promise.all(deletePromises);
      const failedResponses = responses.filter(r => !r.ok);
      failedCount = failedResponses.length;
      if (failedCount === 0) {
        setLeads(prev => prev.filter(l => !selectedLeads.includes(l.id)));
        setSelectedLeads([]);
        setSuccessMessage(`${selectedLeads.length} leads deleted`); setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        const firstErr = await failedResponses[0].json().catch(() => ({}));
        alert(firstErr.detail || `${failedCount} lead(s) could not be deleted.`);
        fetchLeads();
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setDeleteLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, []);

  // Recalculate row capacity once leads load or table is rendered
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        updateItemsPerPage();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [loading, updateItemsPerPage]);

  const handleLeadClick = (lead) => {
    navigate(`/lead/${lead.id}${lead.company_schema ? `?schema=${lead.company_schema}` : ''}`);
  };

  // --- Filtering Logic ---
  // NOTE: Backend already filters leads to only return those assigned to the current user.
  // No need to re-filter here — doing so caused multi-assigned leads to be hidden.
  const filteredLeads = leads.filter(lead => {
    if (projectSegments !== null) {
      const seg = String(lead.market_segment || '').trim().toLowerCase();
      if (!seg || !projectSegments.has(seg)) return false;
    }
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesId = filters.id === '' || (lead.id?.toString().includes(filters.id)) || (lead.series?.toString().includes(filters.id));
    const matchesName = filters.name === '' || lead.name?.toLowerCase().includes(filters.name.toLowerCase());
    const matchesOrg = filters.organization === '' || (lead.company || lead.organization_name)?.toLowerCase().includes(filters.organization.toLowerCase());
    if (!(matchesStatus && matchesId && matchesName && matchesOrg)) return false;

    if (advancedFilters.length > 0) {
      for (const af of advancedFilters) {
        if (!af.value && af.value !== 0) continue;

        let fieldName = af.field;
        if (fieldName === 'id') fieldName = lead.series ? 'series' : 'id';
        const leadVal = lead[fieldName] !== undefined && lead[fieldName] !== null ? lead[fieldName] : '';
        const leadStr = String(leadVal).toLowerCase();
        const filterStr = String(af.value).toLowerCase();
        const filterValues = filterStr.split(',').map(s => s.trim()).filter(Boolean);

        if (af.operator === 'equals') {
          if (leadStr !== filterStr) return false;
        } else if (af.operator === 'not_equals') {
          if (leadStr === filterStr) return false;
        } else if (af.operator === 'like' || af.operator === 'contains') {
          if (!leadStr.includes(filterStr)) return false;
        } else if (af.operator === 'not_like') {
          if (leadStr.includes(filterStr)) return false;
        } else if (af.operator === 'in') {
          if (!filterValues.includes(leadStr)) return false;
        } else if (af.operator === 'not_in') {
          if (filterValues.includes(leadStr)) return false;
        } else if (af.operator === 'is') {
          if (filterStr === 'set' && !leadStr) return false;
          if (filterStr === 'not set' && leadStr) return false;
        } else if (af.operator === 'greater_than') {
          const numLead = parseFloat(leadVal);
          const numFilter = parseFloat(af.value);
          if (!isNaN(numLead) && !isNaN(numFilter)) {
            if (numLead <= numFilter) return false;
          } else {
            if (leadStr <= filterStr) return false;
          }
        } else if (af.operator === 'less_than') {
          const numLead = parseFloat(leadVal);
          const numFilter = parseFloat(af.value);
          if (!isNaN(numLead) && !isNaN(numFilter)) {
            if (numLead >= numFilter) return false;
          } else {
            if (leadStr >= filterStr) return false;
          }
        }
      }
    }

    return true;
  });

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    let aVal = a[sortField] || '', bVal = b[sortField] || '';
    if (sortField === 'created_at') {
      aVal = aVal ? new Date(aVal).getTime() : 0;
      bVal = bVal ? new Date(bVal).getTime() : 0;
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sortedLeads.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedLeads = sortedLeads.slice((safeCurrentPage - 1) * itemsPerPage, safeCurrentPage * itemsPerPage);

  const getStatusClass = (status) => {
    const map = {
      'Lead': 'status-lead', 'Open': 'status-open', 'Replied': 'status-replied',
      'Opportunity': 'status-opportunity', 'Quotation': 'status-quotation',
      'Lost Quotation': 'status-lost', 'Interested': 'status-interested',
      'Converted': 'status-converted', 'Do Not Contact': 'status-do-not-contact',
      'Ordered': 'status-ordered'
    };
    return map[status] || 'status-lead';
  };

  const kanbanColumns = {
    'Lead': filteredLeads.filter(l => l.status === 'Lead'),
    'Open': filteredLeads.filter(l => l.status === 'Open'),
    'Replied': filteredLeads.filter(l => l.status === 'Replied'),
    'Opportunity': filteredLeads.filter(l => l.status === 'Opportunity'),
    'Quotation': filteredLeads.filter(l => l.status === 'Quotation'),
    'Lost Quotation': filteredLeads.filter(l => l.status === 'Lost Quotation'),
    'Interested': filteredLeads.filter(l => l.status === 'Interested'),
    'Converted': filteredLeads.filter(l => l.status === 'Converted'),
    'Ordered': filteredLeads.filter(l => l.status === 'Ordered'),
    'Do Not Contact': filteredLeads.filter(l => l.status === 'Do Not Contact')
  };

  // --- Icons ---
  const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
  const RefreshIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>;
  const MoreIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>;
  const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
  const TrashIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );

  return (
    <>
      <style>{css}</style>
      <div className="app-container">

        <div className="main-content">
          {/* Page Title & Action Buttons */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Leads</h1>
              <span className="page-subtitle">Manage and track your sales leads</span>
            </div>
            <div className="action-group">
              <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button className="icon-btn" onClick={fetchLeads} title="Refresh"><RefreshIcon /></button>

              <div style={{ position: 'relative' }}>
                <button className="icon-btn" onClick={() => setShowMoreMenu(!showMoreMenu)} title="More Options"><MoreIcon /></button>
                {showMoreMenu && (
                  <div className="more-menu-dropdown" style={{ position: 'absolute', top: '100%', right: 0, marginTop: 6, background: '#131827', border: '1px solid #263044', borderRadius: 12, boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)', zIndex: 100, minWidth: 160, overflow: 'hidden' }}>
                    <div className="mobile-view-options">
                      <div style={{ padding: '8px 14px 4px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>View Mode</div>
                      {[
                        { val: 'table', label: 'List View' },
                        { val: 'card', label: 'Card View' },
                        { val: 'kanban', label: 'Kanban View' },
                        { val: 'report', label: 'Report View' }
                      ].map(opt => (
                        <button
                          key={opt.val}
                          className={`more-menu-item ${viewMode === opt.val ? 'active-view' : ''}`}
                          onClick={() => { setViewMode(opt.val); setShowMoreMenu(false); }}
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
                      <button className="more-menu-item" onClick={() => { setShowExportModal(true); setShowMoreMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', fontSize: 13, cursor: 'pointer', color: '#f8fafc', fontWeight: 600 }}>⤓ Export</button>
                    )}
                    <button className="more-menu-item" onClick={() => { setShowCustomizeModal(true); setShowMoreMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', fontSize: 13, cursor: 'pointer', color: '#f8fafc', fontWeight: 600 }}>⚙ Customize</button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {selectedLeads.length > 0 && (
                  <PermissionGuard doctype="Lead" action="delete">
                    <button className="btn-primary-pill" style={{ background: '#ef4444', boxShadow: '0 10px 20px -5px rgba(239, 68, 68, 0.4)' }} onClick={handleDeleteSelected}>
                      Delete ({selectedLeads.length})
                    </button>
                  </PermissionGuard>
                )}
                <PermissionGuard doctype="Lead" action="create">
                  <button className="primary-btn-3d" onClick={() => navigate('/lead/new')}>
                    <div className="button-outer">
                      <div className="button-inner">
                        <span><PlusIcon /> Add Lead</span>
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
                  className="filter-input id"
                  placeholder="ID"
                  value={filters.id}
                  onChange={(e) => { setFilters({ ...filters, id: e.target.value }); setIsFilterActive(true); }}
                />
                {(filters.id || filters.name || filters.organization || statusFilter !== 'all') && (
                  <button
                    type="button"
                    className="clear-filters-btn"
                    onClick={() => { setFilters({ id: '', name: '', organization: '' }); setStatusFilter('all'); setIsFilterActive(false); }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
              <input
                className="filter-input name"
                placeholder="Name"
                value={filters.name}
                onChange={(e) => { setFilters({ ...filters, name: e.target.value }); setIsFilterActive(true); }}
              />
              <input
                className="filter-input org"
                placeholder="Organization Name"
                value={filters.organization}
                onChange={(e) => { setFilters({ ...filters, organization: e.target.value }); setIsFilterActive(true); }}
              />

              <select className="status-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="Lead">Lead</option>
                <option value="Open">Open</option>
                <option value="Replied">Replied</option>
                <option value="Interested">Interested</option>
                <option value="Opportunity">Opportunity</option>
                <option value="Quotation">Quotation</option>
                <option value="Converted">Converted</option>
                <option value="Lost Quotation">Lost Quotation</option>
                <option value="Ordered">Ordered</option>
                <option value="Do Not Contact">Do Not Contact</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select className="sort-select" value={sortField} onChange={(e) => { setSortField(e.target.value); setSortDirection('desc'); }}>
                <option value="created_at">Last Updated On</option>
                <option value="name">Name</option>
                <option value="status">Status</option>
                <option value="title">Job Title</option>
                <option value="id">ID</option>
              </select>

              <button
                className="icon-btn"
                title="Advanced Filters"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                style={{
                  width: 'auto',
                  height: '36px',
                  padding: '0 10px',
                  gap: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  background: showAdvancedFilters || advancedFilters.length > 0 ? 'rgba(56, 189, 248, 0.1)' : '',
                  borderColor: showAdvancedFilters || advancedFilters.length > 0 ? '#38bdf8' : '',
                  color: showAdvancedFilters || advancedFilters.length > 0 ? '#38bdf8' : ''
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                <span style={{ fontSize: '12px', fontWeight: 600 }}>
                  Filters {advancedFilters.length > 0 ? `(${advancedFilters.length})` : ''}
                </span>
              </button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="advanced-filter-panel">
              <div className="af-header">
                <h3 className="af-title">Advanced Filters</h3>
                <button className="af-close" onClick={() => setShowAdvancedFilters(false)}>×</button>
              </div>
              <div className="af-body">
                {advancedFilters.length === 0 ? (
                  <div className="af-empty">No advanced filters applied. Add one below.</div>
                ) : (
                  <div className="af-list">
                    {advancedFilters.map((af, idx) => (
                      <div key={idx} className="af-row">
                        <select className="af-select" value={af.field} onChange={(e) => handleFilterChange(idx, 'field', e.target.value)}>
                          {filterOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <select className="af-select" value={af.operator} onChange={(e) => handleFilterChange(idx, 'operator', e.target.value)}>
                          {operatorOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        {
                          (() => {
                            if (af.field === 'status') {
                              return (
                                <select className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)}>
                                  <option value="">Select Status...</option>
                                  <option value="Lead">Lead</option>
                                  <option value="Open">Open</option>
                                  <option value="Replied">Replied</option>
                                  <option value="Interested">Interested</option>
                                  <option value="Opportunity">Opportunity</option>
                                  <option value="Quotation">Quotation</option>
                                  <option value="Converted">Converted</option>
                                  <option value="Lost Quotation">Lost Quotation</option>
                                  <option value="Ordered">Ordered</option>
                                  <option value="Do Not Contact">Do Not Contact</option>
                                </select>
                              );
                            } else if (af.field === 'created_at') {
                              return (
                                <input type="date" className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)} />
                              );
                            } else if (af.field === 'deal_value') {
                              return (
                                <input type="number" className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)} placeholder="0.00" />
                              );
                            } else if (af.operator === 'is') {
                              return (
                                <select className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)}>
                                  <option value="">Select...</option>
                                  <option value="set">set</option>
                                  <option value="not set">not set</option>
                                </select>
                              );
                            } else {
                              return (
                                <input type="text" className="af-input" value={af.value} onChange={(e) => handleFilterChange(idx, 'value', e.target.value)} placeholder="Value..." />
                              );
                            }
                          })()
                        }
                        <button className="af-remove" onClick={() => handleRemoveFilter(idx)}>×</button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="af-actions">
                  <button className="af-add-btn" onClick={handleAddFilter}>+ Add a Filter</button>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {advancedFilters.length > 0 && <button className="af-clear-btn" onClick={clearAdvancedFilters}>Clear Filters</button>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="table-wrapper">
            {viewMode === 'table' && (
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
                            checked={paginatedLeads.length > 0 && selectedLeads.length === paginatedLeads.length}
                          />
                        </th>
                        {resolvedListColumns.map((col) => (
                          <th key={col.fieldname}>{col.label}</th>
                        ))}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={resolvedListColumns.length + 2} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                              <span>Loading leads...</span>
                            </div>
                          </td>
                        </tr>
                      ) : paginatedLeads.map(lead => (
                        <tr key={lead.id} className={selectedLeads.includes(lead.id) ? 'selected-row' : ''} onClick={() => handleLeadClick(lead)}>
                          <td onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="row-checkbox"
                              checked={selectedLeads.includes(lead.id)}
                              onChange={(e) => handleSelectLead(lead.id, e)}
                            />
                          </td>
                          {resolvedListColumns.map((col) => {
                            if (col.fieldname === 'organization_name') {
                              return (
                                <td key={col.fieldname}>
                                  <div className="lead-name-cell">
                                    <div className="lead-avatar">{lead.initials}</div>
                                    <div className="lead-info-text">
                                      <span className="lead-name">{lead.organization_name || lead.name}</span>
                                      <span className="lead-company">{lead.organization_name && lead.organization_name !== lead.name ? lead.name : ''}</span>
                                    </div>
                                  </div>
                                </td>
                              );
                            }
                            if (col.fieldname === 'status') {
                              return (
                                <td key={col.fieldname}>
                                  <span className={`status-badge ${getStatusClass(lead.status)}`}>
                                    {lead.status}
                                  </span>
                                </td>
                              );
                            }
                            if (col.fieldname === 'title') {
                              return (
                                <td key={col.fieldname}>
                                  <span className="job-title-text" title={lead.title}>{lead.title || '—'}</span>
                                </td>
                              );
                            }
                            if (col.fieldname === 'id') {
                              return (
                                <td key={col.fieldname}>
                                  <span className="lead-id-code">{lead.series || lead.id}</span>
                                </td>
                              );
                            }
                            if (col.fieldname === 'companySchema') {
                              return (
                                <td key={col.fieldname}><span className="workspace-badge">{lead.companySchema || 'Main'}</span></td>
                              );
                            }
                            const val = lead.custom_fields?.[col.fieldname] ?? lead?.[col.fieldname];
                            return (
                              <td key={col.fieldname}>
                                <span>{typeof val === 'boolean' ? (val ? 'Yes' : 'No') : (val !== undefined && val !== null && val !== '' ? String(val) : '—')}</span>
                              </td>
                            );
                          })}
                          <td onClick={(e) => e.stopPropagation()}>
                            <PermissionGuard doctype="Lead" action="delete">
                              <button className="trash-btn" title="Delete Lead" onClick={(e) => handleDeleteLead(lead.id, e)}>
                                <TrashIcon />
                              </button>
                            </PermissionGuard>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {paginatedLeads.length === 0 && !loading && (
                    <div className="empty-state-container">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ marginBottom: '14px', display: 'inline-block', opacity: 0.5, color: 'inherit' }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                      <h4 className="empty-state-title">No leads found</h4>
                      <p className="empty-state-subtitle">Try adjusting your filters or search criteria.</p>
                    </div>
                  )}
                </div>

                <div className="pagination" style={{ gridColumn: '1 / -1' }}>
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                  {totalPages > 1 && (<>
                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={safeCurrentPage === 1}>Previous</button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => {
                        if (totalPages <= 5) return true;
                        if (page === 1 || page === totalPages) return true;
                        return Math.abs(page - safeCurrentPage) <= 1;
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
                            className={`page-btn ${safeCurrentPage === item ? 'active' : ''}`}
                            onClick={() => setCurrentPage(item)}
                          >
                            {item}
                          </button>
                        );
                      })}
                    <button className="page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={safeCurrentPage === totalPages}>Next</button>

                  </>)}
                </div>
              </div>
            )}

            {/* Card View */}
            {viewMode === 'card' && (
              <div style={{ flex: 1, overflowY: 'auto', width: '100%' }}>
                {filteredLeads.length > 0 ? (
                  <div className="card-view-grid">
                    {filteredLeads.map(lead => (
                      <div key={lead.id} className="lead-card" onClick={() => handleLeadClick(lead)}>
                        <div className="lead-card-header">
                          <div className="lead-card-avatar-wrap">
                            <div className="lead-avatar">{lead.initials}</div>
                            <div>
                              <div className="lead-card-name">{lead.organization_name || lead.name}</div>
                              <div className="lead-card-company">{lead.organization_name && lead.organization_name !== lead.name ? lead.name : lead.title || 'Lead'}</div>
                            </div>
                          </div>
                          <span className={`status-badge ${getStatusClass(lead.status)}`}>
                            {lead.status}
                          </span>
                        </div>
                        <div className="lead-card-body">
                          {lead.title && (
                            <div className="lead-card-detail">
                              <span>Title:</span>
                              <span style={{ fontWeight: 600, color: '#f8fafc' }}>{lead.title}</span>
                            </div>
                          )}
                          {lead.email && (
                            <div className="lead-card-detail">
                              <span>Email:</span>
                              <span style={{ color: '#38bdf8' }}>{lead.email}</span>
                            </div>
                          )}
                          {lead.phone && (
                            <div className="lead-card-detail">
                              <span>Phone:</span>
                              <span>{lead.phone}</span>
                            </div>
                          )}
                        </div>
                        <div className="lead-card-footer">
                          <span className="lead-card-id">{lead.series || lead.id}</span>
                          <PermissionGuard doctype="Lead" action="delete">
                            <button className="trash-btn" title="Delete Lead" onClick={(e) => { e.stopPropagation(); handleDeleteLead(lead.id, e); }}>
                              <TrashIcon />
                            </button>
                          </PermissionGuard>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state-container" style={{ padding: '80px 20px' }}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ marginBottom: '14px', display: 'inline-block', opacity: 0.5, color: 'inherit' }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    <h4 className="empty-state-title">No leads found</h4>
                    <p className="empty-state-subtitle">Try adjusting your filters or search criteria.</p>
                  </div>
                )}
              </div>
            )}

            {/* Kanban View */}
            {viewMode === 'kanban' && (
              <div className="kanban-board">
                {Object.entries(kanbanColumns).map(([status, statusLeads]) => (
                  <div key={status} className="kanban-column">
                    <div className="column-header">
                      <span>{status}</span>
                      <span className="column-count">{statusLeads.length}</span>
                    </div>
                    <div className="column-cards">
                      {statusLeads.map(lead => (
                        <div key={lead.id} className="kanban-card" onClick={() => handleLeadClick(lead)}>
                          <div className="kanban-card-header">
                            <div className="kanban-card-content">
                              <div className="kanban-card-title">{lead.organization_name || lead.name}</div>
                              <div className="kanban-card-company">{lead.organization_name && lead.organization_name !== lead.name ? lead.name : ''}</div>
                              <div className="kanban-card-value">{lead.title || '—'}</div>
                            </div>
                            <PermissionGuard doctype="Lead" action="delete">
                              <button className="delete-btn-small" onClick={(e) => { e.stopPropagation(); handleDeleteLead(lead.id, e); }}>
                                <TrashIcon />
                              </button>
                            </PermissionGuard>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Report View */}
            {viewMode === 'report' && (
              <div className="report-view-container">
                {filteredLeads.length > 0 ? (
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Organization</th>
                        <th>Status</th>
                        <th>Job Title</th>
                        <th>Email</th>
                        <th>Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLeads.map(lead => (
                        <tr key={lead.id} onClick={() => handleLeadClick(lead)} style={{ cursor: 'pointer' }}>
                          <td><span className="lead-id-code">{lead.series || lead.id}</span></td>
                          <td style={{ color: '#0f172a', fontWeight: 600 }}>{lead.name || '—'}</td>
                          <td>{lead.organization_name || lead.company || '—'}</td>
                          <td>
                            <span className={`status-badge ${getStatusClass(lead.status)}`}>
                              {lead.status}
                            </span>
                          </td>
                          <td>{lead.title || '—'}</td>
                          <td style={{ color: '#38bdf8' }}>{lead.email || '—'}</td>
                          <td>{lead.phone || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="empty-state-container">
                    <h4 className="empty-state-title">No leads found</h4>
                    <p className="empty-state-subtitle">Try adjusting your filters or search criteria.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals & Toasts */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Lead"
        defaultSections={leadCustom?.sections?.length ? leadCustom.sections : LEAD_DEFAULT_SECTIONS}
        onSave={() => {
          if (leadCustom && typeof leadCustom.refresh === 'function') {
            leadCustom.refresh();
          }
          setSuccessMessage("Form layout saved");
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Lead"
        data={filteredLeads}
        totalCount={leads.length}
      />

      {showSuccess && (
        <div className="success-toast">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>
          {successMessage}
        </div>
      )}
    </>
  );
}
