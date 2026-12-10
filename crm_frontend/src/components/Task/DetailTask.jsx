import "../../styles/clp-theme.css";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckSquare, Save, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";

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
    <div className="clp-page-shell">
      <form onSubmit={handleSave}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 24px", background: "#fff", borderBottom: "1px solid #e2e8f0", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button type="button" className="clp-btn clp-btn-secondary" onClick={() => navigate("/tasks")} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <ArrowLeft size={15} /> Go Back
            </button>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>{formData.subject || `Task #${id}`}</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button type="button" className="clp-btn clp-btn-danger" onClick={handleDelete} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Trash2 size={14} /> Delete
            </button>
            <button type="submit" className="clp-btn clp-btn-primary" disabled={saving} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Save size={15} /> {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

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
                  <select className="clp-select" value={formData.status || "Open"} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    {["Open", "Working", "Pending Review", "Overdue", "Template", "Completed", "Cancelled"].map((s) => (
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
                  <select className="clp-select" value={formData.priority || "Low"} onChange={(e) => setFormData({ ...formData, priority: e.target.value })}>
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

              <div style={{ display: "flex", gap: 24, marginTop: 18 }}>
                <label className="clp-checkbox-label" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  <input type="checkbox" checked={Boolean(formData.is_group)} onChange={(e) => setFormData({ ...formData, is_group: e.target.checked })} />
                  Is Group
                </label>
                <label className="clp-checkbox-label" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  <input type="checkbox" checked={Boolean(formData.is_template)} onChange={(e) => setFormData({ ...formData, is_template: e.target.checked })} />
                  Is Template
                </label>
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
