import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  RefreshCw,
  Building2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import PageSizeSelector from "../../components/common/PageSizeSelector";

const ListDepartment = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [viewMode, setViewMode] = useState("table");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchDepartments = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/departments/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to fetch departments");
      const data = await res.json();
      setDepartments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      console.error("Failed to fetch departments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const filteredDepartments = departments.filter((dept) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (dept.department_name || "").toLowerCase().includes(q) ||
      (dept.company && dept.company.toLowerCase().includes(q)) ||
      (dept.parent_department && dept.parent_department.toLowerCase().includes(q));
    const matchesStatus =
      statusFilter === "All Status" ||
      (statusFilter === "Active" && !dept.disabled) ||
      (statusFilter === "Disabled" && dept.disabled);
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredDepartments.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredDepartments.slice(startIndex, startIndex + itemsPerPage);

  const toggleSelectAll = () => {
    const pageIds = currentItems.map((d) => d.id);
    if (pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectRow = (id, e) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/departments/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        setSelectedIds((prev) => prev.filter((item) => item !== id));
        fetchDepartments();
      } else {
        const err = await res.json().catch(() => ({}));
        setError(err.detail || "Failed to delete department");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to delete department");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected department(s)?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`${API_BASE_URL}/departments/${id}`, {
            method: "DELETE",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          })
        )
      );
      setSelectedIds([]);
      fetchDepartments();
    } catch (err) {
      console.error(err);
      setError("Failed to delete departments");
    }
  };

  const renderStatus = (disabled) => {
    const isActive = !disabled;
    const color = isActive ? "#10b981" : "#ef4444";
    const bg = isActive ? "rgba(16, 185, 129, 0.12)" : "rgba(239, 68, 68, 0.12)";
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          padding: "3px 9px",
          borderRadius: "6px",
          fontSize: "11.5px",
          fontWeight: 600,
          color,
          background: bg,
          border: `1px solid ${color}33`,
        }}
      >
        {isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
        {isActive ? "Active" : "Disabled"}
      </span>
    );
  };

  return (
    <div className="app-container">
      <style>{`
        .app-container {
          display: flex;
          height: calc(100vh - 72px);
          background: #0b0e17;
          color: #f8fafc;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #0b0e17;
          padding: 20px 24px;
          gap: 14px;
          min-width: 0;
          height: 100%;
          box-sizing: border-box;
        }
        [data-theme="light"] .app-container,
        html[data-theme="light"] .app-container,
        [data-theme="light"] .main-content,
        html[data-theme="light"] .main-content {
          background: #f4f5fa;
          color: #0f172a;
        }
        .page-action-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          min-height: 48px;
          flex-shrink: 0;
        }
        .header-titles { display: flex; flex-direction: column; gap: 2px; }
        .page-title { font-family: 'Sora', sans-serif; font-size: 20px; font-weight: 800; margin: 0; letter-spacing: -0.02em; color: #f8fafc; }
        [data-theme="light"] .page-title, html[data-theme="light"] .page-title { color: #0f172a; }
        .page-subtitle { font-size: 12.5px; color: #94a3b8; font-weight: 500; }
        [data-theme="light"] .page-subtitle, html[data-theme="light"] .page-subtitle { color: #64748b; }
        .action-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .icon-btn {
          width: 32px; height: 32px; border-radius: 6px; border: 1px solid #263044;
          background: #131827; color: #94a3b8; display: inline-flex; align-items: center;
          justify-content: center; cursor: pointer; transition: all 0.2s;
        }
        .icon-btn:hover { background: #1e293b; color: #ffffff; border-color: #d946ef; }
        [data-theme="light"] .icon-btn, html[data-theme="light"] .icon-btn {
          background: #ffffff; border-color: #cbd5e1; color: #475569;
        }
        [data-theme="light"] .icon-btn:hover, html[data-theme="light"] .icon-btn:hover {
          background: #f8fafc; color: #0f172a; border-color: #d946ef;
        }
        .view-dropdown {
          height: 32px; padding: 0 10px; border-radius: 6px; border: 1px solid #263044;
          background: #131827; color: #f8fafc; font-size: 12.5px; font-weight: 600; cursor: pointer;
          outline: none;
        }
        .view-dropdown:focus, .view-dropdown:focus-visible {
          outline: none; border-color: #d946ef; box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.15);
        }
        [data-theme="light"] .view-dropdown, html[data-theme="light"] .view-dropdown {
          background: #ffffff; border-color: #cbd5e1; color: #0f172a;
        }
        .primary-btn-3d {
          all: unset; cursor: pointer; position: relative; border-radius: 6px;
          background-color: rgba(0, 0, 0, 0.5); display: inline-block; flex-shrink: 0; white-space: nowrap;
        }
        .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; }
        .primary-btn-3d .button-inner {
          padding: 0 13px; height: 30px; min-height: 30px; display: flex; align-items: center;
          justify-content: center; border-radius: inherit;
          background-image: linear-gradient(135deg, #1e293b, #0f172a);
          border: 1px solid rgba(255, 255, 255, 0.15); color: #ffffff; font-size: 12.5px; font-weight: 600;
        }
        .primary-btn-3d .button-inner span { display: inline-flex; align-items: center; gap: 6px; }
        .filter-bar {
          display: flex; justify-content: space-between; align-items: center; gap: 10px;
          flex-wrap: wrap; background: #131827; border: 1px solid #263044; border-radius: 10px;
          padding: 10px 14px; flex-shrink: 0;
        }
        [data-theme="light"] .filter-bar, html[data-theme="light"] .filter-bar {
          background: #ffffff; border-color: #e2e8f0;
        }
        .filter-group-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: 1; }
        .filter-input {
          height: 32px; padding: 0 12px; border-radius: 6px; border: 1px solid #263044;
          background: #0b0e17; color: #f8fafc; font-size: 12.5px; min-width: 240px; outline: none;
        }
        .filter-input:focus { border-color: #d946ef; }
        [data-theme="light"] .filter-input, html[data-theme="light"] .filter-input {
          background: #f8fafc; border-color: #cbd5e1; color: #0f172a;
        }
        .filter-select {
          height: 32px; padding: 0 10px; border-radius: 6px; border: 1px solid #263044;
          background: #0b0e17; color: #f8fafc; font-size: 12.5px; font-weight: 500; cursor: pointer;
          outline: none;
        }
        .filter-select:focus, .filter-select:focus-visible {
          outline: none; border-color: #d946ef; box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.15);
        }
        [data-theme="light"] .filter-select, html[data-theme="light"] .filter-select {
          background: #f8fafc; border-color: #cbd5e1; color: #0f172a;
        }
        .table-card {
          flex: 1; display: flex; flex-direction: column; background: #131827;
          border: 1px solid #263044; border-radius: 10px; overflow: hidden; min-height: 0;
        }
        [data-theme="light"] .table-card, html[data-theme="light"] .table-card {
          background: #ffffff; border-color: #e2e8f0;
        }
        .table-scroll-container { flex: 1; overflow: auto; }
        .data-table { width: 100%; border-collapse: collapse; text-align: left; }
        .data-table thead {
          position: sticky; top: 0; z-index: 10; background: #0f172a; border-bottom: 1px solid #263044;
        }
        [data-theme="light"] .data-table thead, html[data-theme="light"] .data-table thead {
          background: #f8fafc; border-bottom-color: #e2e8f0;
        }
        .data-table th {
          padding: 10px 14px; font-size: 11px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.05em; color: #94a3b8; white-space: nowrap;
        }
        .data-table td {
          padding: 10px 14px; border-bottom: 1px solid #1e293b; font-size: 12.5px; color: #e2e8f0; vertical-align: middle;
        }
        [data-theme="light"] .data-table td, html[data-theme="light"] .data-table td {
          border-bottom-color: #f1f5f9; color: #1e293b;
        }
        .data-table tbody tr { cursor: pointer; transition: background 0.15s; }
        .data-table tbody tr:hover { background: rgba(217, 70, 239, 0.06); }
        [data-theme="light"] .data-table tbody tr:hover, html[data-theme="light"] .data-table tbody tr:hover {
          background: #f8fafc;
        }
        .proj-cell { display: flex; align-items: center; gap: 10px; }
        .proj-icon-box {
          width: 32px; height: 32px; border-radius: 8px; background: rgba(37, 99, 235, 0.12);
          color: #3b82f6; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .proj-name { font-weight: 600; color: #f8fafc; }
        [data-theme="light"] .proj-name, html[data-theme="light"] .proj-name { color: #0f172a; }
        .proj-sub { font-size: 11.5px; color: #94a3b8; }
        .cc-row-checkbox {
          appearance: none; -webkit-appearance: none; width: 15px; height: 15px;
          border: 1px solid #cbd5e1; border-radius: 4px; background: transparent;
          cursor: pointer; position: relative; vertical-align: middle; transition: all 0.15s ease;
        }
        .cc-row-checkbox:checked { background: #2563eb; border-color: #2563eb; }
        .cc-row-checkbox:checked::after {
          content: ""; position: absolute; left: 4px; top: 1px; width: 4px; height: 8px;
          border: solid #ffffff; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg);
        }
        .action-btn {
          padding: 6px; border: none; background: transparent; cursor: pointer;
          color: #94a3b8; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center;
        }
        .action-btn:hover { background: #1e293b; color: #ef4444; }
        [data-theme="light"] .action-btn:hover, html[data-theme="light"] .action-btn:hover {
          background: #fee2e2; color: #ef4444;
        }
        .pagination-footer {
          display: flex; justify-content: space-between; align-items: center; padding: 10px 16px;
          border-top: 1px solid #263044; background: #0f172a; flex-shrink: 0; gap: 12px; flex-wrap: wrap;
        }
        [data-theme="light"] .pagination-footer, html[data-theme="light"] .pagination-footer {
          background: #ffffff; border-top-color: #e2e8f0;
        }
        .page-btn {
          padding: 5px 12px; border: 1px solid #263044; background: #131827; border-radius: 6px;
          color: #94a3b8; cursor: pointer; font-size: 12px; font-weight: 600;
        }
        [data-theme="light"] .page-btn, html[data-theme="light"] .page-btn {
          background: #ffffff; border-color: #cbd5e1; color: #334155;
        }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .card-grid {
          flex: 1; align-content: start;
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 14px; padding: 16px; overflow-y: auto;
        }
        .proj-card {
          background: #0b0e17; border: 1px solid #263044; border-radius: 10px;
          padding: 16px; cursor: pointer; transition: all 0.15s;
        }
        .proj-card:hover { border-color: #d946ef; }
        [data-theme="light"] .proj-card, html[data-theme="light"] .proj-card {
          background: #f8fafc; border-color: #e2e8f0;
        }
        .error-banner {
          display: flex; justify-content: space-between; align-items: center; padding: 10px 14px;
          border-radius: 8px; background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444; font-size: 12.5px; flex-shrink: 0;
        }
        .error-banner button {
          background: none; border: none; color: inherit; font-size: 16px; cursor: pointer;
        }
      `}</style>

      <div className="main-content">
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">Departments</h1>
            <span className="page-subtitle">Manage and track your departments</span>
          </div>

          <div className="action-group">
            <button type="button" className="icon-btn" onClick={fetchDepartments} title="Refresh">
              <RefreshCw size={14} />
            </button>

            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
              <option value="table">List View</option>
              <option value="card">Card View</option>
              <option value="report">Report View</option>
            </select>

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 12px",
                  borderRadius: "6px", border: "none", background: "#ef4444", color: "#ffffff",
                  fontSize: "12px", fontWeight: 600, cursor: "pointer"
                }}
              >
                <Trash2 size={13} /> Delete ({selectedIds.length})
              </button>
            )}

            <button type="button" className="primary-btn-3d" onClick={() => navigate("/departments/new")}>
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Plus size={11} strokeWidth={3} />
                    New Department
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="filter-bar">
          <div className="filter-group-left">
            <input
              type="text"
              className="filter-input"
              placeholder="Search by name, company or parent department..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Disabled">Disabled</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)}>×</button>
          </div>
        )}

        <div className="table-card">
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8" }}>Loading departments...</div>
          ) : (
            <>
              {(viewMode === "table" || viewMode === "report") && (
                <div className="table-scroll-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 40, textAlign: "center" }}>
                          <input
                            type="checkbox"
                            className="cc-row-checkbox"
                            checked={currentItems.length > 0 && currentItems.every((d) => selectedIds.includes(d.id))}
                            onChange={toggleSelectAll}
                          />
                        </th>
                        <th>Department Name</th>
                        <th>Company</th>
                        <th>Parent Department</th>
                        <th>Status</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((dept) => (
                        <tr key={dept.id} onClick={() => navigate(`/departments/${dept.id}`)}>
                          <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="cc-row-checkbox"
                              checked={selectedIds.includes(dept.id)}
                              onChange={(e) => toggleSelectRow(dept.id, e)}
                            />
                          </td>
                          <td>
                            <div className="proj-cell">
                              <div className="proj-icon-box">
                                <Building2 size={15} />
                              </div>
                              <div>
                                <div className="proj-name">{dept.department_name}</div>
                              </div>
                            </div>
                          </td>
                          <td>{dept.company || "—"}</td>
                          <td>{dept.parent_department || "—"}</td>
                          <td>{renderStatus(dept.disabled)}</td>
                          <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="action-btn"
                              title="Delete Department"
                              onClick={(e) => handleDelete(e, dept.id, dept.department_name)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {currentItems.length === 0 && (
                        <tr>
                          <td colSpan="6" style={{ textAlign: "center", padding: "60px", color: "#94a3b8" }}>
                            No departments found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {viewMode === "card" && (
                currentItems.length === 0 ? (
                  <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8" }}>
                    No departments found.
                  </div>
                ) : (
                  <div className="card-grid">
                    {currentItems.map((dept) => (
                      <div key={dept.id} className="proj-card" onClick={() => navigate(`/departments/${dept.id}`)}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
                          <div className="proj-cell">
                            <div className="proj-icon-box">
                              <Building2 size={15} />
                            </div>
                            <div>
                              <div className="proj-name">{dept.department_name}</div>
                              {dept.company && <div className="proj-sub">{dept.company}</div>}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="action-btn"
                            title="Delete Department"
                            onClick={(e) => handleDelete(e, dept.id, dept.department_name)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="proj-sub" style={{ marginBottom: 12 }}>
                          Parent: {dept.parent_department || "—"}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid rgba(148, 163, 184, 0.15)" }}>
                          {renderStatus(dept.disabled)}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}

              {filteredDepartments.length > 0 && (
                <div className="pagination-footer">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                  <span style={{ fontSize: "12.5px", color: "#94a3b8", fontWeight: 600 }}>
                    Displaying {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredDepartments.length)} of {filteredDepartments.length} departments
                  </span>
                  {filteredDepartments.length > itemsPerPage && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>Prev</button>
                      <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>Next</button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListDepartment;