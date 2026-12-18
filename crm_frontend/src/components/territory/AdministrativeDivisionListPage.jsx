import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import {
  deleteAdministrativeDivision,
  isCentralAdminUser,
  listAdministrativeDivisions,
  listCountries,
  updateAdministrativeDivision,
} from "../../services/territoryService";
import NewAdministrativeDivisionPage from "./NewAdministrativeDivisionPage";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { MASTER_LIST_CSS } from "./territoryMasterStyles";

export default function AdministrativeDivisionListPage() {
  const navigate = useNavigate();
  const canManage = useMemo(() => isCentralAdminUser(), []);

  const [divisions, setDivisions] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [conflictBanner, setConflictBanner] = useState(null);

  const [viewMode, setViewMode] = useState("table"); // "table" | "hierarchy"
  const [searchTerm, setSearchTerm] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("desc");

  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize(15);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [divData, cntData] = await Promise.all([
        listAdministrativeDivisions(),
        listCountries(),
      ]);
      setDivisions(Array.isArray(divData) ? divData : []);
      setCountriesList(Array.isArray(cntData) ? cntData : []);
    } catch (err) {
      setError(err.message || "Failed to load administrative divisions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const availableLevels = useMemo(() => {
    const lvls = new Set(divisions.map((d) => d.administrative_level).filter((l) => l != null));
    return Array.from(lvls).sort((a, b) => a - b);
  }, [divisions]);

  const filteredDivisions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return divisions.filter((d) => {
      const matchesQuery =
        !q ||
        (d.official_name || "").toLowerCase().includes(q) ||
        (d.official_code || "").toLowerCase().includes(q) ||
        (d.country_name || "").toLowerCase().includes(q) ||
        String(d.id).includes(q);
      const matchesCountry = !countryFilter || String(d.country_id) === String(countryFilter);
      const matchesLevel = !levelFilter || String(d.administrative_level) === String(levelFilter);
      const active = d.is_active !== false;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && active) ||
        (statusFilter === "inactive" && !active);
      return matchesQuery && matchesCountry && matchesLevel && matchesStatus;
    });
  }, [divisions, searchTerm, countryFilter, levelFilter, statusFilter]);

  const sortedDivisions = useMemo(() => {
    return [...filteredDivisions].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === "id" || sortField === "administrative_level") {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
      }
      aVal = (aVal || "").toString().toLowerCase();
      bVal = (bVal || "").toString().toLowerCase();
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredDivisions, sortField, sortDirection]);

  const hierarchyGroups = useMemo(() => {
    const byCountry = new Map();
    for (const d of filteredDivisions) {
      const key = d.country_name || `Country #${d.country_id}`;
      if (!byCountry.has(key)) byCountry.set(key, []);
      byCountry.get(key).push(d);
    }
    return Array.from(byCountry.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredDivisions]);

  const totalPages = Math.max(1, Math.ceil(sortedDivisions.length / itemsPerPage));
  const paginatedDivisions = sortedDivisions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSort = (field) => {
    if (sortField === field) setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) setSelectedIds(paginatedDivisions.map((d) => d.id));
    else setSelectedIds([]);
  };

  const handleSelectOne = (id, e) => {
    e.stopPropagation();
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDelete = async (div, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete '${div.official_name}'?`)) return;
    setError("");
    setConflictBanner(null);
    try {
      await deleteAdministrativeDivision(div.id);
      setSelectedIds((prev) => prev.filter((x) => x !== div.id));
      fetchData();
    } catch (err) {
      if (err.status === 409) {
        setConflictBanner({ id: div.id, name: div.official_name, message: err.message, isActive: div.is_active !== false });
      } else {
        setError(err.message || "Failed to delete administrative division");
      }
    }
  };

  const handleDeactivateConflict = async () => {
    if (!conflictBanner) return;
    try {
      await updateAdministrativeDivision(conflictBanner.id, { is_active: false });
      setConflictBanner(null);
      fetchData();
    } catch (err) {
      setError(err.message || "Failed to deactivate division");
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected division(s)?`)) return;
    setError("");
    for (const did of selectedIds) {
      try {
        await deleteAdministrativeDivision(did);
      } catch (err) {
        setError(err.message || "Some divisions could not be deleted");
      }
    }
    setSelectedIds([]);
    fetchData();
  };

  const getInitials = (name) =>
    (name || "AD")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");

  const renderTreeNodes = (items, parentId = null, depth = 0) => {
    const visibleIds = new Set(items.map((i) => i.id));
    const nodes = items.filter((i) =>
      parentId === null
        ? !i.parent_division_id || !visibleIds.has(i.parent_division_id)
        : i.parent_division_id === parentId
    );
    return nodes.map((node) => (
      <div key={node.id} style={{ marginLeft: depth * 22 }}>
        <div
          onClick={() => navigate(`/administrative-divisions/${node.id}`)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 12px",
            borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
            cursor: "pointer",
            fontSize: "13px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {depth > 0 && <ChevronRight size={13} color="#94a3b8" />}
            <span className="group-badge">
              {node.level_label || `Level ${node.administrative_level}`}
            </span>
            <span className="terr-name">{node.official_name}</span>
            {node.official_code && (
              <span className="series-badge">{node.official_code}</span>
            )}
          </div>
          <span className={`status-badge ${node.is_active !== false ? "status-active" : "status-inactive"}`}>
            {node.is_active !== false ? "ACTIVE" : "INACTIVE"}
          </span>
        </div>
        {renderTreeNodes(items, node.id, depth + 1)}
      </div>
    ));
  };

  return (
    <>
      <style>{MASTER_LIST_CSS}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Administrative Divisions</h1>
              <span className="page-subtitle">
                Official country-specific administrative hierarchies and effective dates
              </span>
            </div>

            <div className="action-group">
              <select
                className="view-dropdown"
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
              >
                <option value="table">List View</option>
                <option value="hierarchy">Hierarchy View</option>
              </select>

              <button className="icon-btn" onClick={fetchData} title="Refresh">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              {selectedIds.length > 0 && viewMode === "table" && canManage && (
                <button
                  className="btn-primary-pill"
                  style={{ background: "#ef4444" }}
                  onClick={handleBulkDelete}
                >
                  Delete ({selectedIds.length})
                </button>
              )}

              {canManage && (
                <button className="primary-btn-3d" onClick={() => setShowCreateModal(true)}>
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>+ Add Division</span>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>

          {!canManage && (
            <div style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "12.5px", color: "#64748b" }}>
              Read-only access: only central administrators can create, edit, or delete Administrative Divisions.
            </div>
          )}

          {conflictBanner && (
            <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "12.5px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <span>{conflictBanner.message}</span>
              {canManage && conflictBanner.isActive && (
                <button
                  type="button"
                  onClick={handleDeactivateConflict}
                  style={{ padding: "4px 10px", borderRadius: "6px", border: "1px solid #d97706", background: "#fffbeb", color: "#b45309", fontWeight: 600, cursor: "pointer" }}
                >
                  Deactivate Instead
                </button>
              )}
            </div>
          )}

          {error && (
            <div style={{ padding: "10px 14px", borderRadius: "8px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", fontSize: "12.5px" }}>
              {error}
            </div>
          )}

          <div className="filter-bar">
            <div className="filter-group-left">
              <div className="filter-input-container">
                <input
                  type="text"
                  className="filter-input"
                  placeholder="Search division name, code, or country..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                {searchTerm && (
                  <button className="clear-filters-btn" onClick={() => setSearchTerm("")}>
                    Clear
                  </button>
                )}
              </div>

              <select
                className="status-select"
                value={countryFilter}
                onChange={(e) => {
                  setCountryFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">All Countries</option>
                {countriesList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.country_name}
                  </option>
                ))}
              </select>

              <select
                className="status-select"
                value={levelFilter}
                onChange={(e) => {
                  setLevelFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">All Levels</option>
                {availableLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Level {lvl}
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
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="filter-group-right">
              <select
                className="sort-select"
                value={sortField}
                onChange={(e) => setSortField(e.target.value)}
              >
                <option value="id">ID</option>
                <option value="official_name">Division Name</option>
                <option value="country_name">Country</option>
                <option value="administrative_level">Level</option>
              </select>
            </div>
          </div>

          {viewMode === "table" ? (
            <div className="table-wrapper">
              <div className="table-card">
                <div className="table-scroll-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 42 }}>
                          <input
                            type="checkbox"
                            className="row-checkbox"
                            onChange={handleSelectAll}
                            checked={paginatedDivisions.length > 0 && selectedIds.length === paginatedDivisions.length}
                          />
                        </th>
                        <th onClick={() => handleSort("id")} style={{ width: 75 }}>ID</th>
                        <th onClick={() => handleSort("official_name")}>Division Name</th>
                        <th onClick={() => handleSort("country_name")} style={{ width: 150 }}>Country</th>
                        <th onClick={() => handleSort("administrative_level")} style={{ width: 140 }}>Level</th>
                        <th style={{ width: 110 }}>Code</th>
                        <th style={{ width: 170 }}>Effective Dates</th>
                        <th style={{ width: 100 }}>Status</th>
                        <th style={{ width: 90, textAlign: "center" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedDivisions.length === 0 ? (
                        <tr>
                          <td colSpan={9} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                            {loading ? "Loading administrative divisions..." : "No administrative divisions found."}
                          </td>
                        </tr>
                      ) : (
                        paginatedDivisions.map((div) => {
                          const isSelected = selectedIds.includes(div.id);
                          const active = div.is_active !== false;
                          return (
                            <tr
                              key={div.id}
                              className={isSelected ? "selected-row" : ""}
                              onClick={() => navigate(`/administrative-divisions/${div.id}`)}
                            >
                              <td onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  className="row-checkbox"
                                  checked={isSelected}
                                  onChange={(e) => handleSelectOne(div.id, e)}
                                />
                              </td>
                              <td>
                                <span className="series-badge">{div.id}</span>
                              </td>
                              <td>
                                <div className="terr-name-cell">
                                  <div className="terr-avatar">{getInitials(div.official_name)}</div>
                                  <div className="terr-info-text">
                                    <span className="terr-name">{div.official_name}</span>
                                    {div.parent_division_name && (
                                      <span className="terr-sub">Parent: {div.parent_division_name}</span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td>{div.country_name || "-"}</td>
                              <td>
                                <span className="group-badge">
                                  Level {div.administrative_level}
                                  {div.level_label ? ` · ${div.level_label}` : ""}
                                </span>
                              </td>
                              <td>{div.official_code || "-"}</td>
                              <td style={{ fontSize: "12px" }}>
                                {div.effective_from || div.effective_to
                                  ? `${div.effective_from || "..."} → ${div.effective_to || "..."}`
                                  : "-"}
                              </td>
                              <td>
                                <span className={`status-badge ${active ? "status-active" : "status-inactive"}`}>
                                  {active ? "ACTIVE" : "INACTIVE"}
                                </span>
                              </td>
                              <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                                <div style={{ display: "inline-flex", gap: "4px", alignItems: "center" }}>
                                  <button
                                    className="edit-btn"
                                    onClick={() => navigate(`/administrative-divisions/${div.id}`)}
                                    title="View / Edit Details"
                                  >
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                                    </svg>
                                  </button>
                                  {canManage && (
                                    <button
                                      className="trash-btn"
                                      onClick={(e) => handleDelete(div, e)}
                                      title="Delete Division"
                                    >
                                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                      </svg>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="pagination">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                  {totalPages > 1 && (
                    <>
                      <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                        Prev
                      </button>
                      {Array.from({ length: totalPages }).map((_, idx) => (
                        <button
                          key={idx}
                          className={`page-btn ${currentPage === idx + 1 ? "active" : ""}`}
                          onClick={() => setCurrentPage(idx + 1)}
                        >
                          {idx + 1}
                        </button>
                      ))}
                      <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                        Next
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="table-wrapper" style={{ overflowY: "auto", gap: "12px" }}>
              {hierarchyGroups.length === 0 ? (
                <div className="table-card" style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
                  No administrative divisions found.
                </div>
              ) : (
                hierarchyGroups.map(([countryName, items]) => (
                  <div key={countryName} className="table-card" style={{ flex: "none" }}>
                    <div style={{ padding: "10px 16px", fontWeight: 700, fontSize: "13.5px", borderBottom: "1px solid rgba(148, 163, 184, 0.2)" }}>
                      {countryName} ({items.length})
                    </div>
                    <div style={{ padding: "4px 8px" }}>{renderTreeNodes(items)}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <NewAdministrativeDivisionPage
          isOpen={showCreateModal}
          defaultCountryId={countryFilter}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchData();
          }}
        />
      )}
    </>
  );
}
