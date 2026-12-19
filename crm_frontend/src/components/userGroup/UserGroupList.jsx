import "../../styles/clp-theme.css";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { PermissionGuard } from "../PermissionGuard";
import {
    Plus,
    RefreshCw,
    MoreHorizontal,
    Filter,
    ArrowDownUp,
    Trash2,
    PanelRight,
    Settings,
    Loader2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import CustomizeFormModal from "../CustomizeFormModal";

const listCss = `
  .ug-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .ug-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px 24px;
    overflow: hidden;
  }
  .ug-action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .ug-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ug-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .ug-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .ug-action-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .ug-rect-control {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: all 0.15s ease;
  }
  .ug-rect-control:hover {
    border-color: #cbd5e1;
    background: var(--clp-card-subtle, #f8fafc);
  }
  .ug-icon-btn {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .ug-filter-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .ug-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .ug-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    min-width: 170px;
    outline: none;
  }
  .ug-filter-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
  }
  .ug-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
  }
  .ug-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .ug-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .ug-list-table thead th {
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
  .ug-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .ug-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .ug-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .ug-avatar-badge {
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
  .ug-id-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 8px;
    border-radius: 6px;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .ug-delete-btn {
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
  .ug-delete-btn:hover {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
  .ug-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 14px;
    padding: 16px;
  }
  .ug-card-item {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .ug-card-item:hover {
    border-color: #93c5fd;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  .ug-kanban-board {
    display: flex;
    gap: 14px;
    padding: 16px;
    overflow-x: auto;
    height: 100%;
    align-items: flex-start;
  }
  .ug-kanban-column {
    flex: 0 0 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  .ug-kanban-col-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-weight: 700;
  }
  .ug-kanban-col-body {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .ug-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    padding: 10px 12px;
    cursor: pointer;
  }
  .ug-report-table-wrap {
    overflow-x: auto;
    width: 100%;
  }
  .ug-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .ug-report-table th {
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 10px 14px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .ug-report-table td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
  }
  .ug-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 14px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
  }
  .ug-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .ug-af-title {
    font-size: 13px;
    font-weight: 700;
    margin: 0;
  }
  .ug-af-close {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: var(--clp-text-secondary, #64748b);
  }
  .ug-af-row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }
  .ug-af-select,
  .ug-af-input {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
  }
  .ug-af-input {
    flex: 1;
    min-width: 150px;
  }
  .ug-af-remove {
    background: none;
    border: 1px solid #fecaca;
    color: #dc2626;
    border-radius: 6px;
    height: 32px;
    padding: 0 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .ug-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
  }
  .ug-af-add-btn {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .ug-af-clear-btn {
    background: transparent;
    border: none;
    color: #dc2626;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .ug-af-apply-btn {
    background: #2563eb;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 6px 14px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
`;

const getInitials = (name) => {
    const parts = String(name || "UG").trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || "UG").slice(0, 2).toUpperCase();
};

const FILTER_FIELDS = [{ value: "name", label: "Name" }];

const UserGroupList = () => {
    const [__pgPage, __setPgPage] = useState(1);
    const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [userGroups, setUserGroups] = useState([]);
    const [loading, setLoading] = useState(true);

    const [viewMode, setViewMode] = useState("table");
    const [showFilters, setShowFilters] = useState(true);
    const [idFilter, setIdFilter] = useState("");
    const [nameFilter, setNameFilter] = useState("");
    const [sortBy, setSortBy] = useState("id_desc");
    const [selectedIds, setSelectedIds] = useState([]);

    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    const [advancedFilters, setAdvancedFilters] = useState([]);

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    useEffect(() => {
        fetchUserGroups();
    }, []);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const fetchUserGroups = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/user-groups/`, {
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
            });
            if (response.ok) {
                const data = await response.json();
                setUserGroups(Array.isArray(data) ? data : []);
            } else {
                console.error("Failed to fetch user groups");
            }
        } catch (error) {
            console.error("Error fetching user groups:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredGroups = useMemo(() => {
        const list = userGroups.filter((group) => {
            const matchesId = !idFilter.trim() || String(group.id).includes(idFilter.trim());
            const matchesName =
                !nameFilter.trim() ||
                (group.name || "").toLowerCase().includes(nameFilter.trim().toLowerCase());
            if (!matchesId || !matchesName) return false;

            for (const rule of advancedFilters) {
                if (!rule.value) continue;
                const target = String(group[rule.field] || "").toLowerCase();
                const query = rule.value.toLowerCase();
                if (rule.operator === "contains" && !target.includes(query)) return false;
                if (rule.operator === "equals" && target !== query) return false;
                if (rule.operator === "not_equals" && target === query) return false;
                if (rule.operator === "starts_with" && !target.startsWith(query)) return false;
            }
            return true;
        });

        return [...list].sort((a, b) => {
            if (sortBy === "name_asc") {
                return (a.name || "").localeCompare(b.name || "");
            }
            return String(b.id || "").localeCompare(String(a.id || ""));
        });
    }, [userGroups, idFilter, nameFilter, advancedFilters, sortBy]);

    const paginated = paginateItems(filteredGroups, __pgPage, __pgSize);

    const handleRowClick = (id) => {
        navigate(`/user-groups/${id}`);
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(paginated.map((g) => g.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id, e) => {
        e.stopPropagation();
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this User Group?")) {
            try {
                const response = await fetch(`${API_BASE_URL}/user-groups/${id}`, {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token && { Authorization: `Bearer ${token}` }),
                    },
                });
                if (response.ok || response.status === 204) {
                    setSelectedIds((prev) => prev.filter((item) => item !== id));
                    fetchUserGroups();
                } else {
                    alert("Failed to delete user group");
                }
            } catch (error) {
                console.error("Error deleting user group:", error);
            }
        }
    };

    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`Delete ${selectedIds.length} selected User Group(s)?`)) return;
        try {
            await Promise.all(
                selectedIds.map((id) =>
                    fetch(`${API_BASE_URL}/user-groups/${id}`, {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json",
                            ...(token && { Authorization: `Bearer ${token}` }),
                        },
                    })
                )
            );
            setSelectedIds([]);
            fetchUserGroups();
        } catch (error) {
            console.error("Error deleting selected user groups:", error);
        }
    };

    return (
        <>
            <style>{listCss}</style>
            <div className="ug-list-container">
                <div className="ug-list-main">
                    {/* Top Action Bar */}
                    <div className="ug-action-bar">
                        <div className="ug-header-titles">
                            <h1 className="ug-page-title">User Groups</h1>
                            <span className="ug-page-subtitle">
                                Manage and view all user groups
                            </span>
                        </div>

                        <div className="ug-action-group">
                            <select
                                className="ug-rect-control"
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
                                className="ug-rect-control ug-icon-btn"
                                onClick={fetchUserGroups}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="ug-rect-control ug-icon-btn"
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
                                <PermissionGuard doctype="UserGroup" action="delete">
                                    <button
                                        type="button"
                                        className="ug-rect-control"
                                        style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                                        onClick={handleDeleteSelected}
                                    >
                                        <Trash2 size={14} />
                                        Delete ({selectedIds.length})
                                    </button>
                                </PermissionGuard>
                            )}

                            <PermissionGuard doctype="UserGroup" action="create">
                                <button
                                    type="button"
                                    className="primary-btn-3d"
                                    onClick={() => navigate("/user-groups/new")}
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                                <Plus size={14} strokeWidth={2.5} />
                                                Add User Group
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>

                            <button
                                type="button"
                                className="ug-rect-control ug-icon-btn"
                                onClick={() => setShowFilters((prev) => !prev)}
                                title="Toggle Filters"
                            >
                                <PanelRight size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    {showFilters && (
                        <div className="ug-filter-bar">
                            <div className="ug-filter-inputs">
                                <input
                                    type="text"
                                    className="ug-filter-input"
                                    style={{ maxWidth: "120px", minWidth: "100px" }}
                                    value={idFilter}
                                    onChange={(e) => {
                                        setIdFilter(e.target.value);
                                        __setPgPage(1);
                                    }}
                                    placeholder="ID"
                                />
                                <input
                                    type="text"
                                    className="ug-filter-input"
                                    value={nameFilter}
                                    onChange={(e) => {
                                        setNameFilter(e.target.value);
                                        __setPgPage(1);
                                    }}
                                    placeholder="User Group Name"
                                />
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="ug-rect-control"
                                    onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                                    title="Toggle Sort Order"
                                >
                                    <ArrowDownUp size={14} />
                                    {sortBy === "id_desc" ? "Last Updated On" : "Name (A-Z)"}
                                </button>

                                <button
                                    type="button"
                                    className="ug-rect-control"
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
                        <div className="ug-advanced-filter-panel">
                            <div className="ug-af-header">
                                <h3 className="ug-af-title">Advanced Filters</h3>
                                <button
                                    type="button"
                                    className="ug-af-close"
                                    onClick={() => setShowAdvancedFilters(false)}
                                >
                                    ✕
                                </button>
                            </div>
                            {advancedFilters.map((rule, idx) => (
                                <div key={idx} className="ug-af-row">
                                    <select
                                        className="ug-af-select"
                                        value={rule.field}
                                        onChange={(e) =>
                                            setAdvancedFilters((prev) =>
                                                prev.map((r, i) => (i === idx ? { ...r, field: e.target.value } : r))
                                            )
                                        }
                                    >
                                        {FILTER_FIELDS.map((f) => (
                                            <option key={f.value} value={f.value}>
                                                {f.label}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className="ug-af-select"
                                        value={rule.operator}
                                        onChange={(e) =>
                                            setAdvancedFilters((prev) =>
                                                prev.map((r, i) => (i === idx ? { ...r, operator: e.target.value } : r))
                                            )
                                        }
                                    >
                                        <option value="contains">Contains</option>
                                        <option value="equals">Equals</option>
                                        <option value="not_equals">Not Equals</option>
                                        <option value="starts_with">Starts With</option>
                                    </select>
                                    <input
                                        type="text"
                                        className="ug-af-input"
                                        value={rule.value}
                                        placeholder="Value..."
                                        onChange={(e) =>
                                            setAdvancedFilters((prev) =>
                                                prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r))
                                            )
                                        }
                                    />
                                    <button
                                        type="button"
                                        className="ug-af-remove"
                                        onClick={() => setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx))}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                            <div className="ug-af-actions">
                                <button
                                    type="button"
                                    className="ug-af-add-btn"
                                    onClick={() =>
                                        setAdvancedFilters((prev) => [
                                            ...prev,
                                            { field: "name", operator: "contains", value: "" },
                                        ])
                                    }
                                >
                                    + Add Filter
                                </button>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                    <button
                                        type="button"
                                        className="ug-af-clear-btn"
                                        onClick={() => setAdvancedFilters([])}
                                    >
                                        Clear All
                                    </button>
                                    <button
                                        type="button"
                                        className="ug-af-apply-btn"
                                        onClick={() => setShowAdvancedFilters(false)}
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Main Content Card */}
                    <div className="ug-table-card">
                        <div className="ug-table-scroll">
                            {loading ? (
                                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "48px", gap: "10px", color: "#64748b" }}>
                                    <Loader2 className="animate-spin" size={20} color="#2563eb" />
                                    <span>Loading User Groups...</span>
                                </div>
                            ) : filteredGroups.length === 0 ? (
                                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                                    No User Groups found. Click <strong>Add User Group</strong> to create one.
                                </div>
                            ) : viewMode === "card" ? (
                                <div className="ug-cards-grid">
                                    {paginated.map((group, idx) => {
                                        const rowNumber = (__pgPage - 1) * __pgSize + idx + 1;
                                        return (
                                            <div
                                                key={group.id}
                                                className="ug-card-item"
                                                onClick={() => handleRowClick(group.id)}
                                            >
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                        <span className="ug-avatar-badge">{getInitials(group.name)}</span>
                                                        <strong style={{ fontSize: "14px" }}>{group.name}</strong>
                                                    </div>
                                                    <span className="ug-id-badge">UG-{rowNumber}</span>
                                                </div>
                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <span className="ug-id-badge">
                                                        {group.members ? group.members.length : 0} member(s)
                                                    </span>
                                                    <PermissionGuard doctype="UserGroup" action="delete">
                                                        <button
                                                            type="button"
                                                            className="ug-delete-btn"
                                                            onClick={(e) => handleDelete(group.id, e)}
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </PermissionGuard>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : viewMode === "kanban" ? (
                                <div className="ug-kanban-board">
                                    <div className="ug-kanban-column">
                                        <div className="ug-kanban-col-header">
                                            <span>All User Groups</span>
                                            <span className="ug-id-badge">{filteredGroups.length}</span>
                                        </div>
                                        <div className="ug-kanban-col-body">
                                            {filteredGroups.map((group) => (
                                                <div
                                                    key={group.id}
                                                    className="ug-kanban-card"
                                                    onClick={() => handleRowClick(group.id)}
                                                >
                                                    <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "4px" }}>
                                                        {group.name}
                                                    </div>
                                                    <span className="ug-id-badge">
                                                        {group.members ? group.members.length : 0} member(s)
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : viewMode === "report" ? (
                                <div className="ug-report-table-wrap">
                                    <table className="ug-report-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Name</th>
                                                <th>Members Count</th>
                                                <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginated.map((group, idx) => {
                                                const rowNumber = (__pgPage - 1) * __pgSize + idx + 1;
                                                return (
                                                    <tr key={group.id} style={{ cursor: "pointer" }} onClick={() => handleRowClick(group.id)}>
                                                        <td><span className="ug-id-badge">UG-{rowNumber}</span></td>
                                                        <td style={{ fontWeight: 600 }}>{group.name}</td>
                                                        <td><span className="ug-id-badge">{group.members ? group.members.length : 0}</span></td>
                                                        <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                            <PermissionGuard doctype="UserGroup" action="delete">
                                                                <button
                                                                    type="button"
                                                                    className="ug-delete-btn"
                                                                    onClick={(e) => handleDelete(group.id, e)}
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 size={15} />
                                                                </button>
                                                            </PermissionGuard>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <table className="ug-list-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "44px" }}>
                                                <input
                                                    type="checkbox"
                                                    checked={paginated.length > 0 && paginated.every((g) => selectedIds.includes(g.id))}
                                                    onChange={handleSelectAll}
                                                    style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                />
                                            </th>
                                            <th>Name</th>
                                            <th>Members Count</th>
                                            <th>ID</th>
                                            <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginated.map((group, idx) => {
                                            const rowNumber = (__pgPage - 1) * __pgSize + idx + 1;
                                            return (
                                                <tr key={group.id} onClick={() => handleRowClick(group.id)}>
                                                    <td onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedIds.includes(group.id)}
                                                            onChange={(e) => handleSelectOne(group.id, e)}
                                                            style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                                            <span className="ug-avatar-badge">{getInitials(group.name)}</span>
                                                            <span>{group.name}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="ug-id-badge">{group.members ? group.members.length : 0}</span>
                                                    </td>
                                                    <td>
                                                        <span className="ug-id-badge">UG-{rowNumber}</span>
                                                    </td>
                                                    <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                        <PermissionGuard doctype="UserGroup" action="delete">
                                                            <button
                                                                type="button"
                                                                className="ug-delete-btn"
                                                                onClick={(e) => handleDelete(group.id, e)}
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </PermissionGuard>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "flex-end",
                                padding: "8px 16px",
                                borderTop: "1px solid var(--clp-border, #e2e8f0)",
                                background: "var(--clp-card-bg, #ffffff)",
                            }}
                        >
                            <PaginationBar
                                totalItems={filteredGroups.length}
                                currentPage={__pgPage}
                                pageSize={__pgSize}
                                onPageChange={__setPgPage}
                                onPageSizeChange={__setPgSize}
                            />
                        </div>
                    </div>
                </div>

                {showCustomizeModal && (
                    <CustomizeFormModal
                        isOpen={showCustomizeModal}
                        onClose={() => setShowCustomizeModal(false)}
                        doctypeName="User Group"
                        baseSections={[
                            {
                                key: "details",
                                label: "Group Details",
                                order: 1,
                                columns: 2,
                                fields: [{ fieldname: "name", label: "Name", fieldtype: "Data", reqd: 1, order: 1 }],
                            },
                            {
                                key: "members",
                                label: "User Group Members",
                                order: 2,
                                columns: 2,
                                fields: [{ fieldname: "members", label: "User Group Members", fieldtype: "Table", reqd: 1, order: 1 }],
                            },
                        ]}
                    />
                )}
            </div>
        </>
    );
};

export default UserGroupList;
