import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";

const ListProject = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_BASE_URL}/projects`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) {
          throw new Error("Failed to fetch projects");
        }
        const data = await response.json();
        setProjects(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const [selectedProjects, setSelectedProjects] = useState(new Set());

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedProjects(new Set(filteredProjects.map(p => p.id)));
    } else {
      setSelectedProjects(new Set());
    }
  };

  const handleSelectOne = (e, id) => {
    e.stopPropagation();
    const newSet = new Set(selectedProjects);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedProjects(newSet);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          setProjects(prev => prev.filter(p => p.id !== id));
          const newSet = new Set(selectedProjects);
          newSet.delete(id);
          setSelectedProjects(newSet);
        } else {
          alert("Failed to delete project");
        }
      } catch (err) {
        alert("Error deleting project");
      }
    }
  };

  // Filter and Search Logic
  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.project_name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase()) || 
      project.series?.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === "All" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Badge Color Helper
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Open": return "badge-open";
      case "Completed": return "badge-completed";
      case "Cancelled": return "badge-cancelled";
      default: return "badge-default";
    }
  };

  // Embedded CSS for full screen
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    
    /* Reset and Full Screen Setup */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { 
      height: 100%; 
      margin: 0; 
      padding: 0;
      background-color: #f3f7fa;
      font-family: 'Inter', sans-serif;
      overflow: hidden;
    }
    #root {
      height: 100%;
    }
    
    .list-container { 
      width: 100%; 
      height: 100vh;
      height: 100dvh; /* For mobile viewport height */
      display: flex;
      flex-direction: column;
      font-family: 'Inter', sans-serif; 
      padding: 24px 32px;
      background: #f3f7fa;
      overflow: hidden;
    }
    
    /* Header area */
    .list-header { 
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      margin-bottom: 24px;
      flex-shrink: 0;
    }
    .list-title { 
      font-size: 24px; 
      font-weight: 600; 
      color: #1e293b; 
    }
    .btn-create { 
      background: #1e293b; 
      color: #fff; 
      border: none; 
      padding: 10px 24px; 
      border-radius: 6px; 
      font-size: 14px; 
      font-weight: 600; 
      cursor: pointer; 
      text-decoration: none;
      transition: 0.2s;
    }
    .btn-create:hover { 
      background: #0f172a; 
    }

    /* Controls (Search & Filter) */
    .list-controls { 
      display: flex; 
      gap: 16px; 
      background: #fff; 
      padding: 16px 20px; 
      border-radius: 8px; 
      border: 1px solid #e2e8f0; 
      margin-bottom: 20px; 
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      flex-shrink: 0;
    }
    .search-input { 
      flex: 1; 
      height: 40px; 
      padding: 0 14px; 
      border: 1px solid #cbd5e1; 
      border-radius: 6px; 
      font-size: 14px; 
      outline: none;
      font-family: 'Inter', sans-serif;
    }
    .filter-select { 
      width: 200px; 
      height: 40px; 
      padding: 0 14px; 
      border: 1px solid #cbd5e1; 
      border-radius: 6px; 
      font-size: 14px; 
      background: #fff; 
      outline: none;
      font-family: 'Inter', sans-serif;
    }
    .search-input:focus, .filter-select:focus { 
      border-color: #3b82f6; 
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    /* Table Styling - Takes remaining space */
    .table-card { 
      background: #fff; 
      border: 1px solid #e2e8f0; 
      border-radius: 8px; 
      overflow: hidden; 
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0; /* Important for flex child overflow */
    }
    .table-wrap { 
      overflow: auto;
      flex: 1;
    }
    .proj-table { 
      width: 100%; 
      border-collapse: collapse; 
      text-align: left; 
      min-width: 800px; 
    }
    .proj-table th { 
      background: #f8fafc; 
      padding: 14px 18px; 
      font-size: 13px; 
      font-weight: 600; 
      color: #64748b; 
      border-bottom: 1px solid #e2e8f0;
      position: sticky;
      top: 0;
      z-index: 10;
      background: #f8fafc;
    }
    .proj-table td { 
      padding: 14px 18px; 
      border-bottom: 1px solid #f1f5f9; 
      font-size: 14px; 
      color: #1e293b; 
    }
    .proj-table tr:last-child td { 
      border-bottom: none; 
    }
    
    /* Clickable rows */
    .proj-table tr.clickable-row { 
      cursor: pointer; 
      transition: background-color 0.2s; 
    }
    .proj-table tr.clickable-row:hover { 
      background: #f1f5f9; 
    }

    /* Badges */
    .status-badge { 
      font-size: 12px; 
      padding: 4px 10px; 
      border-radius: 4px; 
      font-weight: 500; 
      display: inline-block; 
    }
    .badge-open { 
      background: #e0f2fe; 
      color: #0369a1; 
    }
    .badge-completed { 
      background: #dcfce7; 
      color: #15803d; 
    }
    .badge-cancelled { 
      background: #fee2e2; 
      color: #b91c1c; 
    }
    .badge-default { 
      background: #f1f5f9; 
      color: #475569; 
    }
    
    .priority-text { 
      font-weight: 500; 
    }
    .priority-High { 
      color: #ef4444; 
    }
    .priority-Medium { 
      color: #f59e0b; 
    }
    .priority-Low { 
      color: #10b981; 
    }

    /* Loading / Error / Empty States */
    .state-msg { 
      text-align: center; 
      padding: 60px; 
      color: #64748b; 
      font-size: 16px; 
      background: #fff; 
      border-radius: 8px; 
      border: 1px solid #e2e8f0;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Responsive Design */
    @media (max-width: 768px) { 
      .list-container { 
        padding: 16px; 
      }
      .list-controls { 
        flex-direction: column; 
        gap: 12px;
        padding: 14px 16px;
      }
      .filter-select { 
        width: 100%; 
      }
      .list-title { 
        font-size: 20px; 
      }
      .btn-create { 
        padding: 8px 18px; 
        font-size: 13px;
      }
      .proj-table th,
      .proj-table td {
        padding: 10px 12px;
        font-size: 13px;
      }
    }

    @media (max-width: 480px) {
      .list-container { 
        padding: 12px; 
      }
      .list-header {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
      }
      .list-title {
        font-size: 18px;
        text-align: center;
      }
      .btn-create {
        width: 100%;
        text-align: center;
      }
      .proj-table {
        min-width: 600px;
      }
      .proj-table th,
      .proj-table td {
        padding: 8px 10px;
        font-size: 12px;
      }
    }
  `;

  if (loading) return <><style>{css}</style><div className="list-container state-msg">Loading projects...</div></>;
  if (error) return <><style>{css}</style><div className="list-container state-msg" style={{color: '#ef4444'}}>Error: {error}</div></>;

  return (
    <>
      <style>{css}</style>
      <div className="list-container">
        
        {/* Title and Top Action */}
        <div className="list-header">
          <h1 className="list-title">Projects</h1>
          <button className="btn-create" onClick={() => window.location.href = '/create-project'}>
            + New Project
          </button>
        </div>

        {/* Search & Filters */}
        <div className="list-controls">
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search by project name or series..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Open">Open</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Projects Table View */}
        {filteredProjects.length === 0 ? (
          <div className="state-msg">No projects found.</div>
        ) : (
          <div className="table-card">
            <div className="table-wrap">
              <table className="proj-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center' }}>
                      <input 
                        type="checkbox" 
                        onChange={handleSelectAll}
                        checked={filteredProjects.length > 0 && selectedProjects.size === filteredProjects.length}
                        style={{ cursor: 'pointer' }}
                      />
                    </th>
                    <th>Series</th>
                    <th>Project Name</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Expected Start Date</th>
                    <th>Company</th>
                    <th>Users</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((project) => (
                    <tr 
                      key={project.id} 
                      className="clickable-row" 
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          checked={selectedProjects.has(project.id)}
                          onChange={(e) => handleSelectOne(e, project.id)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ fontWeight: 500, color: '#475569' }}>{project.series || "-"}</td>
                      <td style={{ fontWeight: 600 }}>{project.project_name}</td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(project.status)}`}>
                          {project.status}
                        </span>
                      </td>
                      <td>
                        <span className={`priority-text priority-${project.priority}`}>
                          {project.priority}
                        </span>
                      </td>
                      <td>{project.expected_start_date ? project.expected_start_date : "-"}</td>
                      <td>{project.company}</td>
                      <td style={{ color: "#64748b" }}>
                        {project.users && project.users.length > 0 
                          ? `${project.users.length} User(s)` 
                          : "None"}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={(e) => handleDelete(e, project.id)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: '#cbd5e1', display: 'inline-flex', alignItems: 'center'
                          }}
                          title="Delete Project"
                          onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                          onMouseLeave={e => e.currentTarget.style.color = '#cbd5e1'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ListProject;


