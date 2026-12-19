import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { PermissionGuard } from '../PermissionGuard';
import {
  FileSpreadsheet,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Trash2
} from 'lucide-react';
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import { confirmAction } from "../../utils/crmConfirm";

const ListDataImport = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [imports, setImports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  // Filter states
  const [searchId, setSearchId] = useState('');
  const [searchDoctype, setSearchDoctype] = useState('');

  const dataImportCustom = useDocTypeCustomization("Data Import");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadImports = useCallback(async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.get(`${API_BASE_URL}/data-imports`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return Array.isArray(res.data) ? res.data : (res.data?.data || []);
    } catch (error) {
      console.error("Error fetching data imports:", error);
      return null;
    }
  }, []);

  const fetchImports = useCallback(async () => {
    setLoading(true);
    const data = await loadImports();
    if (data !== null) {
      setImports(data);
    }
    setLoading(false);
  }, [loadImports]);

  useEffect(() => {
    let active = true;
    loadImports().then((data) => {
      if (!active) return;
      if (data !== null) {
        setImports(data);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadImports]);

  const filteredImports = imports.filter((item) => {
    const matchId = !searchId || String(item.id || '').toLowerCase().includes(searchId.toLowerCase());
    const matchDoctype = !searchDoctype || String(item.document_type || '').toLowerCase().includes(searchDoctype.toLowerCase());
    return matchId && matchDoctype;
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredImports.map((item) => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (e, id) => {
    e.stopPropagation();
    if (e.target.checked) {
      setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setSelectedIds((prev) => prev.filter((selectedId) => selectedId !== id));
    }
  };

  const handleBulkDelete = async () => {
    const confirmed = await confirmAction(
      `Are you sure you want to delete ${selectedIds.length} data import(s)?`,
      { title: "Confirm Deletion", doctype: "DataImport", isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      await Promise.all(
        selectedIds.map((id) =>
          axios.delete(`${API_BASE_URL}/data-imports/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );
      setSelectedIds([]);
      await fetchImports();
      window.alert("Selected Data Imports Deleted Successfully!", "DataImport");
    } catch (error) {
      console.error("Error deleting selected data imports:", error);
      window.alert("Failed to delete selected data imports.", "DataImport");
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    const confirmed = await confirmAction(
      "Are you sure you want to delete this data import?",
      { title: "Confirm Deletion", doctype: "DataImport", isDestructive: true }
    );
    if (!confirmed) return;
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      await axios.delete(`${API_BASE_URL}/data-imports/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchImports();
      window.alert("Data Import Deleted Successfully!", "DataImport");
    } catch (error) {
      console.error("Error deleting data import:", error);
      window.alert("Failed to delete data import.", "DataImport");
    }
  };

  const handleExportCsv = () => {
    const headers = ["ID", "Status", "Document Type", "Import Type", "Import File", "Time Taken"];
    const rows = filteredImports.map((item) => [
      item.id ?? "",
      item.status ?? "Unknown",
      item.document_type ?? "",
      item.import_type ?? "",
      item.file_path ? item.file_path.split('/').pop().split('\\').pop() : (item.google_sheets_url ? 'Google Sheets' : 'None'),
      item.time_taken || '0s'
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "data_imports.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Mapping Pending':
      case 'Partial Success':
        return <span className="di-status-badge clp-jl-status-badge di-status-light-orange">{status}</span>;
      case 'Pending':
      case 'In Progress':
        return <span className="di-status-badge clp-jl-status-badge di-status-orange">{status}</span>;
      case 'Success':
        return <span className="di-status-badge clp-jl-status-badge di-status-green">{status}</span>;
      case 'Failed':
        return <span className="di-status-badge clp-jl-status-badge di-status-red">{status}</span>;
      default:
        return <span className="di-status-badge clp-jl-status-badge di-status-neutral">{status || 'Unknown'}</span>;
    }
  };

  const hasActiveFilters = Boolean(searchId || searchDoctype);
  const paginatedImports = paginateItems(filteredImports, __pgPage, __pgSize);

  const css = `
    .di-shell {
      height: 100%;
      min-height: 100%;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .di-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--clp-bg);
      padding: 20px 24px;
      gap: 14px;
      min-width: 0;
      height: 100%;
      box-sizing: border-box;
    }

    /* Action Bar matching Journal & Opportunity Types */
    .di-action-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: transparent;
      padding: 0;
      min-height: 48px;
      flex-shrink: 0;
      gap: 12px;
    }
    .di-header-titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    h1.di-page-title,
    .di-page-title {
      font-family: 'Sora', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.45;
      margin: 0 0 4px 0;
    }
    [data-theme="dark"] h1.di-page-title,
    html[data-theme="dark"] h1.di-page-title,
    [data-theme="dark"] .di-page-title,
    html[data-theme="dark"] .di-page-title {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .di-page-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.45;
      margin: 0;
    }
    [data-theme="dark"] .di-page-subtitle,
    html[data-theme="dark"] .di-page-subtitle {
      font-size: 13px;
      color: #94a3b8;
    }
    .di-action-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .di-view-dropdown {
      height: 30px;
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-input-border);
      border-radius: 8px;
      padding: 0 10px;
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-text-primary);
      cursor: pointer;
      outline: none;
      transition: all 0.2s;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      font-family: var(--clp-font-family);
    }
    .di-view-dropdown:hover {
      border-color: var(--clp-input-hover);
      background: var(--clp-card-subtle);
    }
    .di-icon-btn,
    .di-shell .universal-customize-col-btn {
      width: 30px !important;
      height: 30px !important;
      background: var(--clp-card-bg) !important;
      border: 1px solid var(--clp-input-border) !important;
      cursor: pointer;
      color: var(--clp-text-secondary) !important;
      padding: 0 !important;
      border-radius: 8px !important;
      transition: all 0.2s;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-sizing: border-box;
      flex-shrink: 0;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .di-icon-btn:hover,
    .di-shell .universal-customize-col-btn:hover {
      background: var(--clp-card-subtle) !important;
      color: var(--clp-text-primary) !important;
      border-color: var(--clp-input-hover) !important;
    }
    .di-more-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      background: var(--clp-header-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-elevated-shadow);
      z-index: 100;
      min-width: 170px;
      overflow: hidden;
      padding: 4px;
    }
    .di-more-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 9px 12px;
      background: transparent;
      border: none;
      border-radius: 8px;
      text-align: left;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      color: var(--clp-text-primary);
      transition: background 0.15s ease;
      font-family: var(--clp-font-family);
    }
    .di-more-item:hover {
      background: var(--clp-card-subtle);
    }
    .di-delete-pill {
      height: 30px;
      background: #ef4444;
      color: #ffffff;
      padding: 0 12px;
      border-radius: 9999px;
      border: none;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      box-shadow: 0 8px 16px -4px rgba(239, 68, 68, 0.35);
      white-space: nowrap;
    }
    .di-delete-pill:hover { background: #dc2626; }

    /* 3D Primary Button matching Lead & Journal Add Button */
    html[data-theme="light"] .di-shell .primary-btn-3d,
    [data-theme="light"] .di-shell .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.35) !important;
      box-shadow:
        -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
        0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
    }
    html[data-theme="light"] .di-shell .primary-btn-3d .button-outer,
    [data-theme="light"] .di-shell .primary-btn-3d .button-outer {
      box-shadow:
        0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
        0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
        0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
    }
    html[data-theme="light"] .di-shell .primary-btn-3d .button-inner,
    [data-theme="light"] .di-shell .primary-btn-3d .button-inner {
      height: 30px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }
    html[data-theme="light"] .di-shell .primary-btn-3d .button-inner span,
    [data-theme="light"] .di-shell .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
    }

    /* Filter Bar */
    .di-filter-bar {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 8px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: nowrap;
      gap: 10px;
      min-height: 52px;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
      flex-shrink: 0;
    }
    .di-filter-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      flex: 1;
      min-width: 0;
    }
    .di-filter-input {
      height: 36px;
      border: 1px solid var(--clp-input-border);
      border-radius: 8px;
      font-size: 12px;
      font-weight: 500;
      font-family: var(--clp-font-family);
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
      outline: none;
      transition: all 0.18s ease;
      box-sizing: border-box;
      padding: 0 12px;
      width: 230px;
      max-width: 100%;
    }
    .di-filter-input::placeholder {
      color: var(--clp-text-muted);
    }
    .di-filter-input:focus {
      background: var(--clp-input-bg);
      border-color: var(--clp-primary);
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
    }
    .di-filter-tools {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .di-clear-btn {
      height: 30px;
      background: transparent;
      border: none;
      color: var(--clp-primary);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      padding: 0 8px;
      border-radius: 6px;
      white-space: nowrap;
    }
    .di-clear-btn:hover {
      background: var(--clp-primary-tint);
    }
    .di-filter-btn {
      height: 30px;
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-input-border);
      border-radius: 8px;
      padding: 0 11px;
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-text-primary);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.18s ease;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      font-family: var(--clp-font-family);
    }
    .di-filter-btn:hover {
      background: var(--clp-card-subtle);
      border-color: var(--clp-input-hover);
    }

    /* Table Card */
    .di-table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .di-table-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 14px;
      box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
    }
    .di-table-scroll {
      overflow-x: auto;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .di-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
    }
    .di-table thead {
      background: #f1f5f9;
      border-bottom: 1px solid var(--clp-border);
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .di-table th {
      position: sticky;
      top: 0;
      background: #f1f5f9;
      z-index: 10;
      padding: 10px 16px;
      text-align: left;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #475569;
      border-bottom: 1px solid var(--clp-border);
    }
    .di-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .di-table th:last-child { text-align: right; padding-right: 16px; }
    [data-theme="dark"] .di-table thead,
    [data-theme="dark"] .di-table th,
    html[data-theme="dark"] .di-table thead,
    html[data-theme="dark"] .di-table th {
      background: #0f1422;
      color: #94a3b8;
      border-bottom-color: #1e2638;
    }
    .di-table tbody tr {
      border-bottom: 1px solid var(--clp-border-subtle);
      transition: background 0.15s ease;
      cursor: pointer;
      height: 56px;
      background: var(--clp-card-bg);
    }
    .di-table tbody tr:hover {
      background: var(--clp-card-subtle);
    }
    .di-table tbody tr.selected-row {
      background: var(--clp-primary-tint);
    }
    .di-table tbody tr:last-child {
      border-bottom: none;
    }
    .di-table td {
      padding: 10px 16px;
      font-size: 13px;
      color: var(--clp-text-primary);
      vertical-align: middle;
    }
    .di-table td:first-child { padding-left: 16px; padding-right: 0; }
    .di-table td:last-child { text-align: right; padding-right: 16px; }

    .di-checkbox {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      accent-color: var(--clp-primary);
      cursor: pointer;
      vertical-align: middle;
    }

    .di-id-identity {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .di-shell .di-type-badge {
      width: 32px !important;
      min-width: 32px !important;
      max-width: 32px !important;
      height: 32px !important;
      padding: 0 !important;
      border-radius: 8px;
      background: var(--clp-primary-tint);
      color: var(--clp-primary);
      border: 1px solid var(--clp-border);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      flex: 0 0 32px;
    }

    .di-status-badge {
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11.5px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      line-height: 1.4;
    }
    .di-status-orange {
      background: #FEF3C7;
      color: #92400E;
    }
    .di-status-light-orange {
      background: #FFFBEB;
      color: #B45309;
    }
    .di-status-green {
      background: var(--clp-primary-tint);
      color: var(--clp-primary);
    }
    .di-status-red {
      background: #FEE2E2;
      color: #B91C1C;
    }
    .di-status-neutral {
      background: var(--clp-card-subtle);
      color: var(--clp-text-secondary);
    }
    [data-theme="dark"] .di-status-orange,
    html[data-theme="dark"] .di-status-orange {
      background: rgba(245, 158, 11, 0.16);
      color: #fbbf24;
    }
    [data-theme="dark"] .di-status-light-orange,
    html[data-theme="dark"] .di-status-light-orange {
      background: rgba(251, 191, 36, 0.12);
      color: #fcd34d;
    }
    [data-theme="dark"] .di-status-red,
    html[data-theme="dark"] .di-status-red {
      background: rgba(239, 68, 68, 0.16);
      color: #f87171;
    }

    .di-action-cell {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
    }
    .di-row-btn {
      width: 30px;
      height: 30px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--clp-text-muted);
      transition: all 0.15s ease;
      border: none;
      background: transparent;
      cursor: pointer;
    }
    .di-row-btn:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
    }
    .di-row-btn.is-delete:hover {
      background: rgba(239, 68, 68, 0.12);
      color: #ef4444;
    }

    .di-loading-box {
      padding: 64px 20px;
      text-align: center;
      color: var(--clp-text-secondary);
      font-size: 13px;
      font-weight: 600;
    }
    .di-spinner {
      width: 34px;
      height: 34px;
      border: 3px solid var(--clp-border);
      border-top-color: var(--clp-primary);
      border-radius: 50%;
      animation: diSpin 0.8s linear infinite;
      margin: 0 auto 14px;
    }
    @keyframes diSpin { to { transform: rotate(360deg); } }

    .di-empty-state {
      padding: 60px 20px;
      text-align: center;
      color: var(--clp-text-muted);
      font-size: 13.5px;
      font-weight: 500;
    }
    .di-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 14px;
      overflow-y: auto;
      padding: 2px;
    }
    .di-import-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--clp-card-shadow);
    }
    .di-import-card:hover {
      transform: translateY(-2px);
      border-color: var(--clp-primary);
      box-shadow: var(--clp-card-elevated-shadow);
    }
    .di-pagination-wrap {
      border-top: 1px solid var(--clp-border);
      background: var(--clp-card-bg);
      padding: 6px 14px;
    }

    @media (max-width: 1024px) {
      .di-filter-bar { flex-wrap: wrap; }
      .di-filter-input { flex: 1; min-width: 170px; width: auto; }
      [data-theme="dark"] h1.di-page-title,
      html[data-theme="dark"] h1.di-page-title,
      [data-theme="dark"] .di-page-title,
      html[data-theme="dark"] .di-page-title { font-size: 20px; }
      [data-theme="dark"] .di-page-subtitle,
      html[data-theme="dark"] .di-page-subtitle { font-size: 12px; }
    }
    @media (max-width: 768px) {
      .di-main { padding: 12px 10px; gap: 10px; }
      .di-action-bar { flex-direction: row; align-items: center; flex-wrap: wrap; }
    }
    @media (max-width: 599px) {
      .di-main { padding: 10px 8px; gap: 10px; }
      h1.di-page-title,
      .di-page-title { font-size: 18px; }
      .di-page-subtitle { font-size: 11px; }
      [data-theme="dark"] h1.di-page-title,
      html[data-theme="dark"] h1.di-page-title,
      [data-theme="dark"] .di-page-title,
      html[data-theme="dark"] .di-page-title { font-size: 17px; }
      [data-theme="dark"] .di-page-subtitle,
      html[data-theme="dark"] .di-page-subtitle { font-size: 11px; }
      .di-filter-bar { padding: 10px; }
      .di-table th { padding: 8px 10px; font-size: 10px; }
      .di-table td { padding: 8px 10px; font-size: 12px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page di-shell" data-doctype="DataImport">
        <main className="di-main">
          {/* Header */}
          <div className="page-action-bar di-action-bar">
            <div className="di-header-titles">
              <h1 className="di-page-title">Data Import</h1>
              <span className="di-page-subtitle">Manage and track your data imports</span>
            </div>

            <div className="action-group di-action-group">
              {selectedIds.length > 0 && (
                <PermissionGuard doctype="DataImport" action="delete">
                  <button
                    type="button"
                    className="di-delete-pill"
                    onClick={handleBulkDelete}
                  >
                    <Trash2 size={13} />
                    Delete Selected ({selectedIds.length})
                  </button>
                </PermissionGuard>
              )}

              <select
                className="di-view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="di-icon-btn"
                onClick={fetchImports}
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="di-icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Actions"
                >
                  <MoreHorizontal size={14} />
                </button>
                {showMoreMenu && (
                  <div className="di-more-dropdown">
                    {viewMode === 'report' && (
                      <button
                        type="button"
                        className="di-more-item"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowExportModal(true);
                        }}
                      >
                        <span>⤓ Export Report</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="di-more-item"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowCustomizeModal(true);
                      }}
                    >
                      <Settings size={14} />
                      <span>Customize</span>
                    </button>
                  </div>
                )}
              </div>

              <PermissionGuard doctype="DataImport" action="create">
                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={() => navigate('/data-import/new')}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>
                        <Plus size={13} strokeWidth={2.5} />
                        Add Data Import
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="di-filter-bar">
            <div className="di-filter-left">
              <input
                type="text"
                className="di-filter-input"
                placeholder="ID"
                value={searchId}
                onChange={(e) => { setSearchId(e.target.value); __setPgPage(1); }}
              />
              <input
                type="text"
                className="di-filter-input"
                placeholder="Reference Document Type"
                value={searchDoctype}
                onChange={(e) => { setSearchDoctype(e.target.value); __setPgPage(1); }}
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  className="di-clear-btn"
                  onClick={() => {
                    setSearchId('');
                    setSearchDoctype('');
                    __setPgPage(1);
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            <div className="di-filter-tools">
              <button
                type="button"
                className="di-filter-btn"
                onClick={() => {
                  if (hasActiveFilters) {
                    setSearchId('');
                    setSearchDoctype('');
                    __setPgPage(1);
                  }
                }}
              >
                <SlidersHorizontal size={13} />
                <span>Filter</span>
              </button>
              <button
                type="button"
                className="di-icon-btn"
                title="Export CSV"
                onClick={handleExportCsv}
              >
                <FileSpreadsheet size={14} />
              </button>
            </div>
          </div>

          {/* Table or Card View */}
          <div className="di-table-wrapper">
            {viewMode === 'kanban' ? (
              <div className="clp-kanban-board">
                {(() => {
                  const baseStatuses = ['Pending', 'In Progress', 'Success', 'Partial Success', 'Failed'];
                  const groups = baseStatuses.reduce((acc, st) => {
                    acc[st] = filteredImports.filter(item => (item.status || 'Pending').toLowerCase() === st.toLowerCase());
                    return acc;
                  }, {});
                  const otherImports = filteredImports.filter(
                    item => !baseStatuses.some(st => st.toLowerCase() === (item.status || 'Pending').toLowerCase())
                  );
                  if (otherImports.length > 0) groups.Other = otherImports;
                  return Object.entries(groups).map(([st, list]) => (
                    <div key={st} className="clp-kanban-column">
                      <div className="clp-kanban-column-header">
                        <span>{st}</span>
                        <span className="clp-kanban-count">{list.length}</span>
                      </div>
                      <div className="clp-kanban-cards">
                        {list.length === 0 ? (
                          <div className="clp-kanban-empty">No imports</div>
                        ) : (
                          list.map((item) => (
                            <div
                              key={item.id}
                              className="clp-kanban-card"
                              onClick={() => navigate(`/data-import/${item.id}`)}
                            >
                              <div className="clp-kanban-card-header">
                                <div className="clp-kanban-card-content">
                                  <div className="clp-kanban-card-title">
                                    #{item.id} · {item.document_type || 'Data Import'}
                                  </div>
                                  <div className="clp-kanban-card-meta">
                                    {item.import_type || '-'} · {item.file_path ? item.file_path.split('/').pop().split('\\').pop() : (item.google_sheets_url ? 'Google Sheets' : 'No file')}
                                  </div>
                                  <div className="clp-kanban-card-value">
                                    Time Taken: {item.time_taken || '0s'}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="di-row-btn is-delete"
                                  onClick={(e) => handleDelete(e, item.id)}
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            ) : viewMode === 'report' ? (
              <div className="clp-report-container">
                <div className="clp-report-toolbar">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    Data Import Report ({filteredImports.length})
                  </span>
                  <button
                    type="button"
                    className="clp-btn clp-btn-ghost"
                    style={{ height: 32, padding: '0 12px', fontSize: 12 }}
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
                        <th>Status</th>
                        <th>Document Type</th>
                        <th>Import Type</th>
                        <th>Import File</th>
                        <th>Time Taken</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredImports.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="clp-kanban-empty">No data imports found.</td>
                        </tr>
                      ) : (
                        filteredImports.map((item) => (
                          <tr key={item.id} onClick={() => navigate(`/data-import/${item.id}`)}>
                            <td>#{item.id}</td>
                            <td>{getStatusBadge(item.status)}</td>
                            <td style={{ fontWeight: 600 }}>{item.document_type || '-'}</td>
                            <td>{item.import_type || '-'}</td>
                            <td>
                              {item.file_path ? item.file_path.split('/').pop().split('\\').pop() : (item.google_sheets_url ? 'Google Sheets' : 'None')}
                            </td>
                            <td>{item.time_taken || '0s'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : viewMode === 'card' ? (
              <div className="di-card-grid">
                {loading ? (
                  <div className="di-table-card">
                    <div className="di-loading-box">
                      <div className="di-spinner" />
                      Loading data imports...
                    </div>
                  </div>
                ) : paginatedImports.length === 0 ? (
                  <div className="di-table-card">
                    <div className="di-empty-state">No data imports found.</div>
                  </div>
                ) : (
                  paginatedImports.map((item) => (
                    <div
                      key={item.id}
                      className="di-import-card"
                      onClick={() => navigate(`/data-import/${item.id}`)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <div className="di-id-identity" style={{ minWidth: 0 }}>
                          <div className="di-type-badge clp-jl-avatar">DI</div>
                          <span className="clp-jl-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            #{item.id} · {item.document_type || 'Data Import'}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="di-row-btn is-delete"
                          onClick={(e) => handleDelete(e, item.id)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        {getStatusBadge(item.status)}
                        <span style={{ fontSize: '12px', color: 'var(--clp-text-secondary)', fontWeight: 600 }}>
                          {item.import_type || '-'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--clp-text-muted)' }}>
                        <span>{item.file_path ? item.file_path.split('/').pop().split('\\').pop() : (item.google_sheets_url ? 'Google Sheets' : 'None')}</span>
                        <span>{item.time_taken || '0s'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="di-table-card">
                <div className="di-table-scroll">
                  <table className="di-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            className="di-checkbox clp-jl-checkbox"
                            onChange={handleSelectAll}
                            checked={selectedIds.length > 0 && selectedIds.length === filteredImports.length}
                          />
                        </th>
                        <th>ID</th>
                        <th>Status</th>
                        <th>Document Type</th>
                        <th>Import Type</th>
                        <th>Import File</th>
                        <th style={{ textAlign: 'right' }}>Time Taken</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="8" className="di-loading-box">
                            <div className="di-spinner" />
                            Loading data imports...
                          </td>
                        </tr>
                      ) : paginatedImports.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="di-empty-state">
                            No data imports found.
                          </td>
                        </tr>
                      ) : (
                        paginatedImports.map((item) => (
                          <tr
                            key={item.id}
                            className={selectedIds.includes(item.id) ? 'selected-row clp-jl-row-selected' : ''}
                            onClick={() => navigate(`/data-import/${item.id}`)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="di-checkbox clp-jl-checkbox"
                                checked={selectedIds.includes(item.id)}
                                onChange={(e) => handleSelectRow(e, item.id)}
                              />
                            </td>
                            <td>
                              <div className="di-id-identity">
                                <div className="di-type-badge clp-jl-avatar">DI</div>
                                <span className="clp-jl-id-code">{item.id}</span>
                              </div>
                            </td>
                            <td>{getStatusBadge(item.status)}</td>
                            <td><span className="clp-jl-name">{item.document_type}</span></td>
                            <td><span className="clp-jl-text">{item.import_type}</span></td>
                            <td>
                              <span className="clp-jl-text">
                                {item.file_path ? item.file_path.split('/').pop().split('\\').pop() : (item.google_sheets_url ? 'Google Sheets' : 'None')}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span className="clp-jl-text">{item.time_taken || '0s'}</span>
                            </td>
                            <td onClick={(e) => e.stopPropagation()}>
                              <div className="di-action-cell">
                                <button
                                  type="button"
                                  className="di-row-btn is-delete"
                                  onClick={(e) => handleDelete(e, item.id)}
                                  title="Delete"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="di-pagination-wrap">
                  <PaginationBar
                    totalItems={(filteredImports || []).length}
                    currentPage={__pgPage}
                    pageSize={__pgSize}
                    onPageChange={__setPgPage}
                    onPageSizeChange={__setPgSize}
                  />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Data Import"
          onSave={() => dataImportCustom?.refresh?.()}
        />
      )}

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Data Import"
        data={filteredImports}
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'status', label: 'Status' },
          { key: 'document_type', label: 'Document Type' },
          { key: 'import_type', label: 'Import Type' },
          { key: 'time_taken', label: 'Time Taken' }
        ]}
        totalCount={imports.length}
      />
    </>
  );
};

export default ListDataImport;
