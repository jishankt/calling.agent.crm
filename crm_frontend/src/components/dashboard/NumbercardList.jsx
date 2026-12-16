import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownUp,
  ChevronRight,
  Filter,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Settings,
  Trash2
} from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import { confirmAction } from "../../utils/crmConfirm";

const NumbercardList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCards, setSelectedCards] = useState([]);
  const [viewMode, setViewMode] = useState("table");
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [searchId, setSearchId] = useState("");
  const [searchLabel, setSearchLabel] = useState("");
  const [sortAsc, setSortAsc] = useState(false);

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const numberCardCustom = useDocTypeCustomization("Number Card");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadCards = useCallback(async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/number-cards/`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (response.ok) {
        const data = await response.json();
        return Array.isArray(data) ? data : (data?.data || []);
      }
      console.error("Failed to fetch number cards");
      return null;
    } catch (error) {
      console.error("Error fetching number cards:", error);
      return null;
    }
  }, []);

  const fetchCards = useCallback(async () => {
    setLoading(true);
    const data = await loadCards();
    if (data !== null) {
      setCards(data);
    }
    setLoading(false);
  }, [loadCards]);

  useEffect(() => {
    let active = true;
    loadCards().then((data) => {
      if (!active) return;
      if (data !== null) {
        setCards(data);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadCards]);

  const filteredCards = cards
    .filter((card) => {
      const matchId = !searchId || String(card.id || "").toLowerCase().includes(searchId.toLowerCase());
      const matchLabel = !searchLabel || String(card.label || "").toLowerCase().includes(searchLabel.toLowerCase());
      return matchId && matchLabel;
    })
    .sort((a, b) => {
      const timeA = new Date(a.updated_at || a.modified || a.created_at || 0).getTime();
      const timeB = new Date(b.updated_at || b.modified || b.created_at || 0).getTime();
      if (timeA !== timeB) {
        return sortAsc ? timeA - timeB : timeB - timeA;
      }
      return sortAsc ? Number(a.id || 0) - Number(b.id || 0) : Number(b.id || 0) - Number(a.id || 0);
    });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCards(filteredCards.map((c) => c.id));
    } else {
      setSelectedCards([]);
    }
  };

  const handleSelectCard = (id, e) => {
    e.stopPropagation();
    setSelectedCards((prev) =>
      prev.includes(id) ? prev.filter((prevId) => prevId !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    const confirmed = await confirmAction(
      `Are you sure you want to delete ${selectedCards.length} number card(s)?`,
      { title: "Confirm Deletion", doctype: "NumberCard", isDestructive: true }
    );
    if (!confirmed) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      await Promise.all(
        selectedCards.map((id) =>
          fetch(`${API_BASE_URL}/number-cards/${id}`, {
            method: "DELETE",
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {})
            }
          })
        )
      );
      setSelectedCards([]);
      await fetchCards();
      window.alert("Selected Number Cards Deleted Successfully!", "NumberCard");
    } catch (err) {
      console.error("Bulk delete error:", err);
      window.alert("Failed to delete selected number cards.", "NumberCard");
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    const confirmed = await confirmAction(
      "Are you sure you want to delete this number card?",
      { title: "Confirm Deletion", doctype: "NumberCard", isDestructive: true }
    );
    if (!confirmed) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/number-cards/${id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (res.ok) {
        setCards((prev) => prev.filter((c) => c.id !== id));
        setSelectedCards((prev) => prev.filter((selectedId) => selectedId !== id));
        window.alert("Number Card Deleted Successfully!", "NumberCard");
      } else {
        window.alert("Failed to delete number card.", "NumberCard");
      }
    } catch (err) {
      console.error("Delete error:", err);
      window.alert("Error deleting number card.", "NumberCard");
    }
  };

  const hasActiveFilters = Boolean(searchId || searchLabel);
  const paginatedCards = paginateItems(filteredCards, __pgPage, __pgSize);

  const listCss = `
    .nc-list-shell {
      height: 100%;
      min-height: 100%;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .nc-list-main {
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
    .nc-action-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: transparent;
      padding: 0;
      min-height: 48px;
      flex-shrink: 0;
      gap: 12px;
    }
    .nc-header-titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    h1.nc-page-title,
    .nc-page-title {
      font-family: 'Sora', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.45;
      margin: 0 0 4px 0;
    }
    [data-theme="dark"] h1.nc-page-title,
    html[data-theme="dark"] h1.nc-page-title,
    [data-theme="dark"] .nc-page-title,
    html[data-theme="dark"] .nc-page-title {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .nc-page-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.45;
      margin: 0;
    }
    [data-theme="dark"] .nc-page-subtitle,
    html[data-theme="dark"] .nc-page-subtitle {
      font-size: 13px;
      color: #94a3b8;
    }
    .nc-action-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .nc-view-dropdown {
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
    .nc-view-dropdown:hover {
      border-color: var(--clp-input-hover);
      background: var(--clp-card-subtle);
    }
    .nc-icon-btn,
    .nc-list-shell .universal-customize-col-btn {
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
    .nc-icon-btn:hover,
    .nc-list-shell .universal-customize-col-btn:hover {
      background: var(--clp-card-subtle) !important;
      color: var(--clp-text-primary) !important;
      border-color: var(--clp-input-hover) !important;
    }
    .nc-more-dropdown {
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
    .nc-more-item {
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
    .nc-more-item:hover {
      background: var(--clp-card-subtle);
    }
    .nc-delete-pill {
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
    .nc-delete-pill:hover { background: #dc2626; }

    /* 3D Primary Button matching Lead & Journal Add Button */
    html[data-theme="light"] .nc-list-shell .primary-btn-3d,
    [data-theme="light"] .nc-list-shell .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.35) !important;
      box-shadow:
        -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
        0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
    }
    html[data-theme="light"] .nc-list-shell .primary-btn-3d .button-outer,
    [data-theme="light"] .nc-list-shell .primary-btn-3d .button-outer {
      box-shadow:
        0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
        0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
        0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
    }
    html[data-theme="light"] .nc-list-shell .primary-btn-3d .button-inner,
    [data-theme="light"] .nc-list-shell .primary-btn-3d .button-inner {
      height: 30px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }
    html[data-theme="light"] .nc-list-shell .primary-btn-3d .button-inner span,
    [data-theme="light"] .nc-list-shell .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
    }

    /* Filter Bar */
    .nc-filter-bar {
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
    .nc-filter-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      flex: 1;
      min-width: 0;
    }
    .nc-filter-input {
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
    .nc-filter-input::placeholder {
      color: var(--clp-text-muted);
    }
    .nc-filter-input:focus {
      background: var(--clp-input-bg);
      border-color: var(--clp-primary);
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
    }
    .nc-filter-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .nc-filter-btn {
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
      white-space: nowrap;
    }
    .nc-filter-btn:hover {
      background: var(--clp-card-subtle);
      border-color: var(--clp-input-hover);
    }

    /* Table Card */
    .nc-table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .nc-table-card {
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
    .nc-table-scroll {
      overflow-x: auto;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .nc-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
    }
    .nc-table thead {
      background: #f1f5f9;
      border-bottom: 1px solid var(--clp-border);
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .nc-table th {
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
    .nc-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .nc-table th:last-child { text-align: right; padding-right: 16px; }
    [data-theme="dark"] .nc-table thead,
    [data-theme="dark"] .nc-table th,
    html[data-theme="dark"] .nc-table thead,
    html[data-theme="dark"] .nc-table th {
      background: #0f1422;
      color: #94a3b8;
      border-bottom-color: #1e2638;
    }
    .nc-table tbody tr {
      border-bottom: 1px solid var(--clp-border-subtle);
      transition: background 0.15s ease;
      cursor: pointer;
      height: 56px;
      background: var(--clp-card-bg);
    }
    .nc-table tbody tr:hover {
      background: var(--clp-card-subtle);
    }
    .nc-table tbody tr.selected-row {
      background: var(--clp-primary-tint);
    }
    .nc-table tbody tr:last-child {
      border-bottom: none;
    }
    .nc-table td {
      padding: 10px 16px;
      font-size: 13px;
      color: var(--clp-text-primary);
      vertical-align: middle;
    }
    .nc-table td:first-child { padding-left: 16px; padding-right: 0; }
    .nc-table td:last-child { text-align: right; padding-right: 16px; }
    .nc-table .clp-jl-id-code {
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
    .nc-list-shell .clp-kanban-board {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      padding: 4px 2px 12px;
      align-items: flex-start;
      min-height: 260px;
    }
    .nc-list-shell .clp-kanban-column {
      flex: 0 0 290px;
      min-width: 290px;
      background: var(--clp-card-subtle, #f8fafc);
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      max-height: 62vh;
    }
    .nc-list-shell .clp-kanban-column-header {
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
    .nc-list-shell .clp-kanban-count {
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
    .nc-list-shell .clp-kanban-cards {
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow-y: auto;
    }
    .nc-list-shell .clp-kanban-card {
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
    .nc-list-shell .clp-kanban-card:hover {
      border-color: var(--clp-primary, #2563eb);
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
    }
    .nc-list-shell .clp-kanban-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .nc-list-shell .clp-kanban-card-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .nc-list-shell .clp-kanban-card-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--clp-text-primary, #0f172a);
    }
    .nc-list-shell .clp-kanban-card-meta {
      font-size: 11.5px;
      color: var(--clp-text-muted, #94a3b8);
      font-family: 'JetBrains Mono', monospace;
    }
    .nc-list-shell .clp-kanban-card-value {
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-primary, #2563eb);
      padding-top: 2px;
    }
    .nc-list-shell .clp-kanban-empty {
      padding: 32px 16px;
      text-align: center;
      font-size: 13px;
      color: var(--clp-text-muted, #94a3b8);
    }

    /* ── REPORT VIEW ── */
    .nc-list-shell .clp-report-container {
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      background: var(--clp-card-bg, #ffffff);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .nc-list-shell .clp-report-toolbar {
      padding: 10px 14px;
      background: var(--clp-card-subtle, #f8fafc);
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: var(--clp-text-primary, #0f172a);
    }
    .nc-list-shell .clp-report-scroll {
      overflow-x: auto;
      width: 100%;
    }
    .nc-list-shell .clp-report-table {
      width: 100%;
      min-width: 600px;
      border-collapse: collapse;
    }
    .nc-list-shell .clp-report-table th {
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
    .nc-list-shell .clp-report-table td {
      padding: 11px 14px;
      border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
      vertical-align: middle;
      font-size: 13px;
      color: var(--clp-text-primary, #0f172a);
    }
    .nc-list-shell .clp-report-table tbody tr:last-child td {
      border-bottom: none;
    }
    .nc-list-shell .clp-report-table tbody tr {
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .nc-list-shell .clp-report-table tbody tr:hover {
      background: var(--clp-card-subtle, #f8fafc);
    }

    .nc-checkbox {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      accent-color: var(--clp-primary);
      cursor: pointer;
      vertical-align: middle;
    }
    .nc-identity {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .nc-list-shell .nc-type-badge {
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
    .nc-label-text {
      font-weight: 700;
      color: var(--clp-text-primary);
      font-size: 13.5px;
    }

    .nc-action-cell {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
    }
    .nc-row-btn {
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
    .nc-row-btn:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
    }
    .nc-row-btn.is-delete:hover {
      background: rgba(239, 68, 68, 0.12);
      color: #ef4444;
    }

    .nc-loading-box {
      padding: 64px 20px;
      text-align: center;
      color: var(--clp-text-secondary);
      font-size: 13px;
      font-weight: 600;
    }
    .nc-spinner {
      width: 34px;
      height: 34px;
      border: 3px solid var(--clp-border);
      border-top-color: var(--clp-primary);
      border-radius: 50%;
      animation: ncSpin 0.8s linear infinite;
      margin: 0 auto 14px;
    }
    @keyframes ncSpin { to { transform: rotate(360deg); } }

    .nc-empty-state {
      padding: 60px 20px;
      text-align: center;
      color: var(--clp-text-muted);
      font-size: 13.5px;
      font-weight: 500;
    }

    .nc-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 14px;
      overflow-y: auto;
      padding: 2px;
    }
    .nc-grid-card {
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
    .nc-grid-card:hover {
      transform: translateY(-2px);
      border-color: var(--clp-primary);
      box-shadow: var(--clp-card-elevated-shadow);
    }
    .nc-pagination-wrap {
      border-top: 1px solid var(--clp-border);
      background: var(--clp-card-bg);
      padding: 6px 14px;
    }

    @media (max-width: 1024px) {
      .nc-filter-bar { flex-wrap: wrap; }
      .nc-filter-input { flex: 1; min-width: 160px; width: auto; }
      [data-theme="dark"] h1.nc-page-title,
      html[data-theme="dark"] h1.nc-page-title,
      [data-theme="dark"] .nc-page-title,
      html[data-theme="dark"] .nc-page-title { font-size: 20px; }
      [data-theme="dark"] .nc-page-subtitle,
      html[data-theme="dark"] .nc-page-subtitle { font-size: 12px; }
    }
    @media (max-width: 768px) {
      .nc-list-main { padding: 12px 10px; gap: 10px; }
      .nc-action-bar { flex-direction: row; align-items: center; flex-wrap: wrap; }
    }
    @media (max-width: 599px) {
      .nc-list-main { padding: 10px 8px; gap: 10px; }
      h1.nc-page-title,
      .nc-page-title { font-size: 18px; }
      .nc-page-subtitle { font-size: 11px; }
      [data-theme="dark"] h1.nc-page-title,
      html[data-theme="dark"] h1.nc-page-title,
      [data-theme="dark"] .nc-page-title,
      html[data-theme="dark"] .nc-page-title { font-size: 17px; }
      [data-theme="dark"] .nc-page-subtitle,
      html[data-theme="dark"] .nc-page-subtitle { font-size: 11px; }
      .nc-filter-bar { padding: 10px; }
      .nc-table th { padding: 8px 10px; font-size: 10px; }
      .nc-table td { padding: 8px 10px; font-size: 12px; }
    }
  `;

  return (
    <>
      <style>{listCss}</style>
      <div className="clp-page nc-list-shell" data-doctype="NumberCard">
        <main className="nc-list-main">
          {/* Top Action Bar */}
          <div className="page-action-bar nc-action-bar">
            <div className="nc-header-titles">
              <h1 className="nc-page-title">Number Cards</h1>
              <span className="nc-page-subtitle">Manage and configure your dashboard number cards</span>
            </div>

            <div className="action-group nc-action-group">
              {selectedCards.length > 0 && (
                <button
                  type="button"
                  className="nc-delete-pill"
                  onClick={handleBulkDelete}
                >
                  <Trash2 size={13} />
                  Delete Selected ({selectedCards.length})
                </button>
              )}

              <select
                className="nc-view-dropdown"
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
                className="nc-icon-btn"
                onClick={fetchCards}
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="nc-icon-btn"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  title="More Actions"
                >
                  <MoreHorizontal size={14} />
                </button>
                {showMoreMenu && (
                  <div className="nc-more-dropdown">
                    {viewMode === "report" && (
                      <button
                        type="button"
                        className="nc-more-item"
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
                      className="nc-more-item"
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
                onClick={() => navigate('/number-cards/new')}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={13} strokeWidth={2.5} />
                      Add Number Card
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="nc-filter-bar">
            <div className="nc-filter-left">
              <input
                type="text"
                className="nc-filter-input"
                placeholder="ID"
                value={searchId}
                onChange={(e) => { setSearchId(e.target.value); __setPgPage(1); }}
              />
              <input
                type="text"
                className="nc-filter-input"
                placeholder="Label"
                value={searchLabel}
                onChange={(e) => { setSearchLabel(e.target.value); __setPgPage(1); }}
              />
            </div>

            <div className="nc-filter-right">
              <button
                type="button"
                className="nc-filter-btn"
                onClick={() => {
                  if (hasActiveFilters) {
                    setSearchId("");
                    setSearchLabel("");
                    __setPgPage(1);
                  }
                }}
              >
                <Filter size={13} />
                <span>Filter</span>
                {hasActiveFilters && <span>✕</span>}
              </button>
              <button
                type="button"
                className="nc-filter-btn"
                onClick={() => setSortAsc((prev) => !prev)}
              >
                <ArrowDownUp size={13} />
                <span>Last Updated On</span>
              </button>
            </div>
          </div>

          {/* Table or Card View */}
          <div className="nc-table-wrapper">
            {viewMode === "kanban" ? (
              <div className="clp-kanban-board">
                {(() => {
                  const groups = filteredCards.reduce((acc, card) => {
                    const dt = (card.documentType || "").trim() || "General";
                    if (!acc[dt]) acc[dt] = [];
                    acc[dt].push(card);
                    return acc;
                  }, {});
                  const entries = Object.entries(groups);
                  if (entries.length === 0) {
                    return <div className="clp-kanban-empty" style={{ width: "100%" }}>No number cards found.</div>;
                  }
                  return entries.map(([dt, list]) => (
                    <div key={dt} className="clp-kanban-column">
                      <div className="clp-kanban-column-header">
                        <span>{dt}</span>
                        <span className="clp-kanban-count">{list.length}</span>
                      </div>
                      <div className="clp-kanban-cards">
                        {list.map((card) => (
                          <div
                            key={card.id}
                            className="clp-kanban-card"
                            onClick={() => navigate(`/number-cards/${card.id}`)}
                          >
                            <div className="clp-kanban-card-header">
                              <div className="clp-kanban-card-content">
                                <div className="clp-kanban-card-title">{card.label || "Unnamed Card"}</div>
                                <div className="clp-kanban-card-meta">
                                  ID #{card.id} · {card.type || "Document Type"}
                                </div>
                                <div className="clp-kanban-card-value">
                                  {card.function || "Count"}
                                </div>
                              </div>
                              <button
                                type="button"
                                className="nc-row-btn is-delete"
                                onClick={(e) => handleDelete(card.id, e)}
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
            ) : viewMode === "report" ? (
              <div className="clp-report-container">
                <div className="clp-report-toolbar">
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    Number Cards Report ({filteredCards.length})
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
                        <th style={{ width: 90 }}>ID</th>
                        <th>Label</th>
                        <th>Document Type</th>
                        <th>Type</th>
                        <th>Function</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCards.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="clp-kanban-empty">No number cards found.</td>
                        </tr>
                      ) : (
                        filteredCards.map((card) => (
                          <tr key={card.id} onClick={() => navigate(`/number-cards/${card.id}`)}>
                            <td>#{card.id}</td>
                            <td style={{ fontWeight: 600 }}>{card.label || "Unnamed Card"}</td>
                            <td>{card.documentType || "-"}</td>
                            <td>{card.type || "-"}</td>
                            <td>{card.function || "-"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : viewMode === "card" ? (
              <div className="nc-card-grid">
                {loading ? (
                  <div className="nc-table-card">
                    <div className="nc-loading-box">
                      <div className="nc-spinner" />
                      Loading number cards...
                    </div>
                  </div>
                ) : paginatedCards.length === 0 ? (
                  <div className="nc-table-card">
                    <div className="nc-empty-state">No number cards found.</div>
                  </div>
                ) : (
                  paginatedCards.map((card) => (
                    <div
                      key={card.id}
                      className="nc-grid-card"
                      onClick={() => navigate(`/number-cards/${card.id}`)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                        <div className="nc-identity" style={{ minWidth: 0 }}>
                          <div className="nc-type-badge clp-jl-avatar">NC</div>
                          <span className="nc-label-text clp-jl-name" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {card.label || "Unnamed Card"}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="nc-row-btn is-delete"
                          onClick={(e) => handleDelete(card.id, e)}
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary)", fontWeight: 500 }}>
                        Document Type: {card.documentType || "-"}
                      </div>
                      <div style={{ fontSize: "11.5px", color: "var(--clp-text-muted)", fontWeight: 600 }}>
                        ID: #{card.id}
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="nc-table-card">
                <div className="nc-table-scroll">
                  <table className="nc-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            className="nc-checkbox clp-jl-checkbox"
                            onChange={handleSelectAll}
                            checked={selectedCards.length === filteredCards.length && filteredCards.length > 0}
                          />
                        </th>
                        <th style={{ width: 90 }}>ID</th>
                        <th>Label</th>
                        <th>Document Type</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="nc-loading-box">
                            <div className="nc-spinner" />
                            Loading number cards...
                          </td>
                        </tr>
                      ) : paginatedCards.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="nc-empty-state">
                            No number cards found.
                          </td>
                        </tr>
                      ) : (
                        paginatedCards.map((card) => (
                          <tr
                            key={card.id}
                            className={selectedCards.includes(card.id) ? "selected-row clp-jl-row-selected" : ""}
                            onClick={() => navigate(`/number-cards/${card.id}`)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="nc-checkbox clp-jl-checkbox"
                                checked={selectedCards.includes(card.id)}
                                onChange={(e) => handleSelectCard(card.id, e)}
                              />
                            </td>
                            <td><span className="clp-jl-id-code">{card.id}</span></td>
                            <td>
                              <div className="nc-identity">
                                <div className="nc-type-badge clp-jl-avatar">NC</div>
                                <span className="nc-label-text clp-jl-name">{card.label || "Unnamed Card"}</span>
                              </div>
                            </td>
                            <td><span className="clp-jl-text">{card.documentType || "-"}</span></td>
                            <td onClick={(e) => e.stopPropagation()}>
                              <div className="nc-action-cell">
                                <button
                                  type="button"
                                  className="nc-row-btn is-delete"
                                  onClick={(e) => handleDelete(card.id, e)}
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

                <div className="nc-pagination-wrap">
                  <PaginationBar
                    totalItems={(filteredCards || []).length}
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
          doctype="Number Card"
          onSave={() => numberCardCustom?.refresh?.()}
        />
      )}

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        doctype="Number Card"
        data={filteredCards}
        columns={[
          { key: "id", label: "ID" },
          { key: "label", label: "Label" },
          { key: "documentType", label: "Document Type" },
          { key: "type", label: "Type" },
          { key: "function", label: "Function" }
        ]}
        totalCount={cards.length}
      />
    </>
  );
};

export default NumbercardList;
