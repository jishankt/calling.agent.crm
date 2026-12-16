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
  .cd-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .cd-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .cd-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
  }
  .cd-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .cd-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .cd-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .cd-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
  }
  .cd-rect-control {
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
  .cd-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .cd-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .cd-list-container .primary-btn-3d,
  .cd-list-container .primary-btn-3d .button-outer,
  .cd-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .cd-filter-bar {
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
  .cd-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .cd-filter-input {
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
  .cd-filter-input:focus {
    border-color: #2563eb;
    background: var(--clp-card-bg, #ffffff);
  }
  .cd-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px !important;
    overflow: hidden;
    min-height: 0;
  }
  .cd-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .cd-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .cd-list-table thead th {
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
  .cd-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .cd-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .cd-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .cd-avatar-badge {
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
  .cd-id-badge {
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
  .cd-std-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-subtle, #f1f5f9);
    color: var(--clp-text-secondary, #475569);
  }
  .cd-std-badge.yes {
    background: rgba(37, 99, 235, 0.08);
    border-color: rgba(37, 99, 235, 0.25);
    color: #2563eb;
  }
  .cd-delete-btn {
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
  .cd-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
  .cd-list-footer {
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
  .cd-kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding: 16px;
    height: 100%;
    box-sizing: border-box;
  }
  .cd-kanban-column {
    flex: 0 0 300px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
    overflow: hidden;
  }
  .cd-kanban-header {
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
  .cd-kanban-count {
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #e2e8f0);
    padding: 2px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    color: var(--clp-text-secondary, #475569);
  }
  .cd-kanban-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow-y: auto;
    flex: 1;
  }
  .cd-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 12px 14px;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  }
  .cd-kanban-card:hover {
    transform: translateY(-1px);
    border-color: #2563eb;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
  }
  .cd-report-container {
    padding: 16px;
    overflow-x: auto;
    width: 100%;
    box-sizing: border-box;
  }
  .cd-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .cd-report-table th,
  .cd-report-table td {
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }
  .cd-report-table th {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clp-text-secondary, #64748b);
    background: var(--clp-card-subtle, #f8fafc);
  }
  .cd-report-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .cd-report-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .cd-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  }
  .cd-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .cd-af-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
  }
  .cd-af-close {
    background: transparent;
    border: none;
    color: var(--clp-text-secondary, #64748b);
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
    padding: 2px 6px;
  }
  .cd-af-close:hover {
    color: var(--clp-text-primary, #0f172a);
  }
  .cd-af-empty {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    margin-bottom: 12px;
  }
  .cd-af-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 14px;
  }
  .cd-af-row {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  .cd-af-select,
  .cd-af-input {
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
  .cd-af-input {
    flex: 1;
    min-width: 180px;
  }
  .cd-af-select:focus,
  .cd-af-input:focus {
    border-color: #2563eb;
  }
  .cd-af-remove {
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
  .cd-af-remove:hover {
    background: #ef4444;
    color: #ffffff;
  }
  .cd-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .cd-af-add-btn {
    background: transparent;
    color: #2563eb;
    border: 1px dashed #2563eb;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .cd-af-add-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }
  .cd-af-clear-btn {
    background: transparent;
    color: #ef4444;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .cd-af-clear-btn:hover {
    text-decoration: underline;
  }
`;

const CustomDashboardList = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize(15);

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [dashboards, setDashboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDashboards, setSelectedDashboards] = useState([]);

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
    { value: "dashboardName", label: "Dashboard Name" },
    { value: "id", label: "ID" },
    { value: "isStandard", label: "Is Standard" },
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
      { field: "dashboardName", operator: "like", value: "" },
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
    fetchDashboards();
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

  const fetchDashboards = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/custom-dashboards/`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (response.ok) {
        const data = await response.json();
        setDashboards(Array.isArray(data) ? data : []);
      } else {
        console.error("Failed to fetch custom dashboards");
      }
    } catch (error) {
      console.error("Error fetching custom dashboards:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDashboards = useMemo(() => {
    let list = [...dashboards];
    if (idFilter.trim()) {
      const idQ = idFilter.trim().toLowerCase();
      list = list.filter(
        (d) =>
          String(d.id).toLowerCase().includes(idQ) ||
          `cd-${d.id}`.toLowerCase().includes(idQ)
      );
    }
    if (nameFilter.trim()) {
      const q = nameFilter.trim().toLowerCase();
      list = list.filter((d) => (d.dashboardName || "").toLowerCase().includes(q));
    }
    if (advancedFilters.length > 0) {
      list = list.filter((d) => {
        for (const af of advancedFilters) {
          if (!af.value && af.value !== 0) continue;
          let rawVal = "";
          if (af.field === "id") {
            rawVal = `CD-${d.id}`;
          } else if (af.field === "isStandard") {
            rawVal = d.isStandard ? "Yes" : "No";
          } else {
            rawVal = d[af.field] !== undefined && d[af.field] !== null ? d[af.field] : "";
          }
          const entryStr = String(rawVal).toLowerCase();
          const numericId = String(d.id).toLowerCase();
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
            const hasVal = Boolean(String(d[af.field] ?? "").trim());
            if (filterStr === "set" && !hasVal) return false;
            if (filterStr === "not set" && hasVal) return false;
          }
          if (af.operator === "greater_than") {
            const numEntry = af.field === "id" ? Number(d.id) : parseFloat(rawVal);
            const numFilter = parseFloat(af.value);
            if (!isNaN(numEntry) && !isNaN(numFilter)) {
              if (numEntry <= numFilter) return false;
            } else if (entryStr <= filterStr) {
              return false;
            }
          }
          if (af.operator === "less_than") {
            const numEntry = af.field === "id" ? Number(d.id) : parseFloat(rawVal);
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
      list.sort((a, b) => (a.dashboardName || "").localeCompare(b.dashboardName || ""));
    } else {
      list.sort((a, b) => b.id - a.id);
    }
    return list;
  }, [dashboards, idFilter, nameFilter, advancedFilters, sortBy]);

  const paginatedDashboards = paginateItems(filteredDashboards, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedDashboards(paginatedDashboards.map((d) => d.id));
    } else {
      setSelectedDashboards([]);
    }
  };

  const handleSelectDashboard = (id, e) => {
    e.stopPropagation();
    setSelectedDashboards((prev) =>
      prev.includes(id) ? prev.filter((prevId) => prevId !== id) : [...prev, id]
    );
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this dashboard?")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/custom-dashboards/${id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.ok) {
        setDashboards((prev) => prev.filter((d) => d.id !== id));
        setSelectedDashboards((prev) => prev.filter((sid) => sid !== id));
      } else {
        alert("Failed to delete dashboard.");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedDashboards.length} selected dashboards?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await Promise.all(
        selectedDashboards.map((id) =>
          fetch(`${API_BASE_URL}/custom-dashboards/${id}`, {
            method: "DELETE",
            headers,
          })
        )
      );
      setDashboards((prev) => prev.filter((d) => !selectedDashboards.includes(d.id)));
      setSelectedDashboards([]);
    } catch (err) {
      console.error("Bulk delete error:", err);
      alert("Error deleting selected dashboards.");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="cd-list-container">
        <div className="cd-list-main">
          {/* Top Action Bar */}
          <div className="cd-action-bar">
            <div className="cd-header-titles">
              <h1 className="cd-page-title">Custom Dashboards</h1>
              <span className="cd-page-subtitle">
                Manage and view all custom dashboards
              </span>
            </div>

            <div className="cd-action-group">
              <select
                className="cd-rect-control"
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
                className="cd-rect-control cd-icon-btn"
                onClick={fetchDashboards}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="cd-rect-control cd-icon-btn"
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

              {selectedDashboards.length > 0 && (
                <button
                  type="button"
                  className="cd-rect-control"
                  style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={14} />
                  Delete ({selectedDashboards.length})
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => navigate("/custom-dashboards/new")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Dashboard
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="cd-rect-control cd-icon-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                title="Toggle Filters"
              >
                <PanelRight size={15} />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          {showFilters && (
            <div className="cd-filter-bar">
              <div className="cd-filter-inputs">
                <input
                  type="text"
                  className="cd-filter-input"
                  value={idFilter}
                  onChange={(e) => {
                    setIdFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="ID"
                />
                <input
                  type="text"
                  className="cd-filter-input"
                  value={nameFilter}
                  onChange={(e) => {
                    setNameFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Dashboard Name"
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="cd-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "Dashboard Name (A-Z)"}
                </button>

                <button
                  type="button"
                  className="cd-rect-control"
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
            <div className="cd-advanced-filter-panel">
              <div className="cd-af-header">
                <h3 className="cd-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="cd-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ×
                </button>
              </div>
              {advancedFilters.length === 0 ? (
                <div className="cd-af-empty">
                  No advanced filters applied. Add one below.
                </div>
              ) : (
                <div className="cd-af-list">
                  {advancedFilters.map((af, idx) => (
                    <div key={idx} className="cd-af-row">
                      <select
                        className="cd-af-select"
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
                        className="cd-af-select"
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
                          className="cd-af-input"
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
                          className="cd-af-input"
                          value={af.value}
                          onChange={(e) => handleFilterChange(idx, "value", e.target.value)}
                          placeholder="Value..."
                        />
                      )}
                      <button
                        type="button"
                        className="cd-af-remove"
                        onClick={() => handleRemoveFilter(idx)}
                        title="Remove Filter"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="cd-af-actions">
                <button type="button" className="cd-af-add-btn" onClick={handleAddFilter}>
                  + Add a Filter
                </button>
                {(advancedFilters.length > 0 || idFilter || nameFilter) && (
                  <button type="button" className="cd-af-clear-btn" onClick={clearAllFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Table Card */}
          <div className="cd-table-card">
            <div className="cd-table-scroll">
              {viewMode === "card" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px", padding: "16px" }}>
                  {paginatedDashboards.map((dashboard) => (
                    <div
                      key={dashboard.id}
                      onClick={() => navigate(`/custom-dashboards/${dashboard.id}`)}
                      style={{
                        padding: "16px",
                        borderRadius: "8px",
                        border: "1px solid var(--clp-border, #e2e8f0)",
                        background: "var(--clp-card-subtle, #f8fafc)",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "8px" }}>
                        {dashboard.dashboardName || "Unnamed Dashboard"}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                        <span className="cd-id-badge">CD-{dashboard.id}</span>
                        <span className={`cd-std-badge ${dashboard.isStandard ? "yes" : ""}`}>
                          {dashboard.isStandard ? "Standard" : "Custom"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="cd-kanban-board">
                  {[
                    {
                      label: "Standard",
                      items: filteredDashboards.filter((d) => Boolean(d.isStandard)),
                    },
                    {
                      label: "Custom",
                      items: filteredDashboards.filter((d) => !d.isStandard),
                    },
                  ].map((col) => (
                    <div key={col.label} className="cd-kanban-column">
                      <div className="cd-kanban-header">
                        <span>{col.label}</span>
                        <span className="cd-kanban-count">{col.items.length}</span>
                      </div>
                      <div className="cd-kanban-cards">
                        {col.items.length === 0 ? (
                          <div style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)", fontSize: "12px" }}>
                            No dashboards in this group
                          </div>
                        ) : (
                          col.items.map((dashboard) => (
                            <div
                              key={dashboard.id}
                              className="cd-kanban-card"
                              onClick={() => navigate(`/custom-dashboards/${dashboard.id}`)}
                            >
                              <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--clp-text-primary, #0f172a)", marginBottom: "8px" }}>
                                {dashboard.dashboardName || "Unnamed Dashboard"}
                              </div>
                              <span className="cd-id-badge">CD-{dashboard.id}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "report" ? (
                filteredDashboards.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                    No custom dashboards found. Create one to get started!
                  </div>
                ) : (
                  <div className="cd-report-container">
                    <table className="cd-report-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Dashboard Name</th>
                          <th>Is Standard</th>
                          <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDashboards.map((dashboard) => (
                          <tr
                            key={dashboard.id}
                            onClick={() => navigate(`/custom-dashboards/${dashboard.id}`)}
                          >
                            <td>
                              <span className="cd-id-badge">CD-{dashboard.id}</span>
                            </td>
                            <td style={{ fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>
                              {dashboard.dashboardName || "Unnamed Dashboard"}
                            </td>
                            <td>
                              <span className={`cd-std-badge ${dashboard.isStandard ? "yes" : ""}`}>
                                {dashboard.isStandard ? "Yes" : "No"}
                              </span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                type="button"
                                className="cd-delete-btn"
                                onClick={(e) => handleDelete(dashboard.id, e)}
                                title="Delete Dashboard"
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
                <table className="cd-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={paginatedDashboards.length > 0 && paginatedDashboards.every((d) => selectedDashboards.includes(d.id))}
                          onChange={handleSelectAll}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th>Dashboard Name</th>
                      <th>Is Standard</th>
                      <th>ID</th>
                      <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={5} style={{ padding: "36px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          Loading custom dashboards...
                        </td>
                      </tr>
                    ) : filteredDashboards.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: "40px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                          No custom dashboards found. Create one to get started!
                        </td>
                      </tr>
                    ) : (
                      paginatedDashboards.map((dashboard) => {
                        const title = dashboard.dashboardName || "Unnamed Dashboard";
                        const words = title.trim().split(/\s+/);
                        const initials = words.length > 1
                          ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                          : title.slice(0, 2).toUpperCase();
                        return (
                          <tr key={dashboard.id} onClick={() => navigate(`/custom-dashboards/${dashboard.id}`)}>
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedDashboards.includes(dashboard.id)}
                                onChange={(e) => handleSelectDashboard(dashboard.id, e)}
                                style={{ width: "15px", height: "15px", cursor: "pointer" }}
                              />
                            </td>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                                <span className="cd-avatar-badge">{initials}</span>
                                <span>{title}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`cd-std-badge ${dashboard.isStandard ? "yes" : ""}`}>
                                {dashboard.isStandard ? "Yes" : "No"}
                              </span>
                            </td>
                            <td>
                              <span className="cd-id-badge">CD-{dashboard.id}</span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <button
                                type="button"
                                className="cd-delete-btn"
                                onClick={(e) => handleDelete(dashboard.id, e)}
                                title="Delete Dashboard"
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

            <div className="cd-list-footer">
              <div>
                Showing {paginatedDashboards.length} of {filteredDashboards.length} dashboards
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
          doctype="Custom Dashboard"
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          discoveredSections={[
            {
              key: "main",
              label: "Dashboard Details",
              order: 1,
              columns: 2,
              fields: [
                { fieldname: "dashboardName", label: "Dashboard Name", fieldtype: "Data", reqd: 1, order: 1 },
                { fieldname: "isDefault", label: "Is Default", fieldtype: "Check", reqd: 0, order: 2 },
                { fieldname: "isStandard", label: "Is Standard", fieldtype: "Check", reqd: 0, order: 3 },
              ],
            },
            {
              key: "charts",
              label: "Charts",
              order: 2,
              columns: 2,
              fields: [
                { fieldname: "charts", label: "Charts", fieldtype: "Table", order: 1 },
              ],
            },
            {
              key: "chart_options",
              label: "Chart Options",
              order: 3,
              columns: 2,
              fields: [
                { fieldname: "chartOptions", label: "Chart Options", fieldtype: "Text", order: 1 },
              ],
            },
            {
              key: "cards",
              label: "Cards",
              order: 4,
              columns: 2,
              fields: [
                { fieldname: "cards", label: "Cards", fieldtype: "Table", order: 1 },
              ],
            },
          ]}
        />
      )}
    </>
  );
};

export default CustomDashboardList;
