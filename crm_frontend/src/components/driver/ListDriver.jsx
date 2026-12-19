import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { MoreHorizontal, Plus, RefreshCw, Search, Settings, Trash2 } from "lucide-react";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { confirmAction } from "../../utils/crmConfirm";
import PermissionGuard from "../PermissionGuard";

const ListDriver = () => {
    const [__pgPage, __setPgPage] = useState(1);
    const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const moreMenuRef = useRef(null);
    const [drivers, setDrivers] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortField, setSortField] = useState("default");
    const [viewMode, setViewMode] = useState("table");
    const [showExportModal, setShowExportModal] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [loading, setLoading] = useState(true);

    const driverCustom = useDocTypeCustomization("Driver");

    useEffect(() => {
        fetchDrivers();
    }, []);

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const fetchDrivers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/drivers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setDrivers(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(() => {
        const list = drivers.filter((d) => {
            const q = search.toLowerCase();
            const matchesSearch =
                !q ||
                (d.full_name || "").toLowerCase().includes(q) ||
                (d.employee || "").toLowerCase().includes(q) ||
                (d.cellphone_number || "").toLowerCase().includes(q);
            const matchesStatus =
                statusFilter === "all" ||
                (d.status || "").toLowerCase() === statusFilter.toLowerCase();
            return matchesSearch && matchesStatus;
        });

        if (sortField === "default") return list;
        return [...list].sort((a, b) =>
            String(a[sortField] || "").localeCompare(String(b[sortField] || ""))
        );
    }, [drivers, search, statusFilter, sortField]);

    const paginatedDrivers = paginateItems(filtered, __pgPage, __pgSize);

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        const confirmed = await confirmAction(
            "Are you sure you want to delete this driver?",
            { title: "Confirm Deletion", doctype: "Driver", isDestructive: true }
        );
        if (!confirmed) return;
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/drivers/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setDrivers((prev) => prev.filter((d) => d.id !== id));
                setSelectedIds((prev) => prev.filter((sid) => sid !== id));
                window.alert("Driver Deleted Successfully!", "Driver");
            } else {
                window.alert("Failed to delete driver.", "Driver");
            }
        } catch (err) {
            console.error(err);
            window.alert("Error deleting driver.", "Driver");
        }
    };

    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        const confirmed = await confirmAction(
            `Are you sure you want to delete ${selectedIds.length} selected driver(s)?`,
            { title: "Confirm Deletion", doctype: "Driver", isDestructive: true }
        );
        if (!confirmed) return;
        try {
            const token = localStorage.getItem("access_token");
            await Promise.all(
                selectedIds.map((did) =>
                    fetch(`${API_BASE_URL}/drivers/${did}`, {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${token}` }
                    })
                )
            );
            setDrivers((prev) => prev.filter((d) => !selectedIds.includes(d.id)));
            setSelectedIds([]);
            window.alert("Selected Drivers Deleted Successfully!", "Driver");
        } catch (err) {
            console.error(err);
            window.alert("Failed to delete selected drivers.", "Driver");
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(paginatedDrivers.map((d) => d.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectRow = (id, e) => {
        if (e.target.checked) {
            setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        } else {
            setSelectedIds((prev) => prev.filter((sid) => sid !== id));
        }
    };

    const css = `
    .ld-shell {
      height: 100%;
      min-height: 100%;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .ld-main {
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
    .ld-action-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: transparent;
      padding: 0;
      min-height: 48px;
      flex-shrink: 0;
      gap: 12px;
    }
    .ld-header-titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    h1.ld-page-title,
    .ld-page-title {
      font-family: 'Sora', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.45;
      margin: 0 0 4px 0;
    }
    [data-theme="dark"] h1.ld-page-title,
    html[data-theme="dark"] h1.ld-page-title,
    [data-theme="dark"] .ld-page-title,
    html[data-theme="dark"] .ld-page-title {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .ld-page-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.45;
      margin: 0;
    }
    [data-theme="dark"] .ld-page-subtitle,
    html[data-theme="dark"] .ld-page-subtitle {
      font-size: 13px;
      color: #94a3b8;
    }
    .ld-action-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .ld-view-dropdown {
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
    }
    .ld-view-dropdown:hover {
      border-color: var(--clp-input-hover);
      background: var(--clp-card-subtle);
    }
    .ld-icon-btn {
      width: 30px;
      height: 30px;
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-input-border);
      cursor: pointer;
      color: var(--clp-text-secondary);
      padding: 0;
      border-radius: 8px;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      flex-shrink: 0;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .ld-icon-btn:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
      border-color: var(--clp-input-hover);
    }
    .ld-more-dropdown {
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
    .ld-more-item {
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
    }
    .ld-more-item:hover {
      background: var(--clp-card-subtle);
    }
    .ld-delete-pill {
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
    .ld-delete-pill:hover { background: #dc2626; }

    /* 3D Primary Button matching Lead & Journal Add Button */
    html[data-theme="light"] .ld-shell .primary-btn-3d,
    [data-theme="light"] .ld-shell .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.35) !important;
      box-shadow:
        -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
        0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
    }
    html[data-theme="light"] .ld-shell .primary-btn-3d .button-outer,
    [data-theme="light"] .ld-shell .primary-btn-3d .button-outer {
      box-shadow:
        0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
        0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
        0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
    }
    html[data-theme="light"] .ld-shell .primary-btn-3d .button-inner,
    [data-theme="light"] .ld-shell .primary-btn-3d .button-inner {
      height: 30px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }
    html[data-theme="light"] .ld-shell .primary-btn-3d .button-inner span,
    [data-theme="light"] .ld-shell .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
    }

    /* Filter Bar */
    .ld-filter-bar {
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
    .ld-filter-group-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-width: 0;
    }
    .ld-filter-group-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .ld-search-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      width: 280px;
      max-width: 100%;
    }
    .ld-search-icon {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--clp-text-muted);
      pointer-events: none;
    }
    .ld-filter-input,
    .ld-status-select,
    .ld-sort-select {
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
    }
    .ld-filter-input {
      width: 100%;
      padding-left: 34px;
      padding-right: 76px;
    }
    .ld-filter-input::placeholder {
      color: var(--clp-text-muted);
    }
    .ld-filter-input:focus,
    .ld-status-select:focus,
    .ld-sort-select:focus {
      background: var(--clp-input-bg);
      border-color: var(--clp-primary);
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
    }
    .ld-status-select,
    .ld-sort-select {
      min-width: 140px;
      cursor: pointer;
    }
    .ld-clear-btn {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      color: var(--clp-primary);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .ld-clear-btn:hover {
      background: var(--clp-primary-tint);
    }

    /* Table Card */
    .ld-table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .ld-table-card {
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
    .ld-table-scroll {
      overflow-x: auto;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .ld-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
    }
    .ld-table thead {
      background: #f1f5f9;
      border-bottom: 1px solid var(--clp-border);
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .ld-table th {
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
    .ld-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .ld-table th:last-child { width: 70px; text-align: center; padding-right: 16px; }
    .ld-table tbody tr {
      border-bottom: 1px solid var(--clp-border-subtle);
      transition: background 0.15s ease;
      cursor: pointer;
      height: 56px;
      background: var(--clp-card-bg);
    }
    .ld-table tbody tr:hover {
      background: var(--clp-card-subtle);
    }
    .ld-table tbody tr.selected-row {
      background: var(--clp-primary-tint);
    }
    .ld-table tbody tr:last-child {
      border-bottom: none;
    }
    .ld-table td {
      padding: 10px 14px;
      font-size: 13px;
      color: var(--clp-text-primary);
      vertical-align: middle;
    }
    .ld-table td:first-child { padding-left: 16px; padding-right: 0; }
    .ld-table td:last-child { text-align: center; padding-right: 16px; }

    .ld-checkbox {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      accent-color: var(--clp-primary);
      cursor: pointer;
      vertical-align: middle;
    }
    .ld-name-text {
      font-weight: 700;
      color: var(--clp-text-primary);
      font-size: 13.5px;
    }
    .ld-status-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 26px;
      min-width: 86px;
      padding: 0 10px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }
    .ld-status-badge.status-Active { background: rgba(16, 185, 129, 0.14); color: #059669; border: 1px solid rgba(16, 185, 129, 0.32); }
    .ld-status-badge.status-Inactive { background: rgba(100, 116, 139, 0.14); color: #475569; border: 1px solid rgba(100, 116, 139, 0.28); }
    .ld-status-badge.status-Suspended { background: rgba(239, 68, 68, 0.14); color: #dc2626; border: 1px solid rgba(239, 68, 68, 0.32); }
    [data-theme="dark"] .ld-status-badge.status-Active,
    html[data-theme="dark"] .ld-status-badge.status-Active { color: #34d399; }
    [data-theme="dark"] .ld-status-badge.status-Inactive,
    html[data-theme="dark"] .ld-status-badge.status-Inactive { color: #94a3b8; }
    [data-theme="dark"] .ld-status-badge.status-Suspended,
    html[data-theme="dark"] .ld-status-badge.status-Suspended { color: #f87171; }

    .ld-trash-btn {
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
    .ld-trash-btn:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.12);
    }

    .ld-empty-state {
      padding: 60px 20px;
      text-align: center;
      color: var(--clp-text-muted);
    }
    .ld-empty-title {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 6px;
      color: var(--clp-text-primary);
    }
    .ld-empty-subtitle {
      font-size: 13px;
      color: var(--clp-text-secondary);
    }

    .ld-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 14px;
      overflow-y: auto;
      padding: 2px;
    }
    .ld-driver-card {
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
    .ld-driver-card:hover {
      transform: translateY(-2px);
      border-color: var(--clp-primary);
      box-shadow: var(--clp-card-elevated-shadow);
    }

    .ld-pagination-wrap {
      border-top: 1px solid var(--clp-border);
      background: var(--clp-card-bg);
      padding: 6px 14px;
    }

    [data-theme="dark"] .ld-table thead,
    [data-theme="dark"] .ld-table th,
    html[data-theme="dark"] .ld-table thead,
    html[data-theme="dark"] .ld-table th {
      background: #0f1422;
      color: #94a3b8;
      border-bottom-color: #1e2638;
    }

    @media (max-width: 1024px) {
      .ld-filter-bar { flex-wrap: wrap; }
      .ld-filter-group-left,
      .ld-filter-group-right { width: 100%; flex-wrap: wrap; }
      .ld-search-wrap { flex: 1; min-width: 200px; }
      [data-theme="dark"] h1.ld-page-title,
      html[data-theme="dark"] h1.ld-page-title,
      [data-theme="dark"] .ld-page-title,
      html[data-theme="dark"] .ld-page-title { font-size: 20px; }
      [data-theme="dark"] .ld-page-subtitle,
      html[data-theme="dark"] .ld-page-subtitle { font-size: 12px; }
    }
    @media (max-width: 768px) {
      .ld-main { padding: 12px 10px; gap: 10px; }
      .ld-action-bar { flex-direction: row; align-items: center; }
      .ld-search-wrap { width: 100%; }
    }
    @media (max-width: 599px) {
      .ld-main { padding: 10px 8px; gap: 10px; }
      h1.ld-page-title,
      .ld-page-title { font-size: 18px; }
      .ld-page-subtitle { font-size: 11px; }
      [data-theme="dark"] h1.ld-page-title,
      html[data-theme="dark"] h1.ld-page-title,
      [data-theme="dark"] .ld-page-title,
      html[data-theme="dark"] .ld-page-title { font-size: 17px; }
      [data-theme="dark"] .ld-page-subtitle,
      html[data-theme="dark"] .ld-page-subtitle { font-size: 11px; }
      .ld-filter-bar { padding: 10px; }
      .ld-table th { padding: 8px 10px; font-size: 10px; }
      .ld-table td { padding: 8px 10px; font-size: 12px; }
    }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="clp-page ld-shell" data-doctype="Driver">
                <main className="ld-main">
                    {/* Page Title & Action Bar */}
                    <div className="ld-action-bar">
                        <div className="ld-header-titles">
                            <h1 className="ld-page-title">Driver</h1>
                            <span className="ld-page-subtitle">Manage and track your drivers</span>
                        </div>

                        <div className="ld-action-group">
                            <select
                                className="ld-view-dropdown"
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
                                className="ld-icon-btn"
                                onClick={fetchDrivers}
                                title="Refresh"
                            >
                                <RefreshCw size={14} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="ld-icon-btn"
                                    onClick={() => setShowMoreMenu((prev) => !prev)}
                                    title="More Options"
                                >
                                    <MoreHorizontal size={14} />
                                </button>
                                {showMoreMenu && (
                                    <div className="ld-more-dropdown">
                                        {viewMode === "report" && (
                                            <button
                                                type="button"
                                                className="ld-more-item"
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
                                            className="ld-more-item"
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

                            {selectedIds.length > 0 && (
                                <PermissionGuard doctype="Driver" action="delete">
                                    <button
                                        type="button"
                                        className="ld-delete-pill"
                                        onClick={handleDeleteSelected}
                                    >
                                        Delete ({selectedIds.length})
                                    </button>
                                </PermissionGuard>
                            )}

                            <PermissionGuard doctype="Driver" action="create">
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={() => navigate("/drivers/new")}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <Plus size={13} strokeWidth={2.5} />
                                                Add Driver
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="ld-filter-bar">
                        <div className="ld-filter-group-left">
                            <div className="ld-search-wrap">
                                <Search size={14} className="ld-search-icon" />
                                <input
                                    type="text"
                                    className="ld-filter-input"
                                    placeholder="Search drivers..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        __setPgPage(1);
                                    }}
                                />
                                {(search || statusFilter !== "all") && (
                                    <button
                                        type="button"
                                        className="ld-clear-btn"
                                        onClick={() => {
                                            setSearch("");
                                            setStatusFilter("all");
                                            __setPgPage(1);
                                        }}
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>

                            <select
                                className="ld-status-select"
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    __setPgPage(1);
                                }}
                            >
                                <option value="all">All Status</option>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                                <option value="Suspended">Suspended</option>
                            </select>
                        </div>

                        <div className="ld-filter-group-right">
                            <select
                                className="ld-sort-select"
                                value={sortField}
                                onChange={(e) => setSortField(e.target.value)}
                            >
                                <option value="default">Sort By: Default</option>
                                <option value="full_name">Full Name</option>
                                <option value="status">Status</option>
                                <option value="employee">Employee</option>
                            </select>
                        </div>
                    </div>

                    {/* Table / Card Content Area */}
                    <div className="ld-table-wrapper">
                        {viewMode === "table" ? (
                            <div className="ld-table-card">
                                {loading ? (
                                    <div className="ld-empty-state">Loading...</div>
                                ) : (
                                    <>
                                        <div className="ld-table-scroll">
                                            <table className="ld-table">
                                                <thead>
                                                    <tr>
                                                        <th>
                                                            <input
                                                                type="checkbox"
                                                                className="ld-checkbox clp-jl-checkbox"
                                                                onChange={handleSelectAll}
                                                                checked={
                                                                    paginatedDrivers.length > 0 &&
                                                                    selectedIds.length === paginatedDrivers.length
                                                                }
                                                            />
                                                        </th>
                                                        <th>Full Name</th>
                                                        <th>Status</th>
                                                        <th>Employee</th>
                                                        <th>Cellphone</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {paginatedDrivers.map((driver) => (
                                                        <tr
                                                            key={driver.id}
                                                            className={selectedIds.includes(driver.id) ? "selected-row clp-jl-row-selected" : ""}
                                                            onClick={() => navigate(`/drivers/${driver.id}`)}
                                                        >
                                                            <td onClick={(e) => e.stopPropagation()}>
                                                                <input
                                                                    type="checkbox"
                                                                    className="ld-checkbox clp-jl-checkbox"
                                                                    checked={selectedIds.includes(driver.id)}
                                                                    onChange={(e) => handleSelectRow(driver.id, e)}
                                                                />
                                                            </td>
                                                            <td>
                                                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                                    <div className="clp-jl-avatar">
                                                                        {String(driver.full_name || "DR").trim().substring(0, 2).toUpperCase()}
                                                                    </div>
                                                                    <span className="ld-name-text clp-jl-name">{driver.full_name}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className={`ld-status-badge clp-jl-status-badge status-${driver.status}`}>
                                                                    {driver.status}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className="clp-jl-text">{driver.employee || "-"}</span>
                                                            </td>
                                                            <td>
                                                                <span className="clp-jl-text">{driver.cellphone_number || "-"}</span>
                                                            </td>
                                                            <td onClick={(e) => e.stopPropagation()}>
                                                                <PermissionGuard doctype="Driver" action="delete">
                                                                    <button
                                                                        type="button"
                                                                        className="ld-trash-btn"
                                                                        title="Delete Driver"
                                                                        onClick={(e) => handleDelete(driver.id, e)}
                                                                    >
                                                                        <Trash2 size={15} />
                                                                    </button>
                                                                </PermissionGuard>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>

                                            {filtered.length === 0 && (
                                                <div className="ld-empty-state">
                                                    <div className="ld-empty-title">No drivers found</div>
                                                    <div className="ld-empty-subtitle">
                                                        Try adjusting your filters or search criteria.
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="ld-pagination-wrap">
                                            <PaginationBar
                                                totalItems={(filtered || []).length}
                                                currentPage={__pgPage}
                                                pageSize={__pgSize}
                                                onPageChange={__setPgPage}
                                                onPageSizeChange={__setPgSize}
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : viewMode === "kanban" ? (
                            <div className="clp-kanban-board">
                                {(() => {
                                    const baseStatuses = ["Active", "Inactive", "Suspended"];
                                    const groups = baseStatuses.reduce((acc, st) => {
                                        acc[st] = filtered.filter((d) => (d.status || "Active").toLowerCase() === st.toLowerCase());
                                        return acc;
                                    }, {});
                                    const otherDrivers = filtered.filter(
                                        (d) => !baseStatuses.some((st) => st.toLowerCase() === (d.status || "Active").toLowerCase())
                                    );
                                    if (otherDrivers.length > 0) groups.Other = otherDrivers;
                                    return Object.entries(groups).map(([st, list]) => (
                                        <div key={st} className="clp-kanban-column">
                                            <div className="clp-kanban-column-header">
                                                <span>{st}</span>
                                                <span className="clp-kanban-count">{list.length}</span>
                                            </div>
                                            <div className="clp-kanban-cards">
                                                {list.length === 0 ? (
                                                    <div className="clp-kanban-empty">No drivers</div>
                                                ) : (
                                                    list.map((driver) => (
                                                        <div
                                                            key={driver.id}
                                                            className="clp-kanban-card"
                                                            onClick={() => navigate(`/drivers/${driver.id}`)}
                                                        >
                                                            <div className="clp-kanban-card-header">
                                                                <div className="clp-kanban-card-content">
                                                                    <div className="clp-kanban-card-title">{driver.full_name}</div>
                                                                    <div className="clp-kanban-card-meta">
                                                                        {driver.employee || "No Employee"}
                                                                    </div>
                                                                    <div className="clp-kanban-card-value">
                                                                        {driver.cellphone_number || "No Phone"}
                                                                    </div>
                                                                </div>
                                                                <PermissionGuard doctype="Driver" action="delete">
                                                                    <button
                                                                        type="button"
                                                                        className="ld-trash-btn"
                                                                        onClick={(e) => handleDelete(driver.id, e)}
                                                                        title="Delete Driver"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </PermissionGuard>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    ));
                                })()}
                            </div>
                        ) : viewMode === "report" ? (
                            <div className="clp-report-container">
                                <div className="clp-report-toolbar">
                                    <span style={{ fontSize: 13, fontWeight: 700 }}>
                                        Driver Report ({filtered.length})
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
                                                <th>Full Name</th>
                                                <th>Status</th>
                                                <th>Employee</th>
                                                <th>Cellphone</th>
                                                <th>License Number</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filtered.length === 0 ? (
                                                <tr>
                                                    <td colSpan="6" className="clp-kanban-empty">No drivers found.</td>
                                                </tr>
                                            ) : (
                                                filtered.map((driver) => (
                                                    <tr key={driver.id} onClick={() => navigate(`/drivers/${driver.id}`)}>
                                                        <td>#{driver.id}</td>
                                                        <td style={{ fontWeight: 600 }}>{driver.full_name}</td>
                                                        <td>
                                                            <span className={`ld-status-badge status-${driver.status}`}>
                                                                {driver.status}
                                                            </span>
                                                        </td>
                                                        <td>{driver.employee || "-"}</td>
                                                        <td>{driver.cellphone_number || "-"}</td>
                                                        <td>{driver.license_number || "-"}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="ld-card-grid">
                                {paginatedDrivers.map((driver) => (
                                    <div
                                        key={driver.id}
                                        className="ld-driver-card"
                                        onClick={() => navigate(`/drivers/${driver.id}`)}
                                    >
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                                            <span className="ld-name-text">{driver.full_name}</span>
                                            <span className={`ld-status-badge status-${driver.status}`}>
                                                {driver.status}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: "13px", color: "var(--clp-text-secondary)", display: "flex", justifyContent: "space-between" }}>
                                            <span>Employee: <strong>{driver.employee || "-"}</strong></span>
                                            <span>Cellphone: <strong>{driver.cellphone_number || "-"}</strong></span>
                                        </div>
                                    </div>
                                ))}
                                {filtered.length === 0 && !loading && (
                                    <div className="ld-empty-state" style={{ gridColumn: "1 / -1" }}>
                                        <div className="ld-empty-title">No drivers found</div>
                                        <div className="ld-empty-subtitle">
                                            Try adjusting your filters or search criteria.
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="Driver"
                docType="Driver"
                onSave={() => driverCustom?.refresh?.()}
                onSaveCustomization={() => driverCustom?.refresh?.()}
            />

            <ExportReportModal
                isOpen={showExportModal}
                onClose={() => setShowExportModal(false)}
                doctype="Driver"
                data={filtered}
                columns={[
                    { key: "id", label: "ID" },
                    { key: "full_name", label: "Full Name" },
                    { key: "status", label: "Status" },
                    { key: "employee", label: "Employee" },
                    { key: "cellphone_number", label: "Cellphone" },
                    { key: "license_number", label: "License Number" }
                ]}
                totalCount={drivers.length}
            />
        </>
    );
};

export default ListDriver;


