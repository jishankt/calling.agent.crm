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

  const getPriorityBadgeClass = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "badge-priority-high";
      case "medium":
        return "badge-priority-medium";
      case "low":
        return "badge-priority-low";
      default:
        return "";
    }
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

  return (
    <div className="project-list-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .project-list-root {
          padding: 40px;
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
        }

        .premium-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
        }

        .header-title-box h1 {
          font-family: 'Inter', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1.5px;
        }

        .header-title-box p {
          color: #64748b;
          font-size: 13px;
          margin-top: 6px;
          font-weight: 500;
        }

        .header-actions-p {
          display: flex;
          gap: 14px;
        }

        .btn-p {
          height: 36px;
          padding: 0 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
        }

        .btn-p-primary {
          background: #4361ee;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .btn-p-primary:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .btn-p-outline {
          background: white;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }

        .btn-p-outline:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .filter-ribbon-p {
          background: white;
          padding: 14px 20px;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }

        .search-container-p {
          width: 420px;
          position: relative;
          flex-shrink: 0;
        }

        .search-icon-p {
          position: absolute;
          left: 18px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        .search-input-p {
          width: 100%;
          height: 48px;
          padding: 0 20px 0 52px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 16px;
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s;
        }

        .search-input-p:focus {
          background: white;
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .advanced-filters-panel {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 16px 24px;
          margin-bottom: 30px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          animation: slideDown 0.2s ease-out;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .filter-select-p {
          height: 42px;
          padding: 0 16px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #334155;
          outline: none;
          cursor: pointer;
        }

        .filter-select-p:focus {
          border-color: #4361ee;
        }

        .glass-table-box {
          background: white;
          border-radius: 32px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .premium-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .premium-table th {
          padding: 22px 32px;
          background: #f8fafc;
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-bottom: 1px solid #e2e8f0;
        }

        .premium-table td {
          padding: 22px 32px;
          font-size: 13px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .premium-table tr:hover { 
          background: #f8fafc; 
          cursor: pointer; 
        }

        .project-cell {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .project-icon-box {
          width: 44px;
          height: 44px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e7ff;
          flex-shrink: 0;
        }

        .project-name-container {
          display: flex;
          flex-direction: column;
        }

        .project-name { 
          font-weight: 700; 
          color: #0f172a; 
          font-size: 13px; 
        }

        .project-series-sub {
          font-size: 12px;
          color: #94a3b8;
          font-family: monospace;
          margin-top: 2px;
        }

        .badge-p {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          background: #f1f5f9;
          color: #475569;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .badge-priority-high { 
          background: #fee2e2; 
          color: #b91c1c; 
        }

        .badge-priority-medium { 
          background: #fef3c7; 
          color: #b45309; 
        }

        .badge-priority-low { 
          background: #dcfce7; 
          color: #15803d; 
        }

        .action-flex-p {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }

        .icon-btn-p {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          transition: 0.2s;
          border: none;
          background: transparent;
          cursor: pointer;
        }

        .icon-btn-p:hover { 
          background: #f1f5f9; 
          color: #1e293b; 
        }

        .icon-btn-delete-p:hover { 
          background: #fff1f2; 
          color: #e11d48; 
        }

        .pagination-container-p {
          padding: 20px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-top: 1px solid #e2e8f0;
        }

        .pagination-btn-p {
          padding: 8px 18px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          background: white;
          border: 1.5px solid #e2e8f0;
          cursor: pointer;
          transition: 0.2s;
          color: #64748b;
        }

        .pagination-btn-p:hover:not(:disabled) { 
          background: #f8fafc; 
          border-color: #cbd5e1; 
          color: #1e293b; 
        }
        
        .pagination-btn-p:disabled { 
          opacity: 0.5; 
          cursor: not-allowed; 
        }

        .spinner-container-p {
          padding: 100px;
          text-align: center;
        }

        .loader-premium-p {
          width: 48px; 
          height: 48px; 
          border: 5px solid #f1f5f9; 
          border-top-color: #4361ee;
          border-radius: 50%; 
          animation: spin 0.8s linear infinite;
          margin: 0 auto 24px;
        }

        @keyframes spin { 
          to { transform: rotate(360deg); } 
        }
        @media (max-width: 900px) {
          .project-list-root {
            padding: 16px !important;
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            overflow-x: hidden !important;
          }
          .premium-header {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 12px;
          }
          .header-actions-p {
            width: 100%;
            flex-wrap: wrap;
          }
          .filter-ribbon-p {
            flex-direction: column;
            align-items: stretch !important;
            gap: 10px;
          }
          .search-container-p {
            width: 100% !important;
            max-width: 100% !important;
          }
          .glass-table-box {
            width: 100% !important;
            max-width: 100% !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch;
          }
          .premium-table {
            min-width: 720px;
          }
        }
      `}</style>

      {/* Header */}
      <div className="premium-header">
        <div className="header-title-box">
          <h1>Project Registry</h1>
          <p>Portfolio tracking, operational status, and delivery milestones</p>
        </div>
        <div className="header-actions-p">
          <button className="btn-p btn-p-outline" onClick={fetchProjects}>
            <RefreshCw size={18} />
            Sync Repository
          </button>
          {(!permissionsLoaded || canCreate) && (
            <button className="btn-p btn-p-primary" onClick={() => navigate('/create-project')}>
              <Plus size={18} />
              Establish Project
            </button>
          )}
        </div>
      </div>

      {/* Filter Ribbon */}
      <div className="filter-ribbon-p">
        <div className="search-container-p">
          <Search className="search-icon-p" size={20} />
          <input
            className="search-input-p"
            placeholder="Search project identifiers, series, company..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div style={{ marginLeft: "auto", display: "flex", gap: "10px", alignItems: "center" }}>
          {(statusFilter !== "All Status" || priorityFilter !== "All Priority") && (
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#4361ee" }}>
              Active Filters
            </span>
          )}
          <button
            className="icon-btn-p"
            style={{ color: showAdvancedFilters ? "#4361ee" : undefined }}
            title="Toggle Filters"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          >
            <SlidersHorizontal size={20} />
          </button>
          <button className="icon-btn-p" title="Global Scope">
            <Globe size={20} />
          </button>
        </div>
      </div>

      {/* Advanced Filter Drawer */}
      {showAdvancedFilters && (
        <div className="advanced-filters-panel">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#64748b" }}>Status:</span>
            <select
              className="filter-select-p"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All Status">All Status</option>
              <option value="Open">Open</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#64748b" }}>Priority:</span>
            <select
              className="filter-select-p"
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All Priority">All Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {(statusFilter !== "All Status" || priorityFilter !== "All Priority" || searchTerm) && (
            <button
              onClick={() => {
                setStatusFilter("All Status");
                setPriorityFilter("All Priority");
                setSearchTerm("");
                setCurrentPage(1);
              }}
              style={{
                marginLeft: "auto",
                border: "none",
                background: "transparent",
                color: "#e11d48",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Table Box */}
      <div className="glass-table-box">
        {loading ? (
          <div className="spinner-container-p">
            <div className="loader-premium-p"></div>
            <p style={{ color: "#64748b", fontWeight: 700, fontSize: "15px" }}>
              Retrieving project repository data...
            </p>
          </div>
        ) : (
          <>
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Project Identifier</th>
                  <th>Organization / Team</th>
                  <th>Timeline</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((project) => (
                  <tr
                    key={project.id}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    <td>
                      <div className="project-cell">
                        <div className="project-icon-box">
                          <FolderKanban size={20} />
                        </div>
                        <div className="project-name-container">
                          <div className="project-name">{project.project_name}</div>
                          {project.series && (
                            <div className="project-series-sub">{project.series}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span style={{ fontWeight: 600, color: "#475569" }}>
                          {project.company || "General"}
                        </span>
                        {project.users && project.users.length > 0 && (
                          <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "2px" }}>
                            {project.users.length} assigned member{project.users.length > 1 ? "s" : ""}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#64748b", fontSize: "14px", fontWeight: 500 }}>
                        <Calendar size={14} style={{ color: "#94a3b8" }} />
                        <span>{project.expected_start_date || "Not scheduled"}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge-p ${getPriorityBadgeClass(project.priority)}`}>
                        {project.priority || "Normal"}
                      </span>
                    </td>
                    <td>{renderStatus(project.status)}</td>
                    <td>
                      <div className="action-flex-p">
                        <button
                          className="icon-btn-p"
                          title="View Details"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/projects/${project.id}`);
                          }}
                        >
                          <MoreHorizontal size={20} />
                        </button>
                        <button
                          className="icon-btn-p"
                          title="Open Project"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/projects/${project.id}`);
                          }}
                        >
                          <ChevronRight size={20} />
                        </button>
                        {(!permissionsLoaded || canDelete) && (
                          <button
                            className="icon-btn-p icon-btn-delete-p"
                            title="Delete Project"
                            onClick={(e) => handleDelete(e, project.id, project.project_name)}
                          >
                            <Trash2 size={20} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {currentItems.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "100px", color: "#94a3b8" }}>
                      <Briefcase size={48} style={{ marginBottom: "16px", opacity: 0.3 }} />
                      <p style={{ fontSize: "16px", fontWeight: 600 }}>No projects found in repository.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {filteredProjects.length > 0 && (
              <div className="pagination-container-p">
                <PageSizeSelector value={itemsPerPage} onChange={setItemsPerPage} onPageReset={() => setCurrentPage(1)} />
                <span style={{ fontSize: "14px", color: "#64748b", fontWeight: 700 }}>
                  Displaying {startIndex + 1} -{" "}
                  {Math.min(startIndex + itemsPerPage, filteredProjects.length)} of{" "}
                  {filteredProjects.length} projects
                </span>
                {filteredProjects.length > itemsPerPage && (
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      className="pagination-btn-p"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                    >
                      Prev
                    </button>
                    <button
                      className="pagination-btn-p"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}