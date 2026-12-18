import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  deleteRegion,
  isCentralAdminUser,
  listRegions,
  updateRegion,
} from "../../services/territoryService";
import NewRegionPage from "./NewRegionPage";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";
import { MASTER_LIST_CSS } from "./territoryMasterStyles";

export default function RegionListPage() {
  const navigate = useNavigate();
  const canManage = useMemo(() => isCentralAdminUser(), []);

  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [conflictBanner, setConflictBanner] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("desc");

  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useGlobalPageSize(15);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchRegions = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listRegions();
      setRegions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load regions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegions();
  }, []);

  const filteredRegions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return regions.filter((r) => {
      const matchesSearch =
        !q ||
        (r.region_name || "").toLowerCase().includes(q) ||
        (r.region_code || "").toLowerCase().includes(q) ||
        (r.description || "").toLowerCase().includes(q) ||
        String(r.id).includes(q);
      const active = r.is_active !== false;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && active) ||
        (statusFilter === "inactive" && !active);
      return matchesSearch && matchesStatus;
    });
  }, [regions, searchTerm, statusFilter]);

  const sortedRegions = useMemo(() => {
    return [...filteredRegions].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === "id" || sortField === "country_count") {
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
  }, [filteredRegions, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedRegions.length / itemsPerPage));
  const paginatedRegions = sortedRegions.slice(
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
    if (e.target.checked) setSelectedIds(paginatedRegions.map((r) => r.id));
    else setSelectedIds([]);
  };

  const handleSelectOne = (id, e) => {
    e.stopPropagation();
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDelete = async (reg, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete region '${reg.region_name}'?`)) return;
    setError("");
    setConflictBanner(null);
    try {
      await deleteRegion(reg.id);
      setSelectedIds((prev) => prev.filter((x) => x !== reg.id));
      fetchRegions();
    } catch (err) {
      if (err.status === 409) {
        setConflictBanner({ id: reg.id, name: reg.region_name, message: err.message, isActive: reg.is_active !== false });
      } else {
        setError(err.message || "Failed to delete region");
      }
    }
  };

  const handleDeactivateConflict = async () => {
    if (!conflictBanner) return;
    try {
      await updateRegion(conflictBanner.id, { is_active: false });
      setConflictBanner(null);
      fetchRegions();
    } catch (err) {
      setError(err.message || "Failed to deactivate region");
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected region(s)?`)) return;
    setError("");
    for (const rid of selectedIds) {
      try {
        await deleteRegion(rid);
      } catch (err) {
        setError(err.message || "Some regions could not be deleted");
      }
    }
    setSelectedIds([]);
    fetchRegions();
  };

  const getInitials = (name) =>
    (name || "R")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");

  return (
    <>
      <style>{MASTER_LIST_CSS}</style>
      <div className="app-container">
        <div className="main-content">
          <div className="page-action-bar">
            <div className="header-titles">
              <h1 className="page-title">Region Master</h1>
              <span className="page-subtitle">
                Shared geographical and commercial groupings across CountryMaster
              </span>
            </div>

            <div className="action-group">
              <button className="icon-btn" onClick={fetchRegions} title="Refresh">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              {selectedIds.length > 0 && canManage && (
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
                      <span>+ Add Region</span>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>

          {!canManage && (
            <div style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "12.5px", color: "#64748b" }}>
              Read-only access: only central administrators can create, edit, or delete shared Regions.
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
                  placeholder="Search region name or code..."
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
                <option value="region_name">Region Name</option>
                <option value="region_code">Region Code</option>
                <option value="country_count">Countries</option>
              </select>
            </div>
          </div>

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
                          checked={paginatedRegions.length > 0 && selectedIds.length === paginatedRegions.length}
                        />
                      </th>
                      <th onClick={() => handleSort("id")} style={{ width: 80 }}>ID</th>
                      <th onClick={() => handleSort("region_name")}>Region Name</th>
                      <th onClick={() => handleSort("region_code")} style={{ width: 130 }}>Code</th>
                      <th onClick={() => handleSort("country_count")} style={{ width: 130 }}>Countries</th>
                      <th>Description</th>
                      <th style={{ width: 110 }}>Status</th>
                      <th style={{ width: 90, textAlign: "center" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRegions.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
                          {loading ? "Loading regions..." : "No regions found."}
                        </td>
                      </tr>
                    ) : (
                      paginatedRegions.map((reg) => {
                        const isSelected = selectedIds.includes(reg.id);
                        const active = reg.is_active !== false;
                        return (
                          <tr
                            key={reg.id}
                            className={isSelected ? "selected-row" : ""}
                            onClick={() => navigate(`/regions/${reg.id}`)}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="row-checkbox"
                                checked={isSelected}
                                onChange={(e) => handleSelectOne(reg.id, e)}
                              />
                            </td>
                            <td>
                              <span className="series-badge">{reg.id}</span>
                            </td>
                            <td>
                              <div className="terr-name-cell">
                                <div className="terr-avatar">{getInitials(reg.region_name)}</div>
                                <div className="terr-info-text">
                                  <span className="terr-name">{reg.region_name}</span>
                                  {reg.parent_region_name && (
                                    <span className="terr-sub">Parent: {reg.parent_region_name}</span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td>{reg.region_code || "-"}</td>
                            <td>
                              <span className="group-badge">
                                {reg.country_count ?? (reg.countries?.length || 0)} Countries
                              </span>
                            </td>
                            <td style={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {reg.description || "-"}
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
                                  onClick={() => navigate(`/regions/${reg.id}`)}
                                  title="View / Edit Details"
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                                  </svg>
                                </button>
                                {canManage && (
                                  <button
                                    className="trash-btn"
                                    onClick={(e) => handleDelete(reg, e)}
                                    title="Delete Region"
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
        </div>
      </div>

      {showCreateModal && (
        <NewRegionPage
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchRegions();
          }}
        />
      )}
    </>
  );
}
