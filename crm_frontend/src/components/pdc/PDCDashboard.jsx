import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    ArrowDownLeft,
    ArrowUpRight,
    CalendarClock,
    XCircle,
    ShieldAlert,
    Plus,
    List,
    ArrowRight,
    TrendingUp,
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const dashCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap');

  .pdc-dash-container {
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 72px);
    background: #0b0e17;
    color: #f8fafc;
    font-family: 'Inter', sans-serif;
    padding: 22px 26px;
    gap: 18px;
  }
  [data-theme="light"] .pdc-dash-container {
    background: #f4f6fb;
    color: #0f172a;
  }

  .pdc-dash-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    min-height: 48px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .pdc-dash-titles {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .pdc-dash-title {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.02em;
    margin: 0;
  }
  .pdc-dash-subtitle {
    font-size: 13px;
    color: #94a3b8;
    font-weight: 500;
  }
  [data-theme="light"] .pdc-dash-title { color: #0f172a; }
  [data-theme="light"] .pdc-dash-subtitle { color: #64748b; }

  .pdc-dash-actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .pdc-dash-btn {
    height: 32px;
    padding: 0 13px;
    background: #151b2b;
    border: 1px solid #263044;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    color: #f8fafc;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'Inter', sans-serif;
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  .pdc-dash-btn:hover { border-color: #3b82f6; }
  [data-theme="light"] .pdc-dash-btn {
    background: #ffffff;
    border-color: #e2e8f0;
    color: #334155;
  }

  .pdc-hero-strip {
    background: linear-gradient(135deg, #131c31 0%, #172554 100%);
    border: 1px solid #1e3a8a;
    border-radius: 14px;
    padding: 18px 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    box-shadow: 0 10px 25px -8px rgba(30, 58, 138, 0.35);
  }
  [data-theme="light"] .pdc-hero-strip {
    background: linear-gradient(135deg, #ffffff 0%, #eff6ff 100%);
    border-color: #bfdbfe;
    box-shadow: 0 6px 18px rgba(37, 99, 235, 0.08);
  }

  .pdc-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
  }
  .pdc-kpi-card {
    position: relative;
    overflow: hidden;
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    padding: 16px 18px;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
    box-shadow: 0 10px 18px -6px rgba(0, 0, 0, 0.25);
    transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
  }
  .pdc-kpi-card:hover {
    transform: translateY(-3px);
    border-color: #3b82f6;
    box-shadow: 0 14px 24px -8px rgba(37, 99, 235, 0.22);
  }
  [data-theme="light"] .pdc-kpi-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
  }
  [data-theme="light"] .pdc-kpi-card:hover {
    box-shadow: 0 10px 22px rgba(37, 99, 235, 0.1);
  }
  .pdc-kpi-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }
  .pdc-kpi-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #94a3b8;
  }
  [data-theme="light"] .pdc-kpi-label { color: #64748b; }
  .pdc-kpi-value {
    font-family: 'Sora', sans-serif;
    font-size: 22px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
    margin-top: 6px;
  }
  .pdc-kpi-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 10px;
    border-top: 1px solid rgba(148, 163, 184, 0.12);
  }
  .pdc-kpi-pill {
    font-size: 11.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 6px;
    background: rgba(148, 163, 184, 0.12);
    color: #cbd5e1;
  }
  [data-theme="light"] .pdc-kpi-pill {
    background: #f1f5f9;
    color: #475569;
  }
  .pdc-kpi-link {
    font-size: 11.5px;
    font-weight: 600;
    color: #60a5fa;
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }
  [data-theme="light"] .pdc-kpi-link { color: #2563eb; }
  .pdc-kpi-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .pdc-bottom-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 16px;
    align-items: stretch;
  }
  .pdc-panel-card {
    background: #131827;
    border: 1px solid #1e2638;
    border-radius: 14px;
    padding: 18px 20px;
    box-shadow: 0 15px 20px -5px rgba(0, 0, 0, 0.3);
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  [data-theme="light"] .pdc-panel-card {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
  }
  .pdc-panel-title {
    font-family: 'Sora', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #f8fafc;
  }
  [data-theme="light"] .pdc-panel-title { color: #0f172a; }

  .pdc-progress-track {
    height: 7px;
    border-radius: 999px;
    background: rgba(148, 163, 184, 0.16);
    overflow: hidden;
  }
  .pdc-quick-chip {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid #263044;
    background: #151b2b;
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease;
  }
  .pdc-quick-chip:hover {
    border-color: #3b82f6;
    color: #60a5fa;
  }
  [data-theme="light"] .pdc-quick-chip {
    border-color: #e2e8f0;
    background: #f8fafc;
    color: #334155;
  }
  [data-theme="light"] .pdc-quick-chip:hover {
    border-color: #2563eb;
    color: #2563eb;
  }

  @media (max-width: 1100px) {
    .pdc-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .pdc-bottom-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .pdc-kpi-grid { grid-template-columns: 1fr; }
  }
`;

export default function PDCDashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        fetch(`${API_BASE_URL}/pdc/dashboard`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => setData(d))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const fmt = (v) =>
        Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const totalVolume = Number(data?.total_received || 0) + Number(data?.total_issued || 0);
    const clearancePct =
        totalVolume > 0 ? Math.min(100, Math.round((Number(data?.cleared_amount || 0) / totalVolume) * 100)) : 0;
    const netPosition = Number(data?.total_received || 0) - Number(data?.total_issued || 0);

    const cards = [
        { label: "Total PDC Received", value: fmt(data?.total_received), count: data?.received_count || 0, color: "#3b82f6", bg: "rgba(59,130,246,0.14)", Icon: ArrowDownLeft, tab: "register" },
        { label: "Total PDC Issued", value: fmt(data?.total_issued), count: data?.issued_count || 0, color: "#8b5cf6", bg: "rgba(139,92,246,0.14)", Icon: ArrowUpRight, tab: "register" },
        { label: "Upcoming Cheques (7d)", value: fmt(data?.upcoming_amount), count: data?.upcoming_count || 0, color: "#0ea5e9", bg: "rgba(14,165,233,0.14)", Icon: CalendarClock, tab: "upcoming" },
        { label: "Cheques Due Today", value: fmt(data?.due_today_amount), count: data?.due_today_count || 0, color: "#f59e0b", bg: "rgba(245,158,11,0.14)", Icon: Clock, tab: "upcoming" },
        { label: "Overdue Cheques", value: fmt(data?.overdue_amount), count: data?.overdue_count || 0, color: "#ef4444", bg: "rgba(239,68,68,0.14)", Icon: AlertTriangle, tab: "overdue" },
        { label: "Cleared Cheques", value: fmt(data?.cleared_amount), count: data?.cleared_count || 0, color: "#10b981", bg: "rgba(16,185,129,0.14)", Icon: CheckCircle2, tab: "cleared" },
        { label: "Bounced Cheques", value: fmt(data?.bounced_amount), count: data?.bounced_count || 0, color: "#dc2626", bg: "rgba(220,38,38,0.14)", Icon: XCircle, tab: "bounced" },
        { label: "Pending Approvals", value: fmt(data?.pending_approvals_amount), count: data?.pending_approvals_count || 0, color: "#f97316", bg: "rgba(249,115,22,0.14)", Icon: ShieldAlert, tab: "outstanding" },
    ];

    const breakdown = [
        { label: "Cleared", amount: Number(data?.cleared_amount || 0), color: "#10b981" },
        { label: "Upcoming (7d)", amount: Number(data?.upcoming_amount || 0), color: "#0ea5e9" },
        { label: "Overdue", amount: Number(data?.overdue_amount || 0), color: "#ef4444" },
        { label: "Bounced", amount: Number(data?.bounced_amount || 0), color: "#dc2626" },
        { label: "Pending Approvals", amount: Number(data?.pending_approvals_amount || 0), color: "#f97316" },
    ];

    return (
        <div className="pdc-dash-container">
            <style>{dashCss}</style>

            <div className="pdc-dash-header">
                <div className="pdc-dash-titles">
                    <h1 className="pdc-dash-title">PDC Dashboard</h1>
                    <span className="pdc-dash-subtitle">
                        Post-Dated Cheque maturity, collections, payables, and alerts overview
                    </span>
                </div>
                <div className="pdc-dash-actions">
                    <button type="button" className="pdc-dash-btn" onClick={() => navigate("/pdc")}>
                        <List size={14} />
                        <span>PDC Register</span>
                    </button>
                    <button type="button" className="primary-btn-3d" onClick={() => navigate("/pdc/new")}>
                        <span className="button-outer">
                            <span className="button-inner">
                                <span>
                                    <Plus size={14} />
                                    <span>New PDC</span>
                                </span>
                            </span>
                        </span>
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ padding: 36, textAlign: "center", color: "#94a3b8", fontSize: 13 }}>
                    Loading PDC Dashboard...
                </div>
            ) : (
                <>
                    {/* Executive Summary Strip */}
                    <div className="pdc-hero-strip">
                        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(37, 99, 235, 0.16)", color: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <TrendingUp size={20} />
                            </div>
                            <div>
                                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#64748b" }}>
                                    Net PDC Position (Received − Issued)
                                </div>
                                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 22, fontWeight: 800, color: netPosition >= 0 ? "#10b981" : "#ef4444", marginTop: 2 }}>
                                    {netPosition >= 0 ? "+" : ""}
                                    {fmt(netPosition)}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
                            <div>
                                <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Total Volume</div>
                                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700 }}>{fmt(totalVolume)}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Clearance Rate</div>
                                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700, color: "#10b981" }}>{clearancePct}%</div>
                            </div>
                        </div>
                    </div>

                    {/* 8 KPI Cards */}
                    <div className="pdc-kpi-grid">
                        {cards.map((c) => {
                            const IconComp = c.Icon;
                            return (
                                <div
                                    key={c.label}
                                    className="pdc-kpi-card"
                                    onClick={() => navigate(`/pdc?report=${c.tab}`)}
                                    style={{ borderTop: `3px solid ${c.color}` }}
                                >
                                    <div className="pdc-kpi-top">
                                        <div style={{ minWidth: 0 }}>
                                            <div className="pdc-kpi-label">{c.label}</div>
                                            <div className="pdc-kpi-value" style={{ color: c.color }}>{c.value}</div>
                                        </div>
                                        <div className="pdc-kpi-icon" style={{ background: c.bg, color: c.color }}>
                                            <IconComp size={18} />
                                        </div>
                                    </div>
                                    <div className="pdc-kpi-footer">
                                        <span className="pdc-kpi-pill">
                                            {c.count} {c.count === 1 ? "cheque" : "cheques"}
                                        </span>
                                        <span className="pdc-kpi-link">
                                            View <ArrowRight size={12} />
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Bottom 2-Column Section */}
                    <div className="pdc-bottom-grid">
                        {/* Left: Alerts */}
                        <div className="pdc-panel-card">
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                    <AlertTriangle size={16} color="#f59e0b" />
                                    <span className="pdc-panel-title">Due Today, Overdue &amp; Bounced Alerts</span>
                                </div>
                                <span className="pdc-kpi-pill">{data?.alerts?.length || 0} alerts</span>
                            </div>

                            {!data?.alerts || data.alerts.length === 0 ? (
                                <div style={{ flex: 1, padding: "28px 16px", textAlign: "center", color: "#94a3b8", fontSize: 13, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                    <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(16,185,129,0.12)", color: "#10b981", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                                        <CheckCircle2 size={22} />
                                    </div>
                                    <div style={{ fontWeight: 600 }}>All clear</div>
                                    <div style={{ fontSize: 12, marginTop: 2 }}>No urgent cheque alerts right now.</div>
                                </div>
                            ) : (
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    {data.alerts.map((a, idx) => (
                                        <div
                                            key={`${a.id}-${idx}`}
                                            onClick={() => navigate(`/pdc/${a.id}`)}
                                            style={{
                                                padding: "11px 14px",
                                                borderRadius: 10,
                                                border: `1px solid ${a.level === "danger" ? "rgba(239,68,68,0.28)" : "rgba(245,158,11,0.28)"}`,
                                                background: a.level === "danger" ? "rgba(239,68,68,0.08)" : "rgba(245,158,11,0.08)",
                                                cursor: "pointer",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                gap: 12,
                                            }}
                                        >
                                            <div>
                                                <div style={{ fontSize: 13, fontWeight: 600, color: a.level === "danger" ? "#ef4444" : "#f59e0b" }}>{a.title}</div>
                                                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{a.message}</div>
                                            </div>
                                            <span style={{ fontSize: 12, fontWeight: 600, color: "#3b82f6", flexShrink: 0 }}>View →</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right: Breakdown & Quick Reports */}
                        <div className="pdc-panel-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                            <div>
                                <div className="pdc-panel-title" style={{ marginBottom: 12 }}>Status Breakdown</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    {breakdown.map((b) => {
                                        const pct = totalVolume > 0 ? Math.min(100, Math.round((b.amount / totalVolume) * 100)) : 0;
                                        return (
                                            <div key={b.label}>
                                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                                                    <span style={{ fontWeight: 600 }}>{b.label}</span>
                                                    <span style={{ color: "#94a3b8", fontVariantNumeric: "tabular-nums" }}>
                                                        {fmt(b.amount)} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="pdc-progress-track">
                                                    <div style={{ width: `${pct}%`, height: "100%", background: b.color, borderRadius: 999 }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div style={{ borderTop: "1px solid rgba(148, 163, 184, 0.14)", paddingTop: 14 }}>
                                <div className="pdc-panel-title" style={{ marginBottom: 10 }}>Quick Reports</div>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                    {[
                                        { key: "register", label: "PDC Register" },
                                        { key: "upcoming", label: "Upcoming" },
                                        { key: "overdue", label: "Overdue" },
                                        { key: "cleared", label: "Cleared" },
                                        { key: "bounced", label: "Bounced" },
                                        { key: "outstanding", label: "Outstanding" },
                                    ].map((r) => (
                                        <button key={r.key} type="button" className="pdc-quick-chip" onClick={() => navigate(`/pdc?report=${r.key}`)}>
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}