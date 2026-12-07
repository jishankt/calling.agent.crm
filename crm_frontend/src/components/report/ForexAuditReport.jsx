import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";
import { Download, RefreshCw } from "lucide-react";

export default function ForexAuditReport() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currencyFilter, setCurrencyFilter] = useState("");
    const [sourceFilter, setSourceFilter] = useState("");

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token");
            const params = new URLSearchParams();
            if (currencyFilter.trim()) params.set("currency", currencyFilter.trim());
            if (sourceFilter) params.set("source_trigger", sourceFilter);
            const res = await fetch(`${API_BASE_URL}/forex/audit-logs?${params.toString()}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            if (res.ok) {
                const data = await res.json();
                setLogs(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            console.error("Failed to fetch forex audit logs:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, [sourceFilter]);

    const exportCsv = () => {
        const headers = [
            "Timestamp",
            "User",
            "Currency",
            "Base Currency",
            "Previous Rate",
            "New / Applied Rate",
            "Source / Trigger",
            "Voucher Type",
            "Voucher Name",
            "Remarks",
        ];
        const rows = logs.map((l) => [
            l.timestamp ? new Date(l.timestamp).toLocaleString() : "",
            l.user_email || "",
            l.currency || "",
            l.base_currency || "",
            l.previous_rate ?? "",
            l.new_rate ?? "",
            l.source_trigger || "",
            l.voucher_type || "",
            l.voucher_name || "",
            (l.remarks || "").replace(/"/g, '""'),
        ]);
        const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `forex-exchange-rate-audit-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div style={{ padding: 24, maxWidth: 1400, margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#0f172a" }}>
                        Forex Exchange Rate Audit Report
                    </h2>
                    <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
                        Append-only audit trail of API syncs, manual master updates, and voucher rate overrides.
                    </p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                    <button type="button" onClick={fetchLogs} className="pl-btn-secondary" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <RefreshCw size={14} /> Refresh
                    </button>
                    <button type="button" onClick={exportCsv} className="pl-btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <Download size={14} /> Export CSV
                    </button>
                </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                <input
                    type="text"
                    className="pl-input"
                    placeholder="Filter by currency (e.g. USD)..."
                    value={currencyFilter}
                    onChange={(e) => setCurrencyFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchLogs()}
                    style={{ maxWidth: 240 }}
                />
                <select
                    className="pl-input"
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    style={{ maxWidth: 240 }}
                >
                    <option value="">All Sources</option>
                    <option value="Currency Master (API)">Currency Master (API)</option>
                    <option value="Currency Master (Manual)">Currency Master (Manual)</option>
                    <option value="Voucher Override">Voucher Override</option>
                </select>
                <button type="button" onClick={fetchLogs} className="pl-btn-secondary">
                    Apply
                </button>
            </div>

            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                        <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
                            <th style={{ padding: "10px 12px" }}>Timestamp</th>
                            <th style={{ padding: "10px 12px" }}>User</th>
                            <th style={{ padding: "10px 12px" }}>Currency</th>
                            <th style={{ padding: "10px 12px" }}>Base</th>
                            <th style={{ padding: "10px 12px", textAlign: "right" }}>Previous Rate</th>
                            <th style={{ padding: "10px 12px", textAlign: "right" }}>New Rate</th>
                            <th style={{ padding: "10px 12px" }}>Source / Trigger</th>
                            <th style={{ padding: "10px 12px" }}>Voucher</th>
                            <th style={{ padding: "10px 12px" }}>Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={9} style={{ padding: 24, textAlign: "center", color: "#64748b" }}>
                                    Loading audit logs...
                                </td>
                            </tr>
                        ) : logs.length === 0 ? (
                            <tr>
                                <td colSpan={9} style={{ padding: 24, textAlign: "center", color: "#64748b" }}>
                                    No Forex audit records found.
                                </td>
                            </tr>
                        ) : (
                            logs.map((row) => (
                                <tr key={row.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "10px 12px", whiteSpace: "nowrap" }}>
                                        {row.timestamp ? new Date(row.timestamp).toLocaleString() : "—"}
                                    </td>
                                    <td style={{ padding: "10px 12px" }}>{row.user_email || "System"}</td>
                                    <td style={{ padding: "10px 12px", fontWeight: 600 }}>{row.currency}</td>
                                    <td style={{ padding: "10px 12px" }}>{row.base_currency}</td>
                                    <td style={{ padding: "10px 12px", textAlign: "right" }}>
                                        {row.previous_rate != null ? Number(row.previous_rate).toFixed(6) : "—"}
                                    </td>
                                    <td style={{ padding: "10px 12px", textAlign: "right", fontWeight: 600 }}>
                                        {Number(row.new_rate).toFixed(6)}
                                    </td>
                                    <td style={{ padding: "10px 12px" }}>{row.source_trigger}</td>
                                    <td style={{ padding: "10px 12px" }}>
                                        {row.voucher_type ? `${row.voucher_type}${row.voucher_name ? `: ${row.voucher_name}` : ""}` : "—"}
                                    </td>
                                    <td style={{ padding: "10px 12px", color: "#64748b" }}>{row.remarks || "—"}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}