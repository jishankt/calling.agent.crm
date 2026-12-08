import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
  DollarSign,
  Plus,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const STATUS_COLORS = {
  Open: "#3b82f6",
  Completed: "#10b981",
  Cancelled: "#94a3b8",
};
const PIE_PALETTE = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4"];

export default function ProjectDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    status: "All",
    priority: "All",
    project_type: "All",
    department: "All",
    customer: "",
  });

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const params = new URLSearchParams();
      if (filters.status !== "All") params.set("status", filters.status);
      if (filters.priority !== "All") params.set("priority", filters.priority);
      if (filters.project_type !== "All") params.set("project_type", filters.project_type);
      if (filters.department !== "All") params.set("department", filters.department);
      if (filters.customer.trim()) params.set("customer", filters.customer.trim());

      const res = await fetch(`${API_BASE_URL}/projects-dashboard?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const msg = typeof err.detail === "string" ? err.detail : (err.detail ? JSON.stringify(err.detail) : "Failed to load Project Dashboard");
        throw new Error(msg);
      }
      setData(await res.json());
    } catch (e) {
      setError(e.message || "Failed to load Project Dashboard");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const kpis = data?.kpis || {
    total_projects: 0,
    open_projects: 0,
    completed_projects: 0,
    overdue_projects: 0,
    total_estimated_cost: 0,
  };

  const projectTypes = Array.from(new Set((data?.by_project_type || []).map((d) => d.name).filter(Boolean)));
  const departments = Array.from(new Set((data?.by_department || []).map((d) => d.name).filter(Boolean)));

  const kpiCards = [
    { label: "Total Projects", value: kpis.total_projects, icon: FolderKanban, color: "#2563eb", bg: "rgba(37,99,235,0.1)" },
    { label: "Open / Active", value: kpis.open_projects, icon: Clock, color: "#0284c7", bg: "rgba(2,132,199,0.1)" },
    { label: "Completed", value: kpis.completed_projects, icon: CheckCircle2, color: "#10b981", bg: "rgba(16,185,129,0.1)" },
    { label: "Overdue", value: kpis.overdue_projects, icon: AlertTriangle, color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
    {
      label: "Estimated Cost",
      value: Number(kpis.total_estimated_cost || 0).toLocaleString(undefined, { maximumFractionDigits: 2 }),
      icon: DollarSign,
      color: "#8b5cf6",
      bg: "rgba(139,92,246,0.1)",
    },
  ];

  return (
    <div style={{ padding: "20px 24px", maxWidth: 1400, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            type="button"
            onClick={() => navigate("/projects")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", color: "var(--lp-text-primary, #1e293b)", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
          >
            <ArrowLeft size={15} /> Projects
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "var(--lp-text-primary, #0f172a)" }}>Project Dashboard</h1>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--lp-text-secondary, #64748b)" }}>
              Overview of project status, priority, timelines, and estimated cost
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            onClick={fetchDashboard}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 12px", borderRadius: 8, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", color: "var(--lp-text-primary, #1e293b)", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => navigate("/projects/new")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
          >
            <Plus size={15} /> Add Project
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, padding: 14, borderRadius: 12, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", marginBottom: 20 }}>
        <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--lp-border, #cbd5e1)", fontSize: 13 }}>
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select value={filters.priority} onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--lp-border, #cbd5e1)", fontSize: 13 }}>
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select value={filters.project_type} onChange={(e) => setFilters((f) => ({ ...f, project_type: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--lp-border, #cbd5e1)", fontSize: 13 }}>
          <option value="All">All Project Types</option>
          {projectTypes.map((pt) => <option key={pt} value={pt}>{pt}</option>)}
        </select>
        <select value={filters.department} onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--lp-border, #cbd5e1)", fontSize: 13 }}>
          <option value="All">All Departments</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input
          type="text"
          placeholder="Filter by customer..."
          value={filters.customer}
          onChange={(e) => setFilters((f) => ({ ...f, customer: e.target.value }))}
          style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--lp-border, #cbd5e1)", fontSize: 13 }}
        />
      </div>

      {error && (
        <div style={{ padding: 12, borderRadius: 8, background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", marginBottom: 16, fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 20 }}>
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} style={{ padding: 16, borderRadius: 12, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 12, color: "var(--lp-text-secondary, #64748b)", fontWeight: 600 }}>{card.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--lp-text-primary, #0f172a)", marginTop: 4 }}>{loading ? "—" : card.value}</div>
              </div>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: card.bg, color: card.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 16, marginBottom: 20 }}>
        <div style={{ padding: 16, borderRadius: 12, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", height: 300 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "var(--lp-text-primary, #0f172a)" }}>Projects by Status</h3>
          <ResponsiveContainer width="100%" height={235}>
            <PieChart>
              <Pie data={data?.by_status || []} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {(data?.by_status || []).map((entry, idx) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || PIE_PALETTE[idx % PIE_PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={{ padding: 16, borderRadius: 12, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", height: 300 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "var(--lp-text-primary, #0f172a)" }}>Projects by Priority</h3>
          <ResponsiveContainer width="100%" height={235}>
            <BarChart data={data?.by_priority || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Bar dataKey="value" name="Projects" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ padding: 16, borderRadius: 12, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", height: 300 }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "var(--lp-text-primary, #0f172a)" }}>Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={235}>
            <BarChart data={data?.monthly_trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar dataKey="created" name="Created" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Projects Table */}
      <div style={{ borderRadius: 12, border: "1px solid var(--lp-border, #e2e8f0)", background: "var(--lp-bg-card, #fff)", overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--lp-border, #e2e8f0)", fontWeight: 700, fontSize: 14, color: "var(--lp-text-primary, #0f172a)" }}>
          Projects ({(data?.projects || []).length})
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "var(--lp-bg-card-secondary, #f8fafc)", textAlign: "left", color: "var(--lp-text-secondary, #64748b)" }}>
                <th style={{ padding: "10px 14px" }}>Project</th>
                <th style={{ padding: "10px 14px" }}>Customer</th>
                <th style={{ padding: "10px 14px" }}>Status</th>
                <th style={{ padding: "10px 14px" }}>Priority</th>
                <th style={{ padding: "10px 14px" }}>End Date</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>Estimated Cost</th>
              </tr>
            </thead>
            <tbody>
              {(data?.projects || []).map((p) => (
                <tr
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}`)}
                  style={{ borderTop: "1px solid var(--lp-border, #e2e8f0)", cursor: "pointer" }}
                >
                  <td style={{ padding: "10px 14px", fontWeight: 600, color: "#2563eb" }}>
                    {p.project_name}
                    <div style={{ fontSize: 11, color: "#64748b", fontWeight: 400 }}>{p.series || `#${p.id}`}</div>
                  </td>
                  <td style={{ padding: "10px 14px" }}>{p.customer || "—"}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{ padding: "3px 8px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: p.status === "Completed" ? "rgba(16,185,129,0.12)" : "rgba(59,130,246,0.12)", color: p.status === "Completed" ? "#059669" : "#2563eb" }}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ padding: "10px 14px" }}>{p.priority}</td>
                  <td style={{ padding: "10px 14px", color: p.is_overdue ? "#dc2626" : "inherit", fontWeight: p.is_overdue ? 600 : 400 }}>
                    {p.expected_end_date || "—"}{p.is_overdue ? " (Overdue)" : ""}
                  </td>
                  <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 600 }}>
                    {Number(p.estimated_cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
              {!loading && (!data?.projects || data.projects.length === 0) && (
                <tr>
                  <td colSpan={6} style={{ padding: 24, textAlign: "center", color: "#64748b" }}>
                    No projects found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
