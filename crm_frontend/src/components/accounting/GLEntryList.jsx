import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";

export default function GLEntryList() {
    const navigate = useNavigate();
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
                <SearchableSelect
                    options={[...new Set(items.map((i) => i.account).filter(Boolean))].map((v) => ({ value: v, label: v }))}
                    value={filters.account}
                    onChange={(val) => setFilters((p) => ({ ...p, account: val || "" }))}
                    placeholder="Select Account..."
                />
                <SearchableSelect
                    options={[...new Set(items.map((i) => i.party).filter(Boolean))].map((v) => ({ value: v, label: v }))}
                    value={filters.party}
                    onChange={(val) => setFilters((p) => ({ ...p, party: val || "" }))}
                    placeholder="Select Party..."
                />
                <SearchableSelect
                    options={[...new Set(items.map((i) => i.voucher_no).filter(Boolean))].map((v) => ({ value: v, label: v }))}
                    value={filters.voucher_no}
                    onChange={(val) => setFilters((p) => ({ ...p, voucher_no: val || "" }))}
                    placeholder="Select Voucher No..."
                />
                <SearchableSelect
                    options={[...new Set(items.map((i) => i.cost_center).filter(Boolean))].map((v) => ({ value: v, label: v }))}
                    value={filters.cost_center}
                    onChange={(val) => setFilters((p) => ({ ...p, cost_center: val || "" }))}
                    placeholder="Select Cost Center..."
                />
                <input
                    type="date"
                    value={filters.posting_date}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    onChange={(e) => setFilters((p) => ({ ...p, posting_date: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}
                />
                {Object.values(filters).some(Boolean) && (
                    <button
                        type="button"
                        onClick={() =>
                            setFilters({
                                search: "",
                                account: "",
                                party: "",
                                voucher_no: "",
                                cost_center: "",
                                posting_date: "",
                            })
                        }
                        style={{
                            padding: "8px 12px",
                            borderRadius: "6px",
                            border: "none",
                            background: "#2563eb",
                            color: "#fff",
                            fontSize: "13px",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        Clear Filters
                    </button>
                )}
            </div>

            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <thead>
                        <tr style={{ background: "#f8fafc", textAlign: "left", color: "#64748b", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                            <th style={{ padding: "12px 14px" }}>ID</th>
                            <th style={{ padding: "12px 14px" }}>Posting Date</th>
                            <th style={{ padding: "12px 14px" }}>Account</th>
                            <th style={{ padding: "12px 14px" }}>Cost Center</th>
                            <th style={{ padding: "12px 14px" }}>Party</th>
                            <th style={{ padding: "12px 14px" }}>Voucher</th>
                            <th style={{ padding: "12px 14px", textAlign: "right" }}>Debit</th>
                            <th style={{ padding: "12px 14px", textAlign: "right" }}>Credit</th>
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
                                    onClick={() => navigate(`/accounting/gl-entry/${row.id}`)}
                                    style={{ borderTop: "1px solid #f1f5f9", cursor: "pointer", transition: "background 0.15s" }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                                >
                                    <td style={{ padding: "12px 14px" }}>
                                        <span style={{ display: "inline-block", padding: "3px 8px", borderRadius: "6px", background: "#f1f5f9", color: "#334155", fontSize: "12px", fontWeight: 600 }}>
                                            {row.name}
                                        </span>
                                    </td>
                                    <td style={{ padding: "12px 14px", color: "#334155" }}>{row.posting_date}</td>
                                    <td style={{ padding: "12px 14px", fontWeight: 500, color: "#0f172a" }}>{row.account}</td>
                                    <td style={{ padding: "12px 14px", color: "#475569" }}>{row.cost_center || "—"}</td>
                                    <td style={{ padding: "12px 14px", color: "#475569" }}>{row.party || "—"}</td>
                                    <td style={{ padding: "12px 14px", color: "#475569" }}>
                                        {row.voucher_type}: {row.voucher_no}
                                    </td>
                                    <td style={{ padding: "12px 14px", textAlign: "right", fontWeight: 500, color: "#0f172a" }}>₹{fmtAmt(row.debit)}</td>
                                    <td style={{ padding: "12px 14px", textAlign: "right", fontWeight: 500, color: "#0f172a" }}>₹{fmtAmt(row.credit)}</td>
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
