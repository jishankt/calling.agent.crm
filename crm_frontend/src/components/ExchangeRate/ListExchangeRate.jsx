import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { API_BASE_URL } from "../../config";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Settings,
  Trash2,
  SlidersHorizontal,
  FileSpreadsheet
} from 'lucide-react';
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import { confirmAction } from "../../utils/crmConfirm";

const ListExchangeRate = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const [exchangeRates, setExchangeRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  // Filter states
  const [searchId, setSearchId] = useState('');
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');

  const exchangeRateCustom = useDocTypeCustomization("Exchange Rate");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadExchangeRates = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/exchange-rates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return Array.isArray(response.data) ? response.data : (response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch exchange rates:", err);
      return null;
    }
  }, []);

  const fetchExchangeRates = useCallback(async () => {
    setLoading(true);
    const data = await loadExchangeRates();
    if (data !== null) {
      setExchangeRates(data);
    }
    setLoading(false);
  }, [loadExchangeRates]);

  useEffect(() => {
    let active = true;
    loadExchangeRates().then((data) => {
      if (!active) return;
      if (data !== null) {
        setExchangeRates(data);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadExchangeRates]);

  const filteredRates = exchangeRates.filter(rate => {
    const matchId = !searchId || rate.id.toString().includes(searchId);
    const matchFrom = !searchFrom || (rate.from_currency || '').toLowerCase().includes(searchFrom.toLowerCase());
    const matchTo = !searchTo || (rate.to_currency || '').toLowerCase().includes(searchTo.toLowerCase());
    return matchId && matchFrom && matchTo;
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredRates.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (e, id) => {
    e.stopPropagation();
    if (e.target.checked) {
      setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    } else {
      setSelectedIds((prev) => prev.filter(selectedId => selectedId !== id));
    }
  };

  const handleBulkDelete = async () => {
    const confirmed = await confirmAction(
      `Are you sure you want to delete ${selectedIds.length} exchange rate(s)?`,
      { title: "Confirm Deletion", doctype: "ExchangeRate", isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      await Promise.all(selectedIds.map(id =>
        axios.delete(`${API_BASE_URL}/exchange-rates/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ));
      setSelectedIds([]);
      await fetchExchangeRates();
      window.alert("Selected Exchange Rates Deleted Successfully!", "ExchangeRate");
    } catch (err) {
      console.error("Failed to delete exchange rates:", err);
      window.alert("Failed to delete selected exchange rates.", "ExchangeRate");
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    const confirmed = await confirmAction(
      "Are you sure you want to delete this exchange rate?",
      { title: "Confirm Deletion", doctype: "ExchangeRate", isDestructive: true }
    );
    if (!confirmed) {
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      await axios.delete(`${API_BASE_URL}/exchange-rates/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchExchangeRates();
      window.alert("Exchange Rate Deleted Successfully!", "ExchangeRate");
    } catch (err) {
      console.error("Failed to delete exchange rate:", err);
      window.alert("Failed to delete exchange rate.", "ExchangeRate");
    }
  };

  const handleExportCsv = () => {
    const headers = ["ID", "Date", "From Currency", "To Currency", "Exchange Rate"];
    const rows = filteredRates.map((rate) => [
      rate.id ?? "",
      rate.rate_date ?? "",
      rate.from_currency ?? "",
      rate.to_currency ?? "",
      rate.rate ?? ""
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "currency_exchange_rates.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters = Boolean(searchId || searchFrom || searchTo);
  const paginatedRates = paginateItems(filteredRates, __pgPage, __pgSize);

  const css = `
    .er-shell {
      height: 100%;
      min-height: 100%;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .er-main {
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

    /* Action Bar matching LeadListScreen & ListJournalEntry */
    .er-action-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: transparent;
      padding: 0;
      min-height: 48px;
      flex-shrink: 0;
      gap: 12px;
    }
    .er-header-titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    h1.er-page-title,
    .er-page-title {
      font-family: 'Sora', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.45;
      margin: 0 0 4px 0;
    }
    [data-theme="dark"] h1.er-page-title,
    html[data-theme="dark"] h1.er-page-title,
    [data-theme="dark"] .er-page-title,
    html[data-theme="dark"] .er-page-title {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .er-page-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.45;
      margin: 0;
    }
    [data-theme="dark"] .er-page-subtitle,
    html[data-theme="dark"] .er-page-subtitle {
      font-size: 13px;
      color: #94a3b8;
    }
    .er-action-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .er-view-dropdown {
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
    .er-view-dropdown:hover {
      border-color: var(--clp-input-hover);
      background: var(--clp-card-subtle);
    }
    .er-icon-btn,
    .er-shell .universal-customize-col-btn {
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
    .er-icon-btn:hover,
    .er-shell .universal-customize-col-btn:hover {
      background: var(--clp-card-subtle) !important;
      color: var(--clp-text-primary) !important;
      border-color: var(--clp-input-hover) !important;
    }
    .er-more-dropdown {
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
    .er-more-item {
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
    .er-more-item:hover {
      background: var(--clp-card-subtle);
    }
    .er-delete-pill {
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
    .er-delete-pill:hover { background: #dc2626; }

    /* 3D Primary Button matching Lead & Journal Add Button */
    html[data-theme="light"] .er-shell .primary-btn-3d,
    [data-theme="light"] .er-shell .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.35) !important;
      box-shadow:
        -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
        0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
    }
    html[data-theme="light"] .er-shell .primary-btn-3d .button-outer,
    [data-theme="light"] .er-shell .primary-btn-3d .button-outer {
      box-shadow:
        0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
        0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
        0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
    }
    html[data-theme="light"] .er-shell .primary-btn-3d .button-inner,
    [data-theme="light"] .er-shell .primary-btn-3d .button-inner {
      height: 30px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }
    html[data-theme="light"] .er-shell .primary-btn-3d .button-inner span,
    [data-theme="light"] .er-shell .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
    }

    /* Filter Bar */
    .er-filter-bar {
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
    .er-filter-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      flex: 1;
      min-width: 0;
    }
    .er-filter-tools {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .er-clear-btn {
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
    .er-clear-btn:hover {
      background: var(--clp-primary-tint);
    }
    .er-filter-input {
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
      width: 210px;
      max-width: 100%;
    }
    .er-filter-input::placeholder {
      color: var(--clp-text-muted);
    }
    .er-filter-input:focus {
      background: var(--clp-input-bg);
      border-color: var(--clp-primary);
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
    }

    /* Table Card */
    .er-table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .er-table-card {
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
    .er-table-scroll {
      overflow-x: auto;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .er-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
    }
    .er-table thead {
      background: #f1f5f9;
      border-bottom: 1px solid var(--clp-border);
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .er-table th {
      position: sticky;
      top: 0;
      background: #f1f5f9;
      z-index: 10;
      padding: 10px 14px;
      text-align: left;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #475569;
      border-bottom: 1px solid var(--clp-border);
    }
    .er-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .er-table th:last-child { text-align: right; padding-right: 16px; }
    [data-theme="dark"] .er-table thead,
    [data-theme="dark"] .er-table th,
    html[data-theme="dark"] .er-table thead,
    html[data-theme="dark"] .er-table th {
      background: #0f1422;
      color: #94a3b8;
      border-bottom-color: #1e2638;
    }
    .er-table tbody tr {
      border-bottom: 1px solid var(--clp-border-subtle);
      transition: background 0.15s ease;
      cursor: pointer;
      height: 56px;
      background: var(--clp-card-bg);
    }
    .er-table tbody tr:hover {
      background: var(--clp-card-subtle);
    }
    .er-table tbody tr.selected-row {
      background: var(--clp-primary-tint);
    }
    .er-table tbody tr:last-child {
      border-bottom: none;
    }
    .er-table td {
      padding: 10px 16px;
      font-size: 13px;
      color: var(--clp-text-primary);
      vertical-align: middle;
    }
    .er-table td:first-child { padding-left: 16px; padding-right: 0; }
    .er-table td:last-child { text-align: right; padding-right: 16px; }

    .er-id-identity {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .er-shell .er-type-badge {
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
    .er-action-cell {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
    }
    .er-row-btn {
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
    .er-row-btn:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
    }
    .er-row-btn.is-delete:hover {
      background: rgba(239, 68, 68, 0.12);
      color: #ef4444;
    }
    .er-loading-box {
      padding: 64px 20px;
      text-align: center;
      color: var(--clp-text-secondary);
      font-size: 13px;
      font-weight: 600;
    }
    .er-spinner {
      width: 34px;
      height: 34px;
      border: 3px solid var(--clp-border);
      border-top-color: var(--clp-primary);
      border-radius: 50%;
      animation: erSpin 0.8s linear infinite;
      margin: 0 auto 14px;
    }
    @keyframes erSpin { to { transform: rotate(360deg); } }

    .er-checkbox {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      accent-color: var(--clp-primary);
      cursor: pointer;
      vertical-align: middle;
    }
    .er-trash-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      color: var(--clp-text-muted);
      padding: 6px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
    }
    .er-trash-btn:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.12);
    }
    .er-empty-state {
      padding: 60px 20px;
      text-align: center;
      color: var(--clp-text-muted);
      font-size: 13.5px;
      font-weight: 500;
    }
    .er-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 14px;
      overflow-y: auto;
      padding: 2px;
    }
    .er-rate-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: var(--clp-card-shadow);
    }
    .er-rate-card:hover {
      transform: translateY(-2px);
      border-color: var(--clp-primary);
      box-shadow: var(--clp-card-elevated-shadow);
    }
    .er-pagination-wrap {
      border-top: 1px solid var(--clp-border);
      background: var(--clp-card-bg);
      padding: 6px 14px;
    }

    .er-shell .clp-jl-id-code {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: fit-content !important;
      max-width: fit-content !important;
      min-width: 0 !important;
      padding: 3px 10px !important;
      border-radius: 6px !important;
      line-height: 1.4 !important;
    }

    /* ── KANBAN VIEW ── */
    .er-shell .clp-kanban-board {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      padding: 4px 2px 12px;
      align-items: flex-start;
      min-height: 260px;
    }
    .er-shell .clp-kanban-column {
      flex: 0 0 290px;
      min-width: 290px;
      background: var(--clp-card-subtle, #f8fafc);
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      max-height: 62vh;
    }
    .er-shell .clp-kanban-column-header {
      padding: 10px 14px;
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--clp-text-primary, #0f172a);
      flex-shrink: 0;
    }
    .er-shell .clp-kanban-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 22px;
      height: 20px;
      padding: 0 6px;
      border-radius: 6px;
      background: var(--clp-primary-tint, #eff6ff);
      color: var(--clp-primary, #2563eb);
      font-size: 11px;
      font-weight: 700;
    }
    .er-shell .clp-kanban-cards {
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow-y: auto;
    }
    .er-shell .clp-kanban-card {
      background: var(--clp-card-bg, #ffffff);
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 8px;
      padding: 11px 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .er-shell .clp-kanban-card:hover {
      border-color: var(--clp-primary, #2563eb);
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
    }
    .er-shell .clp-kanban-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .er-shell .clp-kanban-card-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .er-shell .clp-kanban-card-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--clp-text-primary, #0f172a);
    }
    .er-shell .clp-kanban-card-meta {
      font-size: 11.5px;
      color: var(--clp-text-muted, #94a3b8);
      font-family: 'JetBrains Mono', monospace;
    }
    .er-shell .clp-kanban-card-value {
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-primary, #2563eb);
      padding-top: 2px;
    }
    .er-shell .clp-kanban-empty {
      padding: 32px 16px;
      text-align: center;
      font-size: 13px;
      color: var(--clp-text-muted, #94a3b8);
    }

    /* ── REPORT VIEW ── */
    .er-shell .clp-report-container {
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      background: var(--clp-card-bg, #ffffff);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .er-shell .clp-report-toolbar {
      padding: 10px 14px;
      background: var(--clp-card-subtle, #f8fafc);
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: var(--clp-text-primary, #0f172a);
    }
    .er-shell .clp-report-scroll {
      overflow-x: auto;
      width: 100%;
    }
    .er-shell .clp-report-table {
      width: 100%;
      min-width: 600px;
      border-collapse: collapse;
    }
    .er-shell .clp-report-table th {
      background: var(--clp-card-subtle, #f8fafc);
      padding: 10px 14px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--clp-text-secondary, #64748b);
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      white-space: nowrap;
      text-align: left;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .er-shell .clp-report-table td {
      padding: 11px 14px;
      border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
      vertical-align: middle;
      font-size: 13px;
      color: var(--clp-text-primary, #0f172a);
    }
    .er-shell .clp-report-table tbody tr:last-child td {
      border-bottom: none;
    }
    .er-shell .clp-report-table tbody tr {
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .er-shell .clp-report-table tbody tr:hover {
      background: var(--clp-card-subtle, #f8fafc);
    }

    @media (max-width: 1024px) {
      .er-filter-bar { flex-wrap: wrap; }
      .er-filter-input { flex: 1; min-width: 160px; width: auto; }
      [data-theme="dark"] h1.er-page-title,
      html[data-theme="dark"] h1.er-page-title,
      [data-theme="dark"] .er-page-title,
      html[data-theme="dark"] .er-page-title { font-size: 20px; }
      [data-theme="dark"] .er-page-subtitle,
      html[data-theme="dark"] .er-page-subtitle { font-size: 12px; }
    }
    @media (max-width: 768px) {
      .er-main { padding: 12px 10px; gap: 10px; }
      .er-action-bar { flex-direction: row; align-items: center; }
    }
    @media (max-width: 599px) {
      .er-main { padding: 10px 8px; gap: 10px; }
      h1.er-page-title,
      .er-page-title { font-size: 18px; }
      .er-page-subtitle { font-size: 11px; }
      [data-theme="dark"] h1.er-page-title,
      html[data-theme="dark"] h1.er-page-title,
      [data-theme="dark"] .er-page-title,
      html[data-theme="dark"] .er-page-title { font-size: 17px; }
      [data-theme="dark"] .er-page-subtitle,
      html[data-theme="dark"] .er-page-subtitle { font-size: 11px; }
      .er-filter-bar { padding: 10px; }
      .er-table th { padding: 8px 10px; font-size: 10px; }
      .er-table td { padding: 8px 10px; font-size: 12px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page er-shell" data-doctype="ExchangeRate">
        <main className="er-main">
          {/* Header */}
          <div className="page-action-bar er-action-bar">
            <div className="er-header-titles">
              <h1 className="er-page-title">Currency Exchange</h1>
              <span className="er-page-subtitle">Manage currency exchange rates and conversions</span>
            </div>

            <div className="action-group er-action-group">
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  className="er-delete-pill"
                  onClick={handleBulkDelete}
                >
                  <Trash2 size={13} />
                  Delete Selected ({selectedIds.length})
                </button>
              )}

              <select
                className="er-view-dropdown"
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
                className="er-icon-btn"
                onClick={fetchExchangeRates}
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="er-icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Options"
                >
                  <MoreHorizontal size={14} />
                </button>
                {showMoreMenu && (
                  <div className="er-more-dropdown">
                    {viewMode === 'report' && (
                      <button
                        type="button"
                        className="er-more-item"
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
                      className="er-more-item"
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

              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => navigate('/create-exchange-rate')}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={13} strokeWidth={2.5} />
                      Add Currency Exchange
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="er-filter-bar">
            <div className="er-filter-left">
              <input
                type="text"
                className="er-filter-input"
                placeholder="ID"
                value={searchId}
                onChange={(e) => { setSearchId(e.target.value); __setPgPage(1); }}
              />
              <input
                type="text"
                className="er-filter-input"
                placeholder="From Currency"
                value={searchFrom}
                onChange={(e) => { setSearchFrom(e.target.value); __setPgPage(1); }}
              />
              <input
                type="text"
                className="er-filter-input"
                placeholder="To Currency"
                value={searchTo}
                onChange={(e) => { setSearchTo(e.target.value); __setPgPage(1); }}
              />
              {hasActiveFilters && (
                <button
                  type="button"
                  className="er-clear-btn"
                  onClick={() => {
                    setSearchId('');
                    setSearchFrom('');
                    setSearchTo('');
                    __setPgPage(1);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <div className="er-filter-tools">
              <button
                type="button"
                className="er-icon-btn"
                title={hasActiveFilters ? "Clear Filters" : "Filter Options"}
                onClick={() => {
                  if (hasActiveFilters) {
                    setSearchId('');
                    setSearchFrom('');
                    setSearchTo('');
                    __setPgPage(1);
                  }
                }}
              >
                <SlidersHorizontal size={14} />
              </button>
              <button
                type="button"
                className="er-icon-btn"
                title="Export CSV"
                onClick={handleExportCsv}
              >
                <FileSpreadsheet size={14} />
              </button>
            </div>
          </div>

          {/* Table or Card View */}
          <div className="er-table-wrapper">
            {viewMode === 'kanban' ? (
              <div className="clp-kanban-board">
                {(() => {
                  const groups = filteredRates.reduce((acc, rate) => {
                    const key = rate.from_currency || 'Unknown';
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(rate);
                    return acc;
                  }, {});
                  const entries = Object.entries(groups);
                  if (entries.length === 0) {
                    return <div className="clp-kanban-empty" style={{ width: '100%' }}>No currency exchanges found.</div>;
                  }
                  return entries.map(([currency, list]) => (
                    <div key={currency} className="clp-kanban-column">
                      <div className="clp-kanban-column-header">
                        <span>From: {currency}</span>
                        <span className="clp-kanban-count">{list.length}</span>
                      </div>
                      <div className="clp-kanban-cards">
                        {list.map((rate) => (
                          <div
                            key={rate.id}
                            className="clp-kanban-card"
                            onClick={() => navigate(`/exchange-rates/${rate.id}`)}
                          >
                            <div className="clp-kanban-card-header">
                              <div className="clp-kanban-card-content">
                                <div className="clp-kanban-card-title">
                                  {rate.from_currency} → {rate.to_currency}
                                </div>
                                <div className="clp-kanban-card-meta">
                                  #{rate.id} · {rate.rate_date}
                                </div>
                                <div className="clp-kanban-card-value">
                                  Rate: {rate.rate !== undefined && rate.rate !== null ? Number(rate.rate).toFixed(8) : '-'}
                                </div>
                              </div>
                              <button
                                type="button"
                                className="er-row-btn is-delete"
                                onClick={(e) => handleDelete(e, rate.id)}
                                title="Delete"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            ) : viewMode === 'report' ? (
              <div className="clp-report-container">
                <div className="clp-report-toolbar">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    Currency Exchange Report ({filteredRates.length})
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
                        <th>Date</th>
                        <th>From Currency</th>
                        <th>To Currency</th>
                        <th>Exchange Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRates.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="clp-kanban-empty">No currency exchanges found.</td>
                        </tr>
                      ) : (
                        filteredRates.map((rate) => (
                          <tr key={rate.id} onClick={() => navigate(`/exchange-rates/${rate.id}`)}>
                            <td>#{rate.id}</td>
                            <td>{rate.rate_date}</td>
                            <td style={{ fontWeight: 600 }}>{rate.from_currency}</td>
                            <td style={{ fontWeight: 600 }}>{rate.to_currency}</td>
                            <td>{rate.rate !== undefined && rate.rate !== null ? Number(rate.rate).toFixed(8) : '-'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : viewMode === 'card' ? (
              <div className="er-card-grid">
                {loading ? (
                  <div className="er-table-card">
                    <div className="er-empty-state">Loading exchange rates...</div>
                  </div>
                ) : paginatedRates.length === 0 ? (
                  <div className="er-table-card">
                    <div className="er-empty-state">No currency exchanges found.</div>
                  </div>
                ) : (
                  paginatedRates.map((rate) => (
                    <div
                      key={rate.id}
                      className="er-rate-card"
                      onClick={() => navigate(`/exchange-rates/${rate.id}`)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <div className="er-id-identity" style={{ minWidth: 0 }}>
                          <div className="er-type-badge">CE</div>
                          <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--clp-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            #{rate.id} · {rate.from_currency} → {rate.to_currency}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="er-row-btn is-delete"
                          onClick={(e) => handleDelete(e, rate.id)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--clp-primary)' }}>
                        Exchange Rate: {rate.rate !== undefined && rate.rate !== null ? Number(rate.rate).toFixed(8) : '-'}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--clp-text-muted)' }}>
                        Date: {rate.rate_date}
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="er-table-card">
                <div className="er-table-scroll">
                  <table className="er-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            className="er-checkbox clp-jl-checkbox"
                            onChange={handleSelectAll}
                            checked={selectedIds.length > 0 && selectedIds.length === filteredRates.length}
                          />
                        </th>
                        <th>ID</th>
                        <th>Date</th>
                        <th>From Currency</th>
                        <th>To Currency</th>
                        <th>Exchange Rate</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="7" className="er-loading-box">
                            <div className="er-spinner" />
                            Loading currency exchanges...
                          </td>
                        </tr>
                      ) : paginatedRates.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="er-empty-state">
                            No currency exchanges found.
                          </td>
                        </tr>
                      ) : (
                        paginatedRates.map(rate => (
                          <tr
                            key={rate.id}
                            className={selectedIds.includes(rate.id) ? 'selected-row clp-jl-row-selected' : ''}
                            onClick={() => navigate(`/exchange-rates/${rate.id}`)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="er-checkbox clp-jl-checkbox"
                                checked={selectedIds.includes(rate.id)}
                                onChange={(e) => handleSelectRow(e, rate.id)}
                              />
                            </td>
                            <td>
                              <div className="er-id-identity">
                                <div className="er-type-badge clp-jl-avatar">CE</div>
                                <span className="clp-jl-id-code">{rate.id}</span>
                              </div>
                            </td>
                            <td><span className="clp-jl-text">{rate.rate_date}</span></td>
                            <td><span className="clp-jl-name">{rate.from_currency}</span></td>
                            <td><span className="clp-jl-name">{rate.to_currency}</span></td>
                            <td><span className="clp-jl-text">{rate.rate !== undefined && rate.rate !== null ? Number(rate.rate).toFixed(8) : '-'}</span></td>
                            <td>
                              <div className="er-action-cell">
                                <button
                                  type="button"
                                  className="er-row-btn is-delete"
                                  onClick={(e) => handleDelete(e, rate.id)}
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

                <div className="er-pagination-wrap">
                  <PaginationBar
                    totalItems={(filteredRates || []).length}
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
          doctype="Exchange Rate"
          onSave={() => exchangeRateCustom?.refresh?.()}
        />
      )}

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Exchange Rate"
        data={filteredRates}
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'rate_date', label: 'Date' },
          { key: 'from_currency', label: 'From Currency' },
          { key: 'to_currency', label: 'To Currency' },
          { key: 'rate', label: 'Exchange Rate' }
        ]}
        totalCount={exchangeRates.length}
      />
    </>
  );
};

export default ListExchangeRate;
