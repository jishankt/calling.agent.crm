import "../../styles/clp-theme.css";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef } from "react";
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
    Loader2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import CustomizeFormModal from "../CustomizeFormModal";

const listCss = `
  .rpt-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .rpt-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px 24px;
    overflow: hidden;
  }
  .rpt-action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .rpt-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .rpt-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .rpt-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .rpt-action-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .rpt-rect-control {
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
  .rpt-rect-control:hover {
    border-color: #cbd5e1;
    background: var(--clp-card-subtle, #f8fafc);
  }
  .rpt-icon-btn {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .rpt-filter-bar {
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
  .rpt-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .rpt-filter-input {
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
  .rpt-filter-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
  }
  .rpt-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
  }
  .rpt-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .rpt-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .rpt-list-table thead th {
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
  .rpt-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .rpt-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .rpt-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .rpt-avatar-badge {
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
  .rpt-type-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #475569);
    white-space: nowrap;
  }
  .rpt-delete-btn {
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
  .rpt-delete-btn:hover {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
  .rpt-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
    padding: 16px;
  }
  .rpt-card-item {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .rpt-card-item:hover {
    border-color: #93c5fd;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  .rpt-kanban-board {
    display: flex;
    gap: 14px;
    padding: 16px;
    overflow-x: auto;
    height: 100%;
    align-items: flex-start;
  }
  .rpt-kanban-column {
    flex: 0 0 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  .rpt-kanban-col-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-weight: 700;
  }
  .rpt-kanban-col-body {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .rpt-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    padding: 10px 12px;
    cursor: pointer;
  }
  .rpt-report-table-wrap {
    overflow-x: auto;
    width: 100%;
  }
  .rpt-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .rpt-report-table th {
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 10px 14px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .rpt-report-table td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
  }
  .rpt-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 14px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
  }
  .rpt-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .rpt-af-title {
    font-size: 13px;
    font-weight: 700;
    margin: 0;
  }
  .rpt-af-close {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: var(--clp-text-secondary, #64748b);
  }
  .rpt-af-row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }
  .rpt-af-select,
  .rpt-af-input {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
  }
  .rpt-af-input {
    flex: 1;
    min-width: 150px;
  }
  .rpt-af-remove {
    background: none;
    border: 1px solid #fecaca;
    color: #dc2626;
    border-radius: 6px;
    height: 32px;
    padding: 0 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .rpt-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
  }
  .rpt-af-add-btn {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .rpt-af-clear-btn {
    background: transparent;
    border: none;
    color: #dc2626;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .rpt-af-apply-btn {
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

const BUILT_IN_REPORT_NAMES = [
    "Stock Ledger",
    "Stock Balance",
    "Purchase Register",
    "Sales Register",
    "Accounts Payable",
    "Accounts Receivable",
    "Balance Sheet",
    "General Ledger",
    "Profit and Loss Statement",
    "Cash Flow",
    "Trial Balance",
];

const getInitials = (name) => {
    const parts = String(name || "RP").trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || "RP").slice(0, 2).toUpperCase();
};

const FILTER_FIELDS = [
    { value: "report_name", label: "Report Name" },
    { value: "report_type", label: "Report Type" },
    { value: "ref_doctype", label: "Ref DocType" },
    { value: "module", label: "Module" },
];

const ListReport = () => {
    const [__pgPage, __setPgPage] = useState(1);
    const [__pgSize, __setPgSize] = useGlobalPageSize();

    const navigate = useNavigate();
    const moreMenuRef = useRef(null);

    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [viewMode, setViewMode] = useState("table");
    const [showFilters, setShowFilters] = useState(true);
    const [idFilter, setIdFilter] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState("id_desc");
    const [selectedReports, setSelectedReports] = useState([]);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    const [advancedFilters, setAdvancedFilters] = useState([]);

    useEffect(() => {
        fetchReports();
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

    const fetchReports = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (!res.ok) throw new Error("Failed to fetch reports");
            const data = await res.json();
            const builtInReports = [
                {
                    id: "accounts-payable",
                    report_name: "Accounts Payable",
                    report_type: "Script Report",
                    ref_doctype: "Purchase Invoice",
                    disabled: 0,
                    customRoute: "/reports/accounts-payable/details",
                },
                {
                    id: "accounts-receivable",
                    report_name: "Accounts Receivable",
                    report_type: "Script Report",
                    ref_doctype: "Sales Invoice",
                    disabled: 0,
                    customRoute: "/reports/accounts-receivable/details",
                },
                {
                    id: "balance-sheet",
                    report_name: "Balance Sheet",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/balance-sheet/details",
                },
                {
                    id: "general-ledger",
                    report_name: "General Ledger",
                    report_type: "Script Report",
                    ref_doctype: "Journal Entry",
                    disabled: 0,
                    customRoute: "/reports/general-ledger/details",
                },
                {
                    id: "profit-and-loss",
                    report_name: "Profit and Loss Statement",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/profit-and-loss/details",
                },
                {
                    id: "cash-flow",
                    report_name: "Cash Flow",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/cash-flow/details",
                },
                {
                    id: "trial-balance",
                    report_name: "Trial Balance",
                    report_type: "Script Report",
                    ref_doctype: "GL Entry",
                    disabled: 0,
                    customRoute: "/reports/trial-balance/details",
                },
            ];
            const existingNames = new Set((data || []).map((r) => r.report_name));
            const merged = [
                ...(data || []),
                ...builtInReports.filter((b) => !existingNames.has(b.report_name)),
            ];
            setReports(merged);
        } catch (err) {
            console.error("Error fetching reports:", err);
            setError("Failed to load reports.");
        } finally {
            setLoading(false);
        }
    };

    const filteredReports = useMemo(() => {
        const list = reports.filter((r) => {
            const matchesId = !idFilter.trim() || String(r.id).toLowerCase().includes(idFilter.trim().toLowerCase());
            const matchesSearch =
                !searchTerm.trim() ||
                (r.report_name || "").toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
                (r.ref_doctype || "").toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
                (r.module && r.module.toLowerCase().includes(searchTerm.trim().toLowerCase()));

            if (!matchesId || !matchesSearch) return false;

            for (const rule of advancedFilters) {
                if (!rule.value) continue;
                const target = String(r[rule.field] || "").toLowerCase();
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
                return (a.report_name || "").localeCompare(b.report_name || "");
            }
            const numA = Number(a.id);
            const numB = Number(b.id);
            if (!Number.isNaN(numA) && !Number.isNaN(numB)) return numB - numA;
            return String(b.id).localeCompare(String(a.id));
        });
    }, [reports, idFilter, searchTerm, advancedFilters, sortBy]);

    const paginated = paginateItems(filteredReports, __pgPage, __pgSize);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedReports(paginated.map((r) => r.id));
        } else {
            setSelectedReports([]);
        }
    };

    const handleSelectReport = (e, id) => {
        e.stopPropagation();
        setSelectedReports((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleDeleteSingle = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this report?")) return;

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/reports/${id}`, {
                method: "DELETE",
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });

            if (!res.ok) throw new Error("Failed to delete report");

            setSelectedReports((prev) => prev.filter((itemId) => itemId !== id));
            fetchReports();
        } catch (err) {
            console.error("Error deleting report:", err);
            alert("Failed to delete report.");
        }
    };

    const handleDeleteSelected = async () => {
        if (!window.confirm(`Are you sure you want to delete ${selectedReports.length} selected report(s)?`)) return;

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const deletePromises = selectedReports.map((id) =>
                fetch(`${API_BASE_URL}/reports/${id}`, {
                    method: "DELETE",
                    headers: { Authorization: token ? `Bearer ${token}` : "" },
                })
            );
            await Promise.all(deletePromises);
            setSelectedReports([]);
            fetchReports();
        } catch (err) {
            console.error("Error deleting reports:", err);
            alert("Failed to delete selected reports.");
        } finally {
            setDeleteLoading(false);
        }
    };

    return (
        <>
            <style>{listCss}</style>
            <div className="rpt-list-container">
                <div className="rpt-list-main">
                    {/* Top Action Bar */}
                    <div className="rpt-action-bar">
                        <div className="rpt-header-titles">
                            <h1 className="rpt-page-title">{pluralize(getDoctypeAlias("Report"))}</h1>
                            <span className="rpt-page-subtitle">
                                Manage and view all reports
                            </span>
                        </div>

                        <div className="rpt-action-group">
                            <select
                                className="rpt-rect-control"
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
                                className="rpt-rect-control rpt-icon-btn"
                                onClick={fetchReports}
                                title="Refresh"
                            >
                                <RefreshCw size={15} />
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="rpt-rect-control rpt-icon-btn"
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

                            {selectedReports.length > 0 && (
                                <button
                                    type="button"
                                    className="rpt-rect-control"
                                    style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                                    onClick={handleDeleteSelected}
                                    disabled={deleteLoading}
                                >
                                    <Trash2 size={14} />
                                    {deleteLoading ? "Deleting..." : `Delete (${selectedReports.length})`}
                                </button>
                            )}

                            <button
                                type="button"
                                className="primary-btn-3d"
                                onClick={() => navigate("/reports/new")}
                            >
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                                            <Plus size={14} strokeWidth={2.5} />
                                            Add Report
                                        </span>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                className="rpt-rect-control rpt-icon-btn"
                                onClick={() => setShowFilters((prev) => !prev)}
                                title="Toggle Filters"
                            >
                                <PanelRight size={15} />
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "14px", fontSize: "13px" }}>
                            {error}
                        </div>
                    )}

                    {/* Filter Bar */}
                    {showFilters && (
                        <div className="rpt-filter-bar">
                            <div className="rpt-filter-inputs">
                                <input
                                    type="text"
                                    className="rpt-filter-input"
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
                                    className="rpt-filter-input"
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        __setPgPage(1);
                                    }}
                                    placeholder="Search report name, doctype..."
                                />
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="rpt-rect-control"
                                    onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                                    title="Toggle Sort Order"
                                >
                                    <ArrowDownUp size={14} />
                                    {sortBy === "id_desc" ? "Last Updated On" : "Report Name (A-Z)"}
                                </button>

                                <button
                                    type="button"
                                    className="rpt-rect-control"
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
                        <div className="rpt-advanced-filter-panel">
                            <div className="rpt-af-header">
                                <h3 className="rpt-af-title">Advanced Filters</h3>
                                <button
                                    type="button"
                                    className="rpt-af-close"
                                    onClick={() => setShowAdvancedFilters(false)}
                                >
                                    ✕
                                </button>
                            </div>
                            {advancedFilters.map((rule, idx) => (
                                <div key={idx} className="rpt-af-row">
                                    <select
                                        className="rpt-af-select"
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
                                        className="rpt-af-select"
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
                                        className="rpt-af-input"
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
                                        className="rpt-af-remove"
                                        onClick={() => setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx))}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                            <div className="rpt-af-actions">
                                <button
                                    type="button"
                                    className="rpt-af-add-btn"
                                    onClick={() =>
                                        setAdvancedFilters((prev) => [
                                            ...prev,
                                            { field: "report_name", operator: "contains", value: "" },
                                        ])
                                    }
                                >
                                    + Add Filter
                                </button>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                    <button
                                        type="button"
                                        className="rpt-af-clear-btn"
                                        onClick={() => setAdvancedFilters([])}
                                    >
                                        Clear All
                                    </button>
                                    <button
                                        type="button"
                                        className="rpt-af-apply-btn"
                                        onClick={() => setShowAdvancedFilters(false)}
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Main Content Card */}
                    <div className="rpt-table-card">
                        <div className="rpt-table-scroll">
                            {loading ? (
                                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "48px", gap: "10px", color: "#64748b" }}>
                                    <Loader2 className="animate-spin" size={20} color="#2563eb" />
                                    <span>Loading reports...</span>
                                </div>
                            ) : filteredReports.length === 0 ? (
                                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                                    No reports found. Click <strong>Add Report</strong> to create one.
                                </div>
                            ) : viewMode === "card" ? (
                                <div className="rpt-cards-grid">
                                    {paginated.map((report) => (
                                        <div
                                            key={report.id}
                                            className="rpt-card-item"
                                            onClick={() => navigate(report.customRoute || `/reports/${report.id}`)}
                                        >
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                    <span className="rpt-avatar-badge">{getInitials(report.report_name)}</span>
                                                    <strong style={{ fontSize: "14px" }}>{report.report_name}</strong>
                                                </div>
                                            </div>
                                            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
                                                <span className="rpt-type-pill">{report.report_type}</span>
                                                <span className="rpt-type-pill">
                                                    {report.report_name === "Stock Balance" ? "Stock Ledger Entry" : report.ref_doctype}
                                                </span>
                                            </div>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <span
                                                    className="rpt-type-pill"
                                                    style={
                                                        report.disabled
                                                            ? { color: "#64748b", background: "#f1f5f9" }
                                                            : { color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4" }
                                                    }
                                                >
                                                    {report.disabled ? "Disabled" : "Active"}
                                                </span>
                                                {!BUILT_IN_REPORT_NAMES.includes(report.report_name) && (
                                                    <button
                                                        type="button"
                                                        className="rpt-delete-btn"
                                                        onClick={(e) => handleDeleteSingle(e, report.id)}
                                                        title="Delete Report"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "kanban" ? (
                                <div className="rpt-kanban-board">
                                    {[
                                        { label: "Active", items: filteredReports.filter((r) => !r.disabled), color: "#16a34a" },
                                        { label: "Disabled", items: filteredReports.filter((r) => r.disabled), color: "#64748b" },
                                    ].map((col) => (
                                        <div key={col.label} className="rpt-kanban-column">
                                            <div className="rpt-kanban-col-header">
                                                <span style={{ color: col.color }}>{col.label}</span>
                                                <span className="rpt-type-pill">{col.items.length}</span>
                                            </div>
                                            <div className="rpt-kanban-col-body">
                                                {col.items.map((report) => (
                                                    <div
                                                        key={report.id}
                                                        className="rpt-kanban-card"
                                                        onClick={() => navigate(report.customRoute || `/reports/${report.id}`)}
                                                    >
                                                        <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "6px" }}>
                                                            {report.report_name}
                                                        </div>
                                                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                                            <span className="rpt-type-pill">{report.report_type}</span>
                                                            <span className="rpt-type-pill">
                                                                {report.report_name === "Stock Balance" ? "Stock Ledger Entry" : report.ref_doctype}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : viewMode === "report" ? (
                                <div className="rpt-report-table-wrap">
                                    <table className="rpt-report-table">
                                        <thead>
                                            <tr>
                                                <th>Report Name</th>
                                                <th>Report Type</th>
                                                <th>Ref DocType</th>
                                                <th>Status</th>
                                                <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginated.map((report) => (
                                                <tr
                                                    key={report.id}
                                                    style={{ cursor: "pointer" }}
                                                    onClick={() => navigate(report.customRoute || `/reports/${report.id}`)}
                                                >
                                                    <td style={{ fontWeight: 600 }}>{report.report_name}</td>
                                                    <td><span className="rpt-type-pill">{report.report_type}</span></td>
                                                    <td>{report.report_name === "Stock Balance" ? "Stock Ledger Entry" : report.ref_doctype}</td>
                                                    <td>
                                                        <span
                                                            className="rpt-type-pill"
                                                            style={
                                                                report.disabled
                                                                    ? { color: "#64748b", background: "#f1f5f9" }
                                                                    : { color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4" }
                                                            }
                                                        >
                                                            {report.disabled ? "Disabled" : "Active"}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                        {!BUILT_IN_REPORT_NAMES.includes(report.report_name) && (
                                                            <button
                                                                type="button"
                                                                className="rpt-delete-btn"
                                                                onClick={(e) => handleDeleteSingle(e, report.id)}
                                                                title="Delete Report"
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <table className="rpt-list-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "44px" }}>
                                                <input
                                                    type="checkbox"
                                                    checked={paginated.length > 0 && paginated.every((r) => selectedReports.includes(r.id))}
                                                    onChange={handleSelectAll}
                                                    style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                />
                                            </th>
                                            <th>Report Name</th>
                                            <th>Report Type</th>
                                            <th>Ref DocType</th>
                                            <th>Status</th>
                                            <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginated.map((report) => (
                                            <tr
                                                key={report.id}
                                                onClick={() => navigate(report.customRoute || `/reports/${report.id}`)}
                                            >
                                                <td onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedReports.includes(report.id)}
                                                        onChange={(e) => handleSelectReport(e, report.id)}
                                                        style={{ width: "15px", height: "15px", cursor: "pointer" }}
                                                    />
                                                </td>
                                                <td>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                                        <span className="rpt-avatar-badge">{getInitials(report.report_name)}</span>
                                                        <span>{report.report_name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="rpt-type-pill">{report.report_type}</span>
                                                </td>
                                                <td>
                                                    {report.report_name === "Stock Balance" ? "Stock Ledger Entry" : report.ref_doctype}
                                                </td>
                                                <td>
                                                    <span
                                                        className="rpt-type-pill"
                                                        style={
                                                            report.disabled
                                                                ? { color: "#64748b", background: "#f1f5f9" }
                                                                : { color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4" }
                                                        }
                                                    >
                                                        {report.disabled ? "Disabled" : "Active"}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                    {!BUILT_IN_REPORT_NAMES.includes(report.report_name) && (
                                                        <button
                                                            type="button"
                                                            className="rpt-delete-btn"
                                                            onClick={(e) => handleDeleteSingle(e, report.id)}
                                                            title="Delete Report"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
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
                                totalItems={filteredReports.length}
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
                        doctypeName="Report"
                        baseSections={[
                            {
                                key: "details",
                                label: "Report Details",
                                order: 1,
                                columns: 2,
                                fields: [
                                    { fieldname: "report_name", label: "Report Name", fieldtype: "Data", reqd: 1, order: 1 },
                                    { fieldname: "ref_doctype", label: "Ref DocType", fieldtype: "Link", options: "DocType", reqd: 1, order: 2 },
                                    { fieldname: "report_type", label: "Report Type", fieldtype: "Select", reqd: 1, order: 3 },
                                    { fieldname: "module", label: "Module", fieldtype: "Select", order: 4 },
                                ],
                            },
                            {
                                key: "roles",
                                label: "Roles",
                                order: 2,
                                columns: 2,
                                fields: [{ fieldname: "roles", label: "Roles", fieldtype: "Table", order: 1 }],
                            },
                        ]}
                    />
                )}
            </div>
        </>
    );
};

export default ListReport;
