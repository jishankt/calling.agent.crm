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
  FileText,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../common/PageSizeSelector";
import PermissionGuard from "../PermissionGuard";

const termsListCss = `
  .tc-list-container {
    display: flex;
    height: calc(100vh - 64px);
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: var(--clp-font-family, 'Inter', sans-serif);
    overflow: hidden;
  }
  .tc-list-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 20px 24px;
    gap: 14px;
    min-width: 0;
  }
  .tc-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-shrink: 0;
    gap: 12px;
    flex-wrap: wrap;
  }
  .tc-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .tc-page-title {
    font-family: 'Sora', sans-serif !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.02em;
    margin: 0;
    line-height: 1.2;
  }
  .tc-page-subtitle {
    font-size: 13px;
    color: var(--clp-text-secondary, #64748b);
    font-weight: 500;
  }
  .tc-action-group {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-shrink: 0;
    flex-wrap: wrap;
  }
  .tc-rect-control {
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
  .tc-rect-control:hover {
    border-color: var(--clp-input-hover, #94a3b8);
    background: var(--clp-card-subtle, #f1f5f9);
  }
  .tc-icon-btn {
    width: 30px;
    height: 30px;
    padding: 0;
    justify-content: center;
  }
  .tc-list-container .primary-btn-3d,
  .tc-list-container .primary-btn-3d .button-outer,
  .tc-list-container .primary-btn-3d .button-inner {
    border-radius: 6px !important;
  }
  .tc-filter-bar {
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
  .tc-filter-inputs {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    flex: 1;
  }
  .tc-filter-input {
    height: 32px;
    padding: 0 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-size: 13px;
    outline: none;
  }
  .tc-filter-input:focus {
    background: var(--clp-input-bg, #ffffff);
    border-color: var(--clp-border-focus, #2563eb);
  }
  .tc-table-card {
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
  .tc-table-scroll {
    flex: 1;
    overflow: auto;
  }
  .tc-list-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .tc-list-table th {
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
  .tc-list-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: var(--clp-text-primary, #0f172a);
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    vertical-align: middle;
  }
  .tc-list-table tbody tr {
    cursor: pointer;
    transition: background 0.12s ease;
  }
  .tc-list-table tbody tr:hover {
    background: var(--clp-card-subtle, #f8fafc);
  }
  .tc-id-badge {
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
  .tc-avatar-badge {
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
  html[data-theme="dark"] .tc-avatar-badge,
  [data-theme="dark"] .tc-avatar-badge {
    background: linear-gradient(135deg, rgba(217, 70, 239, 0.2), rgba(56, 189, 248, 0.2));
    border-color: rgba(217, 70, 239, 0.4);
    color: #f472b6;
  }
  .tc-snippet {
    color: var(--clp-text-secondary, #64748b);
    font-size: 12.5px;
    line-height: 1.4;
    display: block;
    max-width: 560px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tc-pagination {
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
  .tc-page-btn {
    padding: 5px 12px;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    background: var(--clp-card-bg, #ffffff);
    border-radius: 6px;
    color: var(--clp-text-primary, #334155);
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: all 0.15s ease;
  }
  .tc-page-btn:hover:not(:disabled) {
    background: var(--clp-card-subtle, #f8fafc);
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .tc-page-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .tc-kanban-board {
    display: grid;
    grid-template-columns: repeat(2, minmax(260px, 1fr));
    gap: 16px;
    padding: 16px;
    align-items: start;
  }
  @media (max-width: 820px) {
    .tc-kanban-board {
      grid-template-columns: 1fr;
    }
  }
  .tc-kanban-column {
    background: var(--clp-card-subtle, #f8fafc);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 6px !important;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .tc-kanban-header {
    padding: 12px 14px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    font-weight: 700;
  }
  .tc-kanban-count {
    padding: 2px 8px;
    border-radius: 6px !important;
    background: var(--clp-card-subtle, #f1f5f9);
    border: 1px solid var(--clp-border, #cbd5e1);
    font-size: 11px;
    font-weight: 700;
  }
  .tc-kanban-cards {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .tc-kanban-card {
    padding: 12px;
    border-radius: 6px !important;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-bg, #ffffff);
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .tc-kanban-card:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.08);
  }
  .tc-delete-btn {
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
  .tc-delete-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }
`;

const ListTerms = () => {
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [termsList, setTermsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("table");
  const [showFilters, setShowFilters] = useState(true);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const [idFilter, setIdFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("updated_desc");
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchTerms = useCallback(() => {
    setLoading(true);
    const token = localStorage.getItem("access_token");
    fetch(`${API_BASE_URL}/terms`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.items)
              ? data.items
              : [];
        setTermsList(list);
        setLoading(false);
      })
      .catch(() => {
        setTermsList([]);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchTerms();
  }, [fetchTerms]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const renderCleanSnippet = (htmlString) => {
    const cleanText = String(htmlString || "").replace(/<\/?[^>]+(>|$)/g, " ").replace(/\s+/g, " ").trim();
    return cleanText.length > 90 ? `${cleanText.substring(0, 90)}...` : cleanText;
  };

  const handleDelete = async (e, id, label) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${label}"?`)) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/terms/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        window.alert(err.detail || "Failed to delete Terms & Conditions.");
        return;
      }
      setTermsList((prev) => prev.filter((t) => t.id !== id));
      setSelectedIds((prev) => prev.filter((sid) => sid !== id));
    } catch {
      window.alert("Network error while deleting Terms & Conditions.");
    }
  };

  const filteredTerms = useMemo(() => {
    const idQ = idFilter.trim().toLowerCase();
    const sQ = searchTerm.trim().toLowerCase();
    const base = Array.isArray(termsList) ? termsList : [];

    const matched = base.filter((term) => {
      if (idQ && !String(term.id || "").toLowerCase().includes(idQ) && !`tc-${term.id}`.includes(idQ)) {
        return false;
      }
      if (sQ) {
        const titleMatch = (term.title || "").toLowerCase().includes(sQ);
        const contentMatch = renderCleanSnippet(term.terms_and_conditions || "").toLowerCase().includes(sQ);
        if (!titleMatch && !contentMatch) return false;
      }
      return true;
    });

    if (sortBy === "title_asc") {
      return [...matched].sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    }
    return [...matched].sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [termsList, idFilter, searchTerm, sortBy]);

  const paginatedTerms = useMemo(
    () => paginateItems(filteredTerms, __pgPage, __pgSize),
    [filteredTerms, __pgPage, __pgSize]
  );

  const allChecked =
    paginatedTerms.length > 0 && paginatedTerms.every((t) => selectedIds.includes(t.id));

  return (
    <>
      <style>{termsListCss}</style>
      <div className="tc-list-container">
        <div className="tc-list-main">
          {/* Top Action Bar */}
          <div className="tc-action-bar">
            <div className="tc-header-titles">
              <h1 className="tc-page-title">Terms &amp; Conditions</h1>
              <span className="tc-page-subtitle">
                Manage standard terms and conditions for quotations and orders
              </span>
            </div>

            <div className="tc-action-group">
              <select
                className="tc-rect-control"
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
                className="tc-rect-control tc-icon-btn"
                onClick={fetchTerms}
                title="Refresh"
              >
                <RefreshCw size={15} />
              </button>

              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="tc-rect-control tc-icon-btn"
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
                      minWidth: "185px",
                      zIndex: 40,
                      padding: "4px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreMenu(false);
                        fetchTerms();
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

              <PermissionGuard doctype="TermsAndConditions" action="create">
                <button
                  type="button"
                  className="primary-btn-3d"
                  onClick={() => navigate("/terms/new")}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Plus size={14} strokeWidth={2.5} />
                        Add Terms &amp; Conditions
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>

              <button
                type="button"
                className="tc-rect-control tc-icon-btn"
                onClick={() => setShowFilters((prev) => !prev)}
                title="Toggle Filters"
              >
                <PanelRight size={15} />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          {showFilters && (
            <div className="tc-filter-bar">
              <div className="tc-filter-inputs">
                <input
                  type="text"
                  className="tc-filter-input"
                  style={{ width: "110px" }}
                  value={idFilter}
                  onChange={(e) => {
                    setIdFilter(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="ID"
                />
                <input
                  type="text"
                  className="tc-filter-input"
                  style={{ width: "260px" }}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    __setPgPage(1);
                  }}
                  placeholder="Search terms by title or content..."
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  className="tc-rect-control"
                  onClick={() => {
                    setIdFilter("");
                    setSearchTerm("");
                    __setPgPage(1);
                  }}
                >
                  <Filter size={14} />
                  Clear Filters
                </button>

                <button
                  type="button"
                  className="tc-rect-control"
                  onClick={() =>
                    setSortBy((prev) => (prev === "updated_desc" ? "title_asc" : "updated_desc"))
                  }
                  title="Toggle Sort Order"
                >
                  <ArrowDownUp size={14} />
                  {sortBy === "updated_desc" ? "Last Updated" : "Title (A-Z)"}
                </button>
              </div>
            </div>
          )}

          {/* Main Card */}
          <div className="tc-table-card">
            <div className="tc-table-scroll">
              {loading ? (
                <div style={{ padding: "48px", textAlign: "center", color: "var(--clp-text-secondary)", fontSize: "13px" }}>
                  Loading terms &amp; conditions...
                </div>
              ) : filteredTerms.length === 0 ? (
                <div style={{ padding: "60px 20px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
                  <FileText size={32} strokeWidth={1.5} style={{ opacity: 0.45, marginBottom: "10px" }} />
                  <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--clp-text-primary)", marginBottom: "4px" }}>
                    {searchTerm || idFilter ? "No matching terms found" : "No terms created yet"}
                  </div>
                  <div style={{ fontSize: "13px" }}>
                    {searchTerm || idFilter
                      ? "Try adjusting your filters or search criteria."
                      : "Create your first terms and conditions to get started."}
                  </div>
                </div>
              ) : viewMode === "card" ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "14px", padding: "16px" }}>
                  {paginatedTerms.map((term) => {
                    const initial = (String(term.title || "T").trim()[0] || "T").toUpperCase();
                    return (
                      <div
                        key={term.id}
                        onClick={() => navigate(`/terms/${term.id}`)}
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
                          <span className="tc-id-badge">TC-{term.id}</span>
                          <span className="tc-avatar-badge">{initial}</span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--clp-text-primary)" }}>
                          {term.title || "Untitled Terms"}
                        </div>
                        <div style={{ fontSize: "12.5px", color: "var(--clp-text-secondary)", lineHeight: 1.45 }}>
                          {renderCleanSnippet(term.terms_and_conditions) || "No content"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : viewMode === "kanban" ? (
                <div className="tc-kanban-board">
                  {[
                    {
                      label: "With Content",
                      items: filteredTerms.filter((t) => renderCleanSnippet(t.terms_and_conditions).length > 0),
                    },
                    {
                      label: "Empty / Draft",
                      items: filteredTerms.filter((t) => renderCleanSnippet(t.terms_and_conditions).length === 0),
                    },
                  ].map((col) => (
                    <div key={col.label} className="tc-kanban-column">
                      <div className="tc-kanban-header">
                        <span>{col.label}</span>
                        <span className="tc-kanban-count">{col.items.length}</span>
                      </div>
                      <div className="tc-kanban-cards">
                        {col.items.length === 0 ? (
                          <div style={{ padding: "20px", textAlign: "center", color: "var(--clp-text-secondary)", fontSize: "12px" }}>
                            No terms in this group
                          </div>
                        ) : (
                          col.items.map((term) => (
                            <div
                              key={term.id}
                              className="tc-kanban-card"
                              onClick={() => navigate(`/terms/${term.id}`)}
                            >
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                                <span style={{ fontWeight: 700, fontSize: "13.5px" }}>
                                  {term.title || "Untitled Terms"}
                                </span>
                                <span className="tc-id-badge">TC-{term.id}</span>
                              </div>
                              <div style={{ fontSize: "12px", color: "var(--clp-text-secondary)" }}>
                                {renderCleanSnippet(term.terms_and_conditions) || "No content"}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : viewMode === "report" ? (
                <table className="tc-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "110px" }}>ID</th>
                      <th style={{ width: "26%" }}>Title</th>
                      <th>Content Preview</th>
                      <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTerms.map((term) => (
                      <tr key={term.id} onClick={() => navigate(`/terms/${term.id}`)}>
                        <td>
                          <span className="tc-id-badge">TC-{term.id}</span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{term.title || "Untitled Terms"}</td>
                        <td>
                          <span className="tc-snippet" title={renderCleanSnippet(term.terms_and_conditions)}>
                            {renderCleanSnippet(term.terms_and_conditions) || "—"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <PermissionGuard doctype="TermsAndConditions" action="delete">
                            <button
                              type="button"
                              className="tc-delete-btn"
                              title="Delete Terms & Conditions"
                              onClick={(e) => handleDelete(e, term.id, term.title || `TC-${term.id}`)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </PermissionGuard>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="tc-list-table">
                  <thead>
                    <tr>
                      <th style={{ width: "44px" }}>
                        <input
                          type="checkbox"
                          checked={allChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedIds(paginatedTerms.map((t) => t.id));
                            } else {
                              setSelectedIds([]);
                            }
                          }}
                          style={{ width: "15px", height: "15px", cursor: "pointer" }}
                        />
                      </th>
                      <th style={{ width: "110px" }}>ID</th>
                      <th style={{ width: "26%" }}>Title</th>
                      <th>Content Preview</th>
                      <th style={{ width: "80px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTerms.map((term) => {
                      const titleText = term.title || "Untitled Terms";
                      const initial = (String(titleText).trim()[0] || "T").toUpperCase();
                      return (
                        <tr key={term.id} onClick={() => navigate(`/terms/${term.id}`)}>
                          <td onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(term.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedIds((prev) => [...prev, term.id]);
                                } else {
                                  setSelectedIds((prev) => prev.filter((sid) => sid !== term.id));
                                }
                              }}
                              style={{ width: "15px", height: "15px", cursor: "pointer" }}
                            />
                          </td>
                          <td>
                            <span className="tc-id-badge">TC-{term.id}</span>
                          </td>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <span className="tc-avatar-badge">{initial}</span>
                              <span style={{ fontWeight: 600 }}>{titleText}</span>
                            </div>
                          </td>
                          <td>
                            <span className="tc-snippet" title={renderCleanSnippet(term.terms_and_conditions)}>
                              {renderCleanSnippet(term.terms_and_conditions) || "—"}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <PermissionGuard doctype="TermsAndConditions" action="delete">
                              <button
                                type="button"
                                className="tc-delete-btn"
                                title="Delete Terms & Conditions"
                                onClick={(e) => handleDelete(e, term.id, titleText)}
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
              const totalCount = filteredTerms.length;
              const totalPages = Math.max(1, Math.ceil(totalCount / __pgSize));
              const safePage = Math.min(__pgPage, totalPages);
              const startIdx = totalCount > 0 ? (safePage - 1) * __pgSize + 1 : 0;
              const endIdx = Math.min(safePage * __pgSize, totalCount);
              return (
                <div className="tc-pagination">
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
                      className="tc-page-btn"
                      disabled={safePage <= 1}
                      onClick={() => __setPgPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className="tc-page-btn"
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
};

export default ListTerms;
