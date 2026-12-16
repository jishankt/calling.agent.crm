import "../../styles/clp-theme.css";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Plus, RefreshCw, MoreHorizontal, Settings, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

const DOCTYPE_ID = "EmailDomain";
const DOCTYPE_LABEL = "Email Domain";

const css = `
  .ed-shell {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: #f8fafc;
    color: #0f172a;
    font-family: 'Inter', sans-serif;
    overflow: hidden;
  }
  [data-theme="dark"] .ed-shell,
  html[data-theme="dark"] .ed-shell {
    background: #0b0e17;
    color: #f8fafc;
  }
  .ed-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #f8fafc;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
  }
  [data-theme="dark"] .ed-body,
  html[data-theme="dark"] .ed-body {
    background: #0b0e17;
  }
  .ed-toolbar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .ed-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .ed-toolbar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .ed-view-dropdown {
    height: 30px;
    padding: 0 10px;
    border-radius: 8px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #334155;
    font-size: 12px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  .ed-view-dropdown:hover {
    border-color: #94a3b8;
    background: #f1f5f9;
    color: #0f172a;
  }
  [data-theme="dark"] .ed-view-dropdown,
  html[data-theme="dark"] .ed-view-dropdown {
    background: #151b2b;
    border-color: #263044;
    color: #f8fafc;
    box-shadow: none;
  }
  [data-theme="dark"] .ed-view-dropdown:hover,
  html[data-theme="dark"] .ed-view-dropdown:hover {
    border-color: #3b4d6e;
    background: #1a2236;
    color: #ffffff;
  }
  .ed-icon-btn {
    width: 30px !important;
    height: 30px !important;
    border-radius: 8px !important;
    border: 1px solid #cbd5e1 !important;
    background: #ffffff !important;
    color: #334155 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer;
    transition: all 0.2s;
    padding: 0 !important;
    flex-shrink: 0;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  .ed-icon-btn:hover {
    border-color: #94a3b8 !important;
    color: #0f172a !important;
    background: #f1f5f9 !important;
  }
  [data-theme="dark"] .ed-icon-btn,
  html[data-theme="dark"] .ed-icon-btn {
    background: #151b2b !important;
    border-color: #263044 !important;
    color: #94a3b8 !important;
    box-shadow: none;
  }
  [data-theme="dark"] .ed-icon-btn:hover,
  html[data-theme="dark"] .ed-icon-btn:hover {
    background: #1e293b !important;
    color: #ffffff !important;
    border-color: #3b4d6e !important;
  }
  .ed-shell .primary-btn-3d {
    border-radius: 8px !important;
  }
  .ed-shell .clp-save-btn-compact .button-inner {
    height: 30px !important;
    padding: 0 13px !important;
    clip-path: inset(0 0 0 0 round 8px) !important;
  }
  .ed-shell .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    gap: 5px !important;
    font-weight: 700 !important;
  }
  .ed-delete-pill {
    height: 30px;
    background: #ef4444;
    color: #ffffff;
    padding: 0 12px;
    border-radius: 9999px;
    border: none;
    font-size: 12px;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    box-shadow: 0 8px 16px -4px rgba(239, 68, 68, 0.35);
    white-space: nowrap;
    transition: background 0.15s ease;
  }
  .ed-delete-pill:hover {
    background: #dc2626;
  }
  .ed-filter-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: nowrap;
    min-height: 52px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    flex-shrink: 0;
  }
  [data-theme="dark"] .ed-filter-card,
  html[data-theme="dark"] .ed-filter-card {
    background: #151d27;
    border-color: #1e2638;
    box-shadow: none;
  }
  .ed-filter-inputs {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
    flex: 1;
    min-width: 0;
  }
  .ed-filter-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .ed-filter-input {
    height: 36px;
    padding: 0 12px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #f8fafc;
    color: #0f172a;
    font-size: 12px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    outline: none;
    width: 175px;
    flex-shrink: 1;
    min-width: 100px;
    box-sizing: border-box;
    transition: all 0.2s;
  }
  .ed-filter-input::placeholder { color: #94a3b8; }
  .ed-filter-input:focus {
    border-color: #d946ef;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
  }
  [data-theme="dark"] .ed-filter-input,
  html[data-theme="dark"] .ed-filter-input {
    background: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  [data-theme="dark"] .ed-filter-input::placeholder,
  html[data-theme="dark"] .ed-filter-input::placeholder { color: #64748b; }
  [data-theme="dark"] .ed-filter-input:focus,
  html[data-theme="dark"] .ed-filter-input:focus {
    background: #0b0e17;
    border-color: #d946ef;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.2);
  }
  .ed-filter-select,
  .ed-sort-select {
    height: 36px;
    padding: 0 28px 0 12px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background-color: #f8fafc;
    color: #0f172a;
    font-size: 12px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    outline: none;
    cursor: pointer;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 14px;
    transition: all 0.2s;
  }
  .ed-sort-select {
    min-width: 150px;
    font-weight: 600;
  }
  .ed-filter-select {
    min-width: 130px;
  }
  .ed-filter-select:focus,
  .ed-sort-select:focus {
    border-color: #d946ef;
    background-color: #ffffff;
    box-shadow: 0 0 0 3px rgba(217, 70, 239, 0.15);
  }
  [data-theme="dark"] .ed-filter-select,
  [data-theme="dark"] .ed-sort-select,
  html[data-theme="dark"] .ed-filter-select,
  html[data-theme="dark"] .ed-sort-select {
    background-color: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  .ed-filter-adv-btn {
    width: auto !important;
    height: 36px !important;
    padding: 0 10px !important;
    gap: 6px !important;
  }
  .ed-filter-adv-btn.is-active {
    background: rgba(56, 189, 248, 0.1) !important;
    border-color: #38bdf8 !important;
    color: #0284c7 !important;
  }
  [data-theme="dark"] .ed-filter-adv-btn.is-active,
  html[data-theme="dark"] .ed-filter-adv-btn.is-active {
    color: #38bdf8 !important;
  }
  .ed-clear-btn {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: #ec4899;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ed-clear-btn:hover {
    background: rgba(244, 114, 182, 0.1);
  }
  .ed-af-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    margin-top: -4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    flex-shrink: 0;
  }
  [data-theme="dark"] .ed-af-panel,
  html[data-theme="dark"] .ed-af-panel {
    background: #131827;
    border-color: #1e2638;
    box-shadow: none;
  }
  .ed-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .ed-af-title {
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
    margin: 0;
  }
  [data-theme="dark"] .ed-af-title,
  html[data-theme="dark"] .ed-af-title { color: #ffffff; }
  .ed-af-close {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 20px;
    cursor: pointer;
  }
  .ed-af-close:hover { color: #0f172a; }
  [data-theme="dark"] .ed-af-close:hover,
  html[data-theme="dark"] .ed-af-close:hover { color: #f8fafc; }
  .ed-af-empty { font-size: 13px; color: #64748b; margin-bottom: 12px; }
  .ed-af-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
  .ed-af-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .ed-af-select, .ed-af-input {
    height: 36px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    color: #0f172a;
    font-size: 13px;
    padding: 0 10px;
    outline: none;
  }
  .ed-af-select:focus, .ed-af-input:focus { border-color: #d946ef; }
  [data-theme="dark"] .ed-af-select,
  [data-theme="dark"] .ed-af-input,
  html[data-theme="dark"] .ed-af-select,
  html[data-theme="dark"] .ed-af-input {
    background: #0b0e17;
    border-color: #263044;
    color: #f8fafc;
  }
  .ed-af-remove {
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
  .ed-af-remove:hover { background: #ef4444; color: #ffffff; }
  .ed-af-actions { display: flex; justify-content: space-between; align-items: center; }
  .ed-af-add-btn {
    background: transparent;
    color: #0284c7;
    border: 1px dashed #38bdf8;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .ed-af-add-btn:hover { background: rgba(56, 189, 248, 0.1); }
  [data-theme="dark"] .ed-af-add-btn,
  html[data-theme="dark"] .ed-af-add-btn { color: #38bdf8; }
  .ed-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .ed-table-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }
  .ed-table-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  [data-theme="dark"] .ed-table-card,
  html[data-theme="dark"] .ed-table-card {
    background: #131827;
    border-color: #1e2638;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
  }
  .ed-meta-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 16px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
    font-size: 12px;
    color: #64748b;
    font-weight: 500;
    flex-shrink: 0;
  }
  [data-theme="dark"] .ed-meta-strip,
  html[data-theme="dark"] .ed-meta-strip {
    background: #131827;
    border-bottom-color: #1e2638;
    color: #94a3b8;
  }
  .ed-table-scroll {
    overflow-x: auto;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }
  .ed-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
  }
  .ed-table thead {
    background: #f1f5f9;
    border-bottom: 1px solid #e2e8f0;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .ed-table th {
    position: sticky;
    top: 0;
    background: #f1f5f9;
    z-index: 10;
    text-align: left;
    padding: 10px 14px;
    font-family: 'Inter', sans-serif !important;
    font-size: 11px !important;
    font-weight: 800 !important;
    text-transform: uppercase;
    letter-spacing: 0.08em !important;
    color: #475569;
    border-bottom: 1px solid #e2e8f0;
    white-space: nowrap;
    user-select: none;
  }
  .ed-table th.sortable { cursor: pointer; }
  .ed-table th.sortable:hover { color: #2563eb; }
  .ed-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
  .ed-table th:last-child { width: 60px; text-align: center; padding-right: 16px; }
  [data-theme="dark"] .ed-table thead,
  [data-theme="dark"] .ed-table th,
  html[data-theme="dark"] .ed-table thead,
  html[data-theme="dark"] .ed-table th {
    background: #0f1422;
    color: #94a3b8;
    border-bottom-color: #1e2638;
  }
  .ed-table tbody tr {
    border-bottom: 1px solid #f1f5f9;
    cursor: pointer;
    transition: background 0.15s ease;
    height: 56px;
    background: #ffffff;
  }
  .ed-table tbody tr:hover { background: #f8fafc; }
  .ed-table tbody tr.selected-row {
    background: #fdf2f8;
    border-left: 3px solid #d946ef;
  }
  [data-theme="dark"] .ed-table tbody tr,
  html[data-theme="dark"] .ed-table tbody tr {
    background: #131827;
    border-bottom-color: #1a2234;
  }
  [data-theme="dark"] .ed-table tbody tr:hover,
  html[data-theme="dark"] .ed-table tbody tr:hover {
    background: #171e30;
  }
  [data-theme="dark"] .ed-table tbody tr.selected-row,
  html[data-theme="dark"] .ed-table tbody tr.selected-row {
    background: #1b1428;
    border-left: 3px solid #d946ef;
  }
  .ed-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #1e293b;
    vertical-align: middle;
  }
  [data-theme="dark"] .ed-table td,
  html[data-theme="dark"] .ed-table td {
    color: #e2e8f0;
  }
  .ed-table td:first-child { padding-left: 16px; padding-right: 0; }
  .ed-table td:last-child { text-align: center; padding-right: 16px; }
  .ed-id-identity {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ed-status-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
    min-width: 82px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .ed-status-imap {
    background: #dbeafe;
    color: #1d4ed8;
    border: 1px solid #93c5fd;
  }
  .ed-status-pop {
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #cbd5e1;
  }
  [data-theme="dark"] .ed-status-imap,
  html[data-theme="dark"] .ed-status-imap {
    background: rgba(59, 130, 246, 0.18);
    color: #60a5fa;
    border-color: rgba(59, 130, 246, 0.35);
  }
  [data-theme="dark"] .ed-status-pop,
  html[data-theme="dark"] .ed-status-pop {
    background: rgba(148, 163, 184, 0.14);
    color: #cbd5e1;
    border-color: rgba(148, 163, 184, 0.25);
  }
  .ed-row-btn {
    border: none;
    background: transparent;
    color: #94a3b8;
    padding: 5px;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }
  .ed-row-btn.is-delete:hover {
    color: #ef4444;
    background: #fee2e2;
  }
  [data-theme="dark"] .ed-row-btn.is-delete:hover,
  html[data-theme="dark"] .ed-row-btn.is-delete:hover {
    background: rgba(239, 68, 68, 0.15);
  }
  .ed-pagination-wrap {
    border-top: 1px solid #e2e8f0;
    background: #ffffff;
    padding: 8px 16px;
  }
  [data-theme="dark"] .ed-pagination-wrap,
  html[data-theme="dark"] .ed-pagination-wrap {
    border-top-color: #1e2638;
    background: #0f1422;
  }
  .ed-empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 56px 20px;
    color: #94a3b8;
    font-size: 13px;
  }
  .ed-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 16px;
    padding: 4px 0;
  }
  .ed-grid-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: var(--clp-card-shadow);
  }
  .ed-grid-card:hover {
    border-color: var(--clp-primary);
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  }
  .ed-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
    gap: 8px;
  }
  .ed-card-avatar-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .ed-card-name {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
    line-height: 1.25;
  }
  .ed-card-subtitle {
    font-size: 12px;
    color: var(--clp-text-muted);
  }
  .ed-card-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
  }
  .ed-card-detail {
    font-size: 12px;
    color: var(--clp-text-muted);
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .ed-card-detail-val {
    font-weight: 600;
    color: var(--clp-text-primary);
  }
  .ed-card-footer {
    margin-top: auto;
    padding-top: 10px;
    border-top: 1px solid var(--clp-border-subtle);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  @media (max-width: 1024px) {
    .ed-filter-card { flex-wrap: wrap; }
    .ed-filter-inputs, .ed-filter-right { width: 100%; flex-wrap: wrap; }
  }
  @media (max-width: 599px) {
    .ed-body { padding: 12px; }
  }
`;

const ListEmailDomain = () => {
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterId, setFilterId] = useState("");
  const [filterProtocol, setFilterProtocol] = useState("all");
  const [sortField, setSortField] = useState("id");
  const [sortDir, setSortDir] = useState("desc");
  const [selected, setSelected] = useState([]);
  const [viewMode, setViewMode] = useState("table");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);

  useDocTypeCustomization(DOCTYPE_LABEL);

  const filterFieldOptions = [
    { value: "domain_name", label: "ID / Domain Name" },
    { value: "incoming_server", label: "Incoming Server" },
    { value: "outgoing_server", label: "Outgoing Server" },
    { value: "protocol", label: "Protocol (IMAP / POP3)" },
  ];

  const operatorOptions = [
    { value: "contains", label: "Contains" },
    { value: "not_contains", label: "Does not contain" },
    { value: "equals", label: "Equals" },
    { value: "not_equals", label: "Not equals" },
    { value: "starts_with", label: "Starts with" },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchDomains = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/email-domains/`);
      setDomains(Array.isArray(response.data) ? response.data : response.data?.data || []);
    } catch (error) {
      console.error("Error fetching email domains:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDomains(true);
  }, [fetchDomains]);

  const getDomainKey = (d) => d.id || d.domain_name;

  const handleDelete = async (e, keyId) => {
    e.stopPropagation();
    if (!(await window.confirm("Are you sure you want to delete this email domain?", DOCTYPE_ID))) {
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/email-domains/${keyId}`);
      setDomains((prev) => prev.filter((domain) => getDomainKey(domain) !== keyId));
      setSelected((prev) => prev.filter((x) => x !== keyId));
      window.alert("Email Domain Deleted Successfully!", DOCTYPE_ID);
    } catch (error) {
      console.error("Error deleting domain:", error);
      window.alert(error.response?.data?.detail || "Failed to delete domain", DOCTYPE_ID);
    }
  };

  const handleDeleteSelected = async () => {
    if (
      !(await window.confirm(
        `Are you sure you want to delete ${selected.length} selected email domains?`,
        DOCTYPE_ID
      ))
    ) {
      return;
    }
    try {
      await Promise.all(selected.map((keyId) => axios.delete(`${API_BASE_URL}/email-domains/${keyId}`)));
      setDomains((prev) => prev.filter((d) => !selected.includes(getDomainKey(d))));
      setSelected([]);
      window.alert("Selected Email Domains Deleted Successfully!", DOCTYPE_ID);
    } catch (error) {
      console.error("Error deleting selected domains:", error);
      window.alert(error.response?.data?.detail || "Failed to delete some email domains.", DOCTYPE_ID);
    }
  };

  const handleAddAdvFilter = () => {
    setAdvancedFilters((prev) => [
      ...prev,
      { field: "domain_name", operator: "contains", value: "" },
    ]);
  };

  const handleAdvFilterChange = (idx, key, val) => {
    setAdvancedFilters((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: val };
      if (key === "field") next[idx].value = "";
      return next;
    });
  };

  const handleRemoveAdvFilter = (idx) => {
    setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx));
  };

  const filtered = domains
    .filter((d) => {
      const domainLabel = d.domain_name || String(d.id || "");
      const protocol = d.use_imap ? "IMAP" : "POP3 / SMTP";

      if (filterProtocol === "imap" && !d.use_imap) return false;
      if (filterProtocol === "standard" && d.use_imap) return false;

      if (filterId) {
        const q = filterId.toLowerCase();
        const matchesId =
          domainLabel.toLowerCase().includes(q) ||
          String(d.id || "").toLowerCase().includes(q) ||
          (d.incoming_server || "").toLowerCase().includes(q) ||
          (d.outgoing_server || "").toLowerCase().includes(q);
        if (!matchesId) return false;
      }

      return advancedFilters.every((af) => {
        const raw =
          af.field === "protocol"
            ? protocol
            : af.field === "domain_name"
              ? domainLabel
              : d[af.field] ?? "";
        const sVal = String(raw).toLowerCase();
        const tVal = String(af.value || "").toLowerCase();
        if (!tVal) return true;
        if (af.operator === "contains") return sVal.includes(tVal);
        if (af.operator === "not_contains") return !sVal.includes(tVal);
        if (af.operator === "equals") return sVal === tVal;
        if (af.operator === "not_equals") return sVal !== tVal;
        if (af.operator === "starts_with") return sVal.startsWith(tVal);
        return true;
      });
    })
    .sort((a, b) => {
      let av = a[sortField];
      let bv = b[sortField];
      if (sortField === "id") {
        const na = Number(av || 0);
        const nb = Number(bv || 0);
        if (!Number.isNaN(na) && !Number.isNaN(nb)) {
          return sortDir === "asc" ? na - nb : nb - na;
        }
      }
      const sa = (av ?? "").toString().toLowerCase();
      const sb = (bv ?? "").toString().toLowerCase();
      return sortDir === "asc" ? sa.localeCompare(sb) : sb.localeCompare(sa);
    });

  const paginatedDomains = paginateItems(filtered, __pgPage, __pgSize);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <span style={{ color: "#94a3b8", fontSize: 10 }}> ↕</span>;
    return <span style={{ color: "#2563eb", fontSize: 10 }}>{sortDir === "asc" ? " ↑" : " ↓"}</span>;
  };

  const toggleSelect = (keyId) =>
    setSelected((s) => (s.includes(keyId) ? s.filter((x) => x !== keyId) : [...s, keyId]));
  const toggleAll = () =>
    setSelected(
      selected.length === filtered.length && filtered.length > 0
        ? []
        : filtered.map((d) => getDomainKey(d))
    );

  const getInitials = (d) => {
    const src = String(d.domain_name || d.id || "ED").trim();
    return src.slice(0, 2).toUpperCase();
  };

  const hasBasicFilter = Boolean(filterId || filterProtocol !== "all");

  const kanbanColumns = [
    { key: "IMAP Enabled", items: filtered.filter((d) => Boolean(d.use_imap)) },
    { key: "Standard POP3 / SMTP", items: filtered.filter((d) => !d.use_imap) },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="clp-page ed-shell" data-doctype={DOCTYPE_ID}>
        <div className="ed-body">
          {/* Top Toolbar */}
          <div className="ed-toolbar">
            <div className="ed-title-wrap">
              <h1 className="ed-page-title clp-jl-title">
                {pluralize(getDoctypeAlias(DOCTYPE_LABEL))}
              </h1>
              <p className="ed-page-subtitle clp-jl-subtitle">
                Manage and track your email domains
              </p>
            </div>

            <div className="ed-toolbar-actions">
              <select
                className="ed-view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                aria-label="View Mode"
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="ed-icon-btn"
                onClick={() => fetchDomains(true)}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="ed-icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Options"
                >
                  <MoreHorizontal size={16} />
                </button>
                {showMoreMenu && (
                  <div className="clp-more-dropdown-menu">
                    {viewMode === "report" && (
                      <div
                        role="button"
                        tabIndex={0}
                        className="clp-more-dropdown-item"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowExportModal(true);
                        }}
                      >
                        <span>⤓ Export Report</span>
                      </div>
                    )}
                    <div
                      role="button"
                      tabIndex={0}
                      className="clp-more-dropdown-item"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowCustomizeModal(true);
                      }}
                    >
                      <Settings size={14} />
                      <span>Customize Form</span>
                    </div>
                  </div>
                )}
              </div>

              {selected.length > 0 && (
                <button
                  type="button"
                  className="ed-delete-pill"
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={13} />
                  Delete Selected ({selected.length})
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => navigate("/email-domain/new")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Email Domain
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="ed-filter-card">
            <div className="ed-filter-inputs">
              <input
                type="text"
                className="ed-filter-input"
                placeholder="ID"
                value={filterId}
                onChange={(e) => {
                  setFilterId(e.target.value);
                  __setPgPage(1);
                }}
              />
              <select
                className="ed-filter-select"
                value={filterProtocol}
                onChange={(e) => {
                  setFilterProtocol(e.target.value);
                  __setPgPage(1);
                }}
              >
                <option value="all">All Protocols</option>
                <option value="imap">IMAP</option>
                <option value="standard">POP3 / SMTP</option>
              </select>

              {hasBasicFilter && (
                <button
                  type="button"
                  className="ed-clear-btn"
                  onClick={() => {
                    setFilterId("");
                    setFilterProtocol("all");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="ed-filter-right">
              <select
                className="ed-sort-select"
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
                aria-label="Sort Email Domains"
              >
                <option value="id">Last Updated On</option>
                <option value="domain_name">Domain Name</option>
                <option value="incoming_server">Incoming Server</option>
                <option value="outgoing_server">Outgoing Server</option>
              </select>

              <button
                type="button"
                className={`ed-icon-btn ed-filter-adv-btn ${showAdvancedFilters || advancedFilters.length > 0 ? "is-active" : ""
                  }`}
                title="Advanced Filters"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span style={{ fontSize: "12px", fontWeight: 600 }}>
                  Filter {advancedFilters.length > 0 ? `(${advancedFilters.length})` : ""}
                </span>
              </button>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="ed-af-panel">
              <div className="ed-af-header">
                <h3 className="ed-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="ed-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ×
                </button>
              </div>
              <div>
                {advancedFilters.length === 0 ? (
                  <div className="ed-af-empty">No advanced filters applied. Add one below.</div>
                ) : (
                  <div className="ed-af-list">
                    {advancedFilters.map((af, idx) => (
                      <div key={idx} className="ed-af-row">
                        <select
                          className="ed-af-select"
                          value={af.field}
                          onChange={(e) => handleAdvFilterChange(idx, "field", e.target.value)}
                        >
                          {filterFieldOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <select
                          className="ed-af-select"
                          value={af.operator}
                          onChange={(e) => handleAdvFilterChange(idx, "operator", e.target.value)}
                        >
                          {operatorOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          className="ed-af-input"
                          value={af.value}
                          onChange={(e) => handleAdvFilterChange(idx, "value", e.target.value)}
                          placeholder="Value..."
                        />
                        <button
                          type="button"
                          className="ed-af-remove"
                          onClick={() => handleRemoveAdvFilter(idx)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="ed-af-actions">
                  <button type="button" className="ed-af-add-btn" onClick={handleAddAdvFilter}>
                    + Add a Filter
                  </button>
                  {advancedFilters.length > 0 && (
                    <button
                      type="button"
                      className="ed-af-clear-btn"
                      onClick={() => setAdvancedFilters([])}
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="ed-table-wrapper">
            {loading ? (
              <div className="ed-table-card">
                <div className="ed-empty-state">Loading email domains...</div>
              </div>
            ) : viewMode === "kanban" ? (
              <div className="clp-kanban-board">
                {kanbanColumns.map((col) => (
                  <div key={col.key} className="clp-kanban-col">
                    <div className="clp-kanban-col-header">
                      <span>{col.key}</span>
                      <span className="clp-kanban-count">{col.items.length}</span>
                    </div>
                    <div className="clp-kanban-cards">
                      {col.items.length === 0 ? (
                        <div className="clp-kanban-empty">No email domains</div>
                      ) : (
                        col.items.map((domain) => {
                          const keyId = getDomainKey(domain);
                          return (
                            <div
                              key={keyId}
                              className="clp-kanban-card"
                              onClick={() => navigate(`/email-domain/${keyId}`)}
                            >
                              <div className="clp-kanban-card-top">
                                <span className="clp-kanban-card-title">
                                  {domain.domain_name || domain.id}
                                </span>
                                <span
                                  className={`ed-status-badge ${domain.use_imap ? "ed-status-imap" : "ed-status-pop"
                                    }`}
                                >
                                  {domain.use_imap ? "IMAP" : "Standard"}
                                </span>
                              </div>
                              <div className="clp-kanban-card-meta">
                                {domain.incoming_server || "—"} → {domain.outgoing_server || "—"}
                              </div>
                              <div className="clp-kanban-card-foot">
                                <span className="clp-jl-id-code">#{domain.id || domain.domain_name}</span>
                                <button
                                  type="button"
                                  className="ed-row-btn is-delete"
                                  onClick={(e) => handleDelete(e, keyId)}
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : viewMode === "report" ? (
              <div className="clp-report-container">
                <div className="clp-report-toolbar">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    Email Domains Report ({filtered.length})
                  </span>
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    style={{ height: 32, padding: "0 12px", fontSize: 12 }}
                    onClick={() => setShowExportModal(true)}
                  >
                    ⤓ Export Report
                  </button>
                </div>
                <div className="clp-report-scroll">
                  <table className="clp-report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Domain Name</th>
                        <th>Incoming Server</th>
                        <th>Outgoing Server</th>
                        <th>IMAP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="clp-kanban-empty">
                            No Email Domains found
                          </td>
                        </tr>
                      ) : (
                        filtered.map((domain) => {
                          const keyId = getDomainKey(domain);
                          return (
                            <tr key={keyId} onClick={() => navigate(`/email-domain/${keyId}`)}>
                              <td>#{domain.id || domain.domain_name}</td>
                              <td style={{ fontWeight: 600 }}>{domain.domain_name || domain.id}</td>
                              <td>{domain.incoming_server || "—"}</td>
                              <td>{domain.outgoing_server || "—"}</td>
                              <td>{domain.use_imap ? "Yes" : "No"}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : viewMode === "card" ? (
              <div className="ed-card-grid">
                {paginatedDomains.length === 0 ? (
                  <div className="ed-table-card" style={{ gridColumn: "1 / -1" }}>
                    <div className="ed-empty-state">
                      <span>No Email Domains found</span>
                      <button
                        type="button"
                        className="primary-btn-3d clp-save-btn-compact"
                        onClick={() => navigate("/email-domain/new")}
                      >
                        <div className="button-outer">
                          <div className="button-inner">
                            <span>
                              <Plus size={14} strokeWidth={2.5} />
                              Add Email Domain
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  paginatedDomains.map((domain) => {
                    const keyId = getDomainKey(domain);
                    return (
                      <div
                        key={keyId}
                        className="ed-grid-card"
                        onClick={() => navigate(`/email-domain/${keyId}`)}
                      >
                        <div className="ed-card-header">
                          <div className="ed-card-avatar-wrap">
                            <div className="clp-jl-avatar">{getInitials(domain)}</div>
                            <div>
                              <div className="ed-card-name">
                                {domain.domain_name || domain.id}
                              </div>
                              <div className="ed-card-subtitle">Email Domain</div>
                            </div>
                          </div>
                          <span
                            className={`ed-status-badge ${domain.use_imap ? "ed-status-imap" : "ed-status-pop"
                              }`}
                          >
                            {domain.use_imap ? "IMAP" : "Standard"}
                          </span>
                        </div>
                        <div className="ed-card-body">
                          <div className="ed-card-detail">
                            <span>Incoming:</span>
                            <span className="ed-card-detail-val">
                              {domain.incoming_server || "—"}
                            </span>
                          </div>
                          <div className="ed-card-detail">
                            <span>Outgoing:</span>
                            <span className="ed-card-detail-val">
                              {domain.outgoing_server || "—"}
                            </span>
                          </div>
                        </div>
                        <div className="ed-card-footer">
                          <span className="clp-jl-id-code">#{domain.id || domain.domain_name}</span>
                          <button
                            type="button"
                            className="ed-row-btn is-delete"
                            onClick={(e) => handleDelete(e, keyId)}
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="ed-table-card">
                <div className="ed-meta-strip">
                  <span>
                    {filtered.length} of {domains.length} records
                    {selected.length > 0 && (
                      <span style={{ color: "#2563eb", marginLeft: 8, fontWeight: 600 }}>
                        ({selected.length} selected)
                      </span>
                    )}
                  </span>
                </div>

                {filtered.length === 0 ? (
                  <div className="ed-empty-state">
                    <svg
                      width="40"
                      height="40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <line x1="3" y1="12" x2="21" y2="12" />
                      <path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z" />
                    </svg>
                    <span>No Email Domains found</span>
                    <button
                      type="button"
                      className="primary-btn-3d clp-save-btn-compact"
                      onClick={() => navigate("/email-domain/new")}
                    >
                      <div className="button-outer">
                        <div className="button-inner">
                          <span>
                            <Plus size={14} strokeWidth={2.5} />
                            Add Email Domain
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="ed-table-scroll">
                    <table className="ed-table">
                      <thead>
                        <tr>
                          <th>
                            <input
                              type="checkbox"
                              className="clp-jl-checkbox"
                              checked={selected.length === filtered.length && filtered.length > 0}
                              onChange={toggleAll}
                            />
                          </th>
                          <th className="sortable" onClick={() => toggleSort("domain_name")}>
                            ID {renderSortIcon("domain_name")}
                          </th>
                          <th className="sortable" onClick={() => toggleSort("incoming_server")}>
                            Incoming Server {renderSortIcon("incoming_server")}
                          </th>
                          <th className="sortable" onClick={() => toggleSort("outgoing_server")}>
                            Outgoing Server {renderSortIcon("outgoing_server")}
                          </th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedDomains.map((domain) => {
                          const keyId = getDomainKey(domain);
                          return (
                            <tr
                              key={keyId}
                              className={selected.includes(keyId) ? "selected-row" : ""}
                              onClick={() => navigate(`/email-domain/${keyId}`)}
                            >
                              <td onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="clp-jl-checkbox"
                                  checked={selected.includes(keyId)}
                                  onChange={() => toggleSelect(keyId)}
                                />
                              </td>
                              <td>
                                <div className="ed-id-identity">
                                  <div className="clp-jl-avatar">{getInitials(domain)}</div>
                                  <span className="clp-jl-name">
                                    {domain.id || domain.domain_name}
                                  </span>
                                </div>
                              </td>
                              <td>
                                <span className="clp-jl-text">{domain.incoming_server || "—"}</span>
                              </td>
                              <td>
                                <span className="clp-jl-text">{domain.outgoing_server || "—"}</span>
                              </td>
                              <td onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  className="ed-row-btn is-delete"
                                  onClick={(e) => handleDelete(e, keyId)}
                                  title="Delete"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="ed-pagination-wrap">
                  <PaginationBar
                    totalItems={(filtered || []).length}
                    currentPage={__pgPage}
                    pageSize={__pgSize}
                    onPageChange={__setPgPage}
                    onPageSizeChange={__setPgSize}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
      />

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Email Domains Report"
        data={filtered}
        columns={[
          { key: "id", label: "ID" },
          { key: "domain_name", label: "Domain Name" },
          { key: "incoming_server", label: "Incoming Server" },
          { key: "incoming_port", label: "Incoming Port" },
          { key: "outgoing_server", label: "Outgoing Server" },
          { key: "outgoing_port", label: "Outgoing Port" },
          { key: "use_imap", label: "Use IMAP" },
        ]}
      />
    </>
  );
};

export default ListEmailDomain;
