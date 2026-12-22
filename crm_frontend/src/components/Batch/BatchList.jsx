import "../../styles/clp-theme.css";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";
import PermissionGuard from "../PermissionGuard";

const css = `
  .batch-list-page {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }

  .batch-list-page .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;
  }

  .batch-list-page .page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    background: transparent;
    padding: 0;
    min-height: 48px;
  }

  .batch-list-page .header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .batch-list-page .page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
  }

  .batch-list-page .page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }

  .batch-list-page .action-group {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .batch-list-page .view-dropdown {
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    cursor: pointer;
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
  }

  .batch-list-page .icon-btn {
    width: 30px;
    height: 30px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    cursor: pointer;
    color: var(--clp-text-secondary, #64748b);
    padding: 0;
    border-radius: 8px;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .batch-list-page .icon-btn:hover {
    background: var(--clp-card-subtle, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
  }

  .batch-list-page .btn-primary-pill {
    height: 30px;
    background: #ef4444;
    color: white;
    padding: 0 12px;
    border-radius: 9999px;
    border: none;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .batch-list-page .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.75);
    display: inline-block;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .batch-list-page .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
  }
  .batch-list-page .primary-btn-3d .button-inner {
    height: 30px;
    box-sizing: border-box;
    border-radius: inherit;
    padding: 0 14px;
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: #ffffff;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .batch-list-page .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .batch-list-page .filter-group-left {
    display: flex;
    gap: 8px;
    align-items: center;
    flex: 1;
    flex-wrap: wrap;
  }
  .batch-list-page .filter-group-right {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .batch-list-page .filter-input-container {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 340px;
    min-width: 220px;
  }
  .batch-list-page .filter-input {
    width: 100%;
    height: 34px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 8px;
    padding: 0 46px 0 12px;
    font-size: 12.5px;
    color: var(--clp-text-primary, #0f172a);
    outline: none;
  }
  .batch-list-page .clear-filters-btn {
    position: absolute;
    right: 8px;
    background: transparent;
    border: none;
    color: var(--clp-text-secondary, #64748b);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  .batch-list-page .status-select,
  .batch-list-page .sort-select {
    height: 34px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 8px;
    padding: 0 10px;
    font-size: 12.5px;
    color: var(--clp-text-primary, #0f172a);
    outline: none;
    cursor: pointer;
  }

  .batch-list-page .table-wrapper {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .batch-list-page .table-card {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    overflow: hidden;
  }
  .batch-list-page .table-scroll-container {
    flex: 1;
    overflow: auto;
  }
  .batch-list-page .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .batch-list-page .data-table thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #475569);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    text-align: left;
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    white-space: nowrap;
  }
  .batch-list-page .data-table tbody tr {
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .batch-list-page .data-table tbody tr:hover,
  .batch-list-page .data-table tbody tr.selected-row {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .batch-list-page .data-table tbody td {
    padding: 10px 14px;
    vertical-align: middle;
  }
  .batch-list-page .row-checkbox {
    width: 15px;
    height: 15px;
    cursor: pointer;
  }
  .batch-list-page .series-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 700;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    color: var(--clp-text-primary, #0f172a);
  }
  .batch-list-page .status-pill-rect {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 86px;
    height: 24px;
    padding: 0 10px;
    border-radius: 4px;
    font-size: 11.5px;
    font-weight: 600;
    border: 1px solid transparent;
  }
  .batch-list-page .status-pill-rect .dot {
    width: 6px;
    height: 6px;
    border-radius: 2px;
  }
  .batch-list-page .status-active {
    background: #ecfdf5;
    color: #047857;
    border-color: #a7f3d0;
  }
  .batch-list-page .status-active .dot { background: #10b981; }
  .batch-list-page .status-expired {
    background: #fef3c7;
    color: #b45309;
    border-color: #fcd34d;
  }
  .batch-list-page .status-expired .dot { background: #f59e0b; }
  .batch-list-page .status-disabled {
    background: #f1f5f9;
    color: #475569;
    border-color: #cbd5e1;
  }
  .batch-list-page .status-disabled .dot { background: #64748b; }

  .batch-list-page .action-icon-btn {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid transparent;
    background: transparent;
    color: #94a3b8;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .batch-list-page .action-icon-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.08);
    border-color: rgba(239, 68, 68, 0.25);
  }

  .batch-list-page .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
    padding: 16px;
    overflow: auto;
  }
  .batch-list-page .grid-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    padding: 14px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .batch-list-page .grid-card:hover {
    border-color: #3b82f6;
  }
  .batch-list-page .kanban-board {
    display: grid;
    grid-template-columns: repeat(3, minmax(260px, 1fr));
    gap: 14px;
    padding: 16px;
    overflow: auto;
    align-items: start;
  }
  .batch-list-page .kanban-col {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    overflow: hidden;
  }
  .batch-list-page .kanban-col-head {
    padding: 10px 14px;
    background: var(--clp-card-bg, #ffffff);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 700;
  }
  .batch-list-page .kanban-col-body {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .batch-list-page .pagination-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    font-size: 12.5px;
    color: var(--clp-text-secondary, #64748b);
    flex-shrink: 0;
  }
  .batch-list-page .page-btn {
    height: 28px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .batch-list-page .page-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

const getBatchStatus = (batch) => {
  if (batch?.disabled) return "Disabled";
  if (batch?.expiry_date) {
    const today = new Date().toISOString().slice(0, 10);
    if (String(batch.expiry_date).slice(0, 10) < today) return "Expired";
  }
  return "Active";
};

const getStatusClass = (label) => {
  if (label === "Disabled") return "status-pill-rect status-disabled";
  if (label === "Expired") return "status-pill-rect status-expired";
  return "status-pill-rect status-active";
};

const formatQty = (val) => {
  const num = Number(val || 0);
  return Number.isFinite(num)
    ? num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "0.00";
};

export default function BatchList() {
  const navigate = useNavigate();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [itemFilter, setItemFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useGlobalPageSize();

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/batches/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setBatches(Array.isArray(data) ? data : []);
      } else {
        setBatches([]);
      }
    } catch {
      setBatches([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const itemOptions = useMemo(() => {
    const s = new Set();
    batches.forEach((b) => {
      if (b.item_code) s.add(b.item_code);
    });
    return Array.from(s).sort();
  }, [batches]);

  const filteredBatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = batches.filter((b) => {
      const st = getBatchStatus(b);
      if (statusFilter !== "all" && st.toLowerCase() !== statusFilter) return false;
      if (itemFilter !== "all" && b.item_code !== itemFilter) return false;
      if (q) {
        const hay = `${b.batch_id || ""} ${b.item_code || ""} ${b.item_name || ""} ${b.supplier || ""} ${b.supplier_batch_no || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const dir = sortDirection === "asc" ? 1 : -1;
      if (sortField === "batch_id") return (a.batch_id || "").localeCompare(b.batch_id || "") * dir;
      if (sortField === "item_code") return (a.item_code || "").localeCompare(b.item_code || "") * dir;
      if (sortField === "expiry_date") return (a.expiry_date || "9999-12-31").localeCompare(b.expiry_date || "9999-12-31") * dir;
      if (sortField === "batch_qty") return ((a.batch_qty || 0) - (b.batch_qty || 0)) * dir;
      return (a.created_at || "").localeCompare(b.created_at || "") * dir;
    });
  }, [batches, searchTerm, itemFilter, statusFilter, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredBatches.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredBatches.length);

  const paginatedItems = useMemo(
    () => paginateItems(filteredBatches, safePage, pageSize),
    [filteredBatches, safePage, pageSize]
  );

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((p) => (p === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginatedItems.map((b) => b.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id, e) => {
    e.stopPropagation();
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDeleteOne = async (e, batch) => {
    e.stopPropagation();
    if (!window.confirm(`Delete batch "${batch.batch_id}"?`)) return;
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const res = await fetch(`${API_BASE_URL}/batches/${batch.id}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok) {
      setBatches((prev) => prev.filter((b) => b.id !== batch.id));
      setSelectedIds((prev) => prev.filter((x) => x !== batch.id));
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.length} selected batch(es)?`)) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`${API_BASE_URL}/batches/${id}`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          })
        )
      );
      setBatches((prev) => prev.filter((b) => !selectedIds.includes(b.id)));
      setSelectedIds([]);
    } finally {
      setDeleteLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setItemFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  return (
    <>
      <style>{css}</style>
      <div className="batch-list-page">
        <div className="main-content">
          {/* Page Action Bar */}
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Batches</h1>
              <span className="page-subtitle">
                Lot and batch tracking with manufacturing dates, expiry dates, and warehouse balances
              </span>
            </div>

            <div className="action-group">
              <select
                className="view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="kanban">Kanban View</option>
                <option value="report">Report View</option>
              </select>

              <button className="icon-btn" onClick={fetchBatches} title="Refresh">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              {selectedIds.length > 0 && viewMode === "table" && (
                <PermissionGuard doctype="Batch" action="delete">
                  <button className="btn-primary-pill" onClick={handleBulkDelete} disabled={deleteLoading}>
                    Delete ({selectedIds.length})
                  </button>
                </PermissionGuard>
              )}

              <PermissionGuard doctype="Batch" action="create">
                <button className="primary-btn-3d" onClick={() => navigate("/batches/new")}>
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>+ Add Batch</span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group-left">
              <div className="filter-input-container">
                <input
                  type="text"
                  className="filter-input"
                  placeholder="Search Batch ID, item, or supplier..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                {(searchTerm || itemFilter !== "all" || statusFilter !== "all") && (
                  <button className="clear-filters-btn" onClick={clearFilters}>
                    Clear
                  </button>
                )}
              </div>

              <select
                className="status-select"
                value={itemFilter}
                onChange={(e) => {
                  setItemFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Items</option>
                {itemOptions.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>

              <select
                className="status-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select
                className="sort-select"
                value={sortField}
                onChange={(e) => {
                  setSortField(e.target.value);
                  setSortDirection((p) => (p === "asc" ? "desc" : "asc"));
                }}
              >
                <option value="created_at">Created Date</option>
                <option value="batch_id">Batch ID</option>
                <option value="item_code">Item Code</option>
                <option value="expiry_date">Expiry Date</option>
                <option value="batch_qty">Batch Qty</option>
              </select>
            </div>
          </div>

          {/* Views */}
          <div className="table-wrapper">
            <div className="table-card">
              {viewMode === "table" && (
                <div className="table-scroll-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 38 }}>
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={paginatedItems.length > 0 && selectedIds.length === paginatedItems.length}
                          />
                        </th>
                        <th onClick={() => handleSort("batch_id")}>Batch ID</th>
                        <th onClick={() => handleSort("item_code")}>Item</th>
                        <th onClick={() => handleSort("batch_qty")} style={{ textAlign: "right" }}>Batch Qty</th>
                        <th>UOM</th>
                        <th onClick={() => handleSort("expiry_date")}>Expiry Date</th>
                        <th>Supplier</th>
                        <th style={{ width: 110 }}>Status</th>
                        <th style={{ width: 72, textAlign: "center" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedItems.length === 0 ? (
                        <tr>
                          <td colSpan={9} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            {loading ? "Loading batches..." : "No batches found."}
                          </td>
                        </tr>
                      ) : (
                        paginatedItems.map((b) => {
                          const isSelected = selectedIds.includes(b.id);
                          const statusLabel = getBatchStatus(b);
                          return (
                            <tr
                              key={b.id}
                              className={isSelected ? "selected-row" : ""}
                              onClick={() => navigate(`/batches/${b.id}`)}
                            >
                              <td onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) => handleSelectOne(b.id, e)}
                                />
                              </td>
                              <td>
                                <span className="series-badge">{b.batch_id}</span>
                              </td>
                              <td>
                                <div style={{ fontWeight: 600 }}>{b.item_code}</div>
                                {b.item_name && (
                                  <div style={{ fontSize: "11.5px", color: "#64748b" }}>{b.item_name}</div>
                                )}
                              </td>
                              <td style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                                {formatQty(b.batch_qty)}
                              </td>
                              <td>{b.stock_uom || "—"}</td>
                              <td>{b.expiry_date || "—"}</td>
                              <td>{b.supplier || "—"}</td>
                              <td>
                                <span className={getStatusClass(statusLabel)}>
                                  <span className="dot" />
                                  {statusLabel}
                                </span>
                              </td>
                              <td style={{ textAlign: "center" }}>
                                <PermissionGuard doctype="Batch" action="delete">
                                  <button
                                    type="button"
                                    className="action-icon-btn"
                                    title="Delete"
                                    onClick={(e) => handleDeleteOne(e, b)}
                                  >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                  </button>
                                </PermissionGuard>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {viewMode === "card" && (
                <div className="card-grid">
                  {paginatedItems.map((b) => {
                    const statusLabel = getBatchStatus(b);
                    return (
                      <div key={b.id} className="grid-card" onClick={() => navigate(`/batches/${b.id}`)}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span className="series-badge">{b.batch_id}</span>
                          <span className={getStatusClass(statusLabel)}>
                            <span className="dot" />
                            {statusLabel}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, fontSize: "13px" }}>
                          {b.item_code} {b.item_name ? `— ${b.item_name}` : ""}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#64748b" }}>
                          <span>Qty: <strong>{formatQty(b.batch_qty)}</strong> {b.stock_uom || ""}</span>
                          <span>Exp: {b.expiry_date || "N/A"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {viewMode === "kanban" && (
                <div className="kanban-board">
                  {["Active", "Expired", "Disabled"].map((col) => {
                    const colItems = filteredBatches.filter((b) => getBatchStatus(b) === col);
                    return (
                      <div key={col} className="kanban-col">
                        <div className="kanban-col-head">
                          <span>{col}</span>
                          <span style={{ fontSize: "11px", color: "#64748b" }}>{colItems.length}</span>
                        </div>
                        <div className="kanban-col-body">
                          {colItems.map((b) => (
                            <div key={b.id} className="grid-card" onClick={() => navigate(`/batches/${b.id}`)}>
                              <span className="series-badge" style={{ alignSelf: "flex-start" }}>{b.batch_id}</span>
                              <div style={{ fontSize: "12.5px", fontWeight: 600 }}>{b.item_code}</div>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px", color: "#64748b" }}>
                                <span>Qty: {formatQty(b.batch_qty)}</span>
                                <span>{b.expiry_date || "No Expiry"}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {viewMode === "report" && (
                <div className="table-scroll-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Batch ID</th>
                        <th>Item Code</th>
                        <th>Item Name</th>
                        <th>Company</th>
                        <th>Mfg Date</th>
                        <th>Expiry Date</th>
                        <th style={{ textAlign: "right" }}>Batch Qty</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedItems.map((b) => (
                        <tr key={b.id} onClick={() => navigate(`/batches/${b.id}`)}>
                          <td><span className="series-badge">{b.batch_id}</span></td>
                          <td>{b.item_code}</td>
                          <td>{b.item_name || "—"}</td>
                          <td>{b.company || "—"}</td>
                          <td>{b.manufacturing_date || "—"}</td>
                          <td>{b.expiry_date || "—"}</td>
                          <td style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{formatQty(b.batch_qty)}</td>
                          <td>{getBatchStatus(b)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Footer */}
              <div className="pagination-footer">
                <PageSizeSelector pageSize={pageSize} onChange={setPageSize} />
                <div>
                  Showing {filteredBatches.length === 0 ? 0 : startIndex + 1} - {endIndex} of {filteredBatches.length} entries (Page {currentPage} of {totalPages})
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="page-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
