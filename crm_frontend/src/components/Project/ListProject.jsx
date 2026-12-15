import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Trash2,
  ChevronRight,
  RefreshCw,
  MoreHorizontal,
  SlidersHorizontal,
  Globe,
  CheckCircle2,
  XCircle,
  FolderKanban,
  Clock,
  Calendar,
  Users,
  Briefcase
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize from "../../hooks/useGlobalPageSize";
import PageSizeSelector from "../../components/common/PageSizeSelector";

export default function ListProject() {
  const navigate = useNavigate();
  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("search") || "");
  const customerIdFilter = searchParams.get("customer_id");
  const customerNameFilter = (searchParams.get("customer_name") || "").trim().toLowerCase();
  const [currentPage, setCurrentPage] = useState(1);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");
  const [viewMode, setViewMode] = useState("table");
  const [selectedIds, setSelectedIds] = useState([]);
  const [canCreate, setCanCreate] = useState(true);
  const [canDelete, setCanDelete] = useState(true);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const [itemsPerPage, setItemsPerPage] = useState(12);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProjects(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    const checkPermissions = async () => {
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find((p) => p.doctype === "Project");
          if (perm) {
            setCanCreate(perm.can_create !== undefined ? perm.can_create : true);
            setCanDelete(perm.can_delete !== undefined ? perm.can_delete : true);
          }
        }
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, [token]);

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!canDelete) return;
    if (!window.confirm(`Permanently dissolve project "${name || id}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchProjects();
      } else {
        alert("Failed to delete project");
      }
    } catch (err) {
      console.error("Delete project error:", err);
      alert("Error deleting project");
    }
  };

  // Filter and Search Logic
  const filteredProjects = projects.filter((project) => {
    const term = searchTerm.toLowerCase();
    const nameMatch = project.project_name?.toLowerCase().includes(term);
    const seriesMatch = project.series?.toLowerCase().includes(term);
    const companyMatch = project.company?.toLowerCase().includes(term);
    const typeMatch = project.project_type?.toLowerCase().includes(term);
    const customerMatch = project.customer?.toLowerCase().includes(term);

    const matchesSearch = !searchTerm || nameMatch || seriesMatch || companyMatch || typeMatch || customerMatch;

    let matchesStatus = true;
    if (statusFilter !== "All Status") {
      matchesStatus = project.status?.toLowerCase() === statusFilter.toLowerCase();
    }

    let matchesPriority = true;
    if (priorityFilter !== "All Priority") {
      matchesPriority = project.priority?.toLowerCase() === priorityFilter.toLowerCase();
    }

    const matchesCustomer = (!customerIdFilter && !customerNameFilter) ||
      (customerIdFilter && String(project.customer_id || "") === String(customerIdFilter)) ||
      (customerNameFilter && (
        (project.customer || "").trim().toLowerCase() === customerNameFilter ||
        (project.customer_name || "").trim().toLowerCase() === customerNameFilter
      ));

    return matchesSearch && matchesStatus && matchesPriority && matchesCustomer;
  });

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredProjects.slice(startIndex, startIndex + itemsPerPage);

  const renderPriority = (priority) => {
    const p = (priority || "Medium").toLowerCase();
    let palette = { background: "rgba(148, 163, 184, 0.14)", color: "#64748b", border: "1px solid rgba(148, 163, 184, 0.28)" };
    if (p === "urgent" || p === "high") {
      palette = { background: "rgba(239, 68, 68, 0.14)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.28)" };
    } else if (p === "medium") {
      palette = { background: "rgba(245, 158, 11, 0.14)", color: "#f59e0b", border: "1px solid rgba(245, 158, 11, 0.28)" };
    }
    return (
      <span
        style={{
          ...palette,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "90px",
          padding: "3px 9px",
          borderRadius: "6px",
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.02em",
          whiteSpace: "nowrap",
        }}
      >
        {priority || "Medium"}
      </span>
    );
  };

  const renderStatus = (status) => {
    const s = status?.toLowerCase();
    if (s === "open" || s === "operational" || s === "in progress") {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 700, fontSize: '13px' }}>
          <CheckCircle2 size={14} />
          {status?.toUpperCase() || "OPEN"}
        </div>
      );
    }
    if (s === "completed") {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', fontWeight: 700, fontSize: '13px' }}>
          <CheckCircle2 size={14} />
          COMPLETED
        </div>
      );
    }
    if (s === "cancelled" || s === "closed") {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e11d48', fontWeight: 700, fontSize: '13px' }}>
          <XCircle size={14} />
          {status?.toUpperCase() || "CANCELLED"}
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontWeight: 700, fontSize: '13px' }}>
        <Clock size={14} />
        {status?.toUpperCase() || "ACTIVE"}
      </div>
    );
  };

  const toggleSelectAll = () => {
    if (currentItems.length > 0 && currentItems.every((p) => selectedIds.includes(p.id))) {
      setSelectedIds((prev) => prev.filter((id) => !currentItems.some((p) => p.id === id)));
    } else {
      const newIds = currentItems.map((p) => p.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...newIds])));
    }
  };

  const toggleSelectRow = (id, e) => {
    if (e) e.stopPropagation();
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected project(s)?`)) return;
    try {
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`${API_BASE_URL}/projects/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      );
      setSelectedIds([]);
      fetchProjects();
    } catch (err) {
      console.error("Bulk delete project error:", err);
      alert("Failed to delete some projects.");
    }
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
          background: #0b0e17; color: #f8fafc; font-size: 12.5px; min-width: 220px; outline: none;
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
        .kanban-board { display: flex; gap: 14px; padding: 16px; overflow-x: auto; flex: 1; }
        .kanban-col {
          min-width: 260px; flex: 1; background: #0b0e17; border: 1px solid #263044;
          border-radius: 10px; display: flex; flex-direction: column; overflow: hidden;
        }
        [data-theme="light"] .kanban-col, html[data-theme="light"] .kanban-col {
          background: #f8fafc; border-color: #e2e8f0;
        }
        .kanban-col-header {
          padding: 10px 14px; font-size: 12px; font-weight: 700; text-transform: uppercase;
          border-bottom: 1px solid #263044; display: flex; justify-content: space-between;
        }
        [data-theme="light"] .kanban-col-header, html[data-theme="light"] .kanban-col-header {
          border-bottom-color: #e2e8f0;
        }
        .kanban-col-body { padding: 10px; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }
      `}</style>

      <div className="main-content">
        <div className="page-action-bar">
          <div className="header-titles">
            <h1 className="page-title">Projects</h1>
            <span className="page-subtitle">Manage, track, and monitor active projects</span>
          </div>

          <div className="action-group">
            <button type="button" className="icon-btn" onClick={fetchProjects} title="Refresh">
              <RefreshCw size={14} />
            </button>

            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
              <option value="table">List View</option>
              <option value="card">Card View</option>
              <option value="kanban">Kanban View</option>
              <option value="report">Report View</option>
            </select>

            {selectedIds.length > 0 && (!permissionsLoaded || canDelete) && (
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

            {(!permissionsLoaded || canCreate) && (
              <button type="button" className="primary-btn-3d" onClick={() => navigate("/projects/new")}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Plus size={11} strokeWidth={3} />
                      New Project
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        <div className="filter-bar">
          <div className="filter-group-left">
            <input
              type="text"
              className="filter-input"
              placeholder="Search projects, customers..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
            <select
              className="filter-select"
              value={priorityFilter}
              onChange={(e) => { setPriorityFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All Priority">All Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All Status">All Status</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="table-card">
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#94a3b8" }}>Loading projects...</div>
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
                            checked={currentItems.length > 0 && currentItems.every((p) => selectedIds.includes(p.id))}
                            onChange={toggleSelectAll}
                          />
                        </th>
                        <th>Project Name</th>
                        <th>Customer</th>
                        <th>Start Date</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((project) => (
                        <tr key={project.id} onClick={() => navigate(`/projects/${project.id}`)}>
                          <td style={{ textAlign: "center" }} onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="cc-row-checkbox"
                              checked={selectedIds.includes(project.id)}
                              onChange={(e) => toggleSelectRow(project.id, e)}
                            />
                          </td>
                          <td>
                            <div className="proj-cell">
                              <div className="proj-icon-box">
                                <FolderKanban size={15} />
                              </div>
                              <div>
                                <div className="proj-name">{project.project_name}</div>
                                {project.project_type && <div className="proj-sub">{project.project_type}</div>}
                              </div>
                            </div>
                          </td>
                          <td>{project.customer || "—"}</td>
                          <td>{project.expected_start_date || "Not scheduled"}</td>
                          <td>{renderPriority(project.priority)}</td>
                          <td>{renderStatus(project.status)}</td>
                          <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                            {(!permissionsLoaded || canDelete) && (
                              <button
                                type="button"
                                className="action-btn"
                                title="Delete Project"
                                onClick={(e) => handleDelete(e, project.id, project.project_name)}
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {currentItems.length === 0 && (
                        <tr>
                          <td colSpan="7" style={{ textAlign: "center", padding: "60px", color: "#94a3b8" }}>
                            No projects found.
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
                    No projects found.
                  </div>
                ) : (
                  <div className="card-grid">
                    {currentItems.map((project) => (
                      <div key={project.id} className="proj-card" onClick={() => navigate(`/projects/${project.id}`)}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
                          <div className="proj-cell">
                            <div className="proj-icon-box">
                              <FolderKanban size={15} />
                            </div>
                            <div>
                              <div className="proj-name">{project.project_name}</div>
                              {project.project_type && <div className="proj-sub">{project.project_type}</div>}
                            </div>
                          </div>
                          {(!permissionsLoaded || canDelete) && (
                            <button
                              type="button"
                              className="action-btn"
                              title="Delete Project"
                              onClick={(e) => handleDelete(e, project.id, project.project_name)}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        <div className="proj-sub" style={{ marginBottom: 12 }}>
                          Customer: {project.customer || "—"}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid rgba(148, 163, 184, 0.15)" }}>
                          {renderStatus(project.status)}
                          <span className="proj-sub">{project.priority || "Normal"} · {project.expected_start_date || "—"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}

              {viewMode === "kanban" && (
                <div className="kanban-board">
                  {["Open", "In Progress", "Completed", "Cancelled"].map((colStatus) => {
                    const colItems = filteredProjects.filter((p) => (p.status || "Open").toLowerCase() === colStatus.toLowerCase());
                    return (
                      <div key={colStatus} className="kanban-col">
                        <div className="kanban-col-header">
                          <span>{colStatus}</span>
                          <span>{colItems.length}</span>
                        </div>
                        <div className="kanban-col-body">
                          {colItems.map((project) => (
                            <div key={project.id} className="proj-card" onClick={() => navigate(`/projects/${project.id}`)}>
                              <div className="proj-name">{project.project_name}</div>
                              <div className="proj-sub">{project.customer || "—"}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {filteredProjects.length > 0 && (
                <div className="pagination-footer">
                  <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                  <span style={{ fontSize: "12.5px", color: "#94a3b8", fontWeight: 600 }}>
                    Displaying {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredProjects.length)} of {filteredProjects.length} projects
                  </span>
                  {filteredProjects.length > itemsPerPage && (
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
}