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
  .dc-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .dc-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .dc-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .dc-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dc-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .dc-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .dc-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .dc-rect-control {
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
  .dc-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .dc-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .dc-list-container .primary-btn-3d,
  .dc-list-container .primary-btn-3d .button-outer,
  .dc-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .dc-filter-bar {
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
  .dc-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .dc-filter-input {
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
  .dc-filter-input:focus {
    border-color: #2563eb;
    background: var(--clp-card-bg, #ffffff);
  }
  .dc-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    overflow: hidden;
    min-height: 0;
  }
  .dc-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .dc-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .dc-list-table thead th {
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
  .dc-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .dc-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .dc-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .dc-avatar-badge {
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
  .dc-id-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 4px;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    color: var(--clp-text-secondary, #475569);
    font-size: 12px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .dc-list-table tbody td .dc-doctype-badge,
  .dc-report-table tbody td .dc-doctype-badge,
  .dc-doctype-badge {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: auto !important;
    max-width: none !important;
    height: 24px !important;
    min-height: 24px !important;
    padding: 0 10px !important;
    line-height: 1 !important;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    overflow: visible !important;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #475569);
  }
  .dc-delete-btn {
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
  .dc-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .dc-list-footer {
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
  .dc-kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 16px;
    height: 100%;
    box-sizing: border-box;
  }
  .dc-kanban-column {
    flex: 0 0 300px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
    overflow: hidden;
  }
  .dc-kanban-header {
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
  .dc-kanban-count {
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--clp-text-secondary, #475569);
  }
  .dc-kanban-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
    flex: 1;
  }
  .dc-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 12px 14px;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  }
  .dc-kanban-card:hover {
    transform: translateY(-1px);
    border-color: #2563eb;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
  }
  .dc-report-container {
    padding: 16px;
    overflow-x: auto;
    width: 100%;
    box-sizing: border-box;
  }
  .dc-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .dc-report-table th,
  .dc-report-table td {
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }
  .dc-report-table th {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clp-text-secondary, #64748b);
    background: var(--clp-card-subtle, #f8fafc);
  }
  .dc-report-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .dc-report-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .dc-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  }
  .dc-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .dc-af-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
  }
  .dc-af-close {
    background: transparent;
    border: none;
    color: var(--clp-text-secondary, #64748b);
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
    padding: 2px 6px;
  }
  .dc-af-close:hover {
    color: var(--clp-text-primary, #0f172a);
  }
  .dc-af-empty {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    margin-bottom: 12px;
  }
  .dc-af-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .dc-af-row {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  .dc-af-select,
  .dc-af-input {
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
  .dc-af-input {
    flex: 1;
    min-width: 180px;
  }
  .dc-af-select:focus,
  .dc-af-input:focus {
    border-color: #2563eb;
  }
  .dc-af-remove {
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
  .dc-af-remove:hover {
    background: #ef4444;
    color: #ffffff;
  }
  .dc-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .dc-af-add-btn {
    background: transparent;
    color: #2563eb;
    border: 1px dashed #2563eb;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .dc-af-add-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }
  .dc-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .dc-af-clear-btn:hover {
    text-decoration: underline;
  }
`;

const DashboardChartList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize(15);

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCharts, setSelectedCharts] = useState([]);

  const [viewMode, setViewMode] = useState("table");
  const [idFilter, setIdFilter] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [sortBy, setSortBy] = useState("id_desc");
  const [showFilters, setShowFilters] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const filterFieldOptions = [
    { value: "chartName", label: "Chart Name" },
    { value: "documentType", label: "Document Type" },
    { value: "id", label: "ID" },
  ];

  const operatorOptions = [
    { value: "like", label: "Like / Contains" },
    { value: "not_like", label: "Not Like" },
    { value: "equals", label: "Equals" },
    { value: "not_equals", label: "Not Equals" },
    { value: "in", label: "In (comma separated)" },
    { value: "not_in", label: "Not In" },
    { value: "is", label: "Is" },
    { value: "greater_than", label: "Greater Than" },
    { value: "less_than", label: "Less Than" },
  ];

  const handleAddFilter = () => {
    setAdvancedFilters((prev) => [
      ...prev,
      { field: "chartName", operator: "like", value: "" },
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
    setIdFilter("");
    setNameFilter("");
    setAdvancedFilters([]);
    __setPgPage(1);
  };

  useEffect(() => {
    fetchCharts();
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

  const fetchCharts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/dashboard-charts/`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (response.ok) {
        const data = await response.json();
        setCharts(Array.isArray(data) ? data : []);
      } else {
        console.error("Failed to fetch dashboard charts");
      }
    } catch (error) {
      console.error("Error fetching dashboard charts:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCharts = useMemo(() => {
    let list = [...charts];
    if (idFilter.trim()) {
      const idQ = idFilter.trim().toLowerCase();
      list = list.filter(
        (c) =>
          String(c.id).toLowerCase().includes(idQ) ||
          `dc-${c.id}`.toLowerCase().includes(idQ)
      );
    }
    if (nameFilter.trim()) {
      const q = nameFilter.trim().toLowerCase();
      list = list.filter((c) => (c.chartName || "").toLowerCase().includes(q));
    }
    if (advancedFilters.length > 0) {
      list = list.filter((c) => {
        for (const af of advancedFilters) {
          if (!af.value && af.value !== 0) continue;
          const rawVal =
            af.field === "id"
              ? `DC-${c.id}`
              : c[af.field] !== undefined && c[af.field] !== null
                ? c[af.field]
                : "";
          const entryStr = String(rawVal).toLowerCase();
          const numericId = String(c.id).toLowerCase();
          const filterStr = String(af.value).trim().toLowerCase();
          const filterValues = filterStr
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);

          const matchesEquals =
            af.field === "id"
              ? entryStr === filterStr || numericId === filterStr
              : entryStr === filterStr;
          const matchesLike =
            af.field === "id"
              ? entryStr.includes(filterStr) || numericId.includes(filterStr)
              : entryStr.includes(filterStr);
          const matchesIn =
            af.field === "id"
              ? filterValues.includes(entryStr) || filterValues.includes(numericId)
              : filterValues.includes(entryStr);

          if (af.operator === "equals" && !matchesEquals) return false;
          if (af.operator === "not_equals" && matchesEquals) return false;
          if ((af.operator === "like" || af.operator === "contains") && !matchesLike) return false;
          if (af.operator === "not_like" && matchesLike) return false;
          if (af.operator === "in" && !matchesIn) return false;
          if (af.operator === "not_in" && matchesIn) return false;
          if (af.operator === "is") {
            const hasVal = Boolean(String(c[af.field] ?? "").trim());
            if (filterStr === "set" && !hasVal) return false;
            if (filterStr === "not set" && hasVal) return false;
          }
          if (af.operator === "greater_than") {
            const numEntry = af.field === "id" ? Number(c.id) : parseFloat(rawVal);
            const numFilter = parseFloat(af.value);
            if (!isNaN(numEntry) && !isNaN(numFilter)) {
              if (numEntry <= numFilter) return false;
            } else if (entryStr <= filterStr) {
              return false;
            }
          }
          if (af.operator === "less_than") {
            const numEntry = af.field === "id" ? Number(c.id) : parseFloat(rawVal);
            const numFilter = parseFloat(af.value);
            if (!isNaN(numEntry) && !isNaN(numFilter)) {
              if (numEntry >= numFilter) return false;
            } else if (entryStr >= filterStr) {
              return false;
            }
          }
        }
        return true;
      });
    }
    if (sortBy === "name_asc") {
      list.sort((a, b) => (a.chartName || "").localeCompare(b.chartName || ""));
    } else {
      list.sort((a, b) => b.id - a.id);
    }
    return list;
  }, [charts, idFilter, nameFilter, advancedFilters, sortBy]);

  const paginatedCharts = paginateItems(filteredCharts, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCharts(paginatedCharts.map((c) => c.id));
    } else {
      setSelectedCharts([]);
    }
  };

  const handleSelectChart = (id, e) => {
    e.stopPropagation();
    setSelectedCharts((prev) =>
      prev.includes(id) ? prev.filter((prevId) => prevId !== id) : [...prev, id]
    );
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this chart?")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/dashboard-charts/${id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.ok) {
        setCharts((prev) => prev.filter((c) => c.id !== id));
        setSelectedCharts((prev) => prev.filter((sid) => sid !== id));
      } else {
        alert("Failed to delete chart.");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedCharts.length} selected charts?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await Promise.all(
        selectedCharts.map((id) =>
          fetch(`${API_BASE_URL}/dashboard-charts/${id}`, {
            method: "DELETE",
            headers,
          })
        )
      );
      setCharts((prev) => prev.filter((c) => !selectedCharts.includes(c.id)));
      setSelectedCharts([]);
    } catch (err) {
      console.error("Bulk delete error:", err);
      alert("Error deleting selected charts.");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="dc-list-container">
        <div className="dc-list-main">
          {/* Top Action Bar */}
          <div className="dc-action-bar">
            <div className="dc-header-titles">
              <h1 className="dc-page-title">Dashboard Charts</h1>
              <span className="dc-page-subtitle">
                Manage and view all dashboard charts
              </span>
            </div>

            <div className="dc-action-group">
              <select
                className="dc-rect-control"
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
                className="dc-rect-control dc-icon-btn"
                onClick={fetchCharts}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="dc-rect-control dc-icon-btn"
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

              {selectedCharts.length > 0 && (
                <button
                  type="button"
                  className="dc-rect-control"
                  style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={14} />
                  Delete ({selectedCharts.length})
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => navigate("/dashboard-charts/new")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Dashboard Chart
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="dc-rect-control dc-icon-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                title="Toggle Filters"
              >
                <PanelRight size={15} />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          {showFilters && (
            <div className="dc-filter-bar">
              <div className="dc-filter-inputs">
                <input
                  type="text"
                  className="dc-filter-input"
                  value={idFilter}
                  onChange={(e) => {
                    setIdFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="ID"
                />
                <input
                  type="text"
                  className="dc-filter-input"
                  value={nameFilter}
                  onChange={(e) => {
                    setNameFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Chart Name"
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="dc-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "Chart Name (A-Z)"}
                </button>

                <button
                  type="button"
                  className="dc-rect-control"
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
            <div className="dc-advanced-filter-panel">
              <div className="dc-af-header">
                <h3 className="dc-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="dc-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ×
                </button>
              </div>
              {advancedFilters.length === 0 ? (
                <div className="dc-af-empty">
                  No advanced filters applied. Add one below.
                </div>
              ) : (
                <div className="dc-af-list">
                  {advancedFilters.map((af, idx) => (
                    <div key={idx} className="dc-af-row">
                      <select
                        className="dc-af-select"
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
                        className="dc-af-select"
                        value={af.operator}
                        onChange={(e) => handleFilterChange(idx, "operator", e.target.value)}
                      >
                        {operatorOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {af.operator === "is" ? (
                        <select
                          className="dc-af-input"
                          value={af.value}
                          onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                        >
                          <option value="">Select...</option>
                          <option value="set">set</option>
                          <option value="not set">not set</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          className="dc-af-input"
                          value={af.value}
                          onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                          placeholder="Value..."
                        />
                      )}
                      <button
                        type="button"
                        className="dc-af-remove"
                        onClick={() => handleRemoveFilter(idx)}
                        title="Remove Filter"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="dc-af-actions">
                <button type="button" className="dc-af-add-btn" onClick={handleAddFilter}>
                  + Add a Filter
                </button>
                {(advancedFilters.length > 0 || idFilter || nameFilter) && (
                  <button type="button" className="dc-af-clear-btn" onClick={clearAllFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Table Card */}
          <div className="dc-table-card">
            <div className="dc-table-scroll">
              {viewMode === "card" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px", padding: "16px" }}>
                  {paginatedCharts.map((chart) => (
                    <div
                      key={chart.id}
                      onClick={() => navigate(`/dashboard-charts/${chart.id}`)}
                      style={{
                        padding: "16px",
                        borderRadius: "8px",
                        border: "1px solid var(--clp-border, #e2e8f0)",
                        background: "var(--clp-card-subtle, #f8fafc)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "8px" }}>
                        {chart.chartName || "Unnamed Chart"}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                        <span className="dc-id-badge">DC-{chart.id}</span>
                        <span className="dc-doctype-badge">{chart.documentType || "-"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="dc-kanban-board">
                  {[
                    {
                      label: "Count",
                      items: filteredCharts.filter((c) => (c.chartType || "Count") === "Count"),
                    },
                    {
                      label: "Sum / Average",
                      items: filteredCharts.filter((c) => c.chartType === "Sum" || c.chartType === "Average"),
                    },
                    {
                      label: "Group By / Other",
                      items: filteredCharts.filter(
                        (c) =>
                          c.chartType &&
                          !["Count", "Sum", "Average"].includes(c.chartType)
                      ),
                    },
                  ].map((col) => (
                    <div key={col.label} className="dc-kanban-column">
                      <div className="dc-kanban-header">
                        <span>{col.label}</span>
                        <span className="dc-kanban-count">{col.items.length}</span>
                      </div>
                      <div className="dc-kanban-cards">
                        {col.items.length === 0 ? (
                          <div style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)", fontSize: "12px" }}>
                            No charts in this group
                          </div>
                        ) : (
                          col.items.map((chart) => (
                            <div
                              key={chart.id}
                              className="dc-kanban-card"
                              onClick={() => navigate(`/dashboard-charts/${chart.id}`)}
                            >
                              <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--clp-text-primary, #0f172a)", marginBottom: "8px" }}>
                                {chart.chartName || "Unnamed Chart"}
                              </div>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span className="dc-id-badge">DC-{chart.id}</span>
                                <span className="dc-doctype-badge">{chart.documentType || "-"}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "report" ? (
                filteredCharts.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                    No dashboard charts found. Create one to get started!
                  </div>
                ) : (
                  <div className="dc-report-container">
                    <table className="dc-report-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Chart Name</th>
                          <th>Document Type</th>
                          <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCharts.map((chart) => (
                          <tr
                            key={chart.id}
                            onClick={() => navigate(`/dashboard-charts/${chart.id}`)}
                          >
                            <td>
                              <span className="dc-id-badge">DC-{chart.id}</span>
                            </td>
                            <td style={{ fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>
                              {chart.chartName || "Unnamed Chart"}
                            </td>
                            <td>
                              <span className="dc-doctype-badge">{chart.documentType || "-"}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                type="button"
                                className="dc-delete-btn"
                                onClick={(e) => handleDelete(chart.id, e)}
                                title="Delete Chart"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                <table className="dc-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={paginatedCharts.length > 0 && paginatedCharts.every((c) => selectedCharts.includes(c.id))}
                          onChange={handleSelectAll}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th>Chart Name</th>
                      <th>Document Type</th>
                      <th>ID</th>
                      <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={5} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          Loading dashboard charts...
                        </td>
                      </tr>
                    ) : filteredCharts.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          No dashboard charts found. Create one to get started!
                        </td>
                      </tr>
                    ) : (
                      paginatedCharts.map((chart) => {
                        const title = chart.chartName || "Unnamed Chart";
                        const words = title.trim().split(/\s+/);
                        const initials = words.length > 1
                          ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                          : title.slice(0, 2).toUpperCase();
                        return (
                          <tr key={chart.id} onClick={() => navigate(`/dashboard-charts/${chart.id}`)}>
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedCharts.includes(chart.id)}
                                onChange={(e) => handleSelectChart(chart.id, e)}
                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                              />
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                <span className="dc-avatar-badge">{initials}</span>
                                <span>{title}</span>
                              </div>
                            </td>
                            <td>
                              <span className="dc-doctype-badge">{chart.documentType || "-"}</span>
                            </td>
                            <td>
                              <span className="dc-id-badge">DC-{chart.id}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                type="button"
                                className="dc-delete-btn"
                                onClick={(e) => handleDelete(chart.id, e)}
                                title="Delete Chart"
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

            <div className="dc-list-footer">
              <div>
                Showing {paginatedCharts.length} of {filteredCharts.length} charts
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
          doctype="Dashboard Chart"
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          discoveredSections={[
            {
              key: "main",
              label: "Chart Details",
              order: 1,
              columns: 2,
              fields: [
                { fieldname: "chartName", label: "Chart Name", fieldtype: "Data", reqd: 1, order: 1 },
                { fieldname: "chartType", label: "Chart Type", fieldtype: "Select", order: 2 },
                { fieldname: "documentType", label: "Document Type", fieldtype: "Link", order: 3 },
                { fieldname: "timespan", label: "Timespan", fieldtype: "Select", order: 4 },
                { fieldname: "timeInterval", label: "Time Interval", fieldtype: "Select", order: 5 },
                { fieldname: "type", label: "Type", fieldtype: "Select", order: 6 },
                { fieldname: "currency", label: "Currency", fieldtype: "Link", order: 7 },
                { fieldname: "isStandard", label: "Is Standard", fieldtype: "Check", order: 8 },
                { fieldname: "isPublic", label: "Is Public", fieldtype: "Check", order: 9 },
              ],
            },
            {
              key: "filters",
              label: "Filters",
              order: 2,
              columns: 2,
              fields: [
                { fieldname: "filters", label: "Filters", fieldtype: "Table", order: 1 },
              ],
            },
            {
              key: "chart_options",
              label: "Chart Options",
              order: 3,
              columns: 2,
              fields: [
                { fieldname: "color", label: "Color", fieldtype: "Data", order: 1 },
              ],
            },
            {
              key: "roles",
              label: "Roles",
              order: 4,
              columns: 2,
              fields: [
                { fieldname: "roles", label: "Roles", fieldtype: "Table", order: 1 },
              ],
            },
          ]}
        />
      )}
    </>
  );
};

export default DashboardChartList;
