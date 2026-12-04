import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

function ReadOnlyField({ label, value, required = false }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: 500, color: "#475569" }}>
                {label} {required && <span style={{ color: "#ef4444" }}>*</span>}
            </label>
            <div
                style={{
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    background: "#f8fafc",
                    color: "#64748b",
                    fontSize: "14px",
                    fontWeight: 400,
                    minHeight: "38px",
                    display: "flex",
                    alignItems: "center",
                }}
            >
                {value !== null && value !== undefined && value !== "" ? value : "—"}
            </div>
        </div>
    );
}

const sectionCardStyle = {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
};

const sectionHeaderStyle = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "16px",
};

const badgeStyle = {
    width: "26px",
    height: "26px",
    borderRadius: "7px",
    background: "#eff6ff",
    color: "#2563eb",
    fontSize: "12px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
};

export default function GLEntryDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [entry, setEntry] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEntry = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/gl-entries/${id}`, {
                    headers: { Authorization: token ? `Bearer ${token}` : "" },
                });
                if (!res.ok) throw new Error("Failed to load GL Entry");
                const data = await res.json();
                setEntry(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchEntry();
    }, [id]);

    const fmtAmt = (v) =>
        `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    if (loading) {
        return <div style={{ padding: "32px", color: "#64748b" }}>Loading GL Entry...</div>;
    }
    if (error || !entry) {
        return <div style={{ padding: "32px", color: "#dc2626" }}>{error || "GL Entry not found"}</div>;
    }

    const fiscalYear = entry.posting_date ? entry.posting_date.slice(0, 4) : "—";

    return (
        <div style={{ padding: "20px 24px", background: "#f1f5f9", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
            {/* Top Bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "6px 12px",
                            borderRadius: "8px",
                            border: "1px solid #e2e8f0",
                            background: "#ffffff",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: 600,
                            color: "#0f172a",
                        }}
                    >
                        <span
                            style={{
                                width: "22px",
                                height: "22px",
                                borderRadius: "6px",
                                background: "#2563eb",
                                color: "#fff",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "12px",
                            }}
                        >
                            ←
                        </span>
                        Go Back
                    </button>
                    <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#0f172a" }}>{entry.name}</h2>
                    <span
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "3px 10px",
                            borderRadius: "9999px",
                            fontSize: "11px",
                            fontWeight: 600,
                            background: "#f1f5f9",
                            color: "#475569",
                            border: "1px solid #e2e8f0",
                        }}
                    >
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: entry.is_cancelled ? "#dc2626" : "#f59e0b" }} />
                        {entry.is_cancelled ? "Cancelled" : "Submitted"}
                    </span>
                </div>
            </div>

            {/* 5 KPI Summary Cards matching DetailsPaymentEntry */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "12px", marginBottom: "18px" }}>
                {[
                    { label: "GL ENTRY ID", value: entry.name, bg: "#eff6ff", color: "#2563eb", icon: "📄" },
                    { label: "DEBIT", value: fmtAmt(entry.debit), bg: "#ecfdf5", color: "#059669", icon: "₹" },
                    { label: "CREDIT", value: fmtAmt(entry.credit), bg: "#fef2f2", color: "#dc2626", icon: "₹" },
                    { label: "POSTING DATE", value: entry.posting_date, bg: "#f5f3ff", color: "#7c3aed", icon: "📅" },
                    { label: "STATUS & VOUCHER", value: `${entry.is_cancelled ? "Cancelled" : "Submitted"} · ${entry.voucher_type}`, bg: "#f0f9ff", color: "#0284c7", icon: "⚡" },
                ].map((kpi) => (
                    <div
                        key={kpi.label}
                        style={{
                            background: "#ffffff",
                            border: "1px solid #e2e8f0",
                            borderRadius: "10px",
                            padding: "12px 14px",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.03)",
                        }}
                    >
                        <div
                            style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "9px",
                                background: kpi.bg,
                                color: kpi.color,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "15px",
                                fontWeight: 700,
                                flexShrink: 0,
                            }}
                        >
                            {kpi.icon}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: "10px", fontWeight: 700, color: "#64748b", letterSpacing: "0.05em" }}>{kpi.label}</div>
                            <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {kpi.value}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main 2-column layout matching DetailsPaymentEntry */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "20px", alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {/* 01 Dates */}
                    <div style={sectionCardStyle}>
                        <div style={sectionHeaderStyle}>
                            <div style={badgeStyle}>01</div>
                            <span style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>Dates</span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                            <ReadOnlyField label="Posting Date" value={entry.posting_date} required />
                            <ReadOnlyField label="Fiscal Year" value={fiscalYear} />
                            <ReadOnlyField label="Transaction Date" value={entry.posting_date} />
                            <ReadOnlyField label="Due Date" value="" />
                        </div>
                    </div>

                    {/* 02 Account Details */}
                    <div style={sectionCardStyle}>
                        <div style={sectionHeaderStyle}>
                            <div style={badgeStyle}>02</div>
                            <span style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>Account Details</span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                            <ReadOnlyField label="Account" value={entry.account} required />
                            <ReadOnlyField label="Against" value={entry.against} />
                            <ReadOnlyField label="Debit" value={fmtAmt(entry.debit)} />
                            <ReadOnlyField label="Credit" value={fmtAmt(entry.credit)} />
                            <ReadOnlyField label="Party Type" value={entry.party_type} />
                            <ReadOnlyField label="Party" value={entry.party} />
                        </div>
                    </div>

                    {/* 03 Transaction Details */}
                    <div style={sectionCardStyle}>
                        <div style={sectionHeaderStyle}>
                            <div style={badgeStyle}>03</div>
                            <span style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>Transaction Details</span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                            <ReadOnlyField label="Voucher Type" value={entry.voucher_type} required />
                            <ReadOnlyField label="Against Voucher Type" value={entry.against_voucher_type} />
                            <ReadOnlyField label="Voucher No" value={entry.voucher_no} required />
                            <ReadOnlyField label="Against Voucher" value={entry.against_voucher} />
                            <ReadOnlyField label="Cost Center" value={entry.cost_center} />
                            <ReadOnlyField label="Project" value={entry.project} />
                        </div>
                    </div>

                    {/* 04 More Info */}
                    <div style={sectionCardStyle}>
                        <div style={sectionHeaderStyle}>
                            <div style={badgeStyle}>04</div>
                            <span style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>More Info</span>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                            <ReadOnlyField label="Company" value={entry.company} />
                            <ReadOnlyField label="Is Cancelled" value={entry.is_cancelled ? "Yes" : "No"} />
                            <ReadOnlyField label="Is Opening" value={entry.is_opening || "No"} />
                            <ReadOnlyField label="Remarks" value={entry.remarks} />
                        </div>
                    </div>
                </div>

                {/* Right Live Summary Sidebar */}
                <div style={{ ...sectionCardStyle, position: "sticky", top: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>Live Summary</span>
                        <span style={{ fontSize: "11px", fontWeight: 600, padding: "3px 10px", borderRadius: "9999px", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe" }}>
                            GL Entry
                        </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px", paddingBottom: "10px", borderBottom: "1px solid #f1f5f9" }}>
                        <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#d1fae5", color: "#059669", fontWeight: 700, fontSize: "14px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            {(entry.party || entry.account || "G")[0].toUpperCase()}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {entry.party || entry.account}
                            </div>
                            <div style={{ fontSize: "11px", color: "#64748b" }}>
                                {entry.name} · {entry.is_cancelled ? "Cancelled" : "Submitted"}
                            </div>
                        </div>
                    </div>

                    <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px" }}>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a", marginBottom: "8px" }}>Financial & Totals</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Debit</span>
                                <span style={{ color: "#0f172a", fontWeight: 600 }}>{fmtAmt(entry.debit)}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Credit</span>
                                <span style={{ color: "#0f172a", fontWeight: 600 }}>{fmtAmt(entry.credit)}</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px" }}>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a", marginBottom: "8px" }}>GL & Party Details</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Series</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.name}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Posting Date</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.posting_date}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Party Type</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.party_type || "—"}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Party</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.party || "—"}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Voucher</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.voucher_no}</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px" }}>
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a", marginBottom: "8px" }}>Accounts & Dimensions</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Account</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.account}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Against</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.against || "—"}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Cost Center</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.cost_center || "—"}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ color: "#64748b" }}>Project</span>
                                <span style={{ color: "#0f172a", fontWeight: 500 }}>{entry.project || "—"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
