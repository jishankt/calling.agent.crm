import "../../styles/clp-theme.css";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import CustomizeFormModal from "../CustomizeFormModal";
import PermissionGuard from "../PermissionGuard";
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Filter,
  ArrowDownUp,
  PanelRight,
  Settings,
  Trash2,
} from "lucide-react";

const listCss = `
  .lbl-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .lbl-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .lbl-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .lbl-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .lbl-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .lbl-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .lbl-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .lbl-rect-control {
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
  .lbl-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .lbl-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .lbl-list-container .primary-btn-3d,
  .lbl-list-container .primary-btn-3d .button-outer,
  .lbl-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .lbl-filter-bar {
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
  .lbl-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .lbl-filter-input {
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
  .lbl-filter-input:focus {
    border-color: #2563eb;
    background: var(--clp-card-bg, #ffffff);
  }
  .lbl-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    overflow: hidden;
    min-height: 0;
  }
  .lbl-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .lbl-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .lbl-list-table thead th {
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
  .lbl-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .lbl-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .lbl-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .lbl-avatar-badge {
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
  .lbl-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid transparent;
  }
  .lbl-status-badge.yes {
    background: #dcfce7;
    color: #166534;
    border-color: #bbf7d0;
  }
  .lbl-status-badge.no {
    background: #fef2f2;
    color: #991b1b;
    border-color: #fecaca;
  }
  .lbl-delete-btn {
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
  .lbl-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .lbl-list-footer {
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
  .lbl-kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 16px;
    height: 100%;
    box-sizing: border-box;
  }
  .lbl-kanban-column {
    flex: 0 0 300px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
    overflow: hidden;
  }
  .lbl-kanban-header {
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
  .lbl-kanban-count {
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--clp-text-secondary, #475569);
  }
  .lbl-kanban-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
    flex: 1;
  }
  .lbl-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 12px 14px;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  }
  .lbl-kanban-card:hover {
    transform: translateY(-1px);
    border-color: #2563eb;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
  }
  .lbl-report-container {
    padding: 16px;
    overflow-x: auto;
    width: 100%;
    box-sizing: border-box;
  }
  .lbl-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .lbl-report-table th,
  .lbl-report-table td {
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }
  .lbl-report-table th {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clp-text-secondary, #64748b);
    background: var(--clp-card-subtle, #f8fafc);
  }
  .lbl-report-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .lbl-report-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .lbl-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  }
  .lbl-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .lbl-af-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
  }
  .lbl-af-close {
    background: transparent;
    border: none;
    color: var(--clp-text-secondary, #64748b);
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
    padding: 2px 6px;
  }
  .lbl-af-close:hover {
    color: var(--clp-text-primary, #0f172a);
  }
  .lbl-af-empty {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    margin-bottom: 12px;
  }
  .lbl-af-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .lbl-af-row {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  .lbl-af-select,
  .lbl-af-input {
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
  .lbl-af-input {
    flex: 1;
    min-width: 180px;
  }
  .lbl-af-select:focus,
  .lbl-af-input:focus {
    border-color: #2563eb;
  }
  .lbl-af-remove {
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
  .lbl-af-remove:hover {
    background: #ef4444;
    color: #ffffff;
  }
  .lbl-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .lbl-af-add-btn {
    background: transparent;
    color: #2563eb;
    border: 1px dashed #2563eb;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .lbl-af-add-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }
  .lbl-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .lbl-af-clear-btn:hover {
    text-decoration: underline;
  }
`;

const ListLeaveBlockList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize(15);

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  const [viewMode, setViewMode] = useState("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [sortBy, setSortBy] = useState("id_desc");
  const [showFilters, setShowFilters] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const filterFieldOptions = [
    { value: "leave_block_list_name", label: "List Name" },
    { value: "leave_type", label: "Leave Type" },
    { value: "company", label: "Company" },
    { value: "applies_to_company", label: "Applies To Company" },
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
      { field: "leave_block_list_name", operator: "like", value: "" },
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
    setSearchTerm("");
    setCompanyFilter("");
    setAdvancedFilters([]);
    __setPgPage(1);
  };

  const fetchLists = () => {
    setLoading(true);
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/leave-block-lists/`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch leave block lists");
        return res.json();
      })
      .then((data) => {
        setLists(Array.isArray(data) ? data : []);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
        console.error(err);
      });
  };

  useEffect(() => {
    fetchLists();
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

  const filteredLists = useMemo(() => {
    let list = [...lists];
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (item) =>
          (item.leave_block_list_name || "").toLowerCase().includes(q) ||
          (item.leave_type && item.leave_type.toLowerCase().includes(q)) ||
          (item.company && item.company.toLowerCase().includes(q))
      );
    }
    if (companyFilter.trim()) {
      const q = companyFilter.trim().toLowerCase();
      list = list.filter((item) => (item.company || "").toLowerCase().includes(q));
    }
    if (advancedFilters.length > 0) {
      list = list.filter((item) => {
        for (const af of advancedFilters) {
          if (!af.value && af.value !== 0) continue;
          const rawVal =
            af.field === "applies_to_company"
              ? item.applies_to_company
                ? "Yes"
                : "No"
              : item[af.field] ?? "";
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
      list.sort((a, b) =>
        (a.leave_block_list_name || "").localeCompare(b.leave_block_list_name || "")
      );
    } else {
      list.sort((a, b) => (b.id || 0) - (a.id || 0));
    }
    return list;
  }, [lists, searchTerm, companyFilter, advancedFilters, sortBy]);

  const paginatedLists = paginateItems(filteredLists, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginatedLists.map((item) => item.id));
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

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this leave block list?")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/leave-block-lists/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok || res.status === 204) {
        setLists((prev) => prev.filter((item) => item.id !== id));
        setSelectedIds((prev) => prev.filter((sid) => sid !== id));
      } else {
        alert("Failed to delete leave block list.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Network error while deleting leave block list.");
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected leave block lists?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`${API_BASE_URL}/leave-block-lists/${id}`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          })
        )
      );
      setLists((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
      setSelectedIds([]);
    } catch (err) {
      console.error("Bulk delete error:", err);
      alert("Error deleting selected leave block lists.");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="lbl-list-container">
        <div className="lbl-list-main">
          {/* Top Action Bar */}
          <div className="lbl-action-bar">
            <div className="lbl-header-titles">
              <h1 className="lbl-page-title">Leave Block Lists</h1>
              <span className="lbl-page-subtitle">
                Manage and view all leave block lists ({lists.length} list{lists.length === 1 ? "" : "s"})
              </span>
            </div>

            <div className="lbl-action-group">
              <select
                className="lbl-rect-control"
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
                className="lbl-rect-control lbl-icon-btn"
                onClick={fetchLists}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="lbl-rect-control lbl-icon-btn"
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
                <PermissionGuard doctype="LeaveBlockList" action="delete">
                  <button
                    type="button"
                    className="lbl-rect-control"
                    style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                    onClick={handleDeleteSelected}
                  >
                    <Trash2 size={14} />
                    Delete ({selectedIds.length})
                  </button>
                </PermissionGuard>
              )}

              <PermissionGuard doctype="LeaveBlockList" action="create">
                <button
                  type="button"
                  className="primary-btn-3d"
                  onClick={() => navigate("/leave-block-lists/new")}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Plus size={14} strokeWidth={2.5} />
                        Create New
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>

              <button
                type="button"
                className="lbl-rect-control lbl-icon-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                title="Toggle Filters"
              >
                <PanelRight size={15} />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          {showFilters && (
            <div className="lbl-filter-bar">
              <div className="lbl-filter-inputs">
                <input
                  type="text"
                  className="lbl-filter-input"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Search by name, type or company..."
                  style={{ minWidth: "240px" }}
                />
                <input
                  type="text"
                  className="lbl-filter-input"
                  value={companyFilter}
                  onChange={(e) => {
                    setCompanyFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Company"
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="lbl-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "List Name (A-Z)"}
                </button>

                <button
                  type="button"
                  className="lbl-rect-control"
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
            <div className="lbl-advanced-filter-panel">
              <div className="lbl-af-header">
                <h3 className="lbl-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="lbl-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ×
                </button>
              </div>
              {advancedFilters.length === 0 ? (
                <div className="lbl-af-empty">
                  No advanced filters applied. Add one below.
                </div>
              ) : (
                <div className="lbl-af-list">
                  {advancedFilters.map((af, idx) => (
                    <div key={idx} className="lbl-af-row">
                      <select
                        className="lbl-af-select"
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
                        className="lbl-af-select"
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
                        className="lbl-af-input"
                        value={af.value}
                        onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                        placeholder="Value..."
                      />
                      <button
                        type="button"
                        className="lbl-af-remove"
                        onClick={() => handleRemoveFilter(idx)}
                        title="Remove Filter"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="lbl-af-actions">
                <button type="button" className="lbl-af-add-btn" onClick={handleAddFilter}>
                  + Add a Filter
                </button>
                {(advancedFilters.length > 0 || searchTerm || companyFilter) && (
                  <button type="button" className="lbl-af-clear-btn" onClick={clearAllFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
          )}

          {error && (
            <div style={{ padding: "12px 16px", borderRadius: "6px", background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)", fontSize: "13px" }}>
              {error}
            </div>
          )}

          {/* Table Card */}
          <div className="lbl-table-card">
            <div className="lbl-table-scroll">
              {viewMode === "card" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px", padding: "16px" }}>
                  {paginatedLists.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/leave-block-lists/${item.id}`)}
                      style={{
                        padding: "16px",
                        borderRadius: "8px",
                        border: "1px solid var(--clp-border, #e2e8f0)",
                        background: "var(--clp-card-subtle, #f8fafc)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>
                        {item.leave_block_list_name}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)", marginBottom: "8px" }}>
                        {item.leave_type || "All Leave Types"} · {item.company || "—"}
                      </div>
                      <span className={`lbl-status-badge ${item.applies_to_company ? "yes" : "no"}`}>
                        {item.applies_to_company ? "Applies to Company: Yes" : "Applies to Company: No"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="lbl-kanban-board">
                  {[
                    {
                      label: "Company-wide (Yes)",
                      items: filteredLists.filter((i) => Boolean(i.applies_to_company)),
                    },
                    {
                      label: "Department-specific (No)",
                      items: filteredLists.filter((i) => !i.applies_to_company),
                    },
                  ].map((col) => (
                    <div key={col.label} className="lbl-kanban-column">
                      <div className="lbl-kanban-header">
                        <span>{col.label}</span>
                        <span className="lbl-kanban-count">{col.items.length}</span>
                      </div>
                      <div className="lbl-kanban-cards">
                        {col.items.length === 0 ? (
                          <div style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)", fontSize: "12px" }}>
                            No lists in this group
                          </div>
                        ) : (
                          col.items.map((item) => (
                            <div
                              key={item.id}
                              className="lbl-kanban-card"
                              onClick={() => navigate(`/leave-block-lists/${item.id}`)}
                            >
                              <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--clp-text-primary, #0f172a)", marginBottom: "4px" }}>
                                {item.leave_block_list_name}
                              </div>
                              <div style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)" }}>
                                {item.leave_type || "—"} · {item.company || "—"}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "report" ? (
                filteredLists.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                    {searchTerm ? `No matching lists found for "${searchTerm}"` : "No leave block lists created yet"}
                  </div>
                ) : (
                  <div className="lbl-report-container">
                    <table className="lbl-report-table">
                      <thead>
                        <tr>
                          <th>List Name</th>
                          <th>Leave Type</th>
                          <th>Company</th>
                          <th style={{ textAlign: "center" }}>Applies To Company</th>
                          <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLists.map((item) => (
                          <tr key={item.id} onClick={() => navigate(`/leave-block-lists/${item.id}`)}>
                            <td style={{ fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>
                              {item.leave_block_list_name}
                            </td>
                            <td>{item.leave_type || "—"}</td>
                            <td>{item.company || "—"}</td>
                            <td style={{ textAlign: "center" }}>
                              <span className={`lbl-status-badge ${item.applies_to_company ? "yes" : "no"}`}>
                                {item.applies_to_company ? "Yes" : "No"}
                              </span>
                            </td>
                            <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                              <PermissionGuard doctype="LeaveBlockList" action="delete">
                                <button
                                  type="button"
                                  className="lbl-delete-btn"
                                  onClick={(e) => handleDelete(e, item.id)}
                                  title="Delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </PermissionGuard>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                <table className="lbl-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={paginatedLists.length > 0 && paginatedLists.every((i) => selectedIds.includes(i.id))}
                          onChange={handleSelectAll}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th>List Name</th>
                      <th>Leave Type</th>
                      <th>Company</th>
                      <th style={{ textAlign: "center" }}>Applies To Company</th>
                      <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          Loading leave block lists...
                        </td>
                      </tr>
                    ) : filteredLists.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          {searchTerm
                            ? `No matching lists found for "${searchTerm}"`
                            : "No leave block lists created yet. Create your first leave block list to get started."}
                        </td>
                      </tr>
                    ) : (
                      paginatedLists.map((item) => {
                        const name = item.leave_block_list_name || "LB";
                        const words = name.trim().split(/\s+/);
                        const initials = words.length > 1
                          ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                          : name.slice(0, 2).toUpperCase();
                        return (
                          <tr key={item.id} onClick={() => navigate(`/leave-block-lists/${item.id}`)}>
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(item.id)}
                                onChange={(e) => handleSelectOne(item.id, e)}
                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                              />
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                <span className="lbl-avatar-badge">{initials}</span>
                                <span>{item.leave_block_list_name}</span>
                              </div>
                            </td>
                            <td>{item.leave_type || "—"}</td>
                            <td>{item.company || "—"}</td>
                            <td style={{ textAlign: "center" }}>
                              <span className={`lbl-status-badge ${item.applies_to_company ? "yes" : "no"}`}>
                                {item.applies_to_company ? "Yes" : "No"}
                              </span>
                            </td>
                            <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                              <PermissionGuard doctype="LeaveBlockList" action="delete">
                                <button
                                  type="button"
                                  className="lbl-delete-btn"
                                  onClick={(e) => handleDelete(e, item.id)}
                                  title="Delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </PermissionGuard>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}
            </div>

            <div className="lbl-list-footer">
              <div>
                Showing {paginatedLists.length} of {filteredLists.length} lists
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
          doctype="Leave Block List"
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          discoveredSections={[
            {
              key: "main",
              label: "General Details",
              order: 1,
              columns: 2,
              fields: [
                { fieldname: "leave_block_list_name", label: "Leave Block List Name", fieldtype: "Data", reqd: 1, order: 1 },
                { fieldname: "leave_type", label: "Leave Type", fieldtype: "Select", order: 2 },
                { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", reqd: 1, order: 3 },
                { fieldname: "applies_to_company", label: "Applies To Company", fieldtype: "Check", order: 4 },
              ],
            },
            {
              key: "block_days",
              label: "Block Days",
              order: 2,
              columns: 2,
              fields: [
                { fieldname: "leave_block_list_dates", label: "Block Days", fieldtype: "Table", order: 1 },
              ],
            },
            {
              key: "allow_users",
              label: "Allow Users",
              order: 3,
              columns: 2,
              fields: [
                { fieldname: "leave_block_list_allowed", label: "Allow Users", fieldtype: "Table", order: 1 },
              ],
            },
          ]}
        />
      )}
    </>
  );
};

export default ListLeaveBlockList;
