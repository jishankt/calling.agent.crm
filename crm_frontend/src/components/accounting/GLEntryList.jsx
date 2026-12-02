import React, { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../../config";

export default function GLEntryList() {
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: "",
        account: "",
        party: "",
        voucher_no: "",
        cost_center: "",
        posting_date: "",
    });
    const [selectedEntry, setSelectedEntry] = useState(null);

    const fetchEntries = useCallback(async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const qp = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => {
                if (v) qp.append(k, v);
            });
            qp.append("limit", "50");
            const res = await fetch(`${API_BASE_URL}/gl-entries?${qp.toString()}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (res.ok) {
                const data = await res.json();
                setItems(data.items || []);
                setTotal(data.total || 0);
            }
        } catch (err) {
            console.error("Failed to fetch GL Entries:", err);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchEntries();
    }, [fetchEntries]);

    const fmtAmt = (v) =>
        Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <div style={{ padding: "24px", background: "#f8fafc", minHeight: "100vh" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#0f172a" }}>GL Entry</h2>
                    <span style={{ fontSize: "13px", color: "#64748b" }}>
                        {total} {total === 1 ? "entry" : "entries"} (read-only accounting ledger)
                    </span>
                </div>
                <button
                    type="button"
                    onClick={fetchEntries}
                    style={{
                        padding: "8px 14px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        background: "#fff",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: 600,
                    }}
                >
                    Refresh
                </button>
            </div>

            <div
                style={{
                    background: "#fff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "14px",
                    marginBottom: "16px",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                    gap: "10px",
                }}
            >
                <input
                    placeholder="ID / Search..."
                    value={filters.search}
                    onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                />
                <input
                    placeholder="Account"
                    value={filters.account}
                    onChange={(e) => setFilters((p) => ({ ...p, account: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                />
                <input
                    placeholder="Party"
                    value={filters.party}
                    onChange={(e) => setFilters((p) => ({ ...p, party: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                />
                <input
                    placeholder="Voucher No"
                    value={filters.voucher_no}
                    onChange={(e) => setFilters((p) => ({ ...p, voucher_no: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                />
                <input
                    placeholder="Cost Center"
                    value={filters.cost_center}
                    onChange={(e) => setFilters((p) => ({ ...p, cost_center: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                />
                <input
                    type="date"
                    value={filters.posting_date}
                    onChange={(e) => setFilters((p) => ({ ...p, posting_date: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                />
            </div>

            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <thead>
                        <tr style={{ background: "#f1f5f9", textAlign: "left", color: "#475569" }}>
                            <th style={{ padding: "10px 12px" }}>ID</th>
                            <th style={{ padding: "10px 12px" }}>Posting Date</th>
                            <th style={{ padding: "10px 12px" }}>Account</th>
                            <th style={{ padding: "10px 12px" }}>Cost Center</th>
                            <th style={{ padding: "10px 12px" }}>Party</th>
                            <th style={{ padding: "10px 12px" }}>Voucher</th>
                            <th style={{ padding: "10px 12px", textAlign: "right" }}>Debit</th>
                            <th style={{ padding: "10px 12px", textAlign: "right" }}>Credit</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={8} style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                                    Loading GL Entries...
                                </td>
                            </tr>
                        ) : items.length === 0 ? (
                            <tr>
                                <td colSpan={8} style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                                    No GL Entries found.
                                </td>
                            </tr>
                        ) : (
                            items.map((row) => (
                                <tr
                                    key={row.id}
                                    onClick={() => setSelectedEntry(row)}
                                    style={{ borderTop: "1px solid #e2e8f0", cursor: "pointer" }}
                                >
                                    <td style={{ padding: "10px 12px", fontWeight: 600, color: "#1d4ed8" }}>{row.name}</td>
                                    <td style={{ padding: "10px 12px" }}>{row.posting_date}</td>
                                    <td style={{ padding: "10px 12px" }}>{row.account}</td>
                                    <td style={{ padding: "10px 12px" }}>{row.cost_center || "—"}</td>
                                    <td style={{ padding: "10px 12px" }}>{row.party || "—"}</td>
                                    <td style={{ padding: "10px 12px" }}>
                                        {row.voucher_type}: {row.voucher_no}
                                    </td>
                                    <td style={{ padding: "10px 12px", textAlign: "right" }}>₹{fmtAmt(row.debit)}</td>
                                    <td style={{ padding: "10px 12px", textAlign: "right" }}>₹{fmtAmt(row.credit)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {selectedEntry && (
                <div
                    onClick={() => setSelectedEntry(null)}
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(15,23,42,0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 9999,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            background: "#fff",
                            borderRadius: "12px",
                            padding: "20px",
                            width: "520px",
                            maxWidth: "95vw",
                            boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                            <h3 style={{ margin: 0 }}>{selectedEntry.name}</h3>
                            <button
                                type="button"
                                onClick={() => setSelectedEntry(null)}
                                style={{ border: "none", background: "transparent", fontSize: "18px", cursor: "pointer" }}
                            >
                                ×
                            </button>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "13px" }}>
                            <div><strong>Posting Date:</strong> {selectedEntry.posting_date}</div>
                            <div><strong>Account:</strong> {selectedEntry.account}</div>
                            <div><strong>Party Type:</strong> {selectedEntry.party_type || "—"}</div>
                            <div><strong>Party:</strong> {selectedEntry.party || "—"}</div>
                            <div><strong>Debit:</strong> ₹{fmtAmt(selectedEntry.debit)}</div>
                            <div><strong>Credit:</strong> ₹{fmtAmt(selectedEntry.credit)}</div>
                            <div><strong>Voucher Type:</strong> {selectedEntry.voucher_type}</div>
                            <div><strong>Voucher No:</strong> {selectedEntry.voucher_no}</div>
                            <div><strong>Cost Center:</strong> {selectedEntry.cost_center || "—"}</div>
                            <div><strong>Against:</strong> {selectedEntry.against || "—"}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
