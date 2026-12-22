import "../../styles/clp-theme.css";
import PageSizeSelector from "../common/PageSizeSelector";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    RefreshCw,
    MoreHorizontal,
    Filter,
    PanelRight,
    Download,
    Shield,
    Users,
    LogIn,
    LogOut,
    Clock,
    Calendar,
    X,
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const efListCss = `
  .ef-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .ef-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 12px;
    min-width: 0;
  }
  .ef-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .ef-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ef-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .ef-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .ef-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .ef-rect-control {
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
  .ef-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .ef-rect-control.active {
    background: #2563eb;
    color: #ffffff;
    border-color: #2563eb;
  }
  .ef-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .ef-list-container .primary-btn-3d,
  .ef-list-container .primary-btn-3d .button-outer,
  .ef-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .ef-filter-bar {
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
  .ef-filter-inputs {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    flex: 1;
  }
  .ef-filter-input {
    height: 32px;
    width: 165px;
    padding: 0 10px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
  }
  .ef-filter-input:focus {
    background: var(--clp-input-bg, #ffffff);
    border-color: var(--clp-border-focus, #2563eb);
  }
  .ef-summary-strip {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    flex-shrink: 0;
    padding-bottom: 2px;
  }
  .ef-summary-card {
    min-width: 240px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ef-table-card {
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
  .ef-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .ef-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .ef-list-table th {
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
  .ef-list-table td {
    padding: 11px 16px;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
  }
  .ef-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .ef-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .ef-rect-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    color: var(--clp-text-primary, #334155);
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }
  .ef-rect-badge.login {
    background: rgba(16, 185, 129, 0.14);
    border-color: rgba(16, 185, 129, 0.35);
    color: #059669;
  }
  .ef-rect-badge.logout {
    background: rgba(100, 116, 139, 0.15);
    border-color: rgba(100, 116, 139, 0.35);
    color: #475569;
  }
  .ef-rect-badge.create {
    background: rgba(37, 99, 235, 0.12);
    border-color: rgba(37, 99, 235, 0.3);
    color: #2563eb;
  }
  .ef-rect-badge.update {
    background: rgba(245, 158, 11, 0.12);
    border-color: rgba(245, 158, 11, 0.35);
    color: #d97706;
  }
  .ef-rect-badge.delete {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.35);
    color: #dc2626;
  }
  .ef-id-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .ef-list-footer {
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
  .ef-kanban-board {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    padding: 16px;
    align-items: start;
  }
  .ef-kanban-column {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    overflow: hidden;
  }
  .ef-kanban-header {
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
  }
  .ef-modal-backdrop {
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
  .ef-modal-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    width: 100%;
    max-width: 560px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
  }
`;

function activityBadgeClass(activityType) {
    const a = (activityType || "").toLowerCase();
    if (a === "login") return "login";
    if (a === "logout") return "logout";
    if (a === "created" || a === "submitted") return "create";
    if (a === "deleted" || a === "cancelled" || a === "denied attempt") return "delete";
    return "update";
}

export default function EmployeeFootprintList() {
    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [items, setItems] = useState([]);
    const [summary, setSummary] = useState([]);
    const [filterOpts, setFilterOpts] = useState({ is_admin: false, users: [], doctypes: [], activity_types: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [viewMode, setViewMode] = useState("table");
    const [showFilters, setShowFilters] = useState(true);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState(null);

    const [period, setPeriod] = useState("day");
    const [refDate, setRefDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [userEmail, setUserEmail] = useState("");
    const [doctype, setDoctype] = useState("");
    const [activityType, setActivityType] = useState("");
    const [search, setSearch] = useState("");

    const [pageSize, setPageSize] = useGlobalPageSize();
    const [currentPage, setCurrentPage] = useState(1);

    const authHeaders = () => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        return {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
    };

    const buildQueryParams = useCallback(() => {
        const qp = new URLSearchParams({ period });
        if (period !== "custom" && period !== "all" && refDate) {
            qp.set("ref_date", refDate);
        }
        if (period === "custom") {
            if (startDate) qp.set("start_date", startDate);
            if (endDate) qp.set("end_date", endDate);
        }
        if (userEmail) qp.set("user_email", userEmail);
        if (doctype) qp.set("doctype", doctype);
        if (activityType) qp.set("activity_type", activityType);
        if (search.trim()) qp.set("search", search.trim());
        return qp;
    }, [period, refDate, startDate, endDate, userEmail, doctype, activityType, search]);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const headers = authHeaders();
            const qp = buildQueryParams();
            const [listRes, sumRes, optRes] = await Promise.all([
                fetch(`${API_BASE_URL}/employee-footprints?${qp.toString()}&limit=500`, { headers }),
                fetch(`${API_BASE_URL}/employee-footprints/summary?${qp.toString()}`, { headers }),
                fetch(`${API_BASE_URL}/employee-footprints/filters`, { headers }),
            ]);

            if (listRes.ok) {
                const data = await listRes.json();
                setItems(Array.isArray(data) ? data : []);
            } else {
                const err = await listRes.json().catch(() => ({}));
                setError(err.detail || "Failed to load Employee Footprint logs.");
            }

            if (sumRes.ok) {
                const sData = await sumRes.json();
                setSummary(Array.isArray(sData) ? sData : []);
            }

            if (optRes.ok) {
                const oData = await optRes.json();
                setFilterOpts({
                    is_admin: !!oData.is_admin,
                    users: Array.isArray(oData.users) ? oData.users : [],
                    doctypes: Array.isArray(oData.doctypes) ? oData.doctypes : [],
                    activity_types: Array.isArray(oData.activity_types) ? oData.activity_types : [],
                });
            }
        } catch {
            setError("Network error while loading Employee Footprint.");
        } finally {
            setLoading(false);
        }
    }, [buildQueryParams]);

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

    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const paginated = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return items.slice(start, start + pageSize);
    }, [items, currentPage, pageSize]);

    const handleExportCsv = () => {
        if (!items.length) return;
        const cols = ["ID", "Date", "Time", "User", "Activity", "DocType", "Doc ID", "Description", "IP Address"];
        const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const rows = items.map((r) =>
            [
                `FP-${r.id}`,
                r.activity_date,
                r.activity_time,
                r.user_email,
                r.activity_type,
                r.doctype,
                r.doc_id || "",
                r.description || "",
                r.ip_address || "",
            ]
                .map(escape)
                .join(",")
        );
        const csv = [cols.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `employee_footprint_${period}_${refDate}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <style>{efListCss}</style>
            <div className="ef-list-container">
                <div className="ef-list-main">
                    <div className="ef-action-bar">
                        <div className="ef-header-titles">
                            <h1 className="ef-page-title">Employee Footprint</h1>
                            <span className="ef-page-subtitle">
                                Immutable daily activity trail from Login through every DocType action to Logout
                            </span>
                        </div>

                        <div className="ef-action-group">
                            <select
                                className="ef-rect-control"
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
                                className="ef-rect-control ef-icon-btn"
                                onClick={fetchAll}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="ef-rect-control ef-icon-btn"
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
                                            minWidth: "190px",
                                            zIndex: 40,
                                            padding: "4px",
                                        }}
                                    >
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
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowMoreMenu(false);
                                                navigate("/user-permissions");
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
                                            User Permissions
                                        </button>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={handleExportCsv}
                                disabled={!items.length}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                            <Download size={14} strokeWidth={2.5} />
                                            Export CSV
                                        </span>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                className="ef-rect-control ef-icon-btn"
                                onClick={() => setShowFilters((prev) => !prev)}
                                title="Toggle Filters"
                            >
                                <PanelRight size={15} />
                            </button>
                        </div>
                    </div>

                    {showFilters && (
                        <div className="ef-filter-bar">
                            <div className="ef-filter-inputs">
                                {[
                                    { key: "day", label: "Days" },
                                    { key: "week", label: "Weeks" },
                                    { key: "month", label: "Months" },
                                    { key: "custom", label: "Custom" },
                                    { key: "all", label: "All" },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        className={`ef-rect-control ${period === tab.key ? "active" : ""}`}
                                        onClick={() => {
                                            setPeriod(tab.key);
                                            setCurrentPage(1);
                                        }}
                                    >
                                        {tab.label}
                                    </button>
                                ))}

                                {period !== "custom" && period !== "all" && (
                                    <input
                                        type="date"
                                        className="ef-filter-input"
                                        style={{ width: "145px" }}
                                        value={refDate}
                                        onChange={(e) => {
                                            setRefDate(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    />
                                )}

                                {period === "custom" && (
                                    <>
                                        <input
                                            type="date"
                                            className="ef-filter-input"
                                            style={{ width: "140px" }}
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                        />
                                        <input
                                            type="date"
                                            className="ef-filter-input"
                                            style={{ width: "140px" }}
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                        />
                                    </>
                                )}

                                {filterOpts.is_admin && (
                                    <select
                                        className="ef-filter-input"
                                        value={userEmail}
                                        onChange={(e) => {
                                            setUserEmail(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    >
                                        <option value="">All Users</option>
                                        {filterOpts.users.map((u) => (
                                            <option key={u} value={u}>
                                                {u}
                                            </option>
                                        ))}
                                    </select>
                                )}

                                <select
                                    className="ef-filter-input"
                                    value={doctype}
                                    onChange={(e) => {
                                        setDoctype(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="">All DocTypes</option>
                                    {filterOpts.doctypes.map((dt) => (
                                        <option key={dt} value={dt}>
                                            {dt}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    className="ef-filter-input"
                                    value={activityType}
                                    onChange={(e) => {
                                        setActivityType(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="">All Activities</option>
                                    {filterOpts.activity_types.map((act) => (
                                        <option key={act} value={act}>
                                            {act}
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="text"
                                    className="ef-filter-input"
                                    placeholder="Search logs..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />
                            </div>

                            <button
                                type="button"
                                className="ef-rect-control"
                                onClick={() => {
                                    setPeriod("day");
                                    setRefDate(new Date().toISOString().slice(0, 10));
                                    setUserEmail("");
                                    setDoctype("");
                                    setActivityType("");
                                    setSearch("");
                                    setCurrentPage(1);
                                }}
                            >
                                <Filter size={14} />
                                Reset
                            </button>
                        </div>
                    )}

                    {summary.length > 0 && (
                        <div className="ef-summary-strip">
                            {summary.slice(0, 7).map((day) => (
                                <div key={day.date} className="ef-summary-card">
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <span style={{ fontWeight: 700, fontSize: "13px", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                                            <Calendar size={13} /> {day.date}
                                        </span>
                                        <span className="ef-id-badge">{day.total_activities} events</span>
                                    </div>
                                    <div style={{ display: "flex", gap: "12px", fontSize: "12px", color: "var(--clp-text-secondary)" }}>
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                            <LogIn size={12} color="#059669" /> {day.first_login || "—"}
                                        </span>
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                            <LogOut size={12} color="#64748b" /> {day.last_logout || "Active"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {error && (
                        <div style={{ padding: "10px 14px", borderRadius: "6px", background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", fontSize: "13px" }}>
                            {error}
                        </div>
                    )}

                    <div className="ef-table-card">
                        <div className="ef-table-scroll">
                            {viewMode === "card" ? (
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "14px", padding: "16px" }}>
                                    {paginated.map((r) => (
                                        <div
                                            key={r.id}
                                            onClick={() => setSelectedRecord(r)}
                                            style={{
                                                padding: "14px",
                                                borderRadius: "6px",
                                                border: "1px solid var(--clp-border, #e2e8f0)",
                                                background: "var(--clp-card-subtle, #f8fafc)",
                                                cursor: "pointer",
                                            }}
                                        >
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                                                <span className="ef-id-badge">FP-{r.id}</span>
                                                <span className={`ef-rect-badge ${activityBadgeClass(r.activity_type)}`}>{r.activity_type}</span>
                                            </div>
                                            <div style={{ fontWeight: 700, fontSize: "13.5px", marginBottom: "4px" }}>{r.user_email}</div>
                                            <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary)", marginBottom: "6px" }}>
                                                {r.doctype}{r.doc_id ? ` · ${r.doc_id}` : ""}
                                            </div>
                                            <div style={{ fontSize: "12px", color: "var(--clp-text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}>
                                                <Clock size={12} /> {r.activity_date} {r.activity_time}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "kanban" ? (
                                <div className="ef-kanban-board">
                                    {summary.slice(0, 6).map((day) => {
                                        const dayItems = items.filter((i) => i.activity_date === day.date);
                                        return (
                                            <div key={day.date} className="ef-kanban-column">
                                                <div className="ef-kanban-header">
                                                    <span>{day.date}</span>
                                                    <span className="ef-id-badge">{dayItems.length}</span>
                                                </div>
                                                <div style={{ padding: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                                                    {dayItems.slice(0, 20).map((r) => (
                                                        <div
                                                            key={r.id}
                                                            onClick={() => setSelectedRecord(r)}
                                                            style={{
                                                                padding: "10px",
                                                                borderRadius: "6px",
                                                                border: "1px solid var(--clp-border, #e2e8f0)",
                                                                background: "var(--clp-card-bg, #ffffff)",
                                                                cursor: "pointer",
                                                            }}
                                                        >
                                                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                                                                <span className={`ef-rect-badge ${activityBadgeClass(r.activity_type)}`}>{r.activity_type}</span>
                                                                <span style={{ fontSize: "11px", color: "var(--clp-text-secondary)" }}>{r.activity_time}</span>
                                                            </div>
                                                            <div style={{ fontWeight: 600, fontSize: "12.5px" }}>{r.doctype}{r.doc_id ? ` #${r.doc_id}` : ""}</div>
                                                            <div style={{ fontSize: "11.5px", color: "var(--clp-text-secondary)" }}>{r.user_email}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : viewMode === "report" ? (
                                <table className="ef-list-table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>User</th>
                                            <th>Activity</th>
                                            <th>DocType</th>
                                            <th>Doc ID</th>
                                            <th>IP</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map((r) => (
                                            <tr key={r.id} onClick={() => setSelectedRecord(r)}>
                                                <td><span className="ef-id-badge">FP-{r.id}</span></td>
                                                <td>{r.activity_date}</td>
                                                <td>{r.activity_time}</td>
                                                <td style={{ fontWeight: 600 }}>{r.user_email}</td>
                                                <td><span className={`ef-rect-badge ${activityBadgeClass(r.activity_type)}`}>{r.activity_type}</span></td>
                                                <td>{r.doctype}</td>
                                                <td>{r.doc_id || "—"}</td>
                                                <td>{r.ip_address || "—"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <table className="ef-list-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>User</th>
                                            <th>Activity</th>
                                            <th>DocType</th>
                                            <th>Doc ID</th>
                                            <th>Details</th>
                                            <th>ID</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan={8} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    Loading Employee Footprint...
                                                </td>
                                            </tr>
                                        ) : paginated.length === 0 ? (
                                            <tr>
                                                <td colSpan={8} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                                                    No Employee Footprint activity found for this period.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginated.map((r) => (
                                                <tr key={r.id} onClick={() => setSelectedRecord(r)}>
                                                    <td style={{ whiteSpace: "nowrap" }}>{r.activity_date}</td>
                                                    <td style={{ whiteSpace: "nowrap", fontFamily: "monospace" }}>{r.activity_time}</td>
                                                    <td style={{ fontWeight: 600 }}>{r.user_email}</td>
                                                    <td>
                                                        <span className={`ef-rect-badge ${activityBadgeClass(r.activity_type)}`}>
                                                            {r.activity_type}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className="ef-rect-badge">{r.doctype}</span>
                                                    </td>
                                                    <td>{r.doc_id || "—"}</td>
                                                    <td style={{ maxWidth: "300px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--clp-text-secondary)" }}>
                                                        {r.description || "—"}
                                                    </td>
                                                    <td>
                                                        <span className="ef-id-badge">FP-{r.id}</span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        <div className="ef-list-footer">
                            <div>
                                Showing {paginated.length} of {items.length} footprint events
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

            {selectedRecord && (
                <div className="ef-modal-backdrop" onClick={() => setSelectedRecord(null)}>
                    <div className="ef-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--clp-border, #e2e8f0)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
                                Footprint Details · FP-{selectedRecord.id}
                            </h3>
                            <button type="button" className="ef-rect-control ef-icon-btn" onClick={() => setSelectedRecord(null)}>
                                <X size={15} />
                            </button>
                        </div>
                        <div style={{ padding: "18px 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "13px" }}>
                            <div><strong>User:</strong><div>{selectedRecord.user_email}</div></div>
                            <div><strong>Activity:</strong><div><span className={`ef-rect-badge ${activityBadgeClass(selectedRecord.activity_type)}`}>{selectedRecord.activity_type}</span></div></div>
                            <div><strong>Date:</strong><div>{selectedRecord.activity_date}</div></div>
                            <div><strong>Time:</strong><div>{selectedRecord.activity_time}</div></div>
                            <div><strong>DocType:</strong><div>{selectedRecord.doctype}</div></div>
                            <div><strong>Doc ID:</strong><div>{selectedRecord.doc_id || "—"}</div></div>
                            <div><strong>Method:</strong><div>{selectedRecord.http_method || "—"}</div></div>
                            <div><strong>Status Code:</strong><div>{selectedRecord.status_code ?? "—"}</div></div>
                            <div style={{ gridColumn: "1 / -1" }}><strong>Endpoint:</strong><div>{selectedRecord.endpoint || "—"}</div></div>
                            <div style={{ gridColumn: "1 / -1" }}><strong>IP Address:</strong><div>{selectedRecord.ip_address || "—"}</div></div>
                            <div style={{ gridColumn: "1 / -1" }}><strong>Description:</strong><div>{selectedRecord.description || "—"}</div></div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
