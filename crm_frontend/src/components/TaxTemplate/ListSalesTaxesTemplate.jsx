import "../../styles/clp-theme.css";
import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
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
  Star,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import CustomizeFormModal from "../CustomizeFormModal";

const listCss = `
  .st-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .st-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px 24px;
    overflow: hidden;
  }
  .st-action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .st-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .st-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .st-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .st-action-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .st-rect-control {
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
  .st-rect-control:hover {
    border-color: #cbd5e1;
    background: var(--clp-card-subtle, #f8fafc);
  }
  .st-icon-btn {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .st-filter-bar {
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
  .st-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .st-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    min-width: 150px;
    outline: none;
  }
  .st-filter-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
  }
  .st-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
  }
  .st-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .st-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .st-list-table thead th {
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
  .st-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .st-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .st-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .st-avatar-badge {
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
  .st-id-badge {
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
  .st-type-pill {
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
  .st-delete-btn {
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
  .st-delete-btn:hover {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
  .st-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
    padding: 16px;
  }
  .st-card-item {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .st-card-item:hover {
    border-color: #93c5fd;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  .st-kanban-board {
    display: flex;
    gap: 14px;
    padding: 16px;
    overflow-x: auto;
    height: 100%;
    align-items: flex-start;
  }
  .st-kanban-column {
    flex: 0 0 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  .st-kanban-col-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-weight: 700;
  }
  .st-kanban-col-body {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .st-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    padding: 10px 12px;
    cursor: pointer;
  }
  .st-report-table-wrap {
    overflow-x: auto;
    width: 100%;
  }
  .st-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .st-report-table th {
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 10px 14px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .st-report-table td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
  }
  .st-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 14px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
  }
  .st-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .st-af-title {
    font-size: 13px;
    font-weight: 700;
    margin: 0;
  }
  .st-af-close {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: var(--clp-text-secondary, #64748b);
  }
  .st-af-row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }
  .st-af-select,
  .st-af-input {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
  }
  .st-af-input {
    flex: 1;
    min-width: 150px;
  }
  .st-af-remove {
    background: none;
    border: 1px solid #fecaca;
    color: #dc2626;
    border-radius: 6px;
    height: 32px;
    padding: 0 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .st-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
  }
  .st-af-add-btn {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .st-af-clear-btn {
    background: transparent;
    border: none;
    color: #dc2626;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .st-af-apply-btn {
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
  const parts = String(name || "ST").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || "ST").slice(0, 2).toUpperCase();
};

const FILTER_FIELDS = [
  { value: "title", label: "Title" },
  { value: "company", label: "Company" },
  { value: "tax_category", label: "Tax Category" },
];

const ListSalesTaxesTemplate = () => {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(true);
  const [idFilter, setIdFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("id_desc");
  const [selectedIds, setSelectedIds] = useState([]);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);

  useEffect(() => {
    fetchTemplates();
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

  const fetchTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token");
      const response = await axios.get(`${API_BASE_URL}/sales-taxes-templates`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setTemplates(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching templates:", err);
      setError(err.response?.data?.detail || "Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = useMemo(() => {
    const list = templates.filter((template) => {
      const matchesId = !idFilter.trim() || String(template.id || "").includes(idFilter.trim());
      const matchesSearch =
        !searchTerm.trim() ||
        (template.title || "").toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        (template.company || "").toLowerCase().includes(searchTerm.trim().toLowerCase());
      const matchesCompany =
        !companyFilter.trim() ||
        (template.company || "").toLowerCase().includes(companyFilter.trim().toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "enabled" && !template.disabled) ||
        (statusFilter === "disabled" && template.disabled);

      if (!matchesId || !matchesSearch || !matchesCompany || !matchesStatus) return false;

      for (const rule of advancedFilters) {
        if (!rule.value) continue;
        const target = String(template[rule.field] || "").toLowerCase();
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
        return (a.title || "").localeCompare(b.title || "");
      }
      return Number(b.id) - Number(a.id);
    });
  }, [templates, idFilter, searchTerm, companyFilter, statusFilter, advancedFilters, sortBy]);

  const paginated = paginateItems(filteredTemplates, __pgPage, __pgSize);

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

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this template?")) return;
    try {
      const token = localStorage.getItem("access_token");
      await axios.delete(`${API_BASE_URL}/sales-taxes-templates/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setTemplates((prev) => prev.filter((item) => item.id !== id));
      setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete template");
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected template(s)?`)) return;
    try {
      const token = localStorage.getItem("access_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await Promise.all(
        selectedIds.map((id) => axios.delete(`${API_BASE_URL}/sales-taxes-templates/${id}`, { headers }))
      );
      setTemplates((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
      setSelectedIds([]);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete selected templates");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="st-list-container">
        <div className="st-list-main">
          {/* Top Action Bar */}
          <div className="st-action-bar">
            <div className="st-header-titles">
              <h1 className="st-page-title">
                {pluralize(getDoctypeAlias("Sales Taxes and Charges Template"))}
              </h1>
              <span className="st-page-subtitle">
                Manage and view all sales taxes and charges templates
              </span>
            </div>

            <div className="st-action-group">
              <select
                className="st-rect-control"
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
                className="st-rect-control st-icon-btn"
                onClick={fetchTemplates}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="st-rect-control st-icon-btn"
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
                  className="st-rect-control"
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
                onClick={() => navigate("/sales-taxes-templates/new")}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Plus size={14} strokeWidth={2.5} />
                      Add Template
                    </span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                className="st-rect-control st-icon-btn"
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
            <div className="st-filter-bar">
              <div className="st-filter-inputs">
                <input
                  type="text"
                  className="st-filter-input"
                  style={{ maxWidth: "110px", minWidth: "90px" }}
                  value={idFilter}
                  onChange={(e) => {
                    setIdFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="ID"
                />
                <input
                  type="text"
                  className="st-filter-input"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Search title or company..."
                />
                <input
                  type="text"
                  className="st-filter-input"
                  value={companyFilter}
                  onChange={(e) => {
                    setCompanyFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Company"
                />
                <select
                  className="st-filter-input"
                  style={{ minWidth: "130px" }}
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    __setPgPage(1);
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="enabled">Enabled</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="st-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "Title (A-Z)"}
                </button>

                <button
                  type="button"
                  className="st-rect-control"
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
            <div className="st-advanced-filter-panel">
              <div className="st-af-header">
                <h3 className="st-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="st-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ✕
                </button>
              </div>
              {advancedFilters.map((rule, idx) => (
                <div key={idx} className="st-af-row">
                  <select
                    className="st-af-select"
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
                    className="st-af-select"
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
                    className="st-af-input"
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
                    className="st-af-remove"
                    onClick={() => setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="st-af-actions">
                <button
                  type="button"
                  className="st-af-add-btn"
                  onClick={() =>
                    setAdvancedFilters((prev) => [
                      ...prev,
                      { field: "title", operator: "contains", value: "" },
                    ])
                  }
                >
                  + Add Filter
                </button>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button
                    type="button"
                    className="st-af-clear-btn"
                    onClick={() => setAdvancedFilters([])}
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    className="st-af-apply-btn"
                    onClick={() => setShowAdvancedFilters(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Card */}
          <div className="st-table-card">
            <div className="st-table-scroll">
              {loading ? (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "48px", gap: "10px", color: "#64748b" }}>
                  <Loader2 className="animate-spin" size={20} color="#2563eb" />
                  <span>Loading templates...</span>
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                  No templates found. Click <strong>Add Template</strong> to create one.
                </div>
              ) : viewMode === "card" ? (
                <div className="st-cards-grid">
                  {paginated.map((template) => (
                    <div
                      key={template.id}
                      className="st-card-item"
                      onClick={() => navigate(`/sales-taxes-templates/${template.id}`)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span className="st-avatar-badge">{getInitials(template.title)}</span>
                          <strong style={{ fontSize: "14px" }}>{template.title}</strong>
                        </div>
                        <span className="st-id-badge">ST-{template.id}</span>
                      </div>
                      <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary, #64748b)", marginBottom: "10px" }}>
                        {template.company || "—"}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span
                          className="st-type-pill"
                          style={
                            template.disabled
                              ? { color: "#dc2626", borderColor: "#fecaca", background: "#fef2f2" }
                              : { color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4" }
                          }
                        >
                          {template.disabled ? "Disabled" : "Enabled"}
                        </span>
                        <button
                          type="button"
                          className="st-delete-btn"
                          onClick={(e) => handleDelete(e, template.id)}
                          title="Delete Template"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="st-kanban-board">
                  {[
                    { label: "Enabled", items: filteredTemplates.filter((t) => !t.disabled), color: "#16a34a" },
                    { label: "Disabled", items: filteredTemplates.filter((t) => t.disabled), color: "#dc2626" },
                  ].map((col) => (
                    <div key={col.label} className="st-kanban-column">
                      <div className="st-kanban-col-header">
                        <span style={{ color: col.color }}>{col.label}</span>
                        <span className="st-id-badge">{col.items.length}</span>
                      </div>
                      <div className="st-kanban-col-body">
                        {col.items.map((template) => (
                          <div
                            key={template.id}
                            className="st-kanban-card"
                            onClick={() => navigate(`/sales-taxes-templates/${template.id}`)}
                          >
                            <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "4px" }}>
                              {template.title}
                            </div>
                            <div style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)" }}>
                              {template.company || "—"}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "report" ? (
                <div className="st-report-table-wrap">
                  <table className="st-report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Company</th>
                        <th>Default</th>
                        <th>Status</th>
                        <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.map((template) => (
                        <tr
                          key={template.id}
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate(`/sales-taxes-templates/${template.id}`)}
                        >
                          <td><span className="st-id-badge">ST-{template.id}</span></td>
                          <td style={{ fontWeight: 600 }}>{template.title}</td>
                          <td>{template.company || "—"}</td>
                          <td>{template.is_default ? "Yes" : "No"}</td>
                          <td>{template.disabled ? "Disabled" : "Enabled"}</td>
                          <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="st-delete-btn"
                              onClick={(e) => handleDelete(e, template.id)}
                              title="Delete Template"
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
                <table className="st-list-table">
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
                      <th>Title</th>
                      <th>Status</th>
                      <th>Default</th>
                      <th>Company</th>
                      <th>ID</th>
                      <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((template) => (
                      <tr
                        key={template.id}
                        onClick={() => navigate(`/sales-taxes-templates/${template.id}`)}
                      >
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(template.id)}
                            onChange={(e) => handleSelectOne(template.id, e)}
                            style={{ width: "15px", height: "15px", cursor: "pointer" }}
                          />
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                            <span className="st-avatar-badge">{getInitials(template.title)}</span>
                            <span>{template.title}</span>
                          </div>
                        </td>
                        <td>
                          <span
                            className="st-type-pill"
                            style={
                              template.disabled
                                ? { color: "#dc2626", borderColor: "#fecaca", background: "#fef2f2" }
                                : { color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4" }
                            }
                          >
                            {template.disabled ? "Disabled" : "Enabled"}
                          </span>
                        </td>
                        <td>
                          {template.is_default ? (
                            <span className="st-type-pill" style={{ color: "#2563eb", borderColor: "#bfdbfe", background: "#eff6ff", gap: "4px" }}>
                              <Star size={12} fill="#2563eb" /> Default
                            </span>
                          ) : (
                            <span style={{ color: "#94a3b8", fontSize: "12px" }}>—</span>
                          )}
                        </td>
                        <td style={{ color: "var(--clp-text-secondary, #475569)" }}>
                          {template.company || "—"}
                        </td>
                        <td>
                          <span className="st-id-badge">ST-{template.id}</span>
                        </td>
                        <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="st-delete-btn"
                            onClick={(e) => handleDelete(e, template.id)}
                            title="Delete Template"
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
                totalItems={filteredTemplates.length}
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
            doctypeName="Sales Taxes and Charges Template"
            baseSections={[
              {
                key: "details",
                label: "Template Details",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "title", label: "Title", fieldtype: "Data", reqd: 1, order: 1 },
                  { fieldname: "company", label: "Company", fieldtype: "Link", options: "Company", reqd: 1, order: 2 },
                  { fieldname: "tax_category", label: "Tax Category", fieldtype: "Link", options: "Tax Category", order: 3 },
                ],
              },
              {
                key: "taxes",
                label: "Sales Taxes and Charges",
                order: 2,
                columns: 2,
                fields: [{ fieldname: "taxes", label: "Sales Taxes and Charges", fieldtype: "Table", order: 1 }],
              },
            ]}
          />
        )}
      </div>
    </>
  );
};

export default ListSalesTaxesTemplate;
