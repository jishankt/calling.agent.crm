import "../../styles/clp-theme.css";
import React, { useEffect, useState, useMemo, useRef } from "react";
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
  .pt-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .pt-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px 24px;
    overflow: hidden;
  }
  .pt-action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .pt-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .pt-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .pt-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .pt-action-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pt-rect-control {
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
  .pt-rect-control:hover {
    border-color: #cbd5e1;
    background: var(--clp-card-subtle, #f8fafc);
  }
  .pt-icon-btn {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .pt-filter-bar {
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
  .pt-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .pt-filter-input {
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
  .pt-filter-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
  }
  .pt-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
  }
  .pt-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .pt-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .pt-list-table thead th {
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
  .pt-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .pt-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .pt-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .pt-avatar-badge {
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
  .pt-id-badge {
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
  .pt-delete-btn {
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
  .pt-delete-btn:hover {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
  .pt-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 14px;
    padding: 16px;
  }
  .pt-card-item {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .pt-card-item:hover {
    border-color: #93c5fd;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  .pt-kanban-board {
    display: flex;
    gap: 14px;
    padding: 16px;
    overflow-x: auto;
    height: 100%;
    align-items: flex-start;
  }
  .pt-kanban-column {
    flex: 0 0 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  .pt-kanban-col-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-weight: 700;
  }
  .pt-kanban-col-body {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .pt-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    padding: 10px 12px;
    cursor: pointer;
  }
  .pt-report-table-wrap {
    overflow-x: auto;
    width: 100%;
  }
  .pt-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .pt-report-table th {
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 10px 14px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .pt-report-table td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
  }
  .pt-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 14px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
  }
  .pt-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .pt-af-title {
    font-size: 13px;
    font-weight: 700;
    margin: 0;
  }
  .pt-af-close {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: var(--clp-text-secondary, #64748b);
  }
  .pt-af-row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }
  .pt-af-select,
  .pt-af-input {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
  }
  .pt-af-input {
    flex: 1;
    min-width: 150px;
  }
  .pt-af-remove {
    background: none;
    border: 1px solid #fecaca;
    color: #dc2626;
    border-radius: 6px;
    height: 32px;
    padding: 0 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .pt-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
  }
  .pt-af-add-btn {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .pt-af-clear-btn {
    background: transparent;
    border: none;
    color: #dc2626;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .pt-af-apply-btn {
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
  const parts = String(name || "PT").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || "PT").slice(0, 2).toUpperCase();
};

const FILTER_FIELDS = [
  { value: "project_type", label: "Project Type" },
  { value: "description", label: "Description" },
];

const ListProjectType = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [projectTypes, setProjectTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(true);
  const [idFilter, setIdFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("id_desc");
  const [selectedIds, setSelectedIds] = useState([]);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const fetchProjectTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await fetch(`${API_BASE_URL}/project-types/`, { headers });
      if (!response.ok) throw new Error("Failed to fetch data");
      const data = await response.json();
      setProjectTypes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectTypes();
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

  const filteredTypes = useMemo(() => {
    const list = projectTypes.filter((type) => {
      const matchesId = !idFilter.trim() || String(type.id).toLowerCase().includes(idFilter.trim().toLowerCase());
      const matchesSearch =
        !searchTerm.trim() ||
        (type.project_type || "").toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        (type.description && type.description.toLowerCase().includes(searchTerm.trim().toLowerCase()));

      if (!matchesId || !matchesSearch) return false;

      for (const rule of advancedFilters) {
        if (!rule.value) continue;
        const target = String(type[rule.field] || "").toLowerCase();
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
        return (a.project_type || "").localeCompare(b.project_type || "");
      }
      return Number(b.id) - Number(a.id);
    });
  }, [projectTypes, idFilter, searchTerm, advancedFilters, sortBy]);

  const paginated = paginateItems(filteredTypes, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginated.map((t) => t.id));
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

  const handleDelete = async (type, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${type.project_type}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/project-types/${type.id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to delete Project Type");
      setProjectTypes((prev) => prev.filter((item) => item.id !== type.id));
      setSelectedIds((prev) => prev.filter((id) => id !== type.id));
    } catch (err) {
      alert(err.message || "Error deleting Project Type");
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected Project Type(s)?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await Promise.all(
        selectedIds.map((id) => fetch(`${API_BASE_URL}/project-types/${id}`, { method: "DELETE", headers }))
      );
      setProjectTypes((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
      setSelectedIds([]);
    } catch (err) {
      alert(err.message || "Error deleting selected Project Types");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="pt-list-container">
        <div className="pt-list-main">
          {/* Top Action Bar */}
          <div className="pt-action-bar">
            <div className="pt-header-titles">
              <h1 className="pt-page-title">Project Types</h1>
              <span className="pt-page-subtitle">
                Manage and view all project types
              </span>
            </div>

            <div className="pt-action-group">
              <select
                className="pt-rect-control"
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
                className="pt-rect-control pt-icon-btn"
                onClick={fetchProjectTypes}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="pt-rect-control pt-icon-btn"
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
                <button
                  type="button"
                  className="pt-rect-control"
                  style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                  onClick={handleDeleteSelected}
                >
                  <Trash2 size={14} />
                  Delete ({selectedIds.length})
                </button>
              )}

              <button
                type="button"
                className="primary-btn-3d"
                onClick={() => navigate("/project-types/new")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Project Type
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="pt-rect-control pt-icon-btn"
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
            <div className="pt-filter-bar">
              <div className="pt-filter-inputs">
                <input
                  type="text"
                  className="pt-filter-input"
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
                  className="pt-filter-input"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Project Type or Description"
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="pt-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "Project Type (A-Z)"}
                </button>

                <button
                  type="button"
                  className="pt-rect-control"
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
            <div className="pt-advanced-filter-panel">
              <div className="pt-af-header">
                <h3 className="pt-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="pt-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ✕
                </button>
              </div>
              {advancedFilters.map((rule, idx) => (
                <div key={idx} className="pt-af-row">
                  <select
                    className="pt-af-select"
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
                    className="pt-af-select"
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
                    className="pt-af-input"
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
                    className="pt-af-remove"
                    onClick={() => setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="pt-af-actions">
                <button
                  type="button"
                  className="pt-af-add-btn"
                  onClick={() =>
                    setAdvancedFilters((prev) => [
                      ...prev,
                      { field: "project_type", operator: "contains", value: "" },
                    ])
                  }
                >
                  + Add Filter
                </button>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button
                    type="button"
                    className="pt-af-clear-btn"
                    onClick={() => setAdvancedFilters([])}
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    className="pt-af-apply-btn"
                    onClick={() => setShowAdvancedFilters(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Card */}
          <div className="pt-table-card">
            <div className="pt-table-scroll">
              {loading ? (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "48px", gap: "10px", color: "#64748b" }}>
                  <Loader2 className="animate-spin" size={20} color="#2563eb" />
                  <span>Loading Project Types...</span>
                </div>
              ) : filteredTypes.length === 0 ? (
                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                  No Project Types found. Click <strong>Add Project Type</strong> to create one.
                </div>
              ) : viewMode === "card" ? (
                <div className="pt-cards-grid">
                  {paginated.map((type) => (
                    <div
                      key={type.id}
                      className="pt-card-item"
                      onClick={() => navigate(`/project-types/${type.id}`)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span className="pt-avatar-badge">{getInitials(type.project_type)}</span>
                          <strong style={{ fontSize: "14px" }}>{type.project_type}</strong>
                        </div>
                        <span className="pt-id-badge">PT-{type.id}</span>
                      </div>
                      <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary, #64748b)", marginBottom: "10px" }}>
                        {type.description || "No description"}
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          className="pt-delete-btn"
                          onClick={(e) => handleDelete(type, e)}
                          title="Delete Project Type"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="pt-kanban-board">
                  <div className="pt-kanban-column">
                    <div className="pt-kanban-col-header">
                      <span>All Project Types</span>
                      <span className="pt-id-badge">{filteredTypes.length}</span>
                    </div>
                    <div className="pt-kanban-col-body">
                      {filteredTypes.map((type) => (
                        <div
                          key={type.id}
                          className="pt-kanban-card"
                          onClick={() => navigate(`/project-types/${type.id}`)}
                        >
                          <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "4px" }}>
                            {type.project_type}
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)" }}>
                            {type.description || "No description"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : viewMode === "report" ? (
                <div className="pt-report-table-wrap">
                  <table className="pt-report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Project Type</th>
                        <th>Description</th>
                        <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.map((type) => (
                        <tr
                          key={type.id}
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate(`/project-types/${type.id}`)}
                        >
                          <td><span className="pt-id-badge">PT-{type.id}</span></td>
                          <td style={{ fontWeight: 600 }}>{type.project_type}</td>
                          <td>{type.description || "—"}</td>
                          <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="pt-delete-btn"
                              onClick={(e) => handleDelete(type, e)}
                              title="Delete Project Type"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <table className="pt-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={paginated.length > 0 && paginated.every((t) => selectedIds.includes(t.id))}
                          onChange={handleSelectAll}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th>Project Type</th>
                      <th>Description</th>
                      <th>ID</th>
                      <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((type) => (
                      <tr
                        key={type.id}
                        onClick={() => navigate(`/project-types/${type.id}`)}
                      >
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(type.id)}
                            onChange={(e) => handleSelectOne(type.id, e)}
                            style={{ width: "15px", height: "15px", cursor: "pointer" }}
                          />
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                            <span className="pt-avatar-badge">{getInitials(type.project_type)}</span>
                            <span>{type.project_type}</span>
                          </div>
                        </td>
                        <td style={{ color: "var(--clp-text-secondary, #475569)" }}>
                          {type.description || <span style={{ color: "#94a3b8", fontStyle: "italic" }}>No description</span>}
                        </td>
                        <td>
                          <span className="pt-id-badge">PT-{type.id}</span>
                        </td>
                        <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="pt-delete-btn"
                            onClick={(e) => handleDelete(type, e)}
                            title="Delete Project Type"
                          >
                            <Trash2 size={16} />
                          </button>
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
                totalItems={filteredTypes.length}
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
            doctypeName="Project Type"
            baseSections={[
              {
                key: "details",
                label: "Details",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "project_type", label: "Project Type", fieldtype: "Data", reqd: 1, order: 1 },
                  { fieldname: "description", label: "Description", fieldtype: "Text", order: 2 },
                ],
              },
            ]}
          />
        )}
      </div>
    </>
  );
};

export default ListProjectType;
