import "../../styles/clp-theme.css";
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
  Star,
  CheckCircle2,
  XCircle,
  Eye,
  Loader2,
} from "lucide-react";
import {
  fetchLetterHeads,
  fetchCompanies,
  deleteLetterHead,
  setDefaultLetterHead,
  updateLetterHead,
} from "../../services/letterHeadService";
import PermissionGuard from "../PermissionGuard";
import LetterHeadPreview from "./LetterHeadPreview";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import CustomizeFormModal from "../CustomizeFormModal";

const listCss = `
  .lh-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .lh-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: 20px 24px;
    overflow: hidden;
  }
  .lh-action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .lh-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .lh-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .lh-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .lh-action-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .lh-rect-control {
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
  .lh-rect-control:hover {
    border-color: #cbd5e1;
    background: var(--clp-card-subtle, #f8fafc);
  }
  .lh-icon-btn {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .lh-filter-bar {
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
  .lh-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .lh-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    min-width: 160px;
    outline: none;
  }
  .lh-filter-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.12);
  }
  .lh-table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
  }
  .lh-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .lh-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .lh-list-table thead th {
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
  .lh-list-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
    font-size: 14px;
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }
  .lh-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .lh-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .lh-avatar-badge {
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
  .lh-id-badge {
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
  .lh-type-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    text-transform: capitalize;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #475569);
    white-space: nowrap;
  }
  .lh-delete-btn {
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
  .lh-delete-btn:hover {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
  .lh-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
    padding: 16px;
  }
  .lh-card-item {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 16px;
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: box-shadow 0.15s ease, border-color 0.15s ease;
  }
  .lh-card-item:hover {
    border-color: #93c5fd;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }
  .lh-kanban-board {
    display: flex;
    gap: 14px;
    padding: 16px;
    overflow-x: auto;
    height: 100%;
    align-items: flex-start;
  }
  .lh-kanban-column {
    flex: 0 0 290px;
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  .lh-kanban-col-header {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12.5px;
    font-weight: 700;
  }
  .lh-kanban-col-body {
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    overflow-y: auto;
  }
  .lh-kanban-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px;
    padding: 10px 12px;
    cursor: pointer;
  }
  .lh-report-table-wrap {
    overflow-x: auto;
    width: 100%;
  }
  .lh-report-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .lh-report-table th {
    background: var(--clp-card-subtle, #f8fafc);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 10px 14px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--clp-text-secondary, #64748b);
  }
  .lh-report-table td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
  }
  .lh-advanced-filter-panel {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    padding: 14px 16px;
    margin-bottom: 14px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
  }
  .lh-af-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  .lh-af-title {
    font-size: 13px;
    font-weight: 700;
    margin: 0;
  }
  .lh-af-close {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: var(--clp-text-secondary, #64748b);
  }
  .lh-af-row {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }
  .lh-af-select,
  .lh-af-input {
    height: 32px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-input-bg, #ffffff);
    color: var(--clp-text-primary, #0f172a);
    font-size: 12.5px;
  }
  .lh-af-input {
    flex: 1;
    min-width: 150px;
  }
  .lh-af-remove {
    background: none;
    border: 1px solid #fecaca;
    color: #dc2626;
    border-radius: 6px;
    height: 32px;
    padding: 0 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .lh-af-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
  }
  .lh-af-add-btn {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #cbd5e1);
    border-radius: 6px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .lh-af-clear-btn {
    background: transparent;
    border: none;
    color: #dc2626;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .lh-af-apply-btn {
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
  const parts = String(name || "LH").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || "LH").slice(0, 2).toUpperCase();
};

const FILTER_FIELDS = [
  { value: "letter_head_name", label: "Letter Head Name" },
  { value: "company_name", label: "Company" },
  { value: "header_type", label: "Header Type" },
  { value: "footer_type", label: "Footer Type" },
];

export default function LetterHeadList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [letterHeads, setLetterHeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(true);
  const [idFilter, setIdFilter] = useState("");
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("id_desc");
  const [selectedIds, setSelectedIds] = useState([]);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState([]);
  const [previewItem, setPreviewItem] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [lhData, compData] = await Promise.all([fetchLetterHeads(), fetchCompanies()]);
      setLetterHeads(Array.isArray(lhData) ? lhData : []);
      setCompanies(Array.isArray(compData) ? compData : []);
    } catch (err) {
      setError(err.message || "Failed to load Letter Heads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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

  const companyMap = useMemo(() => {
    const m = {};
    companies.forEach((c) => {
      m[String(c.id)] = c.company_name || c.name || c.id;
    });
    return m;
  }, [companies]);

  const filtered = useMemo(() => {
    const list = letterHeads.filter((lh) => {
      const compName = lh.company_id ? companyMap[String(lh.company_id)] || String(lh.company_id) : "All Companies";
      const matchesId = !idFilter.trim() || String(lh.id).toLowerCase().includes(idFilter.trim().toLowerCase());
      const matchesSearch = !search.trim() || (lh.letter_head_name || "").toLowerCase().includes(search.trim().toLowerCase());
      const matchesCompany = !companyFilter || String(lh.company_id || "") === String(companyFilter);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "enabled" && !lh.is_disabled) ||
        (statusFilter === "disabled" && lh.is_disabled);

      if (!matchesId || !matchesSearch || !matchesCompany || !matchesStatus) return false;

      for (const rule of advancedFilters) {
        if (!rule.value) continue;
        const fieldVal =
          rule.field === "company_name"
            ? compName
            : String(lh[rule.field] || "");
        const target = fieldVal.toLowerCase();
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
        return (a.letter_head_name || "").localeCompare(b.letter_head_name || "");
      }
      return Number(b.id) - Number(a.id);
    });
  }, [letterHeads, companyMap, idFilter, search, companyFilter, statusFilter, advancedFilters, sortBy]);

  const paginated = paginateItems(filtered, __pgPage, __pgSize);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(paginated.map((lh) => lh.id));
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

  const handleSetDefault = async (lh, e) => {
    e.stopPropagation();
    try {
      await setDefaultLetterHead(lh.id);
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to set default Letter Head");
    }
  };

  const handleToggleDisable = async (lh, e) => {
    e.stopPropagation();
    try {
      await updateLetterHead(lh.id, {
        ...lh,
        is_disabled: !lh.is_disabled,
        is_default: !lh.is_disabled ? false : lh.is_default,
      });
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to update status");
    }
  };

  const handleDelete = async (lh, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${lh.letter_head_name}"?`)) return;
    try {
      await deleteLetterHead(lh.id);
      setLetterHeads((prev) => prev.filter((item) => item.id !== lh.id));
      setSelectedIds((prev) => prev.filter((id) => id !== lh.id));
    } catch (err) {
      alert(err.message || "Failed to delete Letter Head");
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected Letter Head(s)?`)) return;
    try {
      await Promise.all(selectedIds.map((id) => deleteLetterHead(id)));
      setLetterHeads((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
      setSelectedIds([]);
    } catch (err) {
      alert(err.message || "Failed to delete selected Letter Heads");
    }
  };

  return (
    <>
      <style>{listCss}</style>
      <div className="lh-list-container">
        <div className="lh-list-main">
          {/* Top Action Bar */}
          <div className="lh-action-bar">
            <div className="lh-header-titles">
              <h1 className="lh-page-title">Letter Heads</h1>
              <span className="lh-page-subtitle">
                Manage reusable company headers and footers for Print Formats and PDFs
              </span>
            </div>

            <div className="lh-action-group">
              <select
                className="lh-rect-control"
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
                className="lh-rect-control lh-icon-btn"
                onClick={loadData}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="lh-rect-control lh-icon-btn"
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
                <PermissionGuard doctype="LetterHead" action="delete">
                  <button
                    type="button"
                    className="lh-rect-control"
                    style={{ background: "#dc2626", borderColor: "#dc2626", color: "#ffffff" }}
                    onClick={handleDeleteSelected}
                  >
                    <Trash2 size={14} />
                    Delete ({selectedIds.length})
                  </button>
                </PermissionGuard>
              )}

              <PermissionGuard doctype="LetterHead" action="create">
                <button
                  type="button"
                  className="primary-btn-3d"
                  onClick={() => navigate("/letter-head/new")}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Plus size={14} strokeWidth={2.5} />
                        Add Letter Head
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>

              <button
                type="button"
                className="lh-rect-control lh-icon-btn"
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
            <div className="lh-filter-bar">
              <div className="lh-filter-inputs">
                <input
                  type="text"
                  className="lh-filter-input"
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
                  className="lh-filter-input"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Letter Head Name"
                />
                <select
                  className="lh-filter-input"
                  value={companyFilter}
                  onChange={(e) => {
                    setCompanyFilter(e.target.value);
                    __setPgPage(1);
                  }}
                >
                  <option value="">All Companies</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.company_name || c.name}</option>
                  ))}
                </select>
                <select
                  className="lh-filter-input"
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
                  className="lh-rect-control"
                  onClick={() => setSortBy((prev) => (prev === "id_desc" ? "name_asc" : "id_desc"))}
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "id_desc" ? "Last Updated On" : "Name (A-Z)"}
                </button>

                <button
                  type="button"
                  className="lh-rect-control"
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
            <div className="lh-advanced-filter-panel">
              <div className="lh-af-header">
                <h3 className="lh-af-title">Advanced Filters</h3>
                <button
                  type="button"
                  className="lh-af-close"
                  onClick={() => setShowAdvancedFilters(false)}
                >
                  ✕
                </button>
              </div>
              {advancedFilters.map((rule, idx) => (
                <div key={idx} className="lh-af-row">
                  <select
                    className="lh-af-select"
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
                    className="lh-af-select"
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
                    className="lh-af-input"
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
                    className="lh-af-remove"
                    onClick={() => setAdvancedFilters((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="lh-af-actions">
                <button
                  type="button"
                  className="lh-af-add-btn"
                  onClick={() =>
                    setAdvancedFilters((prev) => [
                      ...prev,
                      { field: "letter_head_name", operator: "contains", value: "" },
                    ])
                  }
                >
                  + Add Filter
                </button>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button
                    type="button"
                    className="lh-af-clear-btn"
                    onClick={() => setAdvancedFilters([])}
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    className="lh-af-apply-btn"
                    onClick={() => setShowAdvancedFilters(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Card */}
          <div className="lh-table-card">
            <div className="lh-table-scroll">
              {loading ? (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "48px", gap: "10px", color: "#64748b" }}>
                  <Loader2 className="animate-spin" size={20} color="#2563eb" />
                  <span>Loading Letter Heads...</span>
                </div>
              ) : filtered.length === 0 ? (
                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary, #64748b)" }}>
                  No Letter Heads found. Click <strong>Add Letter Head</strong> to create one.
                </div>
              ) : viewMode === "card" ? (
                <div className="lh-cards-grid">
                  {paginated.map((lh) => (
                    <div
                      key={lh.id}
                      className="lh-card-item"
                      onClick={() => navigate(`/letter-head/edit/${lh.id}`)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span className="lh-avatar-badge">{getInitials(lh.letter_head_name)}</span>
                          <strong style={{ fontSize: "14px" }}>{lh.letter_head_name}</strong>
                        </div>
                        <span className="lh-id-badge">LH-{lh.id}</span>
                      </div>
                      <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary, #64748b)", marginBottom: "10px" }}>
                        {lh.company_id ? companyMap[String(lh.company_id)] || lh.company_id : "All Companies"}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <span className="lh-type-pill">{lh.header_type}</span>
                          {lh.is_default && (
                            <span className="lh-type-pill" style={{ color: "#2563eb", borderColor: "#bfdbfe", background: "#eff6ff" }}>
                              Default
                            </span>
                          )}
                        </div>
                        <PermissionGuard doctype="LetterHead" action="delete">
                          <button
                            type="button"
                            className="lh-delete-btn"
                            onClick={(e) => handleDelete(lh, e)}
                            title="Delete Letter Head"
                          >
                            <Trash2 size={15} />
                          </button>
                        </PermissionGuard>
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="lh-kanban-board">
                  {[
                    { label: "Enabled", items: filtered.filter((lh) => !lh.is_disabled), color: "#16a34a" },
                    { label: "Disabled", items: filtered.filter((lh) => lh.is_disabled), color: "#dc2626" },
                  ].map((col) => (
                    <div key={col.label} className="lh-kanban-column">
                      <div className="lh-kanban-col-header">
                        <span style={{ color: col.color }}>{col.label}</span>
                        <span className="lh-id-badge">{col.items.length}</span>
                      </div>
                      <div className="lh-kanban-col-body">
                        {col.items.map((lh) => (
                          <div
                            key={lh.id}
                            className="lh-kanban-card"
                            onClick={() => navigate(`/letter-head/edit/${lh.id}`)}
                          >
                            <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "4px" }}>
                              {lh.letter_head_name}
                            </div>
                            <div style={{ fontSize: "12px", color: "var(--clp-text-secondary, #64748b)", marginBottom: "6px" }}>
                              {lh.company_id ? companyMap[String(lh.company_id)] || lh.company_id : "All Companies"}
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <span className="lh-type-pill">{lh.header_type}</span>
                              {lh.is_default && (
                                <span style={{ color: "#2563eb", fontSize: "11px", fontWeight: 700 }}>Default</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "report" ? (
                <div className="lh-report-table-wrap">
                  <table className="lh-report-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Letter Head Name</th>
                        <th>Company</th>
                        <th>Header Type</th>
                        <th>Footer Type</th>
                        <th>Default</th>
                        <th>Status</th>
                        <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.map((lh) => (
                        <tr
                          key={lh.id}
                          style={{ cursor: "pointer" }}
                          onClick={() => navigate(`/letter-head/edit/${lh.id}`)}
                        >
                          <td><span className="lh-id-badge">LH-{lh.id}</span></td>
                          <td style={{ fontWeight: 600 }}>{lh.letter_head_name}</td>
                          <td>{lh.company_id ? companyMap[String(lh.company_id)] || lh.company_id : "All Companies"}</td>
                          <td><span className="lh-type-pill">{lh.header_type}</span></td>
                          <td><span className="lh-type-pill">{lh.footer_type}</span></td>
                          <td>{lh.is_default ? "Yes" : "No"}</td>
                          <td>{lh.is_disabled ? "Disabled" : "Enabled"}</td>
                          <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="lh-delete-btn"
                              onClick={(e) => handleDelete(lh, e)}
                              title="Delete Letter Head"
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
                <table className="lh-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={paginated.length > 0 && paginated.every((lh) => selectedIds.includes(lh.id))}
                          onChange={handleSelectAll}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th>Letter Head Name</th>
                      <th>Company</th>
                      <th>Header Type</th>
                      <th>Footer Type</th>
                      <th>Default</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((lh) => (
                      <tr
                        key={lh.id}
                        onClick={() => navigate(`/letter-head/edit/${lh.id}`)}
                      >
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(lh.id)}
                            onChange={(e) => handleSelectOne(lh.id, e)}
                            style={{ width: "15px", height: "15px", cursor: "pointer" }}
                          />
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontWeight: 700 }}>
                            <span className="lh-avatar-badge">{getInitials(lh.letter_head_name)}</span>
                            <span>{lh.letter_head_name}</span>
                          </div>
                        </td>
                        <td style={{ color: "var(--clp-text-secondary, #475569)" }}>
                          {lh.company_id ? companyMap[String(lh.company_id)] || lh.company_id : "All Companies"}
                        </td>
                        <td>
                          <span className="lh-type-pill">{lh.header_type}</span>
                        </td>
                        <td>
                          <span className="lh-type-pill">{lh.footer_type}</span>
                        </td>
                        <td>
                          {lh.is_default ? (
                            <span className="lh-type-pill" style={{ color: "#2563eb", borderColor: "#bfdbfe", background: "#eff6ff", gap: "4px" }}>
                              <Star size={12} fill="#2563eb" /> Default
                            </span>
                          ) : (
                            <span style={{ color: "#94a3b8", fontSize: "12px" }}>—</span>
                          )}
                        </td>
                        <td>
                          {!lh.is_disabled ? (
                            <span className="lh-type-pill" style={{ color: "#16a34a", borderColor: "#bbf7d0", background: "#f0fdf4", gap: "4px" }}>
                              <CheckCircle2 size={13} /> Enabled
                            </span>
                          ) : (
                            <span className="lh-type-pill" style={{ color: "#dc2626", borderColor: "#fecaca", background: "#fef2f2", gap: "4px" }}>
                              <XCircle size={13} /> Disabled
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                            <button
                              type="button"
                              onClick={() => setPreviewItem(lh)}
                              title="Preview"
                              style={{ padding: "5px 8px", borderRadius: "6px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", color: "#475569", display: "inline-flex", alignItems: "center" }}
                            >
                              <Eye size={14} />
                            </button>
                            {!lh.is_default && !lh.is_disabled && (
                              <button
                                type="button"
                                onClick={(e) => handleSetDefault(lh, e)}
                                style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #bfdbfe", background: "#eff6ff", cursor: "pointer", fontSize: "12px", fontWeight: 600, color: "#2563eb" }}
                              >
                                Set Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => handleToggleDisable(lh, e)}
                              style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", fontSize: "12px", fontWeight: 600, color: "#475569" }}
                            >
                              {lh.is_disabled ? "Enable" : "Disable"}
                            </button>
                            <button
                              type="button"
                              className="lh-delete-btn"
                              onClick={(e) => handleDelete(lh, e)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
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
                justifyContent: "space-between",
                padding: "8px 16px",
                borderTop: "1px solid var(--clp-border, #e2e8f0)",
                background: "var(--clp-card-bg, #ffffff)",
              }}
            >
              <PageSizeSelector pageSize={__pgSize} onPageSizeChange={__setPgSize} />
              <PaginationBar
                totalItems={filtered.length}
                currentPage={__pgPage}
                pageSize={__pgSize}
                onPageChange={__setPgPage}
                onPageSizeChange={__setPgSize}
              />
            </div>
          </div>
        </div>

        {/* Quick Preview Modal */}
        {previewItem && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
            <div style={{ background: "#fff", borderRadius: "8px", width: "100%", maxWidth: "780px", maxHeight: "90vh", overflowY: "auto", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>{previewItem.letter_head_name}</h3>
                <button type="button" onClick={() => setPreviewItem(null)} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>
                  Close
                </button>
              </div>
              <LetterHeadPreview
                letterHeadName={previewItem.letter_head_name}
                headerType={previewItem.header_type}
                headerImage={previewItem.header_image}
                headerHtml={previewItem.header_html}
                imageHeight={previewItem.image_height}
                imageWidth={previewItem.image_width}
                imageAlignment={previewItem.image_alignment}
                footerType={previewItem.footer_type}
                footerImage={previewItem.footer_image}
                footerHtml={previewItem.footer_html}
                footerHeight={previewItem.footer_height}
                footerWidth={previewItem.footer_width}
                footerAlignment={previewItem.footer_alignment}
              />
            </div>
          </div>
        )}

        {showCustomizeModal && (
          <CustomizeFormModal
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            doctypeName="Letter Head"
            baseSections={[
              {
                key: "general",
                label: "General Settings",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "letter_head_name", label: "Letter Head Name", fieldtype: "Data", reqd: 1, order: 1 },
                  { fieldname: "company_id", label: "Company", fieldtype: "Link", options: "Company", order: 2 },
                  { fieldname: "is_default", label: "Default Letter Head", fieldtype: "Check", order: 3 },
                  { fieldname: "is_disabled", label: "Disabled", fieldtype: "Check", order: 4 },
                ],
              },
              {
                key: "header",
                label: "Header Configuration",
                order: 2,
                columns: 2,
                fields: [
                  { fieldname: "header_type", label: "Header Type", fieldtype: "Select", order: 1 },
                  { fieldname: "header_image", label: "Header Image", fieldtype: "Attach Image", order: 2 },
                  { fieldname: "header_html", label: "Header HTML", fieldtype: "HTML", order: 3 },
                ],
              },
              {
                key: "footer",
                label: "Footer Configuration",
                order: 3,
                columns: 2,
                fields: [
                  { fieldname: "footer_type", label: "Footer Type", fieldtype: "Select", order: 1 },
                  { fieldname: "footer_image", label: "Footer Image", fieldtype: "Attach Image", order: 2 },
                  { fieldname: "footer_html", label: "Footer HTML", fieldtype: "HTML", order: 3 },
                ],
              },
            ]}
          />
        )}
      </div>
    </>
  );
}
