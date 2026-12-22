import "../../styles/clp-theme.css";
import React, { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Filter,
  ArrowDownUp,
  PanelRight,
  Factory,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";
import PermissionGuard from "../PermissionGuard";

const css = `
  .wo-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .wo-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .wo-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
    gap: 12px;
    flex-wrap: wrap;
  }
  .wo-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .wo-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .wo-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .wo-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .wo-rect-control {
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
  .wo-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .wo-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .wo-list-container .primary-btn-3d,
  .wo-list-container .primary-btn-3d .button-outer,
  .wo-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .wo-filter-bar {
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
  .wo-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .wo-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
  }
  .wo-filter-input:focus {
    background: var(--clp-input-bg, #ffffff);
    border-color: var(--clp-border-focus, #2563eb);
  }
  .wo-table-card {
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
  .wo-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .wo-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .wo-list-table th {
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
  .wo-list-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
  }
  .wo-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .wo-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .wo-avatar-badge {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%);
    color: #c026d3;
    border: 1px solid #fbcfe8;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    text-transform: uppercase;
  }
  html[data-theme="dark"] .wo-avatar-badge,
  [data-theme="dark"] .wo-avatar-badge {
    background: linear-gradient(135deg, rgba(217, 70, 239, 0.2), rgba(56, 189, 248, 0.2));
    border-color: rgba(217, 70, 239, 0.4);
    color: #f472b6;
  }
  .wo-id-badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .wo-status-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border-radius: 6px !important;
    background: rgba(59, 130, 246, 0.1);
    border: 1px solid rgba(59, 130, 246, 0.25);
    color: #2563eb;
    font-size: 11.5px;
    font-weight: 600;
  }
  .wo-delete-btn {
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
  .wo-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .wo-pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    border-top: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    font-size: 12px;
    color: var(--clp-text-secondary, #64748b);
    flex-shrink: 0;
  }
  .wo-page-btn {
    padding: 5px 12px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-bg, #ffffff);
    border-radius: 6px;
    color: var(--clp-text-primary, #334155);
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
  }
  .wo-page-btn:hover:not(:disabled) {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .wo-page-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export default function WorkOrderList() {
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(true);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const [nameFilter, setNameFilter] = useState("");
  const [itemFilter, setItemFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/work-orders`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.detail || "Failed to load Work Orders.");
        setItems([]);
        return;
      }
      const data = await res.json();
      setItems(Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []);
    } catch {
      setError("Network error while loading Work Orders.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const filteredItems = useMemo(() => {
    const nQ = nameFilter.trim().toLowerCase();
    const iQ = itemFilter.trim().toLowerCase();
    const stQ = statusFilter.trim().toLowerCase();
    const matched = items.filter((item) => {
      if (nQ && !(item.name || "").toLowerCase().includes(nQ)) return false;
      if (iQ && !(item.item_code || "").toLowerCase().includes(iQ)) return false;
      if (stQ && (item.status || "").toLowerCase() !== stQ) return false;
      return true;
    });
    return [...matched].sort((a, b) =>
      sortAsc
        ? (a.name || "").localeCompare(b.name || "")
        : (b.name || "").localeCompare(a.name || "")
    );
  }, [items, nameFilter, itemFilter, statusFilter, sortAsc]);

  const paginatedItems = useMemo(
    () => paginateItems(filteredItems, __pgPage, __pgSize),
    [filteredItems, __pgPage, __pgSize]
  );

  const allChecked =
    paginatedItems.length > 0 && paginatedItems.every((i) => selectedIds.includes(i.id));

  const handleDelete = async (e, id, label) => {
    e.stopPropagation();
    if (!window.confirm(`Delete Work Order "${label}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/work-orders/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        window.alert(err.detail || "Failed to delete Work Order.");
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== id));
      setSelectedIds((prev) => prev.filter((sid) => sid !== id));
    } catch {
      window.alert("Network error while deleting Work Order.");
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="wo-list-container">
        <div className="wo-list-main">
          <div className="wo-action-bar">
            <div className="wo-header-titles">
              <h1 className="wo-page-title">Work Orders</h1>
              <span className="wo-page-subtitle">
                Manage production work orders and manufacturing quantities
              </span>
            </div>

            <div className="wo-action-group">
              <select
                className="wo-rect-control"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="card">Card View</option>
                <option value="report">Report View</option>
              </select>

              <button
                type="button"
                className="wo-rect-control wo-icon-btn"
                onClick={fetchItems}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="wo-rect-control wo-icon-btn"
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
                      minWidth: "170px",
                      zIndex: 40,
                      padding: "4px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreMenu(false);
                        fetchItems();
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
                      <RefreshCw size={14} />
                      Refresh List
                    </button>
                  </div>
                )}
              </div>

              <PermissionGuard doctype="WorkOrder" action="create">
                <button
                  type="button"
                  className="primary-btn-3d"
                  onClick={() => navigate("/work-orders/new")}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Plus size={14} strokeWidth={2.5} />
                        Add Work Order
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>

              <button
                type="button"
                className="wo-rect-control wo-icon-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                title="Toggle Filters"
              >
                <PanelRight size={15} />
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="wo-filter-bar">
              <div className="wo-filter-inputs">
                <input
                  type="text"
                  className="wo-filter-input"
                  style={{ width: "210px" }}
                  value={nameFilter}
                  onChange={(e) => {
                    setNameFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Work Order ID / Name..."
                />
                <input
                  type="text"
                  className="wo-filter-input"
                  style={{ width: "200px" }}
                  value={itemFilter}
                  onChange={(e) => {
                    setItemFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Item Code..."
                />
                <select
                  className="wo-filter-input"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    __setPgPage(1);
                  }}
                >
                  <option value="">All Status</option>
                  <option value="Draft">Draft</option>
                  <option value="Not Started">Not Started</option>
                  <option value="In Process">In Process</option>
                  <option value="Completed">Completed</option>
                  <option value="Stopped">Stopped</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="wo-rect-control"
                  onClick={() => {
                    setNameFilter("");
                    setItemFilter("");
                    setStatusFilter("");
                    __setPgPage(1);
                  }}
                >
                  <Filter size={14} />
                  Clear Filters
                </button>
                <button
                  type="button"
                  className="wo-rect-control"
                  onClick={() => setSortAsc((prev) => !prev)}
                >
                  <ArrowDownUp size={14} />
                  {sortAsc ? "Name (A-Z)" : "Name (Z-A)"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div style={{ padding: "10px 14px", borderRadius: "6px", background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", fontSize: "13px" }}>
              {error}
            </div>
          )}

          <div className="wo-table-card">
            <div className="wo-table-scroll">
              {loading ? (
                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary)", fontSize: "13px" }}>
                  Loading Work Orders...
                </div>
              ) : filteredItems.length === 0 ? (
                <div style={{ padding: "60px 20px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                  <Factory size={32} strokeWidth={1.5} style={{ opacity: 0.45, marginBottom: "10px" }} />
                  <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--clp-text-primary)", marginBottom: "4px" }}>
                    No Work Orders found
                  </div>
                  <div style={{ fontSize: "13px" }}>
                    Try adjusting your filters or create a new Work Order.
                  </div>
                </div>
              ) : viewMode === "card" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px", padding: "16px" }}>
                  {paginatedItems.map((item) => {
                    const itemLabel = item.item_code || "No Item";
                    const initial = (String(itemLabel).trim()[0] || "W").toUpperCase();
                    return (
                      <div
                        key={item.id}
                        onClick={() => navigate(`/work-orders/${item.id}`)}
                        style={{
                          padding: "16px",
                          borderRadius: "6px",
                          border: "1px solid var(--clp-border, #e2e8f0)",
                          background: "var(--clp-card-subtle, #f8fafc)",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span className="wo-id-badge">{item.name}</span>
                          <span className="wo-status-badge">{item.status || "Draft"}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span className="wo-avatar-badge">{initial}</span>
                            <span style={{ fontWeight: 600, fontSize: "13.5px" }}>{itemLabel}</span>
                          </div>
                          <span style={{ fontSize: "12.5px", fontWeight: 700 }}>Qty: {Number(item.qty || 0)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <table className="wo-list-table">
                  <thead>
                    <tr>
                      {viewMode === "table" && (
                        <th style={{ width: "44px" }}>
                          <input
                            type="checkbox"
                            checked={allChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds(paginatedItems.map((i) => i.id));
                              } else {
                                setSelectedIds([]);
                              }
                            }}
                            style={{ width: "15px", height: "15px", cursor: "pointer" }}
                          />
                        </th>
                      )}
                      <th>Work Order</th>
                      <th>Item Code</th>
                      <th style={{ textAlign: "right" }}>Qty</th>
                      <th>Status</th>
                      <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewMode === "report" ? filteredItems : paginatedItems).map((item) => {
                      const itemLabel = item.item_code || "—";
                      const initial = (String(item.item_code || item.name || "W").trim()[0] || "W").toUpperCase();
                      return (
                        <tr key={item.id} onClick={() => navigate(`/work-orders/${item.id}`)}>
                          {viewMode === "table" && (
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(item.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedIds((prev) => [...prev, item.id]);
                                  } else {
                                    setSelectedIds((prev) => prev.filter((sid) => sid !== item.id));
                                  }
                                }}
                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                              />
                            </td>
                          )}
                          <td>
                            <span className="wo-id-badge">{item.name}</span>
                          </td>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <span className="wo-avatar-badge">{initial}</span>
                              <span style={{ fontWeight: 600 }}>{itemLabel}</span>
                            </div>
                          </td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>
                            {Number(item.qty || 0).toFixed(2)}
                          </td>
                          <td>
                            <span className="wo-status-badge">{item.status || "Draft"}</span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <PermissionGuard doctype="WorkOrder" action="delete">
                              <button
                                type="button"
                                className="wo-delete-btn"
                                title="Delete Work Order"
                                onClick={(e) => handleDelete(e, item.id, item.name)}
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

            {!loading && (viewMode === "table" || viewMode === "card") && (() => {
              const totalCount = filteredItems.length;
              const totalPages = Math.max(1, Math.ceil(totalCount / __pgSize));
              const safePage = Math.min(__pgPage, totalPages);
              const startIdx = totalCount > 0 ? (safePage - 1) * __pgSize + 1 : 0;
              const endIdx = Math.min(safePage * __pgSize, totalCount);
              return (
                <div className="wo-pagination">
                  <PageSizeSelector
                    value={__pgSize}
                    onChange={__setPgSize}
                    onPageReset={() => __setPgPage(1)}
                  />
                  <span>
                    Showing {startIdx} - {endIdx} of {totalCount} entries (Page {safePage} of {totalPages})
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="wo-page-btn"
                      disabled={safePage <= 1}
                      onClick={() => __setPgPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className="wo-page-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => __setPgPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </>
  );
}
