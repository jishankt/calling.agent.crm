import "../../styles/clp-theme.css";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";

export default function DetailTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [projects, setProjects] = useState([]);
  const [parentTasks, setParentTasks] = useState([]);
  const [formData, setFormData] = useState({
    subject: "",
    status: "Open",
    project: "",
    priority: "Low",
    issue: "",
    weight: 0,
    task_type: "",
    parent_task: "",
    task_date: "",
    task_time: "",
    is_group: false,
    is_template: false,
    description: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${API_BASE_URL}/tasks/${id}`, { headers }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE_URL}/projects/`, { headers }).then((r) => (r.ok ? r.json() : [])),
      fetch(`${API_BASE_URL}/tasks/`, { headers }).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([task, projs, allTasks]) => {
        if (task) setFormData(task);
        else setError("Task not found");
        setProjects(Array.isArray(projs) ? projs : projs?.data || []);
        setParentTasks((Array.isArray(allTasks) ? allTasks : allTasks?.data || []).filter((t) => String(t.id) !== String(id)));
      })
      .catch(() => setError("Failed to load task"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.subject.trim()) {
      setError("Subject is required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          ...formData,
          weight: Number(formData.weight) || 0,
        }),
      });
      if (!res.ok) throw new Error("Failed to update task");
      const updated = await res.json();
      setFormData(updated);
    } catch (err) {
      setError(err.message || "Error updating task");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this task?")) return;
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok) navigate("/tasks");
  };

  if (loading) return <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading task...</div>;

  return (
    <div className="clp-page">
      <form onSubmit={handleSave}>
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/tasks")}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">{formData.subject || `Task #${id}`}</h1>
              <span className="clp-status-pill" style={{ borderRadius: "6px" }}>
                <span className="clp-status-dot" />
                {formData.status || "Open"}
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="clp-btn clp-btn-danger"
              onClick={handleDelete}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: "8px" }}
            >
              <Trash2 size={14} /> Delete
            </button>
            <button type="submit" className="primary-btn-3d clp-save-btn-compact" disabled={saving}>
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Save size={14} /> {saving ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        <div className="clp-main-content" style={{ padding: "0 16px 32px", width: "100%", boxSizing: "border-box" }}>
          {error && <div className="clp-alert clp-alert-error" style={{ marginBottom: 16 }}>{error}</div>}

          <div className="clp-section-card" style={{ marginBottom: 20 }}>
            <div className="clp-section-header">
              <div className="clp-section-header-left">
                <div className="clp-section-number-badge">01</div>
                <div className="clp-section-title-wrap">
                  <h3 className="clp-section-title">Task Details</h3>
                  <p className="clp-section-desc">Core task information, schedule, and hierarchy</p>
                </div>
              </div>
            </div>
            <div className="clp-section-body">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px 20px" }}>
                <div className="clp-form-group">
                  <label className="clp-label">Subject <span className="clp-required-star">*</span></label>
                  <input className="clp-input" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required />
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Status</label>
                  <select
                    className="clp-select"
                    value={formData.status || "Open"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    {["Open", "Working", "Pending Review", "Overdue", "Completed", "Cancelled", "Template"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Project</label>
                  <SearchableSelect
                    value={formData.project || ""}
                    onChange={(val) => setFormData({ ...formData, project: val })}
                    options={projects.map((p) => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name || p.id }))}
                    placeholder="Select Project"
                    onCreateNew={() => navigate("/projects/create")}
                    createNewText="+ Create a new Project"
                  />
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Priority</label>
                  <select
                    className="clp-select"
                    value={formData.priority || "Low"}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    {["Low", "Medium", "High", "Urgent"].map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Date</label>
                  <input type="date" className="clp-input" value={formData.task_date || ""} onChange={(e) => setFormData({ ...formData, task_date: e.target.value })} />
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Time</label>
                  <input type="time" className="clp-input" value={formData.task_time || ""} onChange={(e) => setFormData({ ...formData, task_time: e.target.value })} />
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Issue</label>
                  <input className="clp-input" value={formData.issue || ""} onChange={(e) => setFormData({ ...formData, issue: e.target.value })} />
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Weight</label>
                  <input type="number" step="0.01" className="clp-input" value={formData.weight ?? 0} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} />
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Type</label>
                  <input className="clp-input" value={formData.task_type || ""} onChange={(e) => setFormData({ ...formData, task_type: e.target.value })} />
                </div>
                <div className="clp-form-group">
                  <label className="clp-label">Parent Task</label>
                  <SearchableSelect
                    value={formData.parent_task || ""}
                    onChange={(val) => setFormData({ ...formData, parent_task: val })}
                    options={parentTasks.map((t) => ({ value: t.subject, label: t.subject }))}
                    placeholder="Select Parent Task"
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: 28, marginTop: 18, flexWrap: "wrap", alignItems: "center" }}>
                <ToggleSwitch
                  id="task-detail-is-group"
                  checked={Boolean(formData.is_group)}
                  onChange={(e) => setFormData({ ...formData, is_group: e.target.checked })}
                  label="Is Group"
                />
                <ToggleSwitch
                  id="task-detail-is-template"
                  checked={Boolean(formData.is_template)}
                  onChange={(e) => setFormData({ ...formData, is_template: e.target.checked })}
                  label="Is Template"
                />
              </div>
            </div>
          </div>

          <div className="clp-section-card">
            <div className="clp-section-header">
              <div className="clp-section-header-left">
                <div className="clp-section-number-badge">02</div>
                <div className="clp-section-title-wrap">
                  <h3 className="clp-section-title">Task Description</h3>
                  <p className="clp-section-desc">Additional notes and details</p>
                </div>
              </div>
            </div>
            <div className="clp-section-body">
              <textarea
                rows={5}
                className="clp-input"
                style={{ width: "100%", resize: "vertical" }}
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Type something..."
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
