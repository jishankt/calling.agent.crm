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

const ListVehicle = () => {
    const [__pgPage, __setPgPage] = useState(1);
    const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const moreMenuRef = useRef(null);
    const [vehicles, setVehicles] = useState([]);
    const [search, setSearch] = useState("");
    const [fuelFilter, setFuelFilter] = useState("all");
    const [sortField, setSortField] = useState("default");
    const [viewMode, setViewMode] = useState("table");
    const [showExportModal, setShowExportModal] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [loading, setLoading] = useState(true);

    const vehicleCustom = useDocTypeCustomization("Vehicle");

    useEffect(() => {
        fetchVehicles();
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

    const fetchVehicles = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/vehicles`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setVehicles(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteOne = async (vehicleId, e) => {
        if (e) e.stopPropagation();
        const confirmed = await confirmAction(
            "Are you sure you want to delete this vehicle?",
            { title: "Confirm Deletion", doctype: "Vehicle", isDestructive: true }
        );
        if (!confirmed) return;
        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/vehicles/${vehicleId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
                setSelectedIds((prev) => prev.filter((sid) => sid !== vehicleId));
                window.alert("Vehicle Deleted Successfully!", "Vehicle");
            } else {
                window.alert("Failed to delete vehicle.", "Vehicle");
            }
        } catch (err) {
            console.error(err);
            window.alert("Error deleting vehicle.", "Vehicle");
        }
    };

    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        const confirmed = await confirmAction(
            `Are you sure you want to delete ${selectedIds.length} selected vehicle(s)?`,
            { title: "Confirm Deletion", doctype: "Vehicle", isDestructive: true }
        );
        if (!confirmed) return;
        try {
            const token = localStorage.getItem("access_token");
            await Promise.all(
                selectedIds.map((vid) =>
                    fetch(`${API_BASE_URL}/vehicles/${vid}`, {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${token}` }
                    })
                )
            );
            setVehicles((prev) => prev.filter((v) => !selectedIds.includes(v.id)));
            setSelectedIds([]);
            window.alert("Selected Vehicles Deleted Successfully!", "Vehicle");
        } catch (err) {
            console.error(err);
            window.alert("Failed to delete selected vehicles.", "Vehicle");
        }
    };

    const filtered = useMemo(() => {
        const list = vehicles.filter((v) => {
            const q = search.toLowerCase();
            const matchesSearch =
                !q ||
                (v.license_plate || "").toLowerCase().includes(q) ||
                (v.make || "").toLowerCase().includes(q) ||
                (v.model || "").toLowerCase().includes(q) ||
                (v.fuel_type || "").toLowerCase().includes(q);
            const matchesFuel =
                fuelFilter === "all" ||
                (v.fuel_type || "").toLowerCase() === fuelFilter.toLowerCase();
            return matchesSearch && matchesFuel;
        });

        if (sortField === "default") return list;
        return [...list].sort((a, b) =>
            String(a[sortField] || "").localeCompare(String(b[sortField] || ""))
        );
    }, [vehicles, search, fuelFilter, sortField]);

    const paginatedVehicles = paginateItems(filtered, __pgPage, __pgSize);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(paginatedVehicles.map((v) => v.id));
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

    const getFuelBadgeClass = (fuel) => {
        const key = String(fuel || "").toLowerCase();
        if (key === "diesel") return "fuel-diesel";
        if (key === "electric") return "fuel-electric";
        if (key === "hybrid") return "fuel-hybrid";
        if (key === "cng") return "fuel-cng";
        return "fuel-petrol";
    };

    const css = `
    .lv-shell {
      height: 100%;
      min-height: 100%;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .lv-main {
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

    /* Page Action Bar matching LeadListScreen & ListJournalEntry */
    .lv-action-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: transparent;
      padding: 0;
      min-height: 48px;
      flex-shrink: 0;
      gap: 12px;
    }
    .lv-header-titles {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    h1.lv-page-title,
    .lv-page-title {
      font-family: 'Sora', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: -0.02em;
      line-height: 1.45;
      margin: 0 0 4px 0;
    }
    [data-theme="dark"] h1.lv-page-title,
    html[data-theme="dark"] h1.lv-page-title,
    [data-theme="dark"] .lv-page-title,
    html[data-theme="dark"] .lv-page-title {
      font-size: 26px;
      font-weight: 800;
      color: #ffffff;
      margin: 0;
    }
    .lv-page-subtitle {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.45;
      margin: 0;
    }
    [data-theme="dark"] .lv-page-subtitle,
    html[data-theme="dark"] .lv-page-subtitle {
      font-size: 13px;
      color: #94a3b8;
    }
    .lv-action-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .lv-view-dropdown {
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
    .lv-view-dropdown:hover {
      border-color: var(--clp-input-hover);
      background: var(--clp-card-subtle);
    }
    .lv-icon-btn {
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
    .lv-icon-btn:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-text-primary);
      border-color: var(--clp-input-hover);
    }
    .lv-more-dropdown {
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
    .lv-more-item {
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
    .lv-more-item:hover {
      background: var(--clp-card-subtle);
    }
    .lv-delete-pill {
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
    .lv-delete-pill:hover { background: #dc2626; }

    /* 3D Primary Button matching Lead & Journal Add Button */
    html[data-theme="light"] .lv-shell .primary-btn-3d,
    [data-theme="light"] .lv-shell .primary-btn-3d {
      background-color: rgba(37, 99, 235, 0.35) !important;
      box-shadow:
        -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.25),
        0.02em 0.02em 0.04em 0 rgba(15, 23, 42, 0.15) !important;
    }
    html[data-theme="light"] .lv-shell .primary-btn-3d .button-outer,
    [data-theme="light"] .lv-shell .primary-btn-3d .button-outer {
      box-shadow:
        0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.5),
        0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.3),
        0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.2) !important;
    }
    html[data-theme="light"] .lv-shell .primary-btn-3d .button-inner,
    [data-theme="light"] .lv-shell .primary-btn-3d .button-inner {
      height: 30px !important;
      padding: 0 12px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow:
        0 1px 4px rgba(37, 99, 235, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.5),
        inset 0 -1px 1px rgba(15, 23, 42, 0.2) !important;
    }
    html[data-theme="light"] .lv-shell .primary-btn-3d .button-inner span,
    [data-theme="light"] .lv-shell .primary-btn-3d .button-inner span {
      font-size: 12px !important;
      gap: 5px !important;
      color: #ffffff !important;
      font-weight: 700 !important;
    }

    /* Filter Bar matching LeadListScreen & ListJournalEntry */
    .lv-filter-bar {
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
    .lv-filter-group-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-width: 0;
    }
    .lv-filter-group-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .lv-search-wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      width: 280px;
      max-width: 100%;
    }
    .lv-search-icon {
      position: absolute;
      left: 11px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--clp-text-muted);
      pointer-events: none;
    }
    .lv-filter-input,
    .lv-status-select,
    .lv-sort-select {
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
    .lv-filter-input {
      width: 100%;
      padding-left: 34px;
      padding-right: 76px;
    }
    .lv-filter-input::placeholder {
      color: var(--clp-text-muted);
    }
    .lv-filter-input:focus,
    .lv-status-select:focus,
    .lv-sort-select:focus {
      background: var(--clp-input-bg);
      border-color: var(--clp-primary);
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring);
    }
    .lv-status-select,
    .lv-sort-select {
      min-width: 140px;
      cursor: pointer;
    }
    .lv-clear-btn {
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
    .lv-clear-btn:hover {
      background: var(--clp-primary-tint);
    }

    /* Table Card matching LeadListScreen & ListJournalEntry */
    .lv-table-wrapper {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .lv-table-card {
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
    .lv-table-scroll {
      overflow-x: auto;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .lv-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      white-space: nowrap;
    }
    .lv-table thead {
      background: #f1f5f9;
      border-bottom: 1px solid var(--clp-border);
      height: 44px;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .lv-table th {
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
    .lv-table th:first-child { width: 44px; padding-left: 16px; padding-right: 0; }
    .lv-table th:last-child { width: 70px; text-align: center; padding-right: 16px; }
    .lv-table tbody tr {
      border-bottom: 1px solid var(--clp-border-subtle);
      transition: background 0.15s ease;
      cursor: pointer;
      height: 56px;
      background: var(--clp-card-bg);
    }
    .lv-table tbody tr:hover {
      background: var(--clp-card-subtle);
    }
    .lv-table tbody tr.selected-row {
      background: var(--clp-primary-tint);
    }
    .lv-table tbody tr:last-child {
      border-bottom: none;
    }
    .lv-table td {
      padding: 10px 14px;
      font-size: 13px;
      color: var(--clp-text-primary);
      vertical-align: middle;
    }
    .lv-table td:first-child { padding-left: 16px; padding-right: 0; }
    .lv-table td:last-child { text-align: center; padding-right: 16px; }

    .lv-checkbox {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      accent-color: var(--clp-primary);
      cursor: pointer;
      vertical-align: middle;
    }
    .lv-plate-text {
      font-weight: 700;
      color: var(--clp-text-primary);
      font-size: 13.5px;
    }
    .lv-status-badge {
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
    .lv-status-badge.fuel-diesel { background: rgba(56, 189, 248, 0.14); color: #0284c7; border: 1px solid rgba(56, 189, 248, 0.35); }
    .lv-status-badge.fuel-petrol { background: rgba(37, 99, 235, 0.12); color: #2563eb; border: 1px solid rgba(37, 99, 235, 0.28); }
    .lv-status-badge.fuel-electric { background: rgba(16, 185, 129, 0.14); color: #059669; border: 1px solid rgba(16, 185, 129, 0.32); }
    .lv-status-badge.fuel-hybrid { background: rgba(168, 85, 247, 0.13); color: #9333ea; border: 1px solid rgba(168, 85, 247, 0.3); }
    .lv-status-badge.fuel-cng { background: rgba(245, 158, 11, 0.14); color: #d97706; border: 1px solid rgba(245, 158, 11, 0.32); }
    [data-theme="dark"] .lv-status-badge.fuel-diesel,
    html[data-theme="dark"] .lv-status-badge.fuel-diesel { color: #38bdf8; }
    [data-theme="dark"] .lv-status-badge.fuel-petrol,
    html[data-theme="dark"] .lv-status-badge.fuel-petrol { color: #60a5fa; }
    [data-theme="dark"] .lv-status-badge.fuel-electric,
    html[data-theme="dark"] .lv-status-badge.fuel-electric { color: #34d399; }
    [data-theme="dark"] .lv-status-badge.fuel-hybrid,
    html[data-theme="dark"] .lv-status-badge.fuel-hybrid { color: #c084fc; }
    [data-theme="dark"] .lv-status-badge.fuel-cng,
    html[data-theme="dark"] .lv-status-badge.fuel-cng { color: #fbbf24; }

    .lv-trash-btn {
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
    .lv-trash-btn:hover {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.12);
    }

    .lv-empty-state {
      padding: 60px 20px;
      text-align: center;
      color: var(--clp-text-muted);
    }
    .lv-empty-title {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 6px;
      color: var(--clp-text-primary);
    }
    .lv-empty-subtitle {
      font-size: 13px;
      color: var(--clp-text-secondary);
    }

    /* Card View matching LeadListScreen & ListJournalEntry */
    .lv-card-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 14px;
      overflow-y: auto;
      padding: 2px;
    }
    .lv-vehicle-card {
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
    .lv-vehicle-card:hover {
      transform: translateY(-2px);
      border-color: var(--clp-primary);
      box-shadow: var(--clp-card-elevated-shadow);
    }

    .lv-pagination-wrap {
      border-top: 1px solid var(--clp-border);
      background: var(--clp-card-bg);
      padding: 6px 14px;
    }

    [data-theme="dark"] .lv-table thead,
    [data-theme="dark"] .lv-table th,
    html[data-theme="dark"] .lv-table thead,
    html[data-theme="dark"] .lv-table th {
      background: #0f1422;
      color: #94a3b8;
      border-bottom-color: #1e2638;
    }

    /* ── KANBAN VIEW ── */
    .lv-shell .clp-kanban-board {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      padding: 4px 2px 12px;
      align-items: flex-start;
      min-height: 260px;
    }
    .lv-shell .clp-kanban-column {
      flex: 0 0 290px;
      min-width: 290px;
      background: var(--clp-card-subtle, #f8fafc);
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      max-height: 62vh;
    }
    .lv-shell .clp-kanban-column-header {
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
    .lv-shell .clp-kanban-count {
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
    .lv-shell .clp-kanban-cards {
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow-y: auto;
    }
    .lv-shell .clp-kanban-card {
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
    .lv-shell .clp-kanban-card:hover {
      border-color: var(--clp-primary, #2563eb);
      box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
    }
    .lv-shell .clp-kanban-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .lv-shell .clp-kanban-card-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .lv-shell .clp-kanban-card-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--clp-text-primary, #0f172a);
    }
    .lv-shell .clp-kanban-card-meta {
      font-size: 11.5px;
      color: var(--clp-text-muted, #94a3b8);
      font-family: 'JetBrains Mono', monospace;
    }
    .lv-shell .clp-kanban-card-value {
      font-size: 12px;
      font-weight: 600;
      color: var(--clp-primary, #2563eb);
      padding-top: 2px;
    }
    .lv-shell .clp-kanban-empty {
      padding: 32px 16px;
      text-align: center;
      font-size: 13px;
      color: var(--clp-text-muted, #94a3b8);
    }

    /* ── REPORT VIEW ── */
    .lv-shell .clp-report-container {
      border: 1px solid var(--clp-border, #e2e8f0);
      border-radius: 10px;
      background: var(--clp-card-bg, #ffffff);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .lv-shell .clp-report-toolbar {
      padding: 10px 14px;
      background: var(--clp-card-subtle, #f8fafc);
      border-bottom: 1px solid var(--clp-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: var(--clp-text-primary, #0f172a);
    }
    .lv-shell .clp-report-scroll {
      overflow-x: auto;
      width: 100%;
    }
    .lv-shell .clp-report-table {
      width: 100%;
      min-width: 600px;
      border-collapse: collapse;
    }
    .lv-shell .clp-report-table th {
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
    .lv-shell .clp-report-table td {
      padding: 11px 14px;
      border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
      vertical-align: middle;
      font-size: 13px;
      color: var(--clp-text-primary, #0f172a);
    }
    .lv-shell .clp-report-table tbody tr:last-child td {
      border-bottom: none;
    }
    .lv-shell .clp-report-table tbody tr {
      cursor: pointer;
      transition: background 0.15s ease;
    }
    .lv-shell .clp-report-table tbody tr:hover {
      background: var(--clp-card-subtle, #f8fafc);
    }

    @media (max-width: 1024px) {
      .lv-filter-bar { flex-wrap: wrap; }
      .lv-filter-group-left,
      .lv-filter-group-right { width: 100%; flex-wrap: wrap; }
      .lv-search-wrap { flex: 1; min-width: 200px; }
      [data-theme="dark"] h1.lv-page-title,
      html[data-theme="dark"] h1.lv-page-title,
      [data-theme="dark"] .lv-page-title,
      html[data-theme="dark"] .lv-page-title { font-size: 20px; }
      [data-theme="dark"] .lv-page-subtitle,
      html[data-theme="dark"] .lv-page-subtitle { font-size: 12px; }
    }
    @media (max-width: 768px) {
      .lv-main { padding: 12px 10px; gap: 10px; }
      .lv-action-bar { flex-direction: row; align-items: center; }
      .lv-search-wrap { width: 100%; }
    }
    @media (max-width: 599px) {
      .lv-main { padding: 10px 8px; gap: 10px; }
      h1.lv-page-title,
      .lv-page-title { font-size: 18px; }
      .lv-page-subtitle { font-size: 11px; }
      [data-theme="dark"] h1.lv-page-title,
      html[data-theme="dark"] h1.lv-page-title,
      [data-theme="dark"] .lv-page-title,
      html[data-theme="dark"] .lv-page-title { font-size: 17px; }
      [data-theme="dark"] .lv-page-subtitle,
      html[data-theme="dark"] .lv-page-subtitle { font-size: 11px; }
      .lv-filter-bar { padding: 10px; }
      .lv-table th { padding: 8px 10px; font-size: 10px; }
      .lv-table td { padding: 8px 10px; font-size: 12px; }
    }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="clp-page lv-shell" data-doctype="Vehicle">
                <main className="lv-main">
                    {/* Page Title & Action Bar */}
                    <div className="lv-action-bar">
                        <div className="lv-header-titles">
                            <h1 className="lv-page-title">Vehicle</h1>
                            <span className="lv-page-subtitle">Manage and track your vehicles</span>
                        </div>

                        <div className="lv-action-group">
                            <select
                                className="lv-view-dropdown"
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
                                className="lv-icon-btn"
                                onClick={fetchVehicles}
                                title="Refresh"
                            >
                                <RefreshCw size={14} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="lv-icon-btn"
                                    onClick={() => setShowMoreMenu((prev) => !prev)}
                                    title="More Options"
                                >
                                    <MoreHorizontal size={14} />
                                </button>
                                {showMoreMenu && (
                                    <div className="lv-more-dropdown">
                                        {viewMode === "report" && (
                                            <button
                                                type="button"
                                                className="lv-more-item"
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
                                            className="lv-more-item"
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
                                <PermissionGuard doctype="Vehicle" action="delete">
                                    <button
                                        type="button"
                                        className="lv-delete-pill"
                                        onClick={handleDeleteSelected}
                                    >
                                        Delete ({selectedIds.length})
                                    </button>
                                </PermissionGuard>
                            )}

                            <PermissionGuard doctype="Vehicle" action="create">
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={() => navigate("/vehicles/new")}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <Plus size={13} strokeWidth={2.5} />
                                                Add Vehicle
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="lv-filter-bar">
                        <div className="lv-filter-group-left">
                            <div className="lv-search-wrap">
                                <Search size={14} className="lv-search-icon" />
                                <input
                                    type="text"
                                    className="lv-filter-input"
                                    placeholder="Search vehicles..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        __setPgPage(1);
                                    }}
                                />
                                {(search || fuelFilter !== "all") && (
                                    <button
                                        type="button"
                                        className="lv-clear-btn"
                                        onClick={() => {
                                            setSearch("");
                                            setFuelFilter("all");
                                            __setPgPage(1);
                                        }}
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>

                            <select
                                className="lv-status-select"
                                value={fuelFilter}
                                onChange={(e) => {
                                    setFuelFilter(e.target.value);
                                    __setPgPage(1);
                                }}
                            >
                                <option value="all">All Fuel Types</option>
                                <option value="Petrol">Petrol</option>
                                <option value="Diesel">Diesel</option>
                                <option value="Electric">Electric</option>
                                <option value="Hybrid">Hybrid</option>
                                <option value="CNG">CNG</option>
                            </select>
                        </div>

                        <div className="lv-filter-group-right">
                            <select
                                className="lv-sort-select"
                                value={sortField}
                                onChange={(e) => setSortField(e.target.value)}
                            >
                                <option value="default">Sort By: Default</option>
                                <option value="license_plate">License Plate</option>
                                <option value="make">Make</option>
                                <option value="model">Model</option>
                                <option value="fuel_type">Fuel Type</option>
                            </select>
                        </div>
                    </div>

                    {/* Table / Card Content Area */}
                    <div className="lv-table-wrapper">
                        {viewMode === "table" ? (
                            <div className="lv-table-card">
                                {loading ? (
                                    <div className="lv-empty-state">Loading...</div>
                                ) : (
                                    <>
                                        <div className="lv-table-scroll">
                                            <table className="lv-table">
                                                <thead>
                                                    <tr>
                                                        <th>
                                                            <input
                                                                type="checkbox"
                                                                className="lv-checkbox clp-jl-checkbox"
                                                                onChange={handleSelectAll}
                                                                checked={
                                                                    paginatedVehicles.length > 0 &&
                                                                    selectedIds.length === paginatedVehicles.length
                                                                }
                                                            />
                                                        </th>
                                                        <th>License Plate</th>
                                                        <th>Make</th>
                                                        <th>Model</th>
                                                        <th>Fuel Type</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {paginatedVehicles.map((vehicle) => (
                                                        <tr
                                                            key={vehicle.id}
                                                            className={selectedIds.includes(vehicle.id) ? "selected-row clp-jl-row-selected" : ""}
                                                            onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                                                        >
                                                            <td onClick={(e) => e.stopPropagation()}>
                                                                <input
                                                                    type="checkbox"
                                                                    className="lv-checkbox clp-jl-checkbox"
                                                                    checked={selectedIds.includes(vehicle.id)}
                                                                    onChange={(e) => handleSelectRow(vehicle.id, e)}
                                                                />
                                                            </td>
                                                            <td>
                                                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                                    <div className="clp-jl-avatar">
                                                                        {String(vehicle.license_plate || "VH").trim().substring(0, 2).toUpperCase()}
                                                                    </div>
                                                                    <span className="lv-plate-text clp-jl-name">{vehicle.license_plate}</span>
                                                                </div>
                                                            </td>
                                                            <td><span className="clp-jl-text">{vehicle.make}</span></td>
                                                            <td><span className="clp-jl-text">{vehicle.model}</span></td>
                                                            <td>
                                                                <span className={`lv-status-badge clp-jl-status-badge ${getFuelBadgeClass(vehicle.fuel_type)}`}>
                                                                    {vehicle.fuel_type}
                                                                </span>
                                                            </td>
                                                            <td onClick={(e) => e.stopPropagation()}>
                                                                <PermissionGuard doctype="Vehicle" action="delete">
                                                                    <button
                                                                        type="button"
                                                                        className="lv-trash-btn"
                                                                        title="Delete Vehicle"
                                                                        onClick={(e) => handleDeleteOne(vehicle.id, e)}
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
                                                <div className="lv-empty-state">
                                                    <div className="lv-empty-title">No vehicles found</div>
                                                    <div className="lv-empty-subtitle">
                                                        Try adjusting your filters or search criteria.
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="lv-pagination-wrap">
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
                                    const baseFuelOrder = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG"];
                                    const groups = baseFuelOrder.reduce((acc, f) => {
                                        acc[f] = filtered.filter((v) => (v.fuel_type || "").toLowerCase() === f.toLowerCase());
                                        return acc;
                                    }, {});
                                    const otherVehicles = filtered.filter(
                                        (v) => !baseFuelOrder.some((f) => f.toLowerCase() === (v.fuel_type || "").toLowerCase())
                                    );
                                    if (otherVehicles.length > 0) groups.Other = otherVehicles;
                                    return Object.entries(groups).map(([fuel, list]) => (
                                        <div key={fuel} className="clp-kanban-column">
                                            <div className="clp-kanban-column-header">
                                                <span>{fuel}</span>
                                                <span className="clp-kanban-count">{list.length}</span>
                                            </div>
                                            <div className="clp-kanban-cards">
                                                {list.length === 0 ? (
                                                    <div className="clp-kanban-empty">No vehicles</div>
                                                ) : (
                                                    list.map((vehicle) => (
                                                        <div
                                                            key={vehicle.id}
                                                            className="clp-kanban-card"
                                                            onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                                                        >
                                                            <div className="clp-kanban-card-header">
                                                                <div className="clp-kanban-card-content">
                                                                    <div className="clp-kanban-card-title">{vehicle.license_plate}</div>
                                                                    <div className="clp-kanban-card-meta">
                                                                        {[vehicle.make, vehicle.model].filter(Boolean).join(" ") || "—"}
                                                                    </div>
                                                                    <div className="clp-kanban-card-value">
                                                                        Odometer: {vehicle.odometer_value ?? 0}
                                                                    </div>
                                                                </div>
                                                                <PermissionGuard doctype="Vehicle" action="delete">
                                                                    <button
                                                                        type="button"
                                                                        className="lv-trash-btn"
                                                                        onClick={(e) => handleDeleteOne(vehicle.id, e)}
                                                                        title="Delete Vehicle"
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
                                        Vehicle Report ({filtered.length})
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
                                                <th>License Plate</th>
                                                <th>Make</th>
                                                <th>Model</th>
                                                <th>Fuel Type</th>
                                                <th>Fuel UOM</th>
                                                <th>Odometer</th>
                                                <th>Owner Email</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filtered.length === 0 ? (
                                                <tr>
                                                    <td colSpan="8" className="clp-kanban-empty">No vehicles found.</td>
                                                </tr>
                                            ) : (
                                                filtered.map((vehicle) => (
                                                    <tr key={vehicle.id} onClick={() => navigate(`/vehicles/${vehicle.id}`)}>
                                                        <td>#{vehicle.id}</td>
                                                        <td style={{ fontWeight: 600 }}>{vehicle.license_plate}</td>
                                                        <td>{vehicle.make || "—"}</td>
                                                        <td>{vehicle.model || "—"}</td>
                                                        <td>
                                                            <span className={`lv-status-badge ${getFuelBadgeClass(vehicle.fuel_type)}`}>
                                                                {vehicle.fuel_type || "—"}
                                                            </span>
                                                        </td>
                                                        <td>{vehicle.fuel_uom || "—"}</td>
                                                        <td>{vehicle.odometer_value ?? "—"}</td>
                                                        <td>{vehicle.owner_email || "—"}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="lv-card-grid">
                                {paginatedVehicles.map((vehicle) => (
                                    <div
                                        key={vehicle.id}
                                        className="lv-vehicle-card"
                                        onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                                    >
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                                            <span className="lv-plate-text">{vehicle.license_plate}</span>
                                            <span className={`lv-status-badge ${getFuelBadgeClass(vehicle.fuel_type)}`}>
                                                {vehicle.fuel_type}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: "13px", color: "var(--clp-text-secondary)", display: "flex", justifyContent: "space-between" }}>
                                            <span>Make: <strong>{vehicle.make || "—"}</strong></span>
                                            <span>Model: <strong>{vehicle.model || "—"}</strong></span>
                                        </div>
                                    </div>
                                ))}
                                {filtered.length === 0 && !loading && (
                                    <div className="lv-empty-state" style={{ gridColumn: "1 / -1" }}>
                                        <div className="lv-empty-title">No vehicles found</div>
                                        <div className="lv-empty-subtitle">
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
                doctype="Vehicle"
                docType="Vehicle"
                onSave={() => vehicleCustom?.refresh?.()}
                onSaveCustomization={() => vehicleCustom?.refresh?.()}
            />

            <ExportReportModal
                isOpen={showExportModal}
                onClose={() => setShowExportModal(false)}
                doctype="Vehicle"
                data={filtered}
                columns={[
                    { key: "id", label: "ID" },
                    { key: "license_plate", label: "License Plate" },
                    { key: "make", label: "Make" },
                    { key: "model", label: "Model" },
                    { key: "fuel_type", label: "Fuel Type" },
                    { key: "fuel_uom", label: "Fuel UOM" },
                    { key: "odometer_value", label: "Odometer" },
                    { key: "owner_email", label: "Owner Email" }
                ]}
                totalCount={vehicles.length}
            />
        </>
    );
};

export default ListVehicle;

