import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    RefreshCw,
    MoreHorizontal,
    Filter,
    ArrowDownUp,
    Trash2,
    PanelRight,
    Settings,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import CustomizeFormModal from "../CustomizeFormModal";

const listCss = `
  .int-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .int-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .int-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .int-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .int-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .int-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .int-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .int-rect-control {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 8px !important;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-primary, #334155);
    cursor: pointer;
    outline: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  .int-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .int-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .int-list-container .primary-btn-3d,
  .int-list-container .primary-btn-3d .button-outer,
  .int-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .int-filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    padding: 10px 14px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .int-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .int-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
    min-width: 170px;
  }
  .int-filter-input:focus {
    border-color: #2563eb;
    background: var(--clp-card-bg, #ffffff);
  }
  .int-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    overflow: hidden;
    min-height: 0;
  }
  .int-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .int-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .int-list-table thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 12px 16px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .int-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .int-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .int-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .int-avatar-badge {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    background: #2563eb;
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .int-status-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid transparent;
  }
  .int-status-badge.active {
    background: #dcfce7;
    color: #166534;
    border-color: #bbf7d0;
  }
  .int-status-badge.inactive {
    background: #fef2f2;
    color: #991b1b;
    border-color: #fecaca;
  }
  .int-status-badge.unconfigured {
    background: #f1f5f9;
    color: #64748b;
    border-color: #e2e8f0;
  }
  .int-edit-btn {
    background: transparent;
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    color: #2563eb;
    cursor: pointer;
    padding: 4px 10px;
    font-size: 12px;
    font-weight: 600;
    margin-right: 6px;
  }
  .int-edit-btn:hover {
    background: #eff6ff;
    border-color: #bfdbfe;
  }
  .int-delete-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .int-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .int-list-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    flex-shrink: 0;
  }
  .int-kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 16px;
    height: 100%;
    box-sizing: border-box;
  }
  .int-kanban-column {
    flex: 0 0 300px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
    overflow: hidden;
  }
  .int-kanban-header {
    padding: 12px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 700;
    font-size: 13px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
  }
  .int-kanban-count {
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--clp-text-secondary, #475569);
  }
  .int-kanban-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
    flex: 1;
  }
  .int-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 12px 14px;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  }
  .int-kanban-card:hover {
    transform: translateY(-1px);
    border-color: #2563eb;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
  }
  .int-report-container {
    padding: 16px;
    overflow-x: auto;
    width: 100%;
    box-sizing: border-box;
  }
  .int-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .int-report-table th,
  .int-report-table td {
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }
  .int-report-table th {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clp-text-secondary, #64748b);
    background: var(--clp-card-subtle, #f8fafc);
  }
  .int-report-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .int-report-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .int-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  }
  .int-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .int-af-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
  }
  .int-af-close {
    background: transparent;
    border: none;
    color: var(--clp-text-secondary, #64748b);
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
    padding: 2px 6px;
  }
  .int-af-close:hover {
    color: var(--clp-text-primary, #0f172a);
  }
  .int-af-empty {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    margin-bottom: 12px;
  }
  .int-af-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .int-af-row {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  .int-af-select,
  .int-af-input {
    height: 34px;
    background: var(--clp-input-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px;
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    padding: 0 10px;
    outline: none;
    min-width: 150px;
  }
  .int-af-input {
    flex: 1;
    min-width: 180px;
  }
  .int-af-select:focus,
  .int-af-input:focus {
    border-color: #2563eb;
  }
  .int-af-remove {
    width: 34px;
    height: 34px;
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.25);
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .int-af-remove:hover {
    background: #ef4444;
    color: #ffffff;
  }
  .int-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .int-af-add-btn {
    background: transparent;
    color: #2563eb;
    border: 1px dashed #2563eb;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .int-af-add-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }
  .int-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .int-af-clear-btn:hover {
    text-decoration: underline;
  }
`;

export default function IntegrationList() {
    const [__pgPage, __setPgPage] = useState(1);
    const [__pgSize, __setPgSize] = useGlobalPageSize(15);

    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [integrations, setIntegrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState([]);

    const [viewMode, setViewMode] = useState("table");
    const [nameFilter, setNameFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [sortBy, setSortBy] = useState("default");
    const [showFilters, setShowFilters] = useState(true);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    const [advancedFilters, setAdvancedFilters] = useState([]);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

    const filterFieldOptions = [
        { value: "integration_name", label: "Name" },
        { value: "status", label: "Status" },
    ];

    const operatorOptions = [
        { value: "like", label: "Like / Contains" },
        { value: "not_like", label: "Not Like" },
        { value: "equals", label: "Equals" },
        { value: "not_equals", label: "Not Equals" },
        { value: "in", label: "In (comma separated)" },
        { value: "not_in", label: "Not In" },
    ];

    const handleAddFilter = () => {
        setAdvancedFilters((prev) => [
            ...prev,
            { field: "integration_name", operator: "like", value: "" },
        ]);
    };

    const handleFilterChange = (idx, key, val) => {
        setAdvancedFilters((prev) => {
            const next = [...prev];
            next[idx] = { ...next[idx], [key]: val };
            return next;
        });
        __setPgPage(1);
    };

    const handleRemoveFilter = (idx) => {
        setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx));
        __setPgPage(1);
    };

    const clearAllFilters = () => {
        setNameFilter("");
        setStatusFilter("");
        setAdvancedFilters([]);
        __setPgPage(1);
    };

    useEffect(() => {
        fetchIntegrations();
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

    const fetchIntegrations = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/integrations`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setIntegrations(Array.isArray(data) ? data : []);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this integration?")) return;
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            await fetch(`${API_BASE_URL}/integrations/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            setSelectedIds((prev) => prev.filter((sid) => sid !== id));
            fetchIntegrations();
        } catch (e) {
            console.error(e);
        }
    };

    const handleDeleteSelected = async () => {
        if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected integrations?`)) return;
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            await Promise.all(
                selectedIds.map((id) =>
                    fetch(`${API_BASE_URL}/integrations/${id}`, {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${token}` },
                    })
                )
            );
            setSelectedIds([]);
            fetchIntegrations();
        } catch (e) {
            console.error(e);
        }
    };

    const standardIntegrations = [
        { integration_name: "ERPNext", is_active: false, is_configured: false },
        { integration_name: "Exchange Rate API", is_active: false, is_configured: false },
    ];

    const combinedIntegrations = useMemo(() => {
        const combined = [...integrations];
        standardIntegrations.forEach((std) => {
            if (!integrations.find((i) => i.integration_name === std.integration_name)) {
                combined.push({ ...std, id: `new_${std.integration_name}` });
            }
        });
        return combined;
    }, [integrations]);

    const getStatusLabel = (intg) => {
        if (intg.is_configured === false) return "Not Configured";
        return intg.is_active ? "Active" : "Inactive";
    };

    const filteredIntegrations = useMemo(() => {
        let list = [...combinedIntegrations];
        if (nameFilter.trim()) {
            const q = nameFilter.trim().toLowerCase();
            list = list.filter((i) => (i.integration_name || "").toLowerCase().includes(q));
        }
        if (statusFilter.trim()) {
            const q = statusFilter.trim().toLowerCase();
            list = list.filter((i) => getStatusLabel(i).toLowerCase().includes(q));
        }
        if (advancedFilters.length > 0) {
            list = list.filter((i) => {
                for (const af of advancedFilters) {
                    if (!af.value && af.value !== 0) continue;
                    const rawVal = af.field === "status" ? getStatusLabel(i) : i[af.field] ?? "";
                    const entryStr = String(rawVal).toLowerCase();
                    const filterStr = String(af.value).trim().toLowerCase();
                    const filterValues = filterStr
                        .split(",")
                        .map((v) => v.trim())
                        .filter(Boolean);

                    if (af.operator === "equals" && entryStr !== filterStr) return false;
                    if (af.operator === "not_equals" && entryStr === filterStr) return false;
                    if ((af.operator === "like" || af.operator === "contains") && !entryStr.includes(filterStr)) return false;
                    if (af.operator === "not_like" && entryStr.includes(filterStr)) return false;
                    if (af.operator === "in" && !filterValues.includes(entryStr)) return false;
                    if (af.operator === "not_in" && filterValues.includes(entryStr)) return false;
                }
                return true;
            });
        }
        if (sortBy === "name_asc") {
            list.sort((a, b) => (a.integration_name || "").localeCompare(b.integration_name || ""));
        }
        return list;
    }, [combinedIntegrations, nameFilter, statusFilter, advancedFilters, sortBy]);

    const paginatedIntegrations = paginateItems(filteredIntegrations, __pgPage, __pgSize);

    const configurablePageItems = paginatedIntegrations.filter((i) => i.is_configured !== false);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(configurablePageItems.map((i) => i.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id, e) => {
        e.stopPropagation();
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
        );
    };

    const handleRowNavigate = (intg) => {
        const isConfigured = intg.is_configured !== false;
        if (isConfigured) {
            navigate(`/integration/${intg.id}`);
        } else {
            navigate(`/integration/new?name=${encodeURIComponent(intg.integration_name)}`);
        }
    };

    const renderStatusBadge = (intg) => {
        const isConfigured = intg.is_configured !== false;
        if (!isConfigured) {
            return <span className="int-status-badge unconfigured">Not Configured</span>;
        }
        return (
            <span className={`int-status-badge ${intg.is_active ? "active" : "inactive"}`}>
                {intg.is_active ? "Active" : "Inactive"}
            </span>
        );
    };

    return (
        <>
            <style>{listCss}</style>
            <div className="int-list-container">
                <div className="int-list-main">
                    {/* Top Action Bar */}
                    <div className="int-action-bar">
                        <div className="int-header-titles">
                            <h1 className="int-page-title">Integrations</h1>
                            <span className="int-page-subtitle">Manage system connections</span>
                        </div>

                        <div className="int-action-group">
                            <select
                                className="int-rect-control"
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
                                className="int-rect-control int-icon-btn"
                                onClick={fetchIntegrations}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="int-rect-control int-icon-btn"
                                    onClick={() => setShowMoreMenu((prev) => !prev)}
                                    title="More Options"
                                >
                                    <MoreHorizontal size={15} />
                                </button>
                                {showMoreMenu && (
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: "100%",
                                            right: 0,
                                            marginTop: "6px",
                                            background: "var(--clp-card-bg, #ffffff)",
                                            border: "1px solid var(--clp-border, #e2e8f0)",
                                            borderRadius: "8px",
                                            boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                                            minWidth: "160px",
                                            zIndex: 40,
                                            padding: "4px",
                                        }}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowMoreMenu(false);
                                                setShowCustomizeModal(true);
                                            }}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                                width: "100%",
                                                padding: "8px 12px",
                                                background: "none",
                                                border: "none",
                                                borderRadius: "6px",
                                                fontSize: "13px",
                                                fontWeight: 500,
                                                color: "var(--clp-text-primary, #0f172a)",
                                                cursor: "pointer",
                                                textAlign: "left",
                                            }}
                                        >
                                            <Settings size={14} />
                                            Customize Form
                                        </button>
                                    </div>
                                )}
                            </div>

                            {selectedIds.length > 0 && (
                                <button
                                    type="button"
                                    className="int-rect-control"
                                    style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                                    onClick={handleDeleteSelected}
                                >
                                    <Trash2 size={14} />
                                    Delete ({selectedIds.length})
                                </button>
                            )}

                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={() => navigate("/integration/new")}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                            <Plus size={14} strokeWidth={2.5} />
                                            New Integration
                                        </span>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                className="int-rect-control int-icon-btn"
                                onClick={() => setShowFilters((prev) => !prev)}
                                title="Toggle Filters"
                            >
                                <PanelRight size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    {showFilters && (
                        <div className="int-filter-bar">
                            <div className="int-filter-inputs">
                                <input
                                    type="text"
                                    className="int-filter-input"
                                    value={nameFilter}
                                    onChange={(e) => {
                                        setNameFilter(e.target.value);
                                        __setPgPage(1);
                                    }}
                                    placeholder="Integration Name"
                                />
                                <input
                                    type="text"
                                    className="int-filter-input"
                                    value={statusFilter}
                                    onChange={(e) => {
                                        setStatusFilter(e.target.value);
                                        __setPgPage(1);
                                    }}
                                    placeholder="Status"
                                />
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="int-rect-control"
                                    onClick={() => setSortBy((prev) => (prev === "default" ? "name_asc" : "default"))}
                                    title="Toggle Sort Order"
                                >
                                    <ArrowDownUp size={14} />
                                    {sortBy === "default" ? "Last Updated On" : "Name (A-Z)"}
                                </button>

                                <button
                                    type="button"
                                    className="int-rect-control"
                                    onClick={() => setShowAdvancedFilters((prev) => !prev)}
                                    style={
                                        showAdvancedFilters || advancedFilters.length > 0
                                            ? { borderColor: "#2563eb", color: "#2563eb" }
                                            : undefined
                                    }
                                    title="Advanced Filters"
                                >
                                    <Filter size={14} />
                                    Filter{advancedFilters.length > 0 ? ` (${advancedFilters.length})` : ""}
                                </button>
                            </div>
                        </div>
                    )}

                    {showAdvancedFilters && (
                        <div className="int-advanced-filter-panel">
                            <div className="int-af-header">
                                <h3 className="int-af-title">Advanced Filters</h3>
                                <button
                                    type="button"
                                    className="int-af-close"
                                    onClick={() => setShowAdvancedFilters(false)}
                                >
                                    ×
                                </button>
                            </div>
                            {advancedFilters.length === 0 ? (
                                <div className="int-af-empty">
                                    No advanced filters applied. Add one below.
                                </div>
                            ) : (
                                <div className="int-af-list">
                                    {advancedFilters.map((af, idx) => (
                                        <div key={idx} className="int-af-row">
                                            <select
                                                className="int-af-select"
                                                value={af.field}
                                                onChange={(e) => handleFilterChange(idx, "field", e.target.value)}
                                            >
                                                {filterFieldOptions.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <select
                                                className="int-af-select"
                                                value={af.operator}
                                                onChange={(e) => handleFilterChange(idx, "operator", e.target.value)}
                                            >
                                                {operatorOptions.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <input
                                                type="text"
                                                className="int-af-input"
                                                value={af.value}
                                                onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                                                placeholder="Value..."
                                            />
                                            <button
                                                type="button"
                                                className="int-af-remove"
                                                onClick={() => handleRemoveFilter(idx)}
                                                title="Remove Filter"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="int-af-actions">
                                <button type="button" className="int-af-add-btn" onClick={handleAddFilter}>
                                    + Add a Filter
                                </button>
                                {(advancedFilters.length > 0 || nameFilter || statusFilter) && (
                                    <button type="button" className="int-af-clear-btn" onClick={clearAllFilters}>
                                        Clear Filters
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Table Card */}
                    <div className="int-table-card">
                        <div className="int-table-scroll">
                            {viewMode === "card" ? (
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px", padding: "16px" }}>
                                    {paginatedIntegrations.map((intg) => (
                                        <div
                                            key={intg.id}
                                            onClick={() => handleRowNavigate(intg)}
                                            style={{
                                                padding: "16px",
                                                borderRadius: "8px",
                                                border: "1px solid var(--clp-border, #e2e8f0)",
                                                background: "var(--clp-card-subtle, #f8fafc)",
                                                cursor: "pointer",
                                            }}
                                        >
                                            <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "8px" }}>
                                                {intg.integration_name}
                                            </div>
                                            {renderStatusBadge(intg)}
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "kanban" ? (
                                <div className="int-kanban-board">
                                    {[
                                        {
                                            label: "Active",
                                            items: filteredIntegrations.filter((i) => i.is_configured !== false && i.is_active),
                                        },
                                        {
                                            label: "Inactive",
                                            items: filteredIntegrations.filter((i) => i.is_configured !== false && !i.is_active),
                                        },
                                        {
                                            label: "Not Configured",
                                            items: filteredIntegrations.filter((i) => i.is_configured === false),
                                        },
                                    ].map((col) => (
                                        <div key={col.label} className="int-kanban-column">
                                            <div className="int-kanban-header">
                                                <span>{col.label}</span>
                                                <span className="int-kanban-count">{col.items.length}</span>
                                            </div>
                                            <div className="int-kanban-cards">
                                                {col.items.length === 0 ? (
                                                    <div style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)", fontSize: "12px" }}>
                                                        No integrations in this group
                                                    </div>
                                                ) : (
                                                    col.items.map((intg) => (
                                                        <div
                                                            key={intg.id}
                                                            className="int-kanban-card"
                                                            onClick={() => handleRowNavigate(intg)}
                                                        >
                                                            <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--clp-text-primary, #0f172a)", marginBottom: "8px" }}>
                                                                {intg.integration_name}
                                                            </div>
                                                            {renderStatusBadge(intg)}
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "report" ? (
                                filteredIntegrations.length === 0 ? (
                                    <div style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                                        No integrations found.
                                    </div>
                                ) : (
                                    <div className="int-report-container">
                                        <table className="int-report-table">
                                            <thead>
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Status</th>
                                                    <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredIntegrations.map((intg) => {
                                                    const isConfigured = intg.is_configured !== false;
                                                    return (
                                                        <tr key={intg.id} onClick={() => handleRowNavigate(intg)}>
                                                            <td style={{ fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>
                                                                {intg.integration_name}
                                                            </td>
                                                            <td>{renderStatusBadge(intg)}</td>
                                                            <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                                <button
                                                                    type="button"
                                                                    className="int-delete-btn"
                                                                    disabled={!isConfigured}
                                                                    style={!isConfigured ? { opacity: 0.45, cursor: "not-allowed" } : undefined}
                                                                    onClick={() => isConfigured && handleDelete(intg.id)}
                                                                    title={isConfigured ? "Delete" : "Not configured yet"}
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )
                            ) : (
                                <table className="int-list-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "44px" }}>
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        configurablePageItems.length > 0 &&
                                                        configurablePageItems.every((i) => selectedIds.includes(i.id))
                                                    }
                                                    onChange={handleSelectAll}
                                                    style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                />
                                            </th>
                                            <th>Name</th>
                                            <th>Status</th>
                                            <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan={4} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    Loading integrations...
                                                </td>
                                            </tr>
                                        ) : filteredIntegrations.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    No integrations found.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedIntegrations.map((intg) => {
                                                const isConfigured = intg.is_configured !== false;
                                                const name = intg.integration_name || "IN";
                                                const words = name.trim().split(/\s+/);
                                                const initials = words.length > 1
                                                    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                                                    : name.slice(0, 2).toUpperCase();
                                                return (
                                                    <tr key={intg.id} onClick={() => handleRowNavigate(intg)}>
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            {isConfigured ? (
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedIds.includes(intg.id)}
                                                                    onChange={(e) => handleSelectOne(intg.id, e)}
                                                                    style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                                />
                                                            ) : (
                                                                <input
                                                                    type="checkbox"
                                                                    disabled
                                                                    style={{ width: "15px", height: "15px", opacity: 0.35 }}
                                                                />
                                                            )}
                                                        </td>
                                                        <td>
                                                            <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                                                <span className="int-avatar-badge">{initials}</span>
                                                                <span>{intg.integration_name}</span>
                                                            </div>
                                                        </td>
                                                        <td>{renderStatusBadge(intg)}</td>
                                                        <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                            <button
                                                                type="button"
                                                                className="int-delete-btn"
                                                                disabled={!isConfigured}
                                                                style={!isConfigured ? { opacity: 0.45, cursor: "not-allowed" } : undefined}
                                                                onClick={() => isConfigured && handleDelete(intg.id)}
                                                                title={isConfigured ? "Delete" : "Not configured yet"}
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        <div className="int-list-footer">
                            <div>
                                Showing {paginatedIntegrations.length} of {filteredIntegrations.length} integrations
                            </div>
                            <PageSizeSelector
                                value={__pgSize}
                                onChange={(val) => {
                                    __setPgSize(val);
                                    __setPgPage(1);
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {showCustomizeModal && (
                <CustomizeFormModal
                    doctype="Integration"
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    discoveredSections={[
                        {
                            key: "main",
                            label: "Integration Details",
                            order: 1,
                            columns: 2,
                            fields: [
                                { fieldname: "integration_name", label: "Integration Name", fieldtype: "Data", reqd: 1, order: 1 },
                                { fieldname: "base_url", label: "Base URL", fieldtype: "Data", order: 2 },
                                { fieldname: "api_key", label: "API Key", fieldtype: "Data", order: 3 },
                                { fieldname: "api_secret", label: "API Secret", fieldtype: "Password", order: 4 },
                                { fieldname: "sync_direction", label: "Sync Direction", fieldtype: "Select", order: 5 },
                                { fieldname: "is_active", label: "Enable Integration", fieldtype: "Check", order: 6 },
                            ],
                        },
                    ]}
                />
            )}
        </>
    );
}
