import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import ExportReportModal from "../common/ExportReportModal";
import PermissionGuard from "../PermissionGuard";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { formatListCurrency } from "../../hooks/useCompanyCurrency";
import { QUOTATION_LIST_CSS } from "../quotation/QuotationList";

const calculateTimeElapsed = (createdAt) => {
    if (!createdAt) return "Recently";
    const created = new Date(createdAt);
    const now = new Date();
    const diffMins = Math.floor((now - created) / 60000);
    if (diffMins < 60) return `${Math.max(1, diffMins)}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d`;
};

const mapSupplierQuotation = (raw) => {
    const displayName = String(raw.supplier || "Unknown Supplier").trim();
    const nameParts = displayName.split(/\s+/).filter(Boolean);
    const initials = nameParts.length >= 2
        ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
        : (nameParts[0]?.[0]?.toUpperCase() || "?");

    const rawTotal = raw.grand_total ?? raw.total ?? 0;
    const grandTotal = formatListCurrency(rawTotal, raw.currency);
    const status = raw.status || raw.doc_status || "Draft";

    return {
        ...raw,
        id: raw.id,
        supplier: displayName,
        status,
        date: raw.date
            ? new Date(raw.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
            : "N/A",
        company: raw.company || "—",
        grandTotal,
        rawTotal: Number(rawTotal) || 0,
        series: raw.series || `SUP-${raw.id}`,
        initials,
        timeElapsed: calculateTimeElapsed(raw.created_at),
        rawDate: raw.date,
    };
};

const ListSupplierQuotation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState("table");
    const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(location.search).get("search") || "");
    const projectFilter = (new URLSearchParams(location.search).get("project") || "").trim().toLowerCase();
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortField, setSortField] = useState("date");
    const [sortDirection, setSortDirection] = useState("desc");
    const [selectedOrders, setSelectedOrders] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useGlobalPageSize();
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);

    const tableScrollContainerRef = useRef(null);
    const theadRef = useRef(null);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            };

            const response = await fetch(`${API_BASE_URL}/supplier-quotations/`, {
                method: "GET",
                headers,
            });

            if (response.status === 403) throw new Error("403");
            if (!response.ok) throw new Error(`Failed to fetch supplier quotations: ${response.status}`);

            const data = await response.json();
            const rawList = Array.isArray(data) ? data : (data.data || []);
            const mapped = rawList.map(mapSupplierQuotation).sort((a, b) => b.id - a.id);
            setOrders(mapped);
        } catch (err) {
            if (err.message === "403") {
                setError("403");
            } else {
                setError("Failed to fetch supplier quotations from server.");
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const getStatusClass = (status) => {
        const s = (status || "").toLowerCase();
        if (s === "draft") return "status-draft";
        if (s === "submitted" || s === "open") return "status-submitted";
        if (s === "ordered" || s === "converted") return "status-ordered";
        if (s === "expired" || s === "cancelled") return "status-expired";
        if (s === "lost") return "status-lost";
        return "status-draft";
    };

    const filteredOrders = orders.filter((order) => {
        const connectionTagFilter = location.state?.filterTag
            || (location.state?.mrId ? `Material Request:${location.state.mrId}` : "");
        if (connectionTagFilter) {
            if (order.status !== "Submitted" && order.doc_status !== "Submitted") return false;
            if (!String(order.tags || "").includes(connectionTagFilter)) return false;
        }
        if (projectFilter) {
            const ordProj = String(order.project || "").trim().toLowerCase();
            if (ordProj !== projectFilter) return false;
        }
        const matchesStatus =
            statusFilter === "all" ||
            (order.status || "").toLowerCase() === statusFilter.toLowerCase();
        if (!matchesStatus) return false;
        if (!searchTerm.trim()) return true;
        const q = searchTerm.trim().toLowerCase();
        return (
            (order.supplier || "").toLowerCase().includes(q) ||
            (order.series || "").toLowerCase().includes(q) ||
            (order.company || "").toLowerCase().includes(q) ||
            (order.status || "").toLowerCase().includes(q)
        );
    });

    const sortedOrders = [...filteredOrders].sort((a, b) => {
        const dir = sortDirection === "asc" ? 1 : -1;
        if (sortField === "supplier") return a.supplier.localeCompare(b.supplier) * dir;
        if (sortField === "grandTotal") return (a.rawTotal - b.rawTotal) * dir;
        if (sortField === "series") return a.series.localeCompare(b.series) * dir;
        if (sortField === "status") return a.status.localeCompare(b.status) * dir;
        const da = a.rawDate ? new Date(a.rawDate).getTime() : 0;
        const db = b.rawDate ? new Date(b.rawDate).getTime() : 0;
        if (da !== db) return (da - db) * dir;
        return (a.id - b.id) * dir;
    });

    const totalPages = Math.max(1, Math.ceil(sortedOrders.length / itemsPerPage));
    const paginatedOrders = sortedOrders.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
        } else {
            setSortField(field);
            setSortDirection("asc");
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedOrders(paginatedOrders.map((o) => o.id));
        } else {
            setSelectedOrders([]);
        }
    };

    const handleSelectOrder = (orderId, e) => {
        e.stopPropagation();
        setSelectedOrders((prev) =>
            prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
        );
    };

    const deleteOrder = async (e, id, docStatus, status) => {
        e.stopPropagation();
        if (docStatus === "Submitted" || status === "Submitted") {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }
        if (!window.confirm("Are you sure you want to delete this supplier quotation?")) return;

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/supplier-quotations/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                setOrders((prev) => prev.filter((order) => order.id !== id));
                setSelectedOrders((prev) => prev.filter((sid) => sid !== id));
                setSuccessMessage("Supplier Quotation deleted successfully");
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            } else {
                const errData = await response.json().catch(() => ({}));
                alert(errData.detail || "Failed to delete supplier quotation.");
            }
        } catch (err) {
            console.error(err);
            alert("Network error.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleDeleteSelected = async () => {
        const selectedOrderObjs = orders.filter((o) => selectedOrders.includes(o.id));
        if (selectedOrderObjs.some((o) => o.doc_status === "Submitted" || o.status === "Submitted")) {
            alert("Cannot delete a submitted document. Please deselect any submitted orders or cancel them first.");
            return;
        }
        if (!window.confirm(`Are you sure you want to delete ${selectedOrders.length} selected supplier quotations?`)) return;

        setDeleteLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const responses = await Promise.all(
                selectedOrders.map((id) =>
                    fetch(`${API_BASE_URL}/supplier-quotations/${id}`, {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${token}` },
                    })
                )
            );
            const failed = responses.filter((r) => !r.ok);
            if (failed.length > 0) {
                alert(`Failed to delete ${failed.length} supplier quotations.`);
            } else {
                setSuccessMessage(`${selectedOrders.length} supplier quotations deleted`);
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            }
            setOrders((prev) => prev.filter((order) => !selectedOrders.includes(order.id)));
            setSelectedOrders([]);
        } catch (err) {
            console.error(err);
            alert("Network error while deleting.");
        } finally {
            setDeleteLoading(false);
        }
    };

    const kanbanColumns = {
        Draft: sortedOrders.filter((o) => (o.status || "Draft").toLowerCase() === "draft"),
        Submitted: sortedOrders.filter((o) => (o.status || "").toLowerCase() === "submitted"),
        Ordered: sortedOrders.filter((o) => (o.status || "").toLowerCase() === "ordered"),
        Cancelled: sortedOrders.filter((o) => (o.status || "").toLowerCase() === "cancelled"),
    };

    const RefreshIcon = () => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
        </svg>
    );

    const MoreIcon = () => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
        </svg>
    );

    const PlusIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
    );

    const TrashIcon = () => (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
    );

    const alias = getDoctypeAlias("Supplier Quotation");

    return (
        <>
            <style>{QUOTATION_LIST_CSS}</style>
            <div className="app-container">
                <div className="main-content">
                    {/* Page Action Bar */}
                    <div className="page-action-bar">
                        <div className="header-titles">
                            <h1 className="page-title">{pluralize(alias)}</h1>
                            <span className="page-subtitle">Manage, create and track supplier quotations</span>
                        </div>

                        <div className="action-group">
                            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                                <option value="report">Report View</option>
                            </select>

                            <button className="icon-btn" onClick={fetchOrders} title="Refresh">
                                <RefreshIcon />
                            </button>

                            <div style={{ position: "relative" }}>
                                <button
                                    type="button"
                                    className="icon-btn"
                                    onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                                    title="More Options"
                                >
                                    <MoreIcon />
                                </button>

                                {isMoreMenuOpen && (
                                    <>
                                        <div
                                            onClick={() => setIsMoreMenuOpen(false)}
                                            style={{ position: "fixed", inset: 0, zIndex: 99998 }}
                                        />
                                        <div style={{
                                            position: "absolute", top: "100%", right: 0, marginTop: 6,
                                            background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 12,
                                            boxShadow: "0 10px 25px -5px rgba(15,23,42,0.12)", zIndex: 99999, minWidth: 160,
                                            overflow: "hidden"
                                        }}>
                                            <div className="mobile-view-options">
                                                <div style={{ padding: "8px 14px 4px", fontSize: "11px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                                    View Mode
                                                </div>
                                                {[
                                                    { val: "table", label: "List View" },
                                                    { val: "card", label: "Card View" },
                                                    { val: "kanban", label: "Kanban View" },
                                                    { val: "report", label: "Report View" },
                                                ].map((opt) => (
                                                    <button
                                                        key={opt.val}
                                                        onClick={() => { setViewMode(opt.val); setIsMoreMenuOpen(false); }}
                                                        style={{
                                                            display: "flex", alignItems: "center", width: "100%", padding: "8px 16px",
                                                            background: viewMode === opt.val ? "rgba(217, 70, 239, 0.15)" : "none",
                                                            border: "none", textAlign: "left", fontSize: 12.5, cursor: "pointer",
                                                            color: viewMode === opt.val ? "#d946ef" : "#f8fafc", fontWeight: 600
                                                        }}
                                                    >
                                                        {viewMode === opt.val ? "✓ " : "   "}{opt.label}
                                                    </button>
                                                ))}
                                                <div style={{ height: "1px", background: "#263044", margin: "4px 0" }} />
                                            </div>

                                            {viewMode === "report" && (
                                                <button
                                                    onClick={() => {
                                                        setIsMoreMenuOpen(false);
                                                        setShowExportModal(true);
                                                    }}
                                                    style={{
                                                        display: "flex", alignItems: "center", gap: "8px", width: "100%",
                                                        padding: "10px 16px", background: "none", border: "none",
                                                        textAlign: "left", fontSize: 13, cursor: "pointer", color: "#0f172a",
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    <span>↓</span> Export
                                                </button>
                                            )}

                                            <button
                                                onClick={() => {
                                                    setIsMoreMenuOpen(false);
                                                    setShowCustomizeModal(true);
                                                }}
                                                style={{
                                                    display: "flex", alignItems: "center", gap: "8px", width: "100%",
                                                    padding: "10px 16px", background: "none", border: "none",
                                                    textAlign: "left", fontSize: 13, cursor: "pointer", color: "#0f172a",
                                                    fontWeight: 600
                                                }}
                                            >
                                                <span>⚙</span> Customize
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                {selectedOrders.length > 0 && viewMode === "table" && (
                                    <PermissionGuard doctype="SupplierQuotation" action="delete">
                                        <button
                                            className="btn-primary-pill"
                                            style={{ background: "#ef4444", boxShadow: "0 10px 20px -5px rgba(239, 68, 68, 0.4)" }}
                                            onClick={handleDeleteSelected}
                                            disabled={deleteLoading}
                                        >
                                            Delete ({selectedOrders.length})
                                        </button>
                                    </PermissionGuard>
                                )}
                                <PermissionGuard doctype="SupplierQuotation" action="create">
                                    <button
                                        className="primary-btn-3d"
                                        onClick={() => {
                                            sessionStorage.removeItem("sqFormData");
                                            sessionStorage.removeItem("soItemsData");
                                            sessionStorage.removeItem("soSalesTaxesData");
                                            sessionStorage.removeItem("soPaymentScheduleData");
                                            navigate("/supplier-quotations/new");
                                        }}
                                    >
                                        <div className="button-outer">
                                            <div className="button-inner">
                                                <span><PlusIcon /> Add {alias}</span>
                                            </div>
                                        </div>
                                    </button>
                                </PermissionGuard>
                            </div>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="filter-bar">
                        <div className="filter-group-left">
                            <div className="filter-input-container">
                                <input
                                    type="text"
                                    className="filter-input search-field"
                                    placeholder={`Search ${pluralize(alias).toLowerCase()}...`}
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                />
                                {(searchTerm || statusFilter !== "all") && (
                                    <button
                                        type="button"
                                        className="clear-filters-btn"
                                        onClick={() => {
                                            setSearchTerm("");
                                            setStatusFilter("all");
                                            setCurrentPage(1);
                                        }}
                                    >
                                        Clear Filters
                                    </button>
                                )}
                            </div>

                            <select
                                className="status-select"
                                value={statusFilter}
                                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                            >
                                <option value="all">All Status</option>
                                <option value="Draft">Draft</option>
                                <option value="Submitted">Submitted</option>
                                <option value="Ordered">Ordered</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        <div className="filter-group-right">
                            <select
                                className="sort-select"
                                value={sortField}
                                onChange={(e) => { setSortField(e.target.value); setSortDirection("desc"); }}
                            >
                                <option value="date">Date</option>
                                <option value="supplier">Supplier</option>
                                <option value="grandTotal">Grand Total</option>
                                <option value="series">Series ID</option>
                                <option value="status">Status</option>
                            </select>
                        </div>
                    </div>

                    {/* Views Area */}
                    {viewMode === "table" && (
                        <div className="table-wrapper">
                            <div className="table-card">
                                <div className="table-scroll-container" ref={tableScrollContainerRef}>
                                    <table className="data-table">
                                        <thead ref={theadRef}>
                                            <tr>
                                                <th>
                                                    <input
                                                        type="checkbox"
                                                        className="row-checkbox"
                                                        onChange={handleSelectAll}
                                                        checked={paginatedOrders.length > 0 && selectedOrders.length === paginatedOrders.length}
                                                    />
                                                </th>
                                                <th onClick={() => handleSort("supplier")}>Supplier</th>
                                                <th onClick={() => handleSort("status")}>Status</th>
                                                <th className="col-qtn-date" onClick={() => handleSort("date")}>Date</th>
                                                <th onClick={() => handleSort("grandTotal")}>Grand Total</th>
                                                <th onClick={() => handleSort("series")}>ID</th>
                                                <th style={{ width: 44, textAlign: "center" }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {error ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: "center", padding: "40px", color: "#ef4444" }}>
                                                        {error === "403" ? "You do not have permission to view supplier quotations." : error}
                                                    </td>
                                                </tr>
                                            ) : paginatedOrders.length === 0 ? (
                                                <tr>
                                                    <td colSpan={7} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                                                        {loading ? "Loading supplier quotations..." : "No supplier quotations found."}
                                                    </td>
                                                </tr>
                                            ) : (
                                                paginatedOrders.map((order) => (
                                                    <tr
                                                        key={order.id}
                                                        className={selectedOrders.includes(order.id) ? "selected-row" : ""}
                                                        onClick={() => navigate(`/supplier-quotations/${order.id}`)}
                                                    >
                                                        <td onClick={(e) => e.stopPropagation()}>
                                                            <input
                                                                type="checkbox"
                                                                className="row-checkbox"
                                                                checked={selectedOrders.includes(order.id)}
                                                                onChange={(e) => handleSelectOrder(order.id, e)}
                                                            />
                                                        </td>
                                                        <td>
                                                            <div className="qtn-name-cell">
                                                                <div className="qtn-avatar">{order.initials}</div>
                                                                <div className="qtn-info-text">
                                                                    <span className="qtn-customer" title={order.supplier}>
                                                                        {order.supplier}
                                                                    </span>
                                                                    <div className="qtn-sub">
                                                                        <span>{order.company}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className={`status-badge ${getStatusClass(order.status)}`}>
                                                                {order.status}
                                                            </span>
                                                        </td>
                                                        <td className="col-qtn-date" style={{ color: "#94a3b8" }}>
                                                            {order.date}
                                                        </td>
                                                        <td className="crm-currency-cell" style={{ fontWeight: 700, color: "#38bdf8", textAlign: "right" }}>
                                                            {order.grandTotal}
                                                        </td>
                                                        <td>
                                                            <span className="series-badge">{order.series}</span>
                                                        </td>
                                                        <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                                            <button
                                                                type="button"
                                                                className="trash-btn"
                                                                onClick={(e) => deleteOrder(e, order.id, order.doc_status, order.status)}
                                                                title="Delete Supplier Quotation"
                                                                disabled={deleteLoading}
                                                            >
                                                                <TrashIcon />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Table Pagination */}
                                {(() => {
                                    const totalCount = sortedOrders.length;
                                    const safePage = Math.min(currentPage, totalPages);
                                    const startIdx = totalCount > 0 ? (safePage - 1) * itemsPerPage + 1 : 0;
                                    const endIdx = Math.min(safePage * itemsPerPage, totalCount);
                                    return (
                                        <div className="pagination" style={{ justifyContent: "space-between", fontSize: "12px" }}>
                                            <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                            <span>
                                                Showing {startIdx} - {endIdx} of {totalCount} entries (Page {safePage} of {totalPages})
                                            </span>
                                            <div style={{ display: "flex", gap: "8px" }}>
                                                <button
                                                    type="button"
                                                    className="page-btn"
                                                    disabled={safePage <= 1}
                                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                >
                                                    Previous
                                                </button>
                                                <button
                                                    type="button"
                                                    className="page-btn"
                                                    disabled={safePage >= totalPages}
                                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    )}

                    {viewMode === "card" && (
                        <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, overflow: "hidden" }}>
                            <div className="card-grid">
                                {paginatedOrders.length === 0 ? (
                                    <div className="empty-state-container" style={{ gridColumn: "1 / -1", padding: "60px 20px", textAlign: "center" }}>
                                        <h4 className="empty-state-title" style={{ fontSize: 16, fontWeight: 700, margin: "0 0 6px" }}>No supplier quotations found</h4>
                                        <p className="empty-state-subtitle" style={{ fontSize: 13, color: "#64748b", margin: 0 }}>Try adjusting your filters or search criteria.</p>
                                    </div>
                                ) : (
                                    paginatedOrders.map((order) => (
                                        <div key={order.id} className="quotation-card" onClick={() => navigate(`/supplier-quotations/${order.id}`)}>
                                            <div className="qtn-card-header">
                                                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: 1 }}>
                                                    <div className="qtn-avatar" style={{ flexShrink: 0 }}>{order.initials}</div>
                                                    <div className="qtn-card-title" style={{ minWidth: 0, flex: 1 }}>
                                                        <h3 style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{order.supplier}</h3>
                                                        <p style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{order.series} · {order.company}</p>
                                                    </div>
                                                </div>
                                                <div className="qtn-card-amount" style={{ flexShrink: 0, marginLeft: "8px" }}>{order.grandTotal}</div>
                                            </div>
                                            <div className="qtn-card-details">
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Status</div>
                                                    <div className="qtn-detail-value">
                                                        <span className={`status-badge ${getStatusClass(order.status)}`}>{order.status}</span>
                                                    </div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Date</div>
                                                    <div className="qtn-detail-value">{order.date}</div>
                                                </div>
                                                <div className="qtn-detail-item">
                                                    <div className="qtn-detail-label">Company</div>
                                                    <div className="qtn-detail-value" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{order.company}</div>
                                                </div>
                                            </div>
                                            <div className="qtn-card-footer">
                                                <span className="series-badge">{order.series}</span>
                                                <button
                                                    type="button"
                                                    className="trash-btn"
                                                    onClick={(e) => deleteOrder(e, order.id, order.doc_status, order.status)}
                                                    title="Delete Supplier Quotation"
                                                    disabled={deleteLoading}
                                                >
                                                    <TrashIcon />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            {(() => {
                                const totalCount = sortedOrders.length;
                                const safePage = Math.min(currentPage, totalPages);
                                const startIdx = totalCount > 0 ? (safePage - 1) * itemsPerPage + 1 : 0;
                                const endIdx = Math.min(safePage * itemsPerPage, totalCount);
                                return (
                                    <div className="pagination" style={{ marginTop: "12px", justifyContent: "space-between", fontSize: "12px" }}>
                                        <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                                        <span>
                                            Showing {startIdx} - {endIdx} of {totalCount} entries (Page {safePage} of {totalPages})
                                        </span>
                                        <div style={{ display: "flex", gap: "8px" }}>
                                            <button
                                                type="button"
                                                className="page-btn"
                                                disabled={safePage <= 1}
                                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                            >
                                                Previous
                                            </button>
                                            <button
                                                type="button"
                                                className="page-btn"
                                                disabled={safePage >= totalPages}
                                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    )}

                    {viewMode === "kanban" && (
                        <div className="kanban-board">
                            {Object.entries(kanbanColumns).map(([status, statusOrders]) => (
                                <div key={status} className="kanban-column">
                                    <div className="column-header">
                                        <span>{status}</span>
                                        <span className="column-count">{statusOrders.length}</span>
                                    </div>
                                    <div className="column-cards">
                                        {statusOrders.length === 0 ? (
                                            <div style={{ textAlign: "center", padding: "24px 12px", color: "#64748b", fontSize: "12px" }}>
                                                No supplier quotations
                                            </div>
                                        ) : (
                                            statusOrders.map((order) => (
                                                <div key={order.id} className="kanban-card" onClick={() => navigate(`/supplier-quotations/${order.id}`)}>
                                                    <div className="kanban-card-title">{order.supplier}</div>
                                                    <div className="kanban-card-company">{order.company}</div>
                                                    <div className="kanban-card-value">{order.grandTotal}</div>
                                                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6, display: "flex", justifyContent: "space-between" }}>
                                                        <span>{order.date}</span>
                                                        <span className="series-badge">{order.series}</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {viewMode === "report" && (
                        <div className="table-scroll-container" style={{ background: "#fff", borderRadius: "10px", border: "1px solid #e2e8f0", overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                                <thead>
                                    <tr style={{ borderBottom: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: "11.5px", textTransform: "uppercase" }}>
                                        <th style={{ padding: "12px 16px" }}>ID</th>
                                        <th style={{ padding: "12px 16px" }}>Supplier</th>
                                        <th style={{ padding: "12px 16px" }}>Company</th>
                                        <th style={{ padding: "12px 16px" }}>Status</th>
                                        <th style={{ padding: "12px 16px" }}>Date</th>
                                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Grand Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedOrders.map((q) => (
                                        <tr key={q.id} onClick={() => navigate(`/supplier-quotations/${q.id}`)} style={{ borderBottom: "1px solid #f1f5f9", cursor: "pointer" }}>
                                            <td style={{ padding: "12px 16px", fontWeight: 600, color: "#2563eb" }}>{q.series || q.id}</td>
                                            <td style={{ padding: "12px 16px", fontWeight: 600, color: "#0f172a" }}>{q.supplier || "—"}</td>
                                            <td style={{ padding: "12px 16px", color: "#475569" }}>{q.company || "—"}</td>
                                            <td style={{ padding: "12px 16px" }}>{q.status || "Draft"}</td>
                                            <td style={{ padding: "12px 16px", color: "#64748b" }}>{q.date || "—"}</td>
                                            <td style={{ padding: "12px 16px", textAlign: "right", fontWeight: 600 }}>{q.grandTotal || "0.00"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="SupplierQuotation"
                onSave={() => {
                    setSuccessMessage("Form layout saved");
                    setShowSuccess(true);
                    setTimeout(() => setShowSuccess(false), 3000);
                }}
            />

            <ExportReportModal
                isOpen={showExportModal}
                onClose={() => setShowExportModal(false)}
                doctype="SupplierQuotation"
                data={sortedOrders}
                totalCount={orders.length}
            />

            {showSuccess && <div className="success-toast">{successMessage}</div>}
        </>
    );
};

export default ListSupplierQuotation;