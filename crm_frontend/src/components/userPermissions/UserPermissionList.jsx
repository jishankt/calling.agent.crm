import "../../styles/clp-theme.css";
import PageSizeSelector from "../common/PageSizeSelector";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    RefreshCw,
    MoreHorizontal,
    Filter,
    ArrowDownUp,
    Trash2,
    PanelRight,
    Shield,
    Users,
    Star,
    Layers,
    GitBranch,
    X,
} from "lucide-react";
import ToggleSwitch from "../common/ToggleSwitch";
import { API_BASE_URL } from "../../config";

const userPermListCss = `
  .up-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .up-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .up-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .up-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .up-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .up-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .up-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .up-rect-control {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px !important;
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
  .up-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .up-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .up-list-container .primary-btn-3d,
  .up-list-container .primary-btn-3d .button-outer,
  .up-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .up-filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    padding: 10px 14px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .up-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .up-filter-input {
    height: 32px;
    width: 190px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
  }
  .up-filter-input:focus {
    background: var(--clp-input-bg, #ffffff);
    border-color: var(--clp-border-focus, #2563eb);
  }
  .up-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03);
    overflow: hidden;
    min-height: 0;
  }
  .up-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .up-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .up-list-table th {
    padding: 12px 16px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clp-text-secondary, #64748b);
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    position: sticky;
    top: 0;
    z-index: 2;
  }
  .up-list-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
  }
  .up-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .up-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .up-avatar-badge {
    width: 30px;
    height: 30px;
    border-radius: 6px !important;
    background: rgba(16, 185, 129, 0.14);
    color: #059669;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-transform: uppercase;
  }
  .up-rect-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    color: var(--clp-text-primary, #334155);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .up-rect-badge.blue {
    background: rgba(59, 130, 246, 0.12);
    border-color: rgba(59, 130, 246, 0.3);
    color: #2563eb;
  }
  .up-rect-badge.green {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.3);
    color: #059669;
  }
  .up-rect-badge.amber {
    background: rgba(245, 158, 11, 0.12);
    border-color: rgba(245, 158, 11, 0.3);
    color: #d97706;
  }
  .up-id-badge {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .up-list-footer {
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
  .up-list-delete-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 6px !important;
    color: var(--clp-text-muted, #94a3b8);
    cursor: pointer;
    padding: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .up-list-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .up-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 16px;
  }
  .up-modal-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    width: 100%;
    max-width: 540px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
  }
  .up-modal-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .up-modal-body {
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .up-modal-footer {
    padding: 14px 20px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
  .up-modal-card .clp-switch-track {
    border-radius: 6px !important;
  }
  .up-modal-card .clp-switch-thumb {
    border-radius: 4px !important;
  }
  .up-kanban-board {
    display: grid;
    grid-template-columns: repeat(3, minmax(260px, 1fr));
    gap: 16px;
    padding: 16px;
    align-items: start;
  }
  @media (max-width: 960px) {
    .up-kanban-board {
      grid-template-columns: 1fr;
    }
  }
  .up-kanban-column {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .up-kanban-header {
    padding: 12px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
  }
  .up-kanban-count {
    padding: 2px 8px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    font-size: 11px;
    font-weight: 700;
  }
  .up-kanban-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .up-kanban-card {
    padding: 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .up-kanban-card:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.08);
  }
`;

export default function UserPermissionList() {
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [permissions, setPermissions] = useState([]);
    const [users, setUsers] = useState([]);
    const [doctypes, setDoctypes] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [viewMode, setViewMode] = useState("table");
    const [showFilters, setShowFilters] = useState(true);
    const [showMoreMenu, setShowMoreMenu] = useState(false);

    // Filters
    const [idFilter, setIdFilter] = useState("");
    const [userFilter, setUserFilter] = useState("");
    const [allowFilter, setAllowFilter] = useState("");
    const [valueFilter, setValueFilter] = useState("");
    const [sortBy, setSortBy] = useState("updated_desc");
    const [selectedIds, setSelectedIds] = useState([]);

    const [pageSize, setPageSize] = useGlobalPageSize();
    const [currentPage, setCurrentPage] = useState(1);

    // Bulk Assign Modal
    const [bulkOpen, setBulkOpen] = useState(false);
    const [bulkSaving, setBulkSaving] = useState(false);
    const [bulkUsers, setBulkUsers] = useState([]);
    const [bulkAllow, setBulkAllow] = useState("");
    const [bulkValuesText, setBulkValuesText] = useState("");
    const [bulkDefault, setBulkDefault] = useState(false);
    const [bulkApplyAll, setBulkApplyAll] = useState(true);
    const [bulkApplicableFor, setBulkApplicableFor] = useState("");
    const [bulkHideDesc, setBulkHideDesc] = useState(false);

    const authHeaders = () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        return {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
    };

    const fetchAll = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const headers = authHeaders();
            const [permRes, dtRes, usrRes, compRes] = await Promise.all([
                fetch(`${API_BASE_URL}/user-permissions`, { headers }),
                fetch(`${API_BASE_URL}/user-permissions/doctypes`, { headers }),
                fetch(`${API_BASE_URL}/users`, { headers }),
                fetch(`${API_BASE_URL}/companies`, { headers }),
            ]);

            if (permRes.ok) {
                const data = await permRes.json();
                setPermissions(Array.isArray(data) ? data : []);
            } else {
                const errData = await permRes.json().catch(() => ({}));
                setError(errData.detail || "Failed to load User Permissions.");
            }

            if (dtRes.ok) {
                const dtData = await dtRes.json();
                setDoctypes(Array.isArray(dtData?.doctypes) ? dtData.doctypes : []);
            }

            if (usrRes.ok) {
                const uData = await usrRes.json();
                setUsers(Array.isArray(uData) ? uData : uData?.users || uData?.data || []);
            }

            if (compRes.ok) {
                const cData = await compRes.json();
                const list = Array.isArray(cData) ? cData : cData?.data || cData?.companies || [];
                setCompanies(list);
            }
        } catch {
            setError("Network error while loading User Permissions.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    useEffect(() => {
        const onClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);

    // If only one company exists, prefill it when Bulk Assign opens with Allow=Company
    useEffect(() => {
        if (bulkOpen && bulkAllow === "Company" && !bulkValuesText && companies.length === 1) {
            const single = companies[0]?.company_name || companies[0]?.name || "";
            if (single) setBulkValuesText(single);
        }
    }, [bulkOpen, bulkAllow, bulkValuesText, companies]);

    const filtered = useMemo(() => {
        const idQ = idFilter.trim().toLowerCase();
        const uQ = userFilter.trim().toLowerCase();
        const aQ = allowFilter.trim().toLowerCase();
        const vQ = valueFilter.trim().toLowerCase();

        const list = permissions.filter((p) => {
            if (idQ && !`up-${p.id}`.includes(idQ) && !String(p.id).includes(idQ)) return false;
            if (uQ && !(p.user || "").toLowerCase().includes(uQ)) return false;
            if (aQ && (p.allow || "").toLowerCase() !== aQ) return false;
            if (vQ && !(p.for_value || "").toLowerCase().includes(vQ)) return false;
            return true;
        });

        if (sortBy === "user_asc") {
            return [...list].sort((a, b) => (a.user || "").localeCompare(b.user || ""));
        }
        return [...list].sort((a, b) => b.id - a.id);
    }, [permissions, idFilter, userFilter, allowFilter, valueFilter, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const paginated = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filtered.slice(start, start + pageSize);
    }, [filtered, currentPage, pageSize]);

    const allChecked = paginated.length > 0 && paginated.every((p) => selectedIds.includes(p.id));

    const handleDelete = async (e, id, label) => {
        e.stopPropagation();
        if (!window.confirm(`Delete User Permission "${label}"?`)) return;
        setError("");
        setSuccess("");
        try {
            const res = await fetch(`${API_BASE_URL}/user-permissions/${id}`, {
                method: "DELETE",
                headers: authHeaders(),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                setError(err.detail || "Failed to delete User Permission.");
                return;
            }
            setPermissions((prev) => prev.filter((p) => p.id !== id));
            setSelectedIds((prev) => prev.filter((sid) => sid !== id));
            setSuccess("User Permission deleted.");
        } catch {
            setError("Network error while deleting User Permission.");
        }
    };

    const handleBulkSave = async (e) => {
        e.preventDefault();
        const values = bulkValuesText.split(",").map((v) => v.trim()).filter(Boolean);
        if (!bulkUsers.length || !values.length) {
            setError("Select at least one user and provide at least one For Value.");
            return;
        }
        setBulkSaving(true);
        setError("");
        setSuccess("");
        try {
            const res = await fetch(`${API_BASE_URL}/user-permissions/bulk`, {
                method: "POST",
                headers: authHeaders(),
                body: JSON.stringify({
                    users: bulkUsers,
                    allow: bulkAllow,
                    for_values: values,
                    is_default: bulkDefault,
                    apply_to_all_doctypes: bulkApplyAll,
                    applicable_for: bulkApplyAll ? null : bulkApplicableFor || null,
                    hide_descendants: bulkHideDesc,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.detail || "Bulk assignment failed.");
                return;
            }
            setBulkOpen(false);
            setSuccess(`Bulk assignment complete: ${data.created || 0} created, ${data.skipped || 0} skipped.`);
            fetchAll();
        } catch {
            setError("Network error during bulk assignment.");
        } finally {
            setBulkSaving(false);
        }
    };

    return (
        <>
            <style>{userPermListCss}</style>
            <div className="up-list-container">
                <div className="up-list-main">
                    {/* Top Action Bar (Matching Brand & Dashboard Chart) */}
                    <div className="up-action-bar">
                        <div className="up-header-titles">
                            <h1 className="up-page-title">User Permissions</h1>
                            <span className="up-page-subtitle">
                                Record-level access control across DocTypes
                            </span>
                        </div>

                        <div className="up-action-group">
                            <select
                                className="up-rect-control"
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
                                className="up-rect-control up-icon-btn"
                                onClick={fetchAll}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="up-rect-control up-icon-btn"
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
                                            borderRadius: "6px",
                                            boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                                            minWidth: "185px",
                                            zIndex: 40,
                                            padding: "4px",
                                        }}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowMoreMenu(false);
                                                setBulkUsers([]);
                                                setBulkValuesText("");
                                                setBulkOpen(true);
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
                                            <Users size={14} />
                                            Bulk Assign
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowMoreMenu(false);
                                                navigate("/settings/role-permissions");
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
                                            <Shield size={14} />
                                            Role Permissions
                                        </button>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={() => navigate("/user-permissions/new")}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                            <Plus size={14} strokeWidth={2.5} />
                                            Add User Permission
                                        </span>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                className="up-rect-control up-icon-btn"
                                onClick={() => setShowFilters((prev) => !prev)}
                                title="Toggle Filters"
                            >
                                <PanelRight size={15} />
                            </button>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    {showFilters && (
                        <div className="up-filter-bar">
                            <div className="up-filter-inputs">
                                <input
                                    type="text"
                                    className="up-filter-input"
                                    style={{ width: "110px" }}
                                    value={idFilter}
                                    onChange={(e) => {
                                        setIdFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="ID"
                                />
                                <input
                                    type="text"
                                    className="up-filter-input"
                                    value={userFilter}
                                    onChange={(e) => {
                                        setUserFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="User"
                                />
                                <select
                                    className="up-filter-input"
                                    value={allowFilter}
                                    onChange={(e) => {
                                        setAllowFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="">All Allow DocTypes</option>
                                    {doctypes.map((dt) => (
                                        <option key={dt} value={dt}>
                                            {dt}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    className="up-filter-input"
                                    value={valueFilter}
                                    onChange={(e) => {
                                        setValueFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="For Value"
                                />
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="up-rect-control"
                                    onClick={() => {
                                        setIdFilter("");
                                        setUserFilter("");
                                        setAllowFilter("");
                                        setValueFilter("");
                                        setCurrentPage(1);
                                    }}
                                >
                                    <Filter size={14} />
                                    Clear Filters
                                </button>

                                <button
                                    type="button"
                                    className="up-rect-control"
                                    onClick={() =>
                                        setSortBy((prev) => (prev === "updated_desc" ? "user_asc" : "updated_desc"))
                                    }
                                    title="Toggle Sort Order"
                                >
                                    <ArrowDownUp size={14} />
                                    {sortBy === "updated_desc" ? "Last Updated" : "User (A-Z)"}
                                </button>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div style={{ padding: "10px 14px", borderRadius: "6px", background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", fontSize: "13px" }}>
                            {error}
                        </div>
                    )}
                    {success && (
                        <div style={{ padding: "10px 14px", borderRadius: "6px", background: "rgba(16, 185, 129, 0.12)", color: "#059669", border: "1px solid rgba(16, 185, 129, 0.3)", fontSize: "13px" }}>
                            {success}
                        </div>
                    )}

                    {/* Table / Card View */}
                    <div className="up-table-card">
                        <div className="up-table-scroll">
                            {viewMode === "card" ? (
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "14px", padding: "16px" }}>
                                    {paginated.map((p) => (
                                        <div
                                            key={p.id}
                                            onClick={() => navigate(`/user-permissions/${p.id}`)}
                                            style={{
                                                padding: "16px",
                                                borderRadius: "6px",
                                                border: "1px solid var(--clp-border, #e2e8f0)",
                                                background: "var(--clp-card-subtle, #f8fafc)",
                                                cursor: "pointer",
                                            }}
                                        >
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                                                <span className="up-id-badge">UP-{p.id}</span>
                                                <span className="up-rect-badge blue">{p.allow}</span>
                                            </div>
                                            <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "4px" }}>{p.user}</div>
                                            <div style={{ fontSize: "13px", color: "var(--clp-text-secondary)", marginBottom: "10px" }}>
                                                For Value: <strong>{p.for_value}</strong>
                                            </div>
                                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                                <span className={`up-rect-badge ${p.apply_to_all_doctypes ? "green" : "amber"}`}>
                                                    {p.apply_to_all_doctypes ? "All DocTypes" : `Only: ${p.applicable_for}`}
                                                </span>
                                                {p.is_default && <span className="up-rect-badge amber">Default</span>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "kanban" ? (
                                <div className="up-kanban-board">
                                    {[
                                        {
                                            label: "All DocTypes",
                                            items: filtered.filter((p) => p.apply_to_all_doctypes),
                                        },
                                        {
                                            label: "Specific DocType",
                                            items: filtered.filter((p) => !p.apply_to_all_doctypes),
                                        },
                                        {
                                            label: "Default Values",
                                            items: filtered.filter((p) => p.is_default),
                                        },
                                    ].map((col) => (
                                        <div key={col.label} className="up-kanban-column">
                                            <div className="up-kanban-header">
                                                <span>{col.label}</span>
                                                <span className="up-kanban-count">{col.items.length}</span>
                                            </div>
                                            <div className="up-kanban-cards">
                                                {col.items.length === 0 ? (
                                                    <div style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-secondary)", fontSize: "12px" }}>
                                                        No permissions in this group
                                                    </div>
                                                ) : (
                                                    col.items.map((p) => (
                                                        <div
                                                            key={p.id}
                                                            className="up-kanban-card"
                                                            onClick={() => navigate(`/user-permissions/${p.id}`)}
                                                        >
                                                            <div style={{ fontWeight: 700, fontSize: "13.5px", marginBottom: "6px" }}>
                                                                {p.user}
                                                            </div>
                                                            <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary)", marginBottom: "8px" }}>
                                                                For Value: <strong>{p.for_value}</strong>
                                                            </div>
                                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                                                                <span className="up-id-badge">UP-{p.id}</span>
                                                                <span className="up-rect-badge blue">{p.allow}</span>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "report" ? (
                                filtered.length === 0 ? (
                                    <div style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                        No User Permissions found. Click <strong>+ Add User Permission</strong> to create one.
                                    </div>
                                ) : (
                                    <table className="up-list-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>User</th>
                                                <th>Allow DocType</th>
                                                <th>For Value</th>
                                                <th>Applicable For</th>
                                                <th>Default</th>
                                                <th>Descendants</th>
                                                <th style={{ width: "70px", textAlign: "right" }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filtered.map((p) => (
                                                <tr key={p.id} onClick={() => navigate(`/user-permissions/${p.id}`)}>
                                                    <td>
                                                        <span className="up-id-badge">UP-{p.id}</span>
                                                    </td>
                                                    <td style={{ fontWeight: 600 }}>{p.user}</td>
                                                    <td>
                                                        <span className="up-rect-badge blue">{p.allow}</span>
                                                    </td>
                                                    <td style={{ fontWeight: 600 }}>{p.for_value}</td>
                                                    <td>
                                                        <span className={`up-rect-badge ${p.apply_to_all_doctypes ? "green" : "amber"}`}>
                                                            {p.apply_to_all_doctypes ? "All DocTypes" : p.applicable_for}
                                                        </span>
                                                    </td>
                                                    <td>{p.is_default ? "Yes" : "No"}</td>
                                                    <td>{p.hide_descendants ? "Hidden" : "Included"}</td>
                                                    <td style={{ textAlign: "right" }}>
                                                        <button
                                                            type="button"
                                                            title="Delete User Permission"
                                                            onClick={(e) => handleDelete(e, p.id, `${p.user} (${p.allow}: ${p.for_value})`)}
                                                            className="up-list-delete-btn"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )
                            ) : (
                                <table className="up-list-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "44px" }}>
                                                <input
                                                    type="checkbox"
                                                    checked={allChecked}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedIds(paginated.map((p) => p.id));
                                                        } else {
                                                            setSelectedIds([]);
                                                        }
                                                    }}
                                                    style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                />
                                            </th>
                                            <th>User</th>
                                            <th>Allow</th>
                                            <th>For Value</th>
                                            <th>Applicable Scope</th>
                                            <th>Is Default</th>
                                            <th>Hide Descendants</th>
                                            <th>ID</th>
                                            <th style={{ width: "70px", textAlign: "right" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan={9} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    Loading User Permissions...
                                                </td>
                                            </tr>
                                        ) : paginated.length === 0 ? (
                                            <tr>
                                                <td colSpan={9} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    No User Permissions found. Click <strong>+ Add User Permission</strong> to create one.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginated.map((p) => {
                                                const initials = (p.user || "UP").slice(0, 2).toUpperCase();
                                                return (
                                                    <tr key={p.id} onClick={() => navigate(`/user-permissions/${p.id}`)}>
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedIds.includes(p.id)}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        setSelectedIds((prev) => [...prev, p.id]);
                                                                    } else {
                                                                        setSelectedIds((prev) => prev.filter((sid) => sid !== p.id));
                                                                    }
                                                                }}
                                                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                            />
                                                        </td>
                                                        <td>
                                                            <div style={{ display: "flex", alignItems: "center", gap: "10px", fontWeight: 700 }}>
                                                                <span className="up-avatar-badge">{initials}</span>
                                                                <span>{p.user}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className="up-rect-badge blue">{p.allow}</span>
                                                        </td>
                                                        <td style={{ fontWeight: 600 }}>{p.for_value}</td>
                                                        <td>
                                                            {p.apply_to_all_doctypes ? (
                                                                <span className="up-rect-badge green">
                                                                    <Layers size={12} /> All DocTypes
                                                                </span>
                                                            ) : (
                                                                <span className="up-rect-badge amber">
                                                                    Only: {p.applicable_for}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {p.is_default ? (
                                                                <span className="up-rect-badge amber">
                                                                    <Star size={12} /> Default
                                                                </span>
                                                            ) : (
                                                                <span className="up-rect-badge">No</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <span className="up-rect-badge">
                                                                <GitBranch size={12} /> {p.hide_descendants ? "Hidden" : "Include Children"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="up-id-badge">UP-{p.id}</span>
                                                        </td>
                                                        <td style={{ textAlign: "right" }}>
                                                            <button
                                                                type="button"
                                                                title="Delete User Permission"
                                                                onClick={(e) => handleDelete(e, p.id, `${p.user} (${p.allow}: ${p.for_value})`)}
                                                                className="up-list-delete-btn"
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

                        <div className="up-list-footer">
                            <div>
                                Showing {paginated.length} of {filtered.length} user permissions
                                {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
                            </div>
                            <PageSizeSelector
                                value={pageSize}
                                onChange={(val) => {
                                    setPageSize(val);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bulk Assign Modal */}
            {bulkOpen && (
                <div className="up-modal-backdrop" onClick={() => setBulkOpen(false)}>
                    <div className="up-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="up-modal-header">
                            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
                                Bulk Assign User Permissions
                            </h3>
                            <button type="button" className="up-rect-control up-icon-btn" onClick={() => setBulkOpen(false)}>
                                <X size={15} />
                            </button>
                        </div>
                        <form onSubmit={handleBulkSave}>
                            <div className="up-modal-body">
                                <div className="clp-form-group">
                                    <label className="clp-label">Users (Ctrl/Cmd+Click for multiple) *</label>
                                    <select
                                        className="clp-input"
                                        style={{ height: "110px", padding: "6px" }}
                                        multiple
                                        value={bulkUsers}
                                        onChange={(e) => setBulkUsers(Array.from(e.target.selectedOptions, (o) => o.value))}
                                    >
                                        {users.map((u) => (
                                            <option key={u.id || u.email} value={u.email}>
                                                {u.email}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="clp-form-group">
                                    <label className="clp-label">Allow DocType *</label>
                                    <select
                                        className="clp-input"
                                        required
                                        value={bulkAllow}
                                        onChange={(e) => {
                                            setBulkAllow(e.target.value);
                                            setBulkValuesText("");
                                        }}
                                    >
                                        <option value="">Select Allow DocType...</option>
                                        {doctypes.map((dt) => (
                                            <option key={dt} value={dt}>
                                                {dt}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="clp-form-group">
                                    <label className="clp-label">For Values (comma-separated) *</label>
                                    <input
                                        className="clp-input"
                                        required
                                        placeholder="e.g. North, South"
                                        value={bulkValuesText}
                                        onChange={(e) => setBulkValuesText(e.target.value)}
                                    />
                                </div>

                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px", fontWeight: 600 }}>
                                    <span>Apply To All DocTypes</span>
                                    <ToggleSwitch
                                        id="up-bulk-apply-all"
                                        name="bulkApplyAll"
                                        checked={bulkApplyAll}
                                        onChange={(e) => setBulkApplyAll(e.target.checked)}
                                    />
                                </div>

                                {!bulkApplyAll && (
                                    <div className="clp-form-group">
                                        <label className="clp-label">Applicable For *</label>
                                        <select
                                            className="clp-input"
                                            required
                                            value={bulkApplicableFor}
                                            onChange={(e) => setBulkApplicableFor(e.target.value)}
                                        >
                                            <option value="">Select target DocType...</option>
                                            {doctypes.map((dt) => (
                                                <option key={dt} value={dt}>
                                                    {dt}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px", fontWeight: 600 }}>
                                    <span>Is Default</span>
                                    <ToggleSwitch
                                        id="up-bulk-default"
                                        name="bulkDefault"
                                        checked={bulkDefault}
                                        onChange={(e) => setBulkDefault(e.target.checked)}
                                    />
                                </div>

                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px", fontWeight: 600 }}>
                                    <span>Hide Descendants</span>
                                    <ToggleSwitch
                                        id="up-bulk-hide-desc"
                                        name="bulkHideDesc"
                                        checked={bulkHideDesc}
                                        onChange={(e) => setBulkHideDesc(e.target.checked)}
                                    />
                                </div>
                            </div>

                            <div className="up-modal-footer">
                                <button type="button" className="up-rect-control" onClick={() => setBulkOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="primary-btn-3d" disabled={bulkSaving}>
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>{bulkSaving ? "Assigning..." : "Assign Permissions"}</span>
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
