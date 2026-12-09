import React, { useEffect, useState, useCallback } from "react";
import { Activity, RefreshCw, Calendar, User, FileText } from "lucide-react";
import { API_BASE_URL } from "../../config";

const ACTION_COLORS = {
  Created: { bg: "rgba(16,185,129,0.12)", color: "#059669" },
  Updated: { bg: "rgba(37,99,235,0.12)", color: "#2563eb" },
  Cancelled: { bg: "rgba(239,68,68,0.12)", color: "#dc2626" },
  Deleted: { bg: "rgba(239,68,68,0.12)", color: "#dc2626" },
  Submitted: { bg: "rgba(124,58,237,0.12)", color: "#7c3aed" },
};

export default function EmployeeActivityLog() {
  const [items, setItems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [doctypes, setDoctypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    date: "",
    created_by: "All",
    doctype: "All",
    action: "All",
    search: "",
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const params = new URLSearchParams();
      if (filters.date) params.set("date", filters.date);
      if (filters.created_by !== "All") params.set("created_by", filters.created_by);
      if (filters.doctype !== "All") params.set("doctype", filters.doctype);
      if (filters.action !== "All") params.set("action", filters.action);

      const res = await fetch(`${API_BASE_URL}/activity-logs/all?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setEmployees(data.employees || []);
        setDoctypes(data.doctypes || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [filters.date, filters.created_by, filters.doctype, filters.action]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredItems = items.filter((item) => {
    const q = filters.search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(item.created_by || "").toLowerCase().includes(q) ||
      String(item.doctype || "").toLowerCase().includes(q) ||
      String(item.doc_id || "").toLowerCase().includes(q) ||
      String(item.details || "").toLowerCase().includes(q)
    );
  });

  // Group day-wise
  const groupedByDay = filteredItems.reduce((acc, item) => {
    const dayKey = item.created_at ? item.created_at.slice(0, 10) : "Unknown Date";
    if (!acc[dayKey]) acc[dayKey] = [];
    acc[dayKey].push(item);
    return acc;
  }, {});

  const dayKeys = Object.keys(groupedByDay).sort((a, b) => b.localeCompare(a));

  return (
    <div style={{ padding: "20px 24px", maxWidth: 1320, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(37,99,235,0.1)", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Activity size={20} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "var(--lp-text-primary, #0f172a)" }}>Employee Activity Log</h1>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--lp-text-secondary, #64748b)" }}>
              Day-wise log of all document creations, updates, and cancellations
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={fetchLogs}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: "1px solid var(--lp-border, #e2e8f0)", background: "#fff", color: "#0f172a", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, padding: 14, borderRadius: 12, border: "1px solid var(--lp-border, #e2e8f0)", background: "#fff", marginBottom: 18 }}>
        <input
          type="date"
          value={filters.date}
          onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
          style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}
        />
        <select value={filters.created_by} onChange={(e) => setFilters((f) => ({ ...f, created_by: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}>
          <option value="All">All Employees</option>
          {employees.map((emp) => <option key={emp} value={emp}>{emp}</option>)}
        </select>
        <select value={filters.doctype} onChange={(e) => setFilters((f) => ({ ...f, doctype: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}>
          <option value="All">All DocTypes</option>
          {doctypes.map((dt) => <option key={dt} value={dt}>{dt}</option>)}
        </select>
        <select value={filters.action} onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}>
          <option value="All">All Actions</option>
          <option value="Created">Created</option>
          <option value="Updated">Updated</option>
          <option value="Submitted">Submitted</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Deleted">Deleted</option>
        </select>
        <input
          type="text"
          placeholder="Search employee, doc, details..."
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 }}
        />
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: "center", color: "#64748b", background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0" }}>
          Loading activity logs...
        </div>
      ) : dayKeys.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center", color: "#64748b", background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0" }}>
          No activity logs found.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {dayKeys.map((day) => (
            <div key={day} style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
              <div style={{ padding: "10px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 13.5, color: "#0f172a" }}>
                  <Calendar size={15} color="#2563eb" /> {day}
                </div>
                <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{groupedByDay[day].length} activities</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                {groupedByDay[day].map((row) => {
                  const badge = ACTION_COLORS[row.action] || { bg: "rgba(100,116,139,0.12)", color: "#475569" };
                  return (
                    <div key={row.id} style={{ padding: "12px 16px", borderTop: "1px solid #f1f5f9", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
                            <User size={13} color="#64748b" /> {row.created_by || "System"}
                          </span>
                          <span style={{ padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700, background: badge.bg, color: badge.color }}>
                            {row.action}
                          </span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12.5, fontWeight: 600, color: "#334155" }}>
                            <FileText size={13} color="#64748b" /> {row.doctype} #{row.doc_id}
                          </span>
                        </div>
                        {row.details && (
                          <div style={{ fontSize: 12.5, color: "#475569", marginTop: 4 }}>{row.details}</div>
                        )}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#64748b", whiteSpace: "nowrap" }}>
                        {row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
