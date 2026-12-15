import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Plus, RefreshCw, Loader2, Trash2 } from "lucide-react";
import "../../styles/clp-theme.css";
import { API_BASE_URL } from "../../config";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../common/PaginationBar";

const taskListCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap');

  .tsk-app-container {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
  }
  .tsk-main-content {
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
  [data-theme="light"] .tsk-app-container,
  [data-theme="light"] .tsk-main-content {
    background: #f4f5fa;
    color: #0f172a;
  }

  .tsk-page-action-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .tsk-header-titles {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .tsk-page-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
  }
  .tsk-page-subtitle {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
  }
  [data-theme="light"] .tsk-page-title { color: #0f172a; }
  [data-theme="light"] .tsk-page-subtitle { color: #64748b; }

  .tsk-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .tsk-icon-btn {
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: #151b2b;
    color: #e2e8f0;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'Inter', sans-serif;
  }
  .tsk-icon-btn:hover { border-color: #3b82f6; color: #60a5fa; }
  [data-theme="light"] .tsk-icon-btn {
    border-color: #e2e8f0;
    background: #ffffff;
    color: #334155;
  }
  [data-theme="light"] .tsk-icon-btn:hover { border-color: #2563eb; color: #2563eb; }

  .tsk-filter-bar {
    background: #151d27;
    border: 1px solid #1e2638;
    border-radius: 12px;
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    flex-wrap: wrap;
  }
  [data-theme="light"] .tsk-filter-bar {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }
  .tsk-filter-input {
    height: 36px;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    background: #0b0e17;
    color: #f8fafc;
    outline: none;
    padding: 0 12px;
    font-family: 'Inter', sans-serif;
    min-width: 240px;
    flex: 1 1 260px;
    max-width: 380px;
  }
  [data-theme="light"] .tsk-filter-input {
    background: #ffffff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  .tsk-filter-input::placeholder { color: #64748b; }

  .tsk-tabs-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .tsk-tab-btn {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: #131827;
    color: #94a3b8;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
  }
  .tsk-tab-btn.active {
    border-color: #2563eb;
    background: rgba(37, 99, 235, 0.14);
    color: #60a5fa;
  }
  [data-theme="light"] .tsk-tab-btn {
    border-color: #e2e8f0;
    background: #ffffff;
    color: #475569;
  }
  [data-theme="light"] .tsk-tab-btn.active {
    border-color: #2563eb;
    background: #eff6ff;
    color: #2563eb;
  }

  .tsk-table-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  [data-theme="light"] .tsk-table-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 14, 30, 0.03);
  }
  .tsk-table-scroll {
    overflow: auto;
    flex: 1;
    min-height: 0;
  }
  .tsk-data-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
  }
  .tsk-data-table thead {
    background: #0f1422;
    border-bottom: 1px solid #1e2638;
    height: 44px;
    position: sticky;
    top: 0;
    z-index: 10;
  }
  [data-theme="light"] .tsk-data-table thead {
    background: #f8fafc;
    border-bottom-color: #e2e8f0;
  }
  .tsk-data-table th {
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 800;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  [data-theme="light"] .tsk-data-table th { color: #64748b; }
  .tsk-data-table tbody tr {
    border-bottom: 1px solid #1a2234;
    transition: background 0.15s ease;
    cursor: pointer;
    background: #131827;
    height: 56px;
  }
  [data-theme="light"] .tsk-data-table tbody tr {
    background: #ffffff;
    border-bottom-color: #f1f5f9;
  }
  .tsk-data-table tbody tr:hover { background: #171e30; }
  [data-theme="light"] .tsk-data-table tbody tr:hover { background: #f8fafc; }
  .tsk-data-table td {
    padding: 10px 14px;
    font-size: 13px;
    color: #e2e8f0;
    vertical-align: middle;
  }
  [data-theme="light"] .tsk-data-table td { color: #334155; }

  .tsk-badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 9px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .tsk-badge-uniform {
    width: 114px;
    justify-content: center;
    text-align: center;
    white-space: nowrap;
  }
  .tsk-row-del-btn {
    padding: 6px;
    border: none;
    background: transparent;
    color: #94a3b8;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
  }
  .tsk-row-del-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.14);
  }
  .tsk-bulk-del-btn {
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid rgba(239, 68, 68, 0.35);
    background: rgba(239, 68, 68, 0.14);
    color: #ef4444;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'Inter', sans-serif;
  }
  .tsk-bulk-del-btn:hover {
    background: rgba(239, 68, 68, 0.22);
  }
  .tsk-checkbox {
    width: 15px;
    height: 15px;
    accent-color: #2563eb;
    cursor: pointer;
  }
`;

function getStatusBadgeStyle(status) {
  const s = (status || "Open").toLowerCase();
  if (s === "completed") return { background: "rgba(34, 197, 94, 0.14)", color: "#22c55e", border: "1px solid rgba(34, 197, 94, 0.28)" };
  if (s === "working") return { background: "rgba(59, 130, 246, 0.14)", color: "#3b82f6", border: "1px solid rgba(59, 130, 246, 0.28)" };
  if (s === "overdue" || s === "cancelled") return { background: "rgba(239, 68, 68, 0.14)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.28)" };
  if (s === "pending review") return { background: "rgba(245, 158, 11, 0.14)", color: "#f59e0b", border: "1px solid rgba(245, 158, 11, 0.28)" };
  return { background: "rgba(148, 163, 184, 0.14)", color: "#94a3b8", border: "1px solid rgba(148, 163, 184, 0.28)" };
}

function getPriorityBadgeStyle(priority) {
  const p = (priority || "Low").toLowerCase();
  if (p === "urgent" || p === "high") return { background: "rgba(239, 68, 68, 0.14)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.28)" };
  if (p === "medium") return { background: "rgba(245, 158, 11, 0.14)", color: "#f59e0b", border: "1px solid rgba(245, 158, 11, 0.28)" };
  return { background: "rgba(148, 163, 184, 0.14)", color: "#94a3b8", border: "1px solid rgba(148, 163, 184, 0.28)" };
}

export default function ListTask() {
  const [pgPage, setPgPage] = useState(1);
  const [pgSize, setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const location = useLocation();
  const qParams = new URLSearchParams(location.search);
  const projectParam = (qParams.get("project") || "").trim().toLowerCase();
  const projectIdParam = (qParams.get("project_id") || "").trim().toLowerCase();
  const initialStatus = qParams.get("status") || "All";
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/tasks/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(Array.isArray(data) ? data : data?.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const uniqueStatuses = ["All", ...new Set(tasks.map((t) => t.status || "Open"))];

  const filtered = tasks.filter((t) => {
    const matchesStatus = statusFilter === "All" || (t.status || "Open") === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (t.subject || "").toLowerCase().includes(q) ||
      (t.project || "").toLowerCase().includes(q) ||
      (t.status || "").toLowerCase().includes(q) ||
      (t.priority || "").toLowerCase().includes(q);
    const matchesProject = !projectParam || (() => {
      const p = String(t.project || "").trim().toLowerCase();
      return p === projectParam || (projectIdParam && p === projectIdParam);
    })();
    return matchesStatus && matchesSearch && matchesProject;
  });

  useEffect(() => {
    setPgPage(1);
  }, [search, statusFilter, tasks.length]);

  const paged = paginateItems(filtered, pgPage, pgSize);

  const allPagedSelected = paged.length > 0 && paged.every((t) => selectedIds.includes(t.id));

  const toggleSelectAll = (checked) => {
    if (checked) {
      const merged = new Set([...selectedIds, ...paged.map((t) => t.id)]);
      setSelectedIds(Array.from(merged));
    } else {
      const pagedSet = new Set(paged.map((t) => t.id));
      setSelectedIds((prev) => prev.filter((id) => !pagedSet.has(id)));
    }
  };

  const toggleSelectRow = (id, checked) => {
    setSelectedIds((prev) => (checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((item) => item !== id)));
  };

  const handleDeleteTask = async (e, taskId) => {
    e.stopPropagation();
    if (!window.confirm("Delete this task?")) return;
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        setSelectedIds((prev) => prev.filter((id) => id !== taskId));
      }
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected task(s)?`)) return;
    setDeleting(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await Promise.all(
        selectedIds.map((id) =>
          fetch(`${API_BASE_URL}/tasks/${id}`, { method: "DELETE", headers })
        )
      );
      setTasks((prev) => prev.filter((t) => !selectedIds.includes(t.id)));
      setSelectedIds([]);
    } catch (err) {
      console.error("Failed to bulk delete tasks:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="tsk-app-container">
      <style>{taskListCss}</style>
      <div className="tsk-main-content">
        {/* Header */}
        <div className="tsk-page-action-bar">
          <div className="tsk-header-titles">
            <h1 className="tsk-page-title">Tasks</h1>
            <span className="tsk-page-subtitle">
              Track, organize, and manage project and operational tasks ({filtered.length})
            </span>
          </div>

          <div className="tsk-header-actions">
            {selectedIds.length > 0 && (
              <button type="button" className="tsk-bulk-del-btn" onClick={handleBulkDelete} disabled={deleting}>
                <Trash2 size={14} /> {deleting ? "Deleting..." : `Delete (${selectedIds.length})`}
              </button>
            )}
            <button type="button" className="tsk-icon-btn" onClick={fetchTasks}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button type="button" className="primary-btn-3d" onClick={() => navigate("/tasks/new")}>
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    <Plus size={14} />
                    <span>New Task</span>
                  </span>
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="tsk-filter-bar">
          <input
            type="text"
            className="tsk-filter-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by subject, project, status, priority..."
          />
          <div className="tsk-tabs-row">
            {uniqueStatuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`tsk-tab-btn ${statusFilter === st ? "active" : ""}`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Table Card */}
        <div className="tsk-table-card">
          <div className="tsk-table-scroll">
            {loading ? (
              <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <Loader2 className="animate-spin" size={20} />
                <span>Loading tasks...</span>
              </div>
            ) : filtered.length > 0 ? (
              <table className="tsk-data-table">
                <thead>
                  <tr>
                    <th style={{ width: 42 }}>
                      <input
                        type="checkbox"
                        className="tsk-checkbox"
                        checked={allPagedSelected}
                        onChange={(e) => toggleSelectAll(e.target.checked)}
                        aria-label="Select all tasks"
                      />
                    </th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Project</th>
                    <th>Template</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((t) => (
                    <tr key={t.id} onClick={() => navigate(`/tasks/${t.id}`)}>
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="tsk-checkbox"
                          checked={selectedIds.includes(t.id)}
                          onChange={(e) => toggleSelectRow(t.id, e.target.checked)}
                          aria-label={`Select ${t.subject}`}
                        />
                      </td>
                      <td style={{ fontWeight: 700 }}>{t.subject}</td>
                      <td>
                        <span className="tsk-badge tsk-badge-uniform" style={getStatusBadgeStyle(t.status)}>
                          {t.status || "Open"}
                        </span>
                      </td>
                      <td>
                        <span className="tsk-badge tsk-badge-uniform" style={getPriorityBadgeStyle(t.priority)}>
                          {t.priority || "Low"}
                        </span>
                      </td>
                      <td>{t.project || "—"}</td>
                      <td>
                        <span
                          className="tsk-badge"
                          style={
                            t.is_template
                              ? { background: "rgba(37, 99, 235, 0.14)", color: "#3b82f6", border: "1px solid rgba(37, 99, 235, 0.28)" }
                              : { background: "rgba(148, 163, 184, 0.12)", color: "#94a3b8", border: "1px solid rgba(148, 163, 184, 0.22)" }
                          }
                        >
                          {t.is_template ? "Yes" : "No"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="tsk-row-del-btn"
                          title="Delete Task"
                          onClick={(e) => handleDeleteTask(e, t.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: 13.5 }}>
                No tasks found. Click <strong>New Task</strong> to create one.
              </div>
            )}
          </div>

          <PaginationBar
            totalItems={filtered.length}
            currentPage={pgPage}
            pageSize={pgSize}
            onPageChange={setPgPage}
            onPageSizeChange={setPgSize}
          />
        </div>
      </div>
    </div>
  );
}
