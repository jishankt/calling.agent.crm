import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  AlertCircle,
  Loader2,
  Calendar,
  Building2,
  User,
  Tag,
  DollarSign,
  Layers,
  Users,
  CheckSquare,
  CheckCircle2,
  Clock,
  CircleDot,
  AlertTriangle,
  Info,
  Paperclip,
  FileText,
  Receipt,
  Landmark,
  Upload,
  Trash2,
  Lock,
  ExternalLink,
} from "lucide-react";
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
  getProject360,
  getProjectAttachments,
  uploadProjectAttachment,
  deleteProjectAttachment,
} from "../../services/projectService";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";

const STATUS_BADGE = {
  Open: { bg: "rgba(37, 99, 235, 0.14)", color: "#3b82f6", border: "rgba(37, 99, 235, 0.28)" },
  Completed: { bg: "rgba(16, 185, 129, 0.14)", color: "#10b981", border: "rgba(16, 185, 129, 0.28)" },
  Cancelled: { bg: "rgba(239, 68, 68, 0.14)", color: "#ef4444", border: "rgba(239, 68, 68, 0.28)" },
};

const PRIORITY_BADGE = {
  High: { bg: "rgba(239, 68, 68, 0.14)", color: "#ef4444", border: "rgba(239, 68, 68, 0.28)" },
  Medium: { bg: "rgba(245, 158, 11, 0.14)", color: "#f59e0b", border: "rgba(245, 158, 11, 0.28)" },
  Low: { bg: "rgba(148, 163, 184, 0.14)", color: "#94a3b8", border: "rgba(148, 163, 184, 0.28)" },
};

const TASK_STATUS_COLORS = {
  Open: "#3b82f6",
  Working: "#0ea5e9",
  "Pending Review": "#f59e0b",
  Overdue: "#ef4444",
  Completed: "#10b981",
  Cancelled: "#94a3b8",
  Template: "#8b5cf6",
};

const TASK_PRIORITY_COLORS = {
  Low: "#94a3b8",
  Medium: "#3b82f6",
  High: "#f59e0b",
  Urgent: "#ef4444",
};

const cardStyle = {
  background: "var(--clp-card-bg, #ffffff)",
  border: "1px solid var(--clp-border, #e2e8f0)",
  borderRadius: 12,
  padding: "16px 18px",
  boxShadow: "var(--clp-card-shadow)",
};

const tooltipStyle = {
  background: "var(--clp-card-bg, #ffffff)",
  border: "1px solid var(--clp-border, #e2e8f0)",
  borderRadius: 8,
  color: "var(--clp-text-primary, #0f172a)",
  fontSize: 12,
};

function stripHtml(html) {
  if (!html) return "";
  return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function MetaItem({ icon, label, value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 7,
          background: "var(--clp-card-subtle, #f8fafc)",
          border: "1px solid var(--clp-border, #e2e8f0)",
          color: "var(--clp-text-secondary, #64748b)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--clp-text-muted, #94a3b8)", textTransform: "uppercase" }}>
          {label}
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {value}
        </div>
      </div>
    </div>
  );
}

function FinItem({ icon, color, bg, label, value, sub, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: "12px 14px",
        borderRadius: 10,
        background: "var(--clp-card-subtle, #f8fafc)",
        border: "1px solid var(--clp-border-subtle, #e2e8f0)",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        cursor: onClick ? "pointer" : "default",
        transition: "border-color 0.15s ease, transform 0.15s ease",
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = "var(--clp-primary, #2563eb)";
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = "var(--clp-border-subtle, #e2e8f0)";
        }
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "var(--clp-text-secondary, #64748b)", textTransform: "uppercase" }}>
          {label}
        </span>
        <span style={{ width: 26, height: 26, borderRadius: 6, background: bg, color, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          {icon}
        </span>
      </div>
      <div style={{ fontSize: 16, fontWeight: 800, color: "var(--clp-text-primary, #0f172a)" }}>{value}</div>
      <div style={{ fontSize: 11, color: "var(--clp-text-muted, #94a3b8)" }}>{sub}</div>
    </div>
  );
}

function ProjectHeaderSection({ project, completion, currency }) {
  if (!project) return null;
  const statusStyle = STATUS_BADGE[project.status] || STATUS_BADGE.Open;
  const priorityStyle = PRIORITY_BADGE[project.priority] || PRIORITY_BADGE.Medium;
  const pct = Number(completion?.percentage || 0);
  const plainNotes = stripHtml(project.notes);

  return (
    <div style={{ ...cardStyle, padding: "18px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "var(--clp-text-primary, #0f172a)", letterSpacing: "-0.02em" }}>
              {project.project_name}
            </h2>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 9px",
                borderRadius: 6,
                background: "var(--clp-card-subtle, #f8fafc)",
                border: "1px solid var(--clp-border, #e2e8f0)",
                color: "var(--clp-text-secondary, #475569)",
              }}
            >
              {project.series || `PROJ-${project.id}`}
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 9px",
                borderRadius: 6,
                background: statusStyle.bg,
                color: statusStyle.color,
                border: `1px solid ${statusStyle.border}`,
              }}
            >
              {project.status}
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 9px",
                borderRadius: 6,
                background: priorityStyle.bg,
                color: priorityStyle.color,
                border: `1px solid ${priorityStyle.border}`,
              }}
            >
              {project.priority} Priority
            </span>
          </div>

          {plainNotes && (
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--clp-text-secondary, #64748b)", lineHeight: 1.5, maxWidth: 820 }}>
              {plainNotes}
            </p>
          )}
        </div>

        <div
          style={{
            minWidth: 150,
            padding: "10px 14px",
            borderRadius: 10,
            background: "var(--clp-primary-tint, rgba(37, 99, 235, 0.1))",
            border: "1px solid rgba(37, 99, 235, 0.25)",
            textAlign: "right",
          }}
        >
          <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", color: "var(--clp-text-secondary, #64748b)", letterSpacing: "0.04em" }}>
            Overall Completion
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "var(--clp-primary, #2563eb)", marginTop: 2 }}>
            {pct.toFixed(1)}%
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: 12,
          marginTop: 16,
          paddingTop: 14,
          borderTop: "1px solid var(--clp-border-subtle, #f1f5f9)",
        }}
      >
        <MetaItem icon={<User size={14} />} label="Customer" value={project.customer || "—"} />
        <MetaItem icon={<Tag size={14} />} label="Project Type" value={project.project_type || "—"} />
        <MetaItem icon={<Layers size={14} />} label="Department" value={project.department || "—"} />
        <MetaItem icon={<Building2 size={14} />} label="Company" value={project.company || "—"} />
        <MetaItem icon={<Calendar size={14} />} label="Expected Start" value={project.expected_start_date || "—"} />
        <MetaItem icon={<Calendar size={14} />} label="Expected End" value={project.expected_end_date || "—"} />
        <MetaItem
          icon={<DollarSign size={14} />}
          label="Estimated Cost"
          value={`${currency} ${Number(project.estimated_cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        />
      </div>
    </div>
  );
}

function ProjectKPISection({ kpis, project, onNavigate }) {
  const safe = kpis || {};
  const projKey = encodeURIComponent(project?.project_name || project?.id || "");
  const singleTaskId = safe.single_task_id;
  const cards = [
    { label: "Project Members", value: safe.total_members ?? 0, icon: Users, color: "#3b82f6", bg: "rgba(59, 130, 246, 0.14)", to: "/users" },
    { label: "Total Tasks", value: safe.total_tasks ?? 0, icon: CheckSquare, color: "#6366f1", bg: "rgba(99, 102, 241, 0.14)", to: singleTaskId ? `/tasks/${singleTaskId}` : `/tasks?project=${projKey}` },
    { label: "Completed Tasks", value: safe.completed_tasks ?? 0, icon: CheckCircle2, color: "#10b981", bg: "rgba(16, 185, 129, 0.14)", to: singleTaskId && (safe.completed_tasks ?? 0) === 1 ? `/tasks/${singleTaskId}` : `/tasks?project=${projKey}&status=Completed` },
    { label: "In-Progress Tasks", value: safe.in_progress_tasks ?? 0, icon: Clock, color: "#0ea5e9", bg: "rgba(14, 165, 233, 0.14)", to: singleTaskId && (safe.in_progress_tasks ?? 0) === 1 ? `/tasks/${singleTaskId}` : `/tasks?project=${projKey}&status=Working` },
    { label: "Pending Tasks", value: safe.pending_tasks ?? 0, icon: CircleDot, color: "#f59e0b", bg: "rgba(245, 158, 11, 0.14)", to: singleTaskId && (safe.pending_tasks ?? 0) === 1 ? `/tasks/${singleTaskId}` : `/tasks?project=${projKey}&status=Open` },
    { label: "Overdue Tasks", value: safe.overdue_tasks ?? 0, icon: AlertTriangle, color: "#ef4444", bg: "rgba(239, 68, 68, 0.14)", to: singleTaskId && (safe.overdue_tasks ?? 0) === 1 ? `/tasks/${singleTaskId}` : `/tasks?project=${projKey}&status=Overdue` },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 12 }}>
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            onClick={() => onNavigate(c.to)}
            style={{
              background: "var(--clp-card-bg, #ffffff)",
              border: "1px solid var(--clp-border, #e2e8f0)",
              borderRadius: 10,
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              boxShadow: "var(--clp-card-shadow)",
              cursor: "pointer",
              transition: "border-color 0.15s ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--clp-primary, #2563eb)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--clp-border, #e2e8f0)"; }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--clp-text-secondary, #64748b)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                {c.label}
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "var(--clp-text-primary, #0f172a)", marginTop: 4 }}>
                {c.value}
              </div>
            </div>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 9,
                background: c.bg,
                color: c.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Icon size={18} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ProjectProgressSection({ completion, kpis }) {
  const pct = Number(completion?.percentage || 0);
  const method = completion?.method || "Task Completion";
  const basis = completion?.basis || "task_count";
  const hasTasks = Boolean(completion?.has_tasks);
  const barColor = pct >= 100 ? "#10b981" : pct >= 50 ? "#2563eb" : "#f59e0b";

  return (
    <div style={{ ...cardStyle, padding: "16px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>
            Project Completion Progress
          </div>
          <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)", marginTop: 2 }}>
            Method: <strong>{method}</strong>
            {basis === "weighted" && ` • Weighted (${completion?.completed_weight ?? 0} / ${completion?.total_weight ?? 0})`}
            {basis === "task_count" && ` • Task Count (${kpis?.completed_tasks ?? 0} / ${kpis?.total_tasks ?? 0} eligible tasks)`}
          </div>
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: barColor }}>{pct.toFixed(1)}%</div>
      </div>

      <div
        style={{
          width: "100%",
          height: 10,
          borderRadius: 6,
          background: "var(--clp-card-subtle, #f1f5f9)",
          overflow: "hidden",
          border: "1px solid var(--clp-border-subtle, #e2e8f0)",
        }}
      >
        <div
          style={{
            width: `${Math.max(0, Math.min(100, pct))}%`,
            height: "100%",
            background: barColor,
            borderRadius: 6,
            transition: "width 0.35s ease",
          }}
        />
      </div>

      {(!hasTasks || completion?.note) && (
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--clp-text-secondary, #64748b)" }}>
          <Info size={14} />
          <span>{completion?.note || "No eligible tasks available for this project."}</span>
        </div>
      )}
    </div>
  );
}

function TaskDistributionSection({ taskAnalytics }) {
  const byStatus = taskAnalytics?.by_status || [];
  const byPriority = taskAnalytics?.by_priority || [];
  const hasPriorityData = byPriority.some((p) => p.value > 0);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
      <div style={cardStyle}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>
          Task Status Distribution
        </div>
        <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)", marginBottom: 12 }}>
          Breakdown across Open, Working, Pending Review, Overdue, Completed, Cancelled &amp; Template
        </div>
        {byStatus.length === 0 ? (
          <div style={{ height: 240, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--clp-text-muted, #94a3b8)", fontSize: 13 }}>
            No tasks recorded for this project yet.
          </div>
        ) : (
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={84} paddingAngle={3}>
                  {byStatus.map((entry) => (
                    <Cell key={entry.name} fill={TASK_STATUS_COLORS[entry.name] || "#64748b"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div style={cardStyle}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>
          Task Priority Distribution
        </div>
        <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)", marginBottom: 12 }}>
          Eligible non-template, non-cancelled tasks by priority
        </div>
        {!hasPriorityData ? (
          <div style={{ height: 240, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--clp-text-muted, #94a3b8)", fontSize: 13 }}>
            No eligible tasks to display by priority.
          </div>
        ) : (
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={byPriority} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--clp-border, #e2e8f0)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--clp-text-secondary, #64748b)" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--clp-text-secondary, #64748b)" }} />
                <Tooltip cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                  {byPriority.map((entry) => (
                    <Cell key={entry.name} fill={TASK_PRIORITY_COLORS[entry.name] || "#3b82f6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

function ProjectProgressChartSection({ project, kpis, completion, historicalAvailable }) {
  const completed = kpis?.completed_tasks ?? 0;
  const remaining = kpis?.remaining_tasks ?? 0;
  const data = [
    { name: "Completed", value: completed, color: "#10b981" },
    { name: "Remaining", value: remaining, color: "#3b82f6" },
  ];
  const durationDays = project?.expected_duration_days;

  return (
    <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>
          Completed vs. Remaining &amp; Schedule Overview
        </div>
        <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)", marginTop: 2 }}>
          Current completion: <strong>{Number(completion?.percentage || 0).toFixed(1)}%</strong>
          {!historicalAvailable && " • Historical monthly progress snapshots are not yet tracked in this CRM"}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, alignItems: "center" }}>
        <div style={{ width: "100%", height: 190 }}>
          {completed + remaining === 0 ? (
            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--clp-text-muted, #94a3b8)", fontSize: 13 }}>
              No eligible tasks to compare.
            </div>
          ) : (
            <ResponsiveContainer>
              <BarChart data={data} layout="vertical" margin={{ top: 8, right: 20, left: 10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--clp-border, #e2e8f0)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: "var(--clp-text-secondary, #64748b)" }} />
                <YAxis type="category" dataKey="name" width={82} tick={{ fontSize: 12, fill: "var(--clp-text-primary, #0f172a)" }} />
                <Tooltip cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} contentStyle={tooltipStyle} />
                <Bar dataKey="value" name="Tasks" radius={[0, 6, 6, 0]} barSize={26}>
                  {data.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ padding: "10px 12px", borderRadius: 8, background: "var(--clp-card-subtle, #f8fafc)", border: "1px solid var(--clp-border, #e2e8f0)", display: "flex", alignItems: "center", gap: 10 }}>
            <Calendar size={16} color="#2563eb" />
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--clp-text-muted, #94a3b8)", textTransform: "uppercase" }}>Expected Window</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>
                {project?.expected_start_date || "Not set"} → {project?.expected_end_date || "Not set"}
              </div>
            </div>
          </div>
          <div style={{ padding: "10px 12px", borderRadius: 8, background: "var(--clp-card-subtle, #f8fafc)", border: "1px solid var(--clp-border, #e2e8f0)", display: "flex", alignItems: "center", gap: 10 }}>
            <Clock size={16} color="#0d9488" />
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--clp-text-muted, #94a3b8)", textTransform: "uppercase" }}>Expected Duration</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--clp-text-primary, #0f172a)" }}>
                {durationDays !== null && durationDays !== undefined ? `${durationDays} days` : "Dates incomplete"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectTeamSection({ members, onNavigate }) {
  const list = Array.isArray(members) ? members : [];

  return (
    <div style={cardStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>
            Project Team Members
          </div>
          <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)" }}>
            Assigned users from project membership ({list.length})
          </div>
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 6, background: "rgba(37, 99, 235, 0.14)", color: "#3b82f6" }}>
          {list.length} {list.length === 1 ? "Member" : "Members"}
        </span>
      </div>

      {list.length === 0 ? (
        <div
          style={{
            padding: "28px 16px",
            textAlign: "center",
            borderRadius: 8,
            border: "1px dashed var(--clp-border, #e2e8f0)",
            color: "var(--clp-text-muted, #94a3b8)",
            fontSize: 13,
          }}
        >
          <Users size={22} style={{ marginBottom: 6, opacity: 0.7 }} />
          <div>No team members assigned to this project yet.</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {list.map((m) => (
            <div
              key={m.id || m.user}
              onClick={() => onNavigate("/users")}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: 8,
                background: "var(--clp-card-subtle, #f8fafc)",
                border: "1px solid var(--clp-border-subtle, #e2e8f0)",
                cursor: "pointer",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {m.full_name || m.user}
                </div>
                <div style={{ fontSize: 11.5, color: "var(--clp-text-secondary, #64748b)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {m.user}
                </div>
              </div>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "3px 8px",
                  borderRadius: 6,
                  background: m.view_attachments ? "rgba(16, 185, 129, 0.14)" : "rgba(148, 163, 184, 0.14)",
                  color: m.view_attachments ? "#10b981" : "#94a3b8",
                  flexShrink: 0,
                }}
              >
                <Paperclip size={11} />
                {m.view_attachments ? "Attachments Allowed" : "No Attachments"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectFinancialSection({ financials, project, currency, onNavigate }) {
  const f = financials || {};
  const projKey = encodeURIComponent(project?.project_name || project?.id || "");
  const fmt = (val) =>
    `${currency} ${Number(val || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>
          Financial Overview
        </div>
        <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)" }}>
          Estimated project cost and linked sales/purchasing documents (non-cancelled)
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: 10 }}>
        <FinItem
          icon={<DollarSign size={16} />}
          color="#2563eb"
          bg="rgba(37, 99, 235, 0.14)"
          label="Estimated Project Cost"
          value={fmt(f.estimated_cost)}
          sub={f.default_cost_center ? `Cost Center: ${f.default_cost_center}` : "No default cost center"}
          onClick={() => onNavigate(`/projects/${project?.id}?tab=details`)}
        />
        <FinItem
          icon={<FileText size={16} />}
          color="#0284c7"
          bg="rgba(2, 132, 199, 0.14)"
          label="Linked Sales Orders"
          value={fmt(f.sales_orders_total)}
          sub={`${f.sales_orders_count ?? 0} order(s) • SO value`}
          onClick={() => onNavigate(f.sales_orders_single_id ? `/sales-orders/${f.sales_orders_single_id}` : `/sales-orders?project=${projKey}`)}
        />
        <FinItem
          icon={<Receipt size={16} />}
          color="#10b981"
          bg="rgba(16, 185, 129, 0.14)"
          label="Linked Sales Invoices"
          value={fmt(f.sales_invoices_total)}
          sub={`${f.sales_invoices_count ?? 0} invoice(s) • Billed value`}
          onClick={() => onNavigate(f.sales_invoices_single_id ? `/sales-invoices/${f.sales_invoices_single_id}` : `/sales-invoices?project=${projKey}`)}
        />
        <FinItem
          icon={<FileText size={16} />}
          color="#ea580c"
          bg="rgba(234, 88, 12, 0.14)"
          label="Linked Supplier Quotations"
          value={fmt(f.supplier_quotations_total)}
          sub={`${f.supplier_quotations_count ?? 0} quotation(s) • SQ value`}
          onClick={() => onNavigate(f.supplier_quotations_single_id ? `/supplier-quotations/${f.supplier_quotations_single_id}` : `/supplier-quotations?project=${projKey}`)}
        />
        <FinItem
          icon={<FileText size={16} />}
          color="#7c3aed"
          bg="rgba(124, 58, 237, 0.14)"
          label="Linked Purchase Orders"
          value={fmt(f.purchase_orders_total)}
          sub={`${f.purchase_orders_count ?? 0} order(s) • PO value`}
          onClick={() => onNavigate(f.purchase_orders_single_id ? `/purchase-orders/${f.purchase_orders_single_id}` : `/purchase-orders?project=${projKey}`)}
        />
        <FinItem
          icon={<Receipt size={16} />}
          color="#db2777"
          bg="rgba(219, 39, 119, 0.14)"
          label="Linked Purchase Invoices"
          value={fmt(f.purchase_invoices_total)}
          sub={`${f.purchase_invoices_count ?? 0} invoice(s) • Billed value`}
          onClick={() => onNavigate(f.purchase_invoices_single_id ? `/purchase-invoices/${f.purchase_invoices_single_id}` : `/purchase-invoices?project=${projKey}`)}
        />
        <FinItem
          icon={<Landmark size={16} />}
          color="#0d9488"
          bg="rgba(13, 148, 136, 0.14)"
          label="Default Cost Center"
          value={f.default_cost_center || "—"}
          sub="Configured on project"
          onClick={() => onNavigate(f.default_cost_center_id ? `/cost-centers/${f.default_cost_center_id}` : "/cost-centers")}
        />
      </div>
    </div>
  );
}

function ProjectActivitiesAndFilesSection({ projectId, canViewAttachments }) {
  const [attachments, setAttachments] = useState([]);
  const [attLoading, setAttLoading] = useState(false);
  const [attError, setAttError] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadAttachments = useCallback(async () => {
    if (!projectId || !canViewAttachments) return;
    setAttLoading(true);
    setAttError("");
    try {
      const data = await getProjectAttachments(projectId);
      setAttachments(Array.isArray(data) ? data : []);
    } catch (err) {
      setAttError(err.message || "Failed to load attachments");
    } finally {
      setAttLoading(false);
    }
  }, [projectId, canViewAttachments]);

  useEffect(() => {
    loadAttachments();
  }, [loadAttachments]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setAttError("");
    try {
      await uploadProjectAttachment(projectId, file);
      await loadAttachments();
    } catch (err) {
      setAttError(err.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (attachmentId) => {
    if (!window.confirm("Remove this attachment?")) return;
    try {
      await deleteProjectAttachment(attachmentId);
      setAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
    } catch (err) {
      setAttError(err.message || "Delete failed");
    }
  };

  const serverRoot = API_BASE_URL.replace(/\/api$/, "");

  return (
    <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)" }}>
              Project Files &amp; Attachments
            </div>
            <div style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)" }}>
              Documents attached to this project
            </div>
          </div>
          {canViewAttachments && (
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 12px",
                borderRadius: 7,
                border: "1px solid var(--clp-input-border, #cbd5e1)",
                background: "var(--clp-card-subtle, #f8fafc)",
                color: "var(--clp-text-primary, #0f172a)",
                fontSize: 12,
                fontWeight: 600,
                cursor: uploading ? "wait" : "pointer",
              }}
            >
              <Upload size={13} />
              {uploading ? "Uploading..." : "Upload"}
              <input type="file" onChange={handleUpload} disabled={uploading} style={{ display: "none" }} />
            </label>
          )}
        </div>

        {!canViewAttachments ? (
          <div style={{ padding: "24px 16px", textAlign: "center", borderRadius: 8, border: "1px dashed var(--clp-border, #e2e8f0)", color: "var(--clp-text-secondary, #64748b)", fontSize: 12.5 }}>
            <Lock size={18} style={{ marginBottom: 6 }} />
            <div>Attachment access is restricted for your project membership.</div>
          </div>
        ) : attError ? (
          <div style={{ fontSize: 12.5, color: "#ef4444", padding: "8px 0" }}>{attError}</div>
        ) : attLoading ? (
          <div style={{ fontSize: 12.5, color: "var(--clp-text-muted, #94a3b8)", padding: "16px 0" }}>Loading files...</div>
        ) : attachments.length === 0 ? (
          <div style={{ padding: "24px 16px", textAlign: "center", borderRadius: 8, border: "1px dashed var(--clp-border, #e2e8f0)", color: "var(--clp-text-muted, #94a3b8)", fontSize: 12.5 }}>
            <Paperclip size={18} style={{ marginBottom: 6 }} />
            <div>No attachments uploaded for this project.</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {attachments.map((att) => (
              <div
                key={att.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 12px",
                  borderRadius: 8,
                  background: "var(--clp-card-subtle, #f8fafc)",
                  border: "1px solid var(--clp-border-subtle, #e2e8f0)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <a
                    href={`${serverRoot}${att.file_path}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: "var(--clp-primary, #2563eb)",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    {att.file_name} <ExternalLink size={12} />
                  </a>
                  <div style={{ fontSize: 11, color: "var(--clp-text-muted, #94a3b8)" }}>
                    {att.uploaded_by || "User"} • {att.file_size ? `${Math.max(1, Math.round(att.file_size / 1024))} KB` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(att.id)}
                  title="Delete Attachment"
                  style={{ border: "none", background: "none", color: "#ef4444", cursor: "pointer", padding: 4 }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

export default function Project360Dashboard({ projectId }) {
  const navigate = useNavigate();
  const companyCurrency = useCompanyCurrency();
  const currency = companyCurrency || "AED";
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetch360 = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError("");
    try {
      const res = await getProject360(projectId);
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load Project 360 dashboard");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetch360();
  }, [fetch360]);

  if (loading) {
    return (
      <div
        style={{
          padding: 48,
          textAlign: "center",
          color: "var(--clp-text-secondary, #64748b)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <Loader2 className="animate-spin" size={20} />
        <span>Loading Project 360 Dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          padding: "20px 24px",
          borderRadius: 10,
          background: "rgba(239, 68, 68, 0.12)",
          border: "1px solid rgba(239, 68, 68, 0.3)",
          color: "#ef4444",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
        <button
          type="button"
          onClick={fetch360}
          style={{
            padding: "6px 12px",
            borderRadius: 6,
            border: "1px solid rgba(239, 68, 68, 0.4)",
            background: "transparent",
            color: "#ef4444",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 4 }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={fetch360}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            borderRadius: 7,
            border: "1px solid var(--clp-input-border, #cbd5e1)",
            background: "var(--clp-card-bg, #ffffff)",
            color: "var(--clp-text-primary, #0f172a)",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <ProjectHeaderSection project={data.project} completion={data.completion} currency={currency} />
      <ProjectKPISection kpis={data.kpis} project={data.project} onNavigate={navigate} />
      <ProjectProgressSection completion={data.completion} kpis={data.kpis} />
      <TaskDistributionSection taskAnalytics={data.task_analytics} />
      <ProjectProgressChartSection
        project={data.project}
        kpis={data.kpis}
        completion={data.completion}
        historicalAvailable={data.historical_tracking_available}
      />

      <ProjectFinancialSection financials={data.financials} project={data.project} currency={currency} onNavigate={navigate} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 16, alignItems: "stretch" }}>
        <ProjectTeamSection members={data.members} onNavigate={navigate} />
        <ProjectActivitiesAndFilesSection
          projectId={projectId}
          canViewAttachments={data.permissions?.can_view_attachments !== false}
        />
      </div>
    </div>
  );
}
